import "reflect-metadata";
import { sql } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { AppErrors, OPERATION_KEYS, OPERATION_KEY_RETENTION, TRANSACTION, err, ok, ERROR_REASONS } from "@packages/core";
import type { AppResult, ClaimResult, OperationClaim } from "@packages/core";
import { PostgresDb, PostgresOperationKeys, PostgresPersistenceModule, PostgresTransaction } from "../../src/index";
import type { PostgresPersistenceOptions } from "../../src/index";
import { PostgresRunDatabases } from "../../src/testing/index";
import { migrationDatabaseUrl, openRunDatabases } from "./support/database";

const MACHINERY_DOMAIN = "machinery";
const START = new Date("2026-01-01T00:00:00.000Z");
const KEY = "0b9e4a52-5d3c-4f6e-9a1b-2c3d4e5f6a7b";

const CLAIM: OperationClaim = { operation: "create-row", key: KEY, fingerprint: "a".repeat(64) };
const OTHER_BODY: OperationClaim = { ...CLAIM, fingerprint: "b".repeat(64) };
const OTHER_OPERATION: OperationClaim = { ...CLAIM, operation: "close-row" };

const BLOCK_REFUSED = AppErrors.failedPrecondition("the block is refused", {
  reason: "BLOCK_REFUSED",
  domain: MACHINERY_DOMAIN,
});

interface Rig {
  readonly db: PostgresDb;
  readonly transaction: PostgresTransaction;
  readonly keys: PostgresOperationKeys;
}

let databases: PostgresRunDatabases;
let machineryUrl: string;
const opened: PostgresDb[] = [];

// One database per file: each DROP DATABASE waits for a server checkpoint, so the cases recreate the table, not the database.
beforeAll(async () => {
  databases = await openRunDatabases();
  machineryUrl = await databases.empty(migrationDatabaseUrl());
});

// Only Date is replaced: the timers of the pg pool and of the retry pauses are real.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
});

afterEach(async () => {
  vi.useRealTimers();
  await Promise.all(opened.splice(0).map((db) => db.close()));
});

afterAll(async () => {
  await databases.close();
});

function machineryOptions(): PostgresPersistenceOptions {
  return { errorDomain: MACHINERY_DOMAIN, databaseUrl: machineryUrl, migrationsFolder: "unused" };
}

// The SQL repeats the application migration processed_operations: the same columns, the same primary key.
async function rig(): Promise<Rig> {
  const db = await PostgresDb.open(machineryOptions());
  opened.push(db);
  await db.root.execute(sql`drop table if exists processed_operations`);
  await db.root.execute(
    sql`create table processed_operations (
      operation text not null,
      operation_key text not null,
      fingerprint text not null,
      outcome jsonb,
      claimed_at timestamp(3) with time zone not null,
      constraint processed_operations_pkey primary key (operation, operation_key)
    )`,
  );
  const transaction = new PostgresTransaction(db);
  return { db, transaction, keys: new PostgresOperationKeys(db, transaction) };
}

// Releases everyone once the parties of participants have arrived; those arriving later pass immediately.
function barrier(parties: number): () => Promise<void> {
  let arrived = 0;
  let open: () => void = () => undefined;
  const opening = new Promise<void>((resolve) => {
    open = resolve;
  });
  return () => {
    arrived += 1;
    if (arrived >= parties) {
      open();
    }
    return opening;
  };
}

function claimIn(on: Rig, claim: OperationClaim): AppResult<ClaimResult> {
  return on.transaction.write(() => on.keys.claim(claim));
}

async function claimAndComplete(on: Rig, claim: OperationClaim, outcome: unknown): Promise<void> {
  const done = await on.transaction.write(async () => {
    const claimed = await on.keys.claim(claim);
    if (!claimed.ok) {
      return claimed;
    }
    return on.keys.complete(claim, outcome);
  });
  expect(done.ok).toBe(true);
}

async function storedCount(on: Rig): Promise<number> {
  const seen = await on.db.current().execute<{ count: number }>(sql`select count(*)::int as count from processed_operations`);
  return seen.rows[0].count;
}

it("operation keys new key is claimed", async () => {
  const claimed = await claimIn(await rig(), CLAIM);

  expect(claimed).toEqual(ok({ kind: "claimed" }));
});

// The result is stored in jsonb: it holds only JSON values, so a time in the result is an ISO string.
it("operation keys repeat with the same fingerprint replays a copy of the saved outcome", async () => {
  const replaying = await rig();
  const outcome = { status: 201, body: { id: "r1", title: "Dune", createdAt: START.toISOString() } };
  await claimAndComplete(replaying, CLAIM, outcome);
  const replayed = await claimIn(replaying, CLAIM);

  expect(replayed).toEqual(ok({ kind: "replayed", outcome }));
  const value = replayed.ok && replayed.value.kind === "replayed" ? replayed.value.outcome : undefined;
  expect(value).not.toBe(outcome);
  expect(await storedCount(replaying)).toBe(1);
});

