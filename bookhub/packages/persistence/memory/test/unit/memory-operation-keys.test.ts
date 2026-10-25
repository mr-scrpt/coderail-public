import "reflect-metadata";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AppErrors, OPERATION_KEYS, OPERATION_KEY_RETENTION, TRANSACTION, err, ok, ERROR_REASONS } from "@packages/core";
import type { AppResult, ClaimResult, OperationClaim } from "@packages/core";
import { MemoryOperationKeys, MemoryPersistenceModule, MemoryStore, MemoryTransaction } from "../../src/index";
import type { MemoryPersistenceOptions } from "../../src/index";

const MACHINERY_DOMAIN = "machinery";
const MACHINERY_OPTIONS: MemoryPersistenceOptions = { errorDomain: MACHINERY_DOMAIN };
const PROCESSED_OPERATIONS_TABLE = "processed_operations";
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
  readonly store: MemoryStore;
  readonly transaction: MemoryTransaction;
  readonly keys: MemoryOperationKeys;
}

function rig(): Rig {
  const store = new MemoryStore(MACHINERY_OPTIONS);
  const transaction = new MemoryTransaction(store);
  return { store, transaction, keys: new MemoryOperationKeys(store, MACHINERY_OPTIONS, transaction) };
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

function storedCount(on: Rig): number {
  return on.store.table<{ id: string }>(PROCESSED_OPERATIONS_TABLE, {}).values().length;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
});

afterEach(() => {
  vi.useRealTimers();
});

it("operation keys new key is claimed", async () => {
  const claimed = await claimIn(rig(), CLAIM);

  expect(claimed).toEqual(ok({ kind: "claimed" }));
});

it("operation keys repeat with the same fingerprint replays a copy of the saved outcome", async () => {
  const replaying = rig();
  const outcome = { status: 201, body: { id: "r1", title: "Dune", createdAt: START } };
  await claimAndComplete(replaying, CLAIM, outcome);
  const replayed = await claimIn(replaying, CLAIM);

  expect(replayed).toEqual(ok({ kind: "replayed", outcome }));
  const value = replayed.ok && replayed.value.kind === "replayed" ? replayed.value.outcome : undefined;
  expect(value).not.toBe(outcome);
  expect(storedCount(replaying)).toBe(1);
});

it("operation keys same key with another fingerprint is refused as reused", async () => {
  const reusing = rig();
  await claimAndComplete(reusing, CLAIM, { status: 201 });
  const reused = await claimIn(reusing, OTHER_BODY);

  expect(reused).toMatchObject({
    ok: false,
    error: { code: "FAILED_PRECONDITION", reason: ERROR_REASONS.OPERATION_KEY_REUSED, domain: MACHINERY_DOMAIN },
  });
});

it("operation keys same key of another operation is claimed", async () => {
  const sharing = rig();
  await claimAndComplete(sharing, CLAIM, { status: 201 });
  const claimed = await claimIn(sharing, OTHER_OPERATION);

  expect(claimed).toEqual(ok({ kind: "claimed" }));
  expect(storedCount(sharing)).toBe(2);
});

it("operation keys claim is rolled back when the block returns err", async () => {
  const refusing = rig();
  const refused = await refusing.transaction.write(async () => {
    await refusing.keys.claim(CLAIM);
    return err(BLOCK_REFUSED);
  });
  const again = await claimIn(refusing, OTHER_BODY);

  expect(refused).toMatchObject({ ok: false, error: { reason: "BLOCK_REFUSED" } });
  expect(again).toEqual(ok({ kind: "claimed" }));
});

it("operation keys claim is rolled back when the block throws", async () => {
  const throwing = rig();
  const thrown = throwing.transaction.write(async () => {
    await throwing.keys.claim(CLAIM);
    throw new Error("block failed");
  });

  await expect(thrown).rejects.toThrow("block failed");
  expect(await claimIn(throwing, OTHER_BODY)).toEqual(ok({ kind: "claimed" }));
});

it("operation keys expired key counts as absent", async () => {
  const expiring = rig();
  await claimAndComplete(expiring, CLAIM, { status: 201 });
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs + 1);
  const claimed = await claimIn(expiring, OTHER_BODY);

  expect(claimed).toEqual(ok({ kind: "claimed" }));
  expect(storedCount(expiring)).toBe(1);
});

it("operation keys key is live until the end of its term and expired exactly at it", async () => {
  const bordering = rig();
  await claimAndComplete(bordering, CLAIM, { status: 201 });
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs - 1);
  const justBefore = await claimIn(bordering, CLAIM);
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs);
  const atBorder = await claimIn(bordering, OTHER_BODY);

  expect(justBefore).toEqual(ok({ kind: "replayed", outcome: { status: 201 } }));
  expect(atBorder).toEqual(ok({ kind: "claimed" }));
});

it("operation keys sweep removes expired rows, keeps fresh ones and returns the count", async () => {
  const sweeping = rig();
  await claimAndComplete(sweeping, CLAIM, { status: 201 });
  await claimAndComplete(sweeping, OTHER_OPERATION, { status: 200 });
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs / 2);
  await claimAndComplete(sweeping, { ...CLAIM, key: "1c0f5b63-6e4d-4a7f-8b2c-3d4e5f6a7b8c" }, { status: 201 });
  vi.setSystemTime(START.getTime() + OPERATION_KEY_RETENTION.ttlMs);
  const swept = await sweeping.keys.sweep();

  expect(swept).toBe(2);
  expect(storedCount(sweeping)).toBe(1);
  expect(await sweeping.keys.sweep()).toBe(0);
});

it("operation keys claim and complete outside write throw", async () => {
  const outside = rig();

  await expect(outside.keys.claim(CLAIM)).rejects.toThrow("claim outside write transaction");
  await expect(outside.transaction.read(() => outside.keys.claim(CLAIM))).rejects.toThrow("claim outside write transaction");
  await expect(outside.keys.complete(CLAIM, { status: 201 })).rejects.toThrow("complete outside write transaction");
  expect(storedCount(outside)).toBe(0);
});

it("operation keys module provides OPERATION_KEYS over the shared transaction", () => {
  const registered = MemoryPersistenceModule.register(MACHINERY_OPTIONS);

  expect(registered.providers).toContainEqual({ provide: OPERATION_KEYS, useClass: MemoryOperationKeys });
  expect(registered.providers).toContainEqual({ provide: TRANSACTION, useClass: MemoryTransaction });
  expect(registered.exports).toContain(OPERATION_KEYS);
});
