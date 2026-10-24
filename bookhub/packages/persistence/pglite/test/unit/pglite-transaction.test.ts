import "reflect-metadata";
import { sql } from "drizzle-orm";
import { afterEach, expect, it } from "vitest";
import { AppErrors, err, ok } from "@packages/core";
import type { AppResult } from "@packages/core";
import { PgliteDb, PgliteTransaction } from "../../src/index";
import type { PglitePersistenceOptions } from "../../src/index";

const MACHINERY_DOMAIN = "machinery";
const MACHINERY_OPTIONS: PglitePersistenceOptions = {
  errorDomain: MACHINERY_DOMAIN,
  dataDir: "memory://",
  migrationsFolder: "unused",
  onLockLost: () => undefined,
};
const STUCK = "stuck";
const STUCK_AFTER_MS = 1_000;
const QUEUE_PAUSE_MS = 20;

const BLOCK_REFUSED = AppErrors.failedPrecondition("the block is refused", {
  reason: "BLOCK_REFUSED",
  domain: MACHINERY_DOMAIN,
});

const opened: PgliteDb[] = [];

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
});

async function machineryDb(): Promise<PgliteDb> {
  const db = await PgliteDb.open(MACHINERY_OPTIONS);
  opened.push(db);
  await db.root.execute(sql`create table rows (id text primary key, state text not null)`);
  return db;
}

async function insertRow(db: PgliteDb, id: string): Promise<void> {
  await db.current().execute(sql`insert into rows (id, state) values (${id}, 'OPEN')`);
}

async function closeRow(db: PgliteDb, id: string): Promise<void> {
  await db.current().execute(sql`update rows set state = 'CLOSED' where id = ${id}`);
}