it("operation keys same key with another fingerprint is refused as reused", async () => {
  const reusing = await rig();
  await claimAndComplete(reusing, CLAIM, { status: 201 });
  const reused = await claimIn(reusing, OTHER_BODY);

  expect(reused).toMatchObject({
    ok: false,
    error: { code: "FAILED_PRECONDITION", reason: ERROR_REASONS.OPERATION_KEY_REUSED, domain: MACHINERY_DOMAIN },
  });
});

it("operation keys same key of another operation is claimed", async () => {
  const sharing = await rig();
  await claimAndComplete(sharing, CLAIM, { status: 201 });
  const claimed = await claimIn(sharing, OTHER_OPERATION);

  expect(claimed).toEqual(ok({ kind: "claimed" }));
  expect(await storedCount(sharing)).toBe(2);
});

it("operation keys claim is rolled back when the block returns err", async () => {
  const refusing = await rig();
  const refused = await refusing.transaction.write(async () => {
    await refusing.keys.claim(CLAIM);
    return err(BLOCK_REFUSED);
  });
  const again = await claimIn(refusing, OTHER_BODY);

  expect(refused).toMatchObject({ ok: false, error: { reason: "BLOCK_REFUSED" } });
  expect(again).toEqual(ok({ kind: "claimed" }));
});

it("operation keys claim is rolled back when the block throws", async () => {
  const throwing = await rig();
  const thrown = throwing.transaction.write(async () => {
    await throwing.keys.claim(CLAIM);
    throw new Error("block failed");
  });

  await expect(thrown).rejects.toThrow("block failed");
  expect(await claimIn(throwing, OTHER_BODY)).toEqual(ok({ kind: "claimed" }));
});

it("operation keys expired key counts as absent", async () => {
  const expiring = await rig();
  await claimAndComplete(expiring, CLAIM, { status: 201 });
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs + 1);
  const claimed = await claimIn(expiring, OTHER_BODY);

  expect(claimed).toEqual(ok({ kind: "claimed" }));
  expect(await storedCount(expiring)).toBe(1);
});

it("operation keys key is live until the end of its term and expired exactly at it", async () => {
  const bordering = await rig();
  await claimAndComplete(bordering, CLAIM, { status: 201 });
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs - 1);
  const justBefore = await claimIn(bordering, CLAIM);
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs);
  const atBorder = await claimIn(bordering, OTHER_BODY);

  expect(justBefore).toEqual(ok({ kind: "replayed", outcome: { status: 201 } }));
  expect(atBorder).toEqual(ok({ kind: "claimed" }));
});

it("operation keys sweep removes expired rows, keeps fresh ones and returns the count", async () => {
  const sweeping = await rig();
  await claimAndComplete(sweeping, CLAIM, { status: 201 });
  await claimAndComplete(sweeping, OTHER_OPERATION, { status: 200 });
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs / 2);
  await claimAndComplete(sweeping, { ...CLAIM, key: "1c0f5b63-6e4d-4a7f-8b2c-3d4e5f6a7b8c" }, { status: 201 });
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs);
  const swept = await sweeping.keys.sweep();

  expect(swept).toBe(2);
  expect(await storedCount(sweeping)).toBe(1);
  expect(await sweeping.keys.sweep()).toBe(0);
});

it("operation keys claim and complete outside write throw", async () => {
  const outside = await rig();

  await expect(outside.keys.claim(CLAIM)).rejects.toThrow("claim outside write transaction");
  await expect(outside.transaction.read(() => outside.keys.claim(CLAIM))).rejects.toThrow("claim outside write transaction");
  await expect(outside.keys.complete(CLAIM, { status: 201 })).rejects.toThrow("complete outside write transaction");
  expect(await storedCount(outside)).toBe(0);
});

it("operation keys module provides OPERATION_KEYS over the shared transaction", () => {
  const registered = PostgresPersistenceModule.register(machineryOptions());

  expect(registered.providers).toContainEqual({ provide: OPERATION_KEYS, useClass: PostgresOperationKeys });
  expect(registered.providers).toContainEqual({ provide: TRANSACTION, useClass: PostgresTransaction });
  expect(registered.exports).toContain(OPERATION_KEYS);
});

// The second write reads the table before the first one commits, so its insert of the same key gives 40001, not 23505;
// PostgresTransaction retries the block, and the retry returns the result of the first.
it("operation keys concurrent claim of one key replays the outcome of the first write", async () => {
  const racing = await rig();
  const gate = barrier(2);
  const outcome = { status: 201, body: { id: "r1" } };
  let secondCalls = 0;
  const first = racing.transaction.write(async () => {
    const claimed = await racing.keys.claim(CLAIM);
    if (!claimed.ok) {
      return claimed;
    }
    await gate();
    const completed = await racing.keys.complete(CLAIM, outcome);
    return completed.ok ? claimed : completed;
  });
  const second = racing.transaction.write(async () => {
    secondCalls += 1;
    await storedCount(racing);
    await gate();
    return racing.keys.claim(CLAIM);
  });
  const [firstClaim, secondClaim] = await Promise.all([first, second]);

  expect(firstClaim).toEqual(ok({ kind: "claimed" }));
  expect(secondClaim).toEqual(ok({ kind: "replayed", outcome }));
  expect(secondCalls).toBe(2);
  expect(await storedCount(racing)).toBe(1);
});
