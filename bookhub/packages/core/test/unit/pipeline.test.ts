import { expect, it } from "vitest";
import { AppErrors, err, ok, Pipeline } from "../../src/index";
import type { AppResult, Result, Transaction } from "../../src/index";

const PIPELINE_DOMAIN = "pipeline";

const BLOCK_REFUSED = AppErrors.failedPrecondition("the block is refused", {
  reason: "BLOCK_REFUSED",
  domain: PIPELINE_DOMAIN,
});

type Row = { id: string };

class ListTransaction implements Transaction {
  readonly rows: string[] = [];
  readonly journal: string[] = [];
  reads = 0;
  writes = 0;

  constructor(private readonly writeAttempts = 1) {}

  async read<T>(work: () => AppResult<T>): AppResult<T> {
    this.reads += 1;
    this.journal.push("read-open");
    const result = await work();
    this.journal.push("read-close");
    return result;
  }

  async write<T>(work: () => AppResult<T>): AppResult<T> {
    this.writes += 1;
    const saved = [...this.rows];
    for (let attempt = 1; attempt < this.writeAttempts; attempt += 1) {
      await this.attempt(work, saved);
      this.restore(saved);
      this.journal.push("write-retry");
    }
    return this.attempt(work, saved);
  }

  private async attempt<T>(work: () => AppResult<T>, saved: readonly string[]): AppResult<T> {
    this.journal.push("write-open");
    let settled = false;
    try {
      const result = await work();
      if (!result.ok) {
        this.restore(saved);
      }
      settled = true;
      this.journal.push(result.ok ? "write-commit" : "write-rollback");
      return result;
    } finally {
      if (!settled) {
        this.restore(saved);
        this.journal.push("write-rollback");
      }
    }
  }

  private restore(saved: readonly string[]): void {
    this.rows.splice(0, this.rows.length, ...saved);
  }
}

function reasonOf(result: Result<unknown>): string {
  return result.ok ? "ok" : result.error.reason;
}

it("pipeline query transact runs load and ensure inside one read", async () => {
  const transaction = new ListTransaction();
  const found = await Pipeline.query<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(transaction, (p) => p
      .load(async (ctx) => {
        transaction.journal.push("load");
        return ok({ ...ctx, title: "t1" });
      })
      .ensure(async () => {
        transaction.journal.push("ensure");
        return ok(undefined);
      }))
    .map((ctx) => ctx.title)
    .run({ id: "r1" });

  expect(found).toMatchObject({ ok: true, value: "t1" });
  expect(transaction.reads).toBe(1);
  expect(transaction.writes).toBe(0);
  expect(transaction.journal).toEqual(["read-open", "load", "ensure", "read-close"]);
});

it("pipeline command transact runs load, ensure and write inside one write", async () => {
  const transaction = new ListTransaction();
  const written = await Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(transaction, (p) => p
      .load(async (ctx) => {
        transaction.journal.push("load");
        return ok(ctx);
      })
      .ensure(async () => {
        transaction.journal.push("ensure");
        return ok(undefined);
      })
      .write(async (ctx) => {
        transaction.journal.push("write");
        transaction.rows.push(ctx.id);
        return ok(ctx);
      }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });

  expect(written).toMatchObject({ ok: true, value: "r1" });
  expect(transaction.writes).toBe(1);
  expect(transaction.reads).toBe(0);
  expect(transaction.journal).toEqual(["write-open", "load", "ensure", "write", "write-commit"]);
  expect(transaction.rows).toEqual(["r1"]);
});

it("pipeline command ensure refusal inside transact skips write and after", async () => {
  const transaction = new ListTransaction();
  let wrote = false;
  let effected = false;
  const refused = await Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(transaction, (p) => p
      .load(async (ctx) => {
        transaction.rows.push(`${ctx.id}-loaded`);
        return ok(ctx);
      })
      .ensure(async () => err(BLOCK_REFUSED))
      .write(async (ctx) => {
        wrote = true;
        transaction.rows.push(ctx.id);
        return ok(ctx);
      }))
    .after((p) => p.effect(async () => {
      effected = true;
    }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });

  expect(reasonOf(refused)).toBe("BLOCK_REFUSED");
  expect(wrote).toBe(false);
  expect(effected).toBe(false);
  expect(transaction.rows).toEqual([]);
  expect(transaction.journal).toEqual(["write-open", "write-rollback"]);
});

