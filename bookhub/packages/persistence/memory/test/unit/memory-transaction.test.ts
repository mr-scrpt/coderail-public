import "reflect-metadata";
import { expect, it } from "vitest";
import { AppErrors, err, ok } from "@packages/core";
import type { AppResult } from "@packages/core";
import { MemoryStore, MemoryTransaction } from "../../src/index";
import type { MemoryConstraints, MemoryGuard, MemoryPersistenceOptions, MemoryTable } from "../../src/index";

const MACHINERY_DOMAIN = "machinery";
const MACHINERY_OPTIONS: MemoryPersistenceOptions = { errorDomain: MACHINERY_DOMAIN };
const ROWS_TABLE = "rows";
const STUCK = "stuck";
const STUCK_AFTER_MS = 200;
const QUEUE_PAUSE_MS = 20;

interface Row {
  id: string;
  group: string;
  state: "OPEN" | "CLOSED";
}

const ROW_CONSTRAINTS = {
  rows_pkey: {
    key: (row) => row.id,
    violation: (row) =>
      AppErrors.alreadyExists(`row ${row.id} already exists`, { reason: "ROW_ALREADY_EXISTS", domain: MACHINERY_DOMAIN }),
  },
  rows_one_open_per_group: {
    key: (row) => (row.state === "OPEN" ? row.group : null),
    violation: (row) =>
      AppErrors.failedPrecondition(`group ${row.group} already has an open row`, {
        reason: "GROUP_ALREADY_OPEN",
        domain: MACHINERY_DOMAIN,
      }),
  },
} as const satisfies MemoryConstraints<Row>;

const OPEN_GUARD: MemoryGuard<Row> = {
  when: (row) => row.state === "OPEN",
  otherwise: (row) =>
    AppErrors.failedPrecondition(`row ${row.id} is not open`, { reason: "ROW_NOT_OPEN", domain: MACHINERY_DOMAIN }),
};

const BLOCK_REFUSED = AppErrors.failedPrecondition("the block is refused", {
  reason: "BLOCK_REFUSED",
  domain: MACHINERY_DOMAIN,
});

function row(id: string, group: string, state: Row["state"]): Row {
  return { id, group, state };
}