async function rowsOf(db: PgliteDb): Promise<{ id: string; state: string }[]> {
  const seen = await db.root.execute<{ id: string; state: string }>(sql`select id, state from rows order by id`);
  return seen.rows;
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function orStuck<T>(work: Promise<T>): Promise<T | typeof STUCK> {
  return Promise.race([work, pause(STUCK_AFTER_MS).then((): typeof STUCK => STUCK)]);
}

it("transaction write keeps writes on ok", async () => {
  const keepDb = await machineryDb();
  const kept = await new PgliteTransaction(keepDb).write(async () => {
    await insertRow(keepDb, "r1");
    return ok(undefined);
  });

  expect(kept.ok).toBe(true);
  expect(await rowsOf(keepDb)).toEqual([{ id: "r1", state: "OPEN" }]);
});

it("transaction write rolls back on err", async () => {
  const errDb = await machineryDb();
  await insertRow(errDb, "r1");
  const refused = await new PgliteTransaction(errDb).write(async () => {
    await insertRow(errDb, "r2");
    await closeRow(errDb, "r1");
    return err(BLOCK_REFUSED);
  });

  expect(refused).toMatchObject({ ok: false, error: { reason: "BLOCK_REFUSED" } });
  expect(await rowsOf(errDb)).toEqual([{ id: "r1", state: "OPEN" }]);
});

it("transaction write rolls back on throw and frees the queue", async () => {
  const throwDb = await machineryDb();
  const throwTransaction = new PgliteTransaction(throwDb);
  const thrown = throwTransaction.write(async () => {
    await insertRow(throwDb, "r1");
    throw new Error("block failed");
  });

  await expect(thrown).rejects.toThrow("block failed");
  expect(await rowsOf(throwDb)).toEqual([]);
  const next = await orStuck(throwTransaction.write(async () => ok("next")));
  expect(next).not.toBe(STUCK);
  expect(next).toMatchObject({ ok: true });
});

it("transaction write runs blocks one by one", async () => {
  const queueTransaction = new PgliteTransaction(await machineryDb());
  const events: string[] = [];
  const first = queueTransaction.write(async () => {
    events.push("A start");
    await pause(QUEUE_PAUSE_MS);
    events.push("A end");
    return ok(undefined);
  });
  const second = queueTransaction.write(async () => {
    events.push("B start");
    events.push("B end");
    return ok(undefined);
  });
  await Promise.all([first, second]);

  expect(events).toEqual(["A start", "A end", "B start", "B end"]);
});

it("transaction write nested block joins the open one", async () => {
  const nestDb = await machineryDb();
  const nestTransaction = new PgliteTransaction(nestDb);
  const nested = await orStuck(
    nestTransaction.write(async () => {
      await insertRow(nestDb, "r1");
      return nestTransaction.write(async () => {
        await insertRow(nestDb, "r2");
        return err(BLOCK_REFUSED);
      });
    }),
  );

  expect(nested).not.toBe(STUCK);
  expect(nested).toMatchObject({ ok: false, error: { reason: "BLOCK_REFUSED" } });
  expect(await rowsOf(nestDb)).toEqual([]);
});

it("transaction write deferred write after commit queues instead of joining", async () => {
  const deferDb = await machineryDb();
  const deferTransaction = new PgliteTransaction(deferDb);
  let deferred: AppResult<undefined> | undefined;
  const committed = deferTransaction.write(async () => {
    await insertRow(deferDb, "a");
    setTimeout(() => {
      deferred = deferTransaction.write(async () => {
        await insertRow(deferDb, "late");
        return ok(undefined);
      });
    });
    return ok(undefined);
  });
  const holding = deferTransaction.write(async () => {
    await insertRow(deferDb, "other");
    await pause(QUEUE_PAUSE_MS);
    return err(BLOCK_REFUSED);
  });
  const blocks = await orStuck(Promise.all([committed, holding]));
  const late = deferred === undefined ? STUCK : await orStuck(deferred);
  const deferIds = (await rowsOf(deferDb)).map((seen) => seen.id);

  expect(blocks).not.toBe(STUCK);
  expect(blocks).toMatchObject([{ ok: true }, { ok: false, error: { reason: "BLOCK_REFUSED" } }]);
  expect(late).not.toBe(STUCK);
  expect(late).toMatchObject({ ok: true });
  expect(deferIds).toEqual(["a", "late"]);
});

it("transaction read opens a read only transaction and frees the queue", async () => {
  const readOnlyDb = await machineryDb();
  const readOnlyTransaction = new PgliteTransaction(readOnlyDb);
  const refused = readOnlyTransaction.read(async () => {
    await insertRow(readOnlyDb, "r1");
    return ok(undefined);
  });

  // 25006 is read_only_sql_transaction: the database itself rejected the write.
  await expect(refused).rejects.toMatchObject({ cause: { code: "25006" } });
  expect(await rowsOf(readOnlyDb)).toEqual([]);
  const next = await orStuck(readOnlyTransaction.write(async () => ok("next")));
  expect(next).not.toBe(STUCK);
  expect(next).toMatchObject({ ok: true });
});

it("transaction read sees committed rows", async () => {
  const seeDb = await machineryDb();
  const seeTransaction = new PgliteTransaction(seeDb);
  await seeTransaction.write(async () => {
    await insertRow(seeDb, "r1");
    return ok(undefined);
  });
  const seen = await seeTransaction.read(async () => {
    const found = await seeDb.current().execute<{ id: string }>(sql`select id from rows`);
    return ok(found.rows.map((one) => one.id));
  });

  expect(seen).toMatchObject({ ok: true, value: ["r1"] });
});

it("transaction read inside write joins it and sees its rows", async () => {
  const joinDb = await machineryDb();
  const joinTransaction = new PgliteTransaction(joinDb);
  const joined = await orStuck(
    joinTransaction.write(async () => {
      await insertRow(joinDb, "r1");
      return joinTransaction.read(async () => {
        const found = await joinDb.current().execute<{ id: string }>(sql`select id from rows`);
        return ok(found.rows.map((one) => one.id));
      });
    }),
  );

  expect(joined).not.toBe(STUCK);
  expect(joined).toMatchObject({ ok: true, value: ["r1"] });
});

it("transaction write inside read throws and frees the queue", async () => {
  const misuseDb = await machineryDb();
  const misuseTransaction = new PgliteTransaction(misuseDb);
  const misused = misuseTransaction.read(async () =>
    misuseTransaction.write(async () => {
      await insertRow(misuseDb, "r1");
      return ok(undefined);
    }),
  );

  await expect(misused).rejects.toThrow("write inside read transaction");
  expect(await rowsOf(misuseDb)).toEqual([]);
  const next = await orStuck(misuseTransaction.write(async () => ok("next")));
  expect(next).not.toBe(STUCK);
  expect(next).toMatchObject({ ok: true });
});
