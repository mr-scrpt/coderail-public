import "reflect-metadata";
import { sql } from "drizzle-orm";
import { pgTable, text } from "drizzle-orm/pg-core";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { AppErrors, err, ok } from "@packages/core";
import type { AppResult } from "@packages/core";
import { POSTGRES_RETRY, PostgresDb, PostgresTransaction } from "../../src/index";
import type { PostgresConstraints, PostgresPersistenceOptions, PostgresRow } from "../../src/index";
import { postgresRun } from "../../src/postgres-run";
import { PostgresRunDatabases } from "../../src/testing/index";
import { migrationDatabaseUrl, openRunDatabases } from "./support/database";

const MACHINERY_DOMAIN = "machinery";
// Five pauses of 100–1600 ms with ±20% jitter add up to at most 3.72 s; plus headroom for the queries of six attempts.
const EXHAUSTING_TIMEOUT_MS = 10_000;

const BLOCK_REFUSED = AppErrors.failedPrecondition("the block is refused", {
  reason: "BLOCK_REFUSED",
  domain: MACHINERY_DOMAIN,
});

const rows = pgTable("rows", {
  id: text("id").primaryKey(),
  state: text("state").notNull(),
});

type Row = PostgresRow<typeof rows>;

const ROW_CONSTRAINTS = {
  rows_pkey: {
    violation: (row) =>
      AppErrors.alreadyExists(`row ${row.id} already exists`, { reason: "ROW_ALREADY_EXISTS", domain: MACHINERY_DOMAIN }),
  },
} as const satisfies PostgresConstraints<Row>;

const ABORTED = {
  ok: false,
  error: {
    code: "ABORTED",
    reason: "TRANSACTION_ABORTED",
    domain: MACHINERY_DOMAIN,
    message: `transaction aborted after ${POSTGRES_RETRY.attempts} attempts`,
  },
};

let databases: PostgresRunDatabases;
let machineryUrl: string;
const opened: PostgresDb[] = [];

// One database per file: each DROP DATABASE waits for a server checkpoint, so the cases recreate the table, not the database.
beforeAll(async () => {
  databases = await openRunDatabases();
  machineryUrl = await databases.empty(migrationDatabaseUrl());
});

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
});

afterAll(async () => {
  await databases.close();
});

async function machineryDb(): Promise<PostgresDb> {
  const options: PostgresPersistenceOptions = { errorDomain: MACHINERY_DOMAIN, databaseUrl: machineryUrl, migrationsFolder: "unused" };
  const db = await PostgresDb.open(options);
  opened.push(db);
  await db.root.execute(sql`drop table if exists rows`);
  await db.root.execute(sql`create table rows (id text primary key, state text not null)`);
  return db;
}

async function insertRow(db: PostgresDb, id: string): Promise<void> {
  await db.current().execute(sql`insert into rows (id, state) values (${id}, 'OPEN')`);
}

async function idsOf(db: PostgresDb): Promise<string[]> {
  const seen = await db.current().execute<{ id: string }>(sql`select id from rows order by id`);
  return seen.rows.map((one) => one.id);
}

async function isolationOf(db: PostgresDb): Promise<string> {
  const seen = await db.current().execute<{ level: string }>(sql`select current_setting('transaction_isolation') as level`);
  return seen.rows[0].level;
}