function rowsOf(store: MemoryStore): MemoryTable<Row> {
  return store.table<Row>(ROWS_TABLE, ROW_CONSTRAINTS);
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function orStuck<T>(work: Promise<T>): Promise<T | typeof STUCK> {
  return Promise.race([work, pause(STUCK_AFTER_MS).then((): typeof STUCK => STUCK)]);
}

it("transaction write keeps writes on ok", async () => {
  const keepStore = new MemoryStore(MACHINERY_OPTIONS);
  const keepRows = rowsOf(keepStore);
  const kept = await new MemoryTransaction(keepStore).write(async () => {
    keepRows.insert(row("r1", "g1", "OPEN"));
    return ok(undefined);
  });

  expect(kept.ok).toBe(true);
  expect(rowsOf(keepStore).get("r1")).toBeDefined();
});

it("transaction write restores the snapshot on err", async () => {
  const errStore = new MemoryStore(MACHINERY_OPTIONS);
  const errRows = rowsOf(errStore);
  errRows.insert(row("r1", "g1", "OPEN"));
  const refused = await new MemoryTransaction(errStore).write(async () => {
    errRows.insert(row("r2", "g2", "OPEN"));
    errRows.update("r1", { state: "CLOSED" }, OPEN_GUARD);
    return err(BLOCK_REFUSED);
  });
  const errSeen = rowsOf(errStore);

  expect(refused).toMatchObject({ ok: false, error: { reason: "BLOCK_REFUSED" } });
  expect(errSeen.get("r2")).toBeUndefined();
  expect(errSeen.get("r1")?.state).toBe("OPEN");
});

it("transaction write restores the snapshot on throw and frees the queue", async () => {
  const throwStore = new MemoryStore(MACHINERY_OPTIONS);
  const throwRows = rowsOf(throwStore);
  const throwTransaction = new MemoryTransaction(throwStore);
  const thrown = throwTransaction.write(async () => {
    throwRows.insert(row("r1", "g1", "OPEN"));
    throw new Error("block failed");
  });

  await expect(thrown).rejects.toThrow("block failed");
  expect(rowsOf(throwStore).get("r1")).toBeUndefined();
  const next = await orStuck(throwTransaction.write(async () => ok("next")));
  expect(next).not.toBe(STUCK);
  expect(next).toMatchObject({ ok: true });
});

it("transaction write runs blocks one by one", async () => {
  const queueTransaction = new MemoryTransaction(new MemoryStore(MACHINERY_OPTIONS));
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
  const nestStore = new MemoryStore(MACHINERY_OPTIONS);
  const nestRows = rowsOf(nestStore);
  const nestTransaction = new MemoryTransaction(nestStore);
  const nested = await orStuck(
    nestTransaction.write(async () => {
      nestRows.insert(row("r1", "g1", "OPEN"));
      return nestTransaction.write(async () => {
        nestRows.insert(row("r2", "g2", "OPEN"));
        return err(BLOCK_REFUSED);
      });
    }),
  );

  expect(nested).not.toBe(STUCK);
  expect(nested).toMatchObject({ ok: false, error: { reason: "BLOCK_REFUSED" } });
  expect(rowsOf(nestStore).values()).toHaveLength(0);
});

it("transaction write deferred write after commit queues instead of joining", async () => {
  const deferStore = new MemoryStore(MACHINERY_OPTIONS);
  const deferRows = rowsOf(deferStore);
  const deferTransaction = new MemoryTransaction(deferStore);
  let deferred: AppResult<undefined> | undefined;
  const committed = deferTransaction.write(async () => {
    deferRows.insert(row("a", "ga", "OPEN"));
    setTimeout(() => {
      deferred = deferTransaction.write(async () => {
        deferRows.insert(row("late", "glate", "OPEN"));
        return ok(undefined);
      });
    });
    return ok(undefined);
  });
  const holding = deferTransaction.write(async () => {
    deferRows.insert(row("other", "gother", "OPEN"));
    await pause(QUEUE_PAUSE_MS);
    return err(BLOCK_REFUSED);
  });
  const blocks = await orStuck(Promise.all([committed, holding]));
  const late = deferred === undefined ? STUCK : await orStuck(deferred);
  const deferIds = rowsOf(deferStore)
    .values()
    .map((seen) => seen.id)
    .sort();

  expect(blocks).not.toBe(STUCK);
  expect(blocks).toMatchObject([{ ok: true }, { ok: false, error: { reason: "BLOCK_REFUSED" } }]);
  expect(late).not.toBe(STUCK);
  expect(late).toMatchObject({ ok: true });
  expect(deferIds).toEqual(["a", "late"]);
});

it("transaction read and write share one queue", async () => {
  const shareTransaction = new MemoryTransaction(new MemoryStore(MACHINERY_OPTIONS));
  const events: string[] = [];
  const writing = shareTransaction.write(async () => {
    events.push("write start");
    await pause(QUEUE_PAUSE_MS);
    events.push("write end");
    return ok(undefined);
  });
  const reading = shareTransaction.read(async () => {
    events.push("read start");
    events.push("read end");
    return ok(undefined);
  });
  await Promise.all([writing, reading]);

  expect(events).toEqual(["write start", "write end", "read start", "read end"]);
});

it("transaction read sees a neighbour write only after it commits", async () => {
  const seeStore = new MemoryStore(MACHINERY_OPTIONS);
  const seeRows = rowsOf(seeStore);
  const seeTransaction = new MemoryTransaction(seeStore);
  const committing = seeTransaction.write(async () => {
    seeRows.insert(row("kept", "g1", "OPEN"));
    await pause(QUEUE_PAUSE_MS);
    return ok(undefined);
  });
  const afterCommit = seeTransaction.read(async () => ok(seeRows.get("kept")?.id));
  const refusing = seeTransaction.write(async () => {
    seeRows.insert(row("dropped", "g2", "OPEN"));
    await pause(QUEUE_PAUSE_MS);
    return err(BLOCK_REFUSED);
  });
  const afterRefusal = seeTransaction.read(async () => ok(seeRows.get("dropped")));
  const seen = await Promise.all([committing, afterCommit, refusing, afterRefusal]);

  expect(seen).toMatchObject([
    { ok: true },
    { ok: true, value: "kept" },
    { ok: false, error: { reason: "BLOCK_REFUSED" } },
    { ok: true, value: undefined },
  ]);
});

it("transaction read inside write joins it and sees its rows", async () => {
  const joinStore = new MemoryStore(MACHINERY_OPTIONS);
  const joinRows = rowsOf(joinStore);
  const joinTransaction = new MemoryTransaction(joinStore);
  const joined = await orStuck(
    joinTransaction.write(async () => {
      joinRows.insert(row("r1", "g1", "OPEN"));
      return joinTransaction.read(async () => ok(joinRows.get("r1")?.id));
    }),
  );

  expect(joined).not.toBe(STUCK);
  expect(joined).toMatchObject({ ok: true, value: "r1" });
});

it("transaction write inside read throws and frees the queue", async () => {
  const misuseStore = new MemoryStore(MACHINERY_OPTIONS);
  const misuseRows = rowsOf(misuseStore);
  const misuseTransaction = new MemoryTransaction(misuseStore);
  const misused = misuseTransaction.read(async () =>
    misuseTransaction.write(async () => {
      misuseRows.insert(row("r1", "g1", "OPEN"));
      return ok(undefined);
    }),
  );

  await expect(misused).rejects.toThrow("write inside read transaction");
  expect(misuseRows.get("r1")).toBeUndefined();
  const next = await orStuck(misuseTransaction.write(async () => ok("next")));
  expect(next).not.toBe(STUCK);
  expect(next).toMatchObject({ ok: true });
});