it("pipeline transact refusal rolls back and skips after", async () => {
  const blockTransaction = new ListTransaction();
  let blockEffected = false;
  const blocked = await Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(blockTransaction, (p) => p
      .write(async (ctx) => {
        blockTransaction.rows.push(ctx.id);
        return ok(ctx);
      })
      .write(async (): AppResult<Row> => err(BLOCK_REFUSED)))
    .after((p) => p.effect(async () => {
      blockEffected = true;
    }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });

  expect(reasonOf(blocked)).toBe("BLOCK_REFUSED");
  expect(blockTransaction.rows).not.toContain("r1");
  expect(blockEffected).toBe(false);
});

it("pipeline transact exception rolls back and skips after", async () => {
  const thrownTransaction = new ListTransaction();
  let thrownEffected = false;
  const thrown = Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(thrownTransaction, (p) => p
      .write(async (ctx) => {
        thrownTransaction.rows.push(ctx.id);
        return ok(ctx);
      })
      .write(async (): AppResult<Row> => {
        throw new Error("the write failed");
      }))
    .after((p) => p.effect(async () => {
      thrownEffected = true;
    }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });

  await expect(thrown).rejects.toThrow("the write failed");
  expect(thrownTransaction.rows).toEqual([]);
  expect(thrownEffected).toBe(false);
});

it("pipeline after runs after the commit", async () => {
  const afterTransaction = new ListTransaction();
  const order: string[] = [];
  let seenAfter = false;
  const committed = await Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(afterTransaction, (p) => p.write(async (ctx) => {
      afterTransaction.rows.push(ctx.id);
      order.push("write");
      return ok(ctx);
    }))
    .after((p) => p.effect(async (ctx) => {
      seenAfter = afterTransaction.rows.includes(ctx.id);
      order.push("effect");
    }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });

  expect(committed).toMatchObject({ ok: true, value: "r1" });
  expect(seenAfter).toBe(true);
  expect(order).toEqual(["write", "effect"]);
});

it("pipeline transact repeats every step when the transaction runs the block again", async () => {
  const repeatTransaction = new ListTransaction(2);
  const steps: string[] = [];
  const repeated = await Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(repeatTransaction, (p) => p
      .load(async (ctx) => {
        steps.push("load");
        return ok(ctx);
      })
      .ensure(async () => {
        steps.push("ensure");
        return ok(undefined);
      })
      .write(async (ctx) => {
        steps.push("write");
        repeatTransaction.rows.push(ctx.id);
        return ok(ctx);
      }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });

  expect(repeated).toMatchObject({ ok: true, value: "r1" });
  expect(repeatTransaction.writes).toBe(1);
  expect(steps).toEqual(["load", "ensure", "write", "load", "ensure", "write"]);
  expect(repeatTransaction.rows).toEqual(["r1"]);
});

it("pipeline type rules reject a malformed chain", () => {
  const transaction = new ListTransaction();
  const step = async (ctx: Row): AppResult<Row> => ok(ctx);
  const pass = async (): AppResult<void> => ok(undefined);
  const query = () => Pipeline.query<Row>().accept((p) => p.normalize((ctx) => ctx).validate(() => ok(undefined)));
  const command = () => Pipeline.command<Row>().accept((p) => p.normalize((ctx) => ctx).validate(() => ok(undefined)));

  const malformed: Array<() => unknown> = [
    // @ts-expect-error a read has no write in a transact block
    () => query().transact(transaction, (p) => p.load(step).write(step)),
    () => query()
      .transact(transaction, (p) => p.load(step))
      // @ts-expect-error a read has no after
      .after((p) => p.effect(async () => undefined)),
    // @ts-expect-error a command after write has no load
    () => command().transact(transaction, (p) => p.write(step).load(step)),
    // @ts-expect-error a command after write has no ensure
    () => command().transact(transaction, (p) => p.write(step).ensure(pass)),
    // @ts-expect-error a command block without write does not fit transact
    () => command().transact(transaction, (p) => p.load(step).ensure(pass)),
    // @ts-expect-error a read without transact has no map
    () => query().map((ctx) => ctx.id),
    // @ts-expect-error a command without transact has no map
    () => command().map((ctx) => ctx.id),
    // @ts-expect-error Pipeline.start has no input
    () => Pipeline.start<Row>(),
  ];

  expect(malformed).toHaveLength(8);
});