async function raise(db: PostgresDb, errcode: "serialization_failure" | "deadlock_detected"): Promise<void> {
  await db.current().execute(sql.raw(`DO $$ BEGIN RAISE EXCEPTION 'conflict' USING ERRCODE = '${errcode}'; END $$`));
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

it("transaction write keeps writes on ok in a serializable transaction", async () => {
  const keepDb = await machineryDb();
  const kept = await new PostgresTransaction(keepDb).write(async () => {
    await insertRow(keepDb, "r1");
    return ok(await isolationOf(keepDb));
  });

  expect(kept).toEqual({ ok: true, value: "serializable" });
  expect(await idsOf(keepDb)).toEqual(["r1"]);
});

it("transaction write rolls back on err without a retry", async () => {
  const errDb = await machineryDb();
  await insertRow(errDb, "r1");
  let calls = 0;
  const refused = await new PostgresTransaction(errDb).write(async () => {
    calls += 1;
    await insertRow(errDb, "r2");
    return err(BLOCK_REFUSED);
  });

  expect(refused).toMatchObject({ ok: false, error: { reason: "BLOCK_REFUSED" } });
  expect(calls).toBe(1);
  expect(await idsOf(errDb)).toEqual(["r1"]);
});

it("transaction write rolls back on throw without a retry", async () => {
  const throwDb = await machineryDb();
  let calls = 0;
  const thrown = new PostgresTransaction(throwDb).write(async () => {
    calls += 1;
    await insertRow(throwDb, "r1");
    throw new Error("block failed");
  });

  await expect(thrown).rejects.toThrow("block failed");
  expect(calls).toBe(1);
  expect(await idsOf(throwDb)).toEqual([]);
});

it("transaction write retries a real serialization failure of write skew", async () => {
  const skewDb = await machineryDb();
  const skewTransaction = new PostgresTransaction(skewDb);
  const bothRead = barrier(2);
  const calls = { a: 0, b: 0 };
  // Each one reads the whole table and appends its own row: the read-write dependencies form a cycle, and SERIALIZABLE aborts one.
  const skew = (id: "a" | "b") =>
    skewTransaction.write(async () => {
      calls[id] += 1;
      const seen = await idsOf(skewDb);
      await bothRead();
      await insertRow(skewDb, id);
      return ok(seen);
    });
  const [first, second] = await Promise.all([skew("a"), skew("b")]);

  expect(first.ok && second.ok).toBe(true);
  expect([calls.a, calls.b].sort()).toEqual([1, 2]);
  expect(await idsOf(skewDb)).toEqual(["a", "b"]);
});

it("transaction write persistent serialization failure is aborted after all attempts", { timeout: EXHAUSTING_TIMEOUT_MS }, async () => {
  const stuckDb = await machineryDb();
  let calls = 0;
  const aborted = await new PostgresTransaction(stuckDb).write(async () => {
    calls += 1;
    await insertRow(stuckDb, `r${calls}`);
    await raise(stuckDb, "serialization_failure");
    return ok(undefined);
  });

  expect(aborted).toMatchObject(ABORTED);
  expect(calls).toBe(POSTGRES_RETRY.attempts);
  expect(await idsOf(stuckDb)).toEqual([]);
});

it("transaction write retries a deadlock once and keeps one write", async () => {
  const deadlockDb = await machineryDb();
  let calls = 0;
  const retried = await new PostgresTransaction(deadlockDb).write(async () => {
    calls += 1;
    await insertRow(deadlockDb, "r1");
    if (calls === 1) {
      await raise(deadlockDb, "deadlock_detected");
    }
    return ok(calls);
  });

  expect(retried).toEqual({ ok: true, value: 2 });
  expect(await idsOf(deadlockDb)).toEqual(["r1"]);
});

it("transaction write key violation is declared refusal after one attempt", async () => {
  const keyDb = await machineryDb();
  const keyTable = keyDb.table(rows, ROW_CONSTRAINTS);
  await insertRow(keyDb, "r1");
  let calls = 0;
  const refused = await new PostgresTransaction(keyDb).write(async () => {
    calls += 1;
    await insertRow(keyDb, "r2");
    return keyTable.insert({ id: "r1", state: "OPEN" });
  });

  expect(refused).toMatchObject({ ok: false, error: { code: "ALREADY_EXISTS", reason: "ROW_ALREADY_EXISTS" } });
  expect(calls).toBe(1);
  expect(await idsOf(keyDb)).toEqual(["r1"]);
});

it("transaction write nested block does not retry itself, the outer one does", async () => {
  const nestDb = await machineryDb();
  const nestTransaction = new PostgresTransaction(nestDb);
  const calls = { outer: 0, inner: 0 };
  const nested = await nestTransaction.write(async () => {
    calls.outer += 1;
    await insertRow(nestDb, "outer");
    return nestTransaction.write(async () => {
      calls.inner += 1;
      if (calls.inner === 1) {
        await raise(nestDb, "serialization_failure");
      }
      await insertRow(nestDb, "inner");
      return ok(undefined);
    });
  });

  expect(nested).toMatchObject({ ok: true });
  expect(calls).toEqual({ outer: 2, inner: 2 });
  expect(await idsOf(nestDb)).toEqual(["inner", "outer"]);
});

it("transaction write connection loss is unavailable without a retry and the pool recovers", async () => {
  const lostDb = await machineryDb();
  const lostTransaction = new PostgresTransaction(lostDb);
  const lostTable = lostDb.table(rows, ROW_CONSTRAINTS);
  let calls = 0;
  const lost = await lostTransaction.write(async () => {
    calls += 1;
    await lostTable.insert({ id: "r1", state: "OPEN" });
    return postgresRun(
      () => lostDb.current().execute(sql`select pg_terminate_backend(pg_backend_pid())`),
      { id: "r2", state: "OPEN" },
      ROW_CONSTRAINTS,
      MACHINERY_DOMAIN,
    );
  });

  expect(lost).toMatchObject({ ok: false, error: { code: "UNAVAILABLE", reason: "STORAGE_UNAVAILABLE" } });
  expect(calls).toBe(1);
  expect(await lostTransaction.write(async () => ok(await idsOf(lostDb)))).toEqual({ ok: true, value: [] });
});

it("transaction read is repeatable read on one snapshot", async () => {
  const snapshotDb = await machineryDb();
  const snapshotTransaction = new PostgresTransaction(snapshotDb);
  await insertRow(snapshotDb, "r1");
  const seen = await snapshotTransaction.read(async () => {
    const before = await idsOf(snapshotDb);
    await snapshotDb.root.execute(sql`insert into rows (id, state) values ('r2', 'OPEN')`);
    const after = await idsOf(snapshotDb);
    return ok({ level: await isolationOf(snapshotDb), before, after });
  });

  expect(seen).toEqual({ ok: true, value: { level: "repeatable read", before: ["r1"], after: ["r1"] } });
  expect(await idsOf(snapshotDb)).toEqual(["r1", "r2"]);
});

it("transaction read refuses a write by the database without a retry", async () => {
  const readOnlyDb = await machineryDb();
  let calls = 0;
  const refused = new PostgresTransaction(readOnlyDb).read(async () => {
    calls += 1;
    await insertRow(readOnlyDb, "r1");
    return ok(undefined);
  });

  // 25006 is read_only_sql_transaction: the database itself rejected the write.
  await expect(refused).rejects.toMatchObject({ cause: { code: "25006" } });
  expect(calls).toBe(1);
  expect(await idsOf(readOnlyDb)).toEqual([]);
});

it("transaction read inside write joins it and sees its rows", async () => {
  const joinDb = await machineryDb();
  const joinTransaction = new PostgresTransaction(joinDb);
  const joined: AppResult<string[]> = joinTransaction.write(async () => {
    await insertRow(joinDb, "r1");
    return joinTransaction.read(async () => ok(await idsOf(joinDb)));
  });

  expect(await joined).toEqual({ ok: true, value: ["r1"] });
});

it("transaction write inside read throws", async () => {
  const misuseDb = await machineryDb();
  const misuseTransaction = new PostgresTransaction(misuseDb);
  const misused = misuseTransaction.read(async () =>
    misuseTransaction.write(async () => {
      await insertRow(misuseDb, "r1");
      return ok(undefined);
    }),
  );

  await expect(misused).rejects.toThrow("write inside read transaction");
  expect(await idsOf(misuseDb)).toEqual([]);
});
