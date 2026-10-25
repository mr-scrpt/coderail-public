import { expect, it } from "vitest";
import { AppErrors, err, ok, operationKeyReused, Pipeline } from "../../src/index";
import type { AppResult, ClaimResult, OperationClaim, OperationKeys, Result, Transaction } from "../../src/index";

const PIPELINE_DOMAIN = "pipeline";

const BLOCK_REFUSED = AppErrors.failedPrecondition("the block is refused", {
  reason: "BLOCK_REFUSED",
  domain: PIPELINE_DOMAIN,
});

const OPERATION = "pipeline-operation";

type Row = { id: string; key?: string };

type OperationRow = { claim: OperationClaim; outcome: unknown };

type Saved = { rows: readonly string[]; operations: readonly OperationRow[] };

class ListTransaction implements Transaction {
  readonly rows: string[] = [];
  readonly operations: OperationRow[] = [];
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
    const saved: Saved = { rows: [...this.rows], operations: [...this.operations] };
    for (let attempt = 1; attempt < this.writeAttempts; attempt += 1) {
      await this.attempt(work, saved);
      this.restore(saved);
      this.journal.push("write-retry");
    }
    return this.attempt(work, saved);
  }

  private async attempt<T>(work: () => AppResult<T>, saved: Saved): AppResult<T> {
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

  private restore(saved: Saved): void {
    this.rows.splice(0, this.rows.length, ...saved.rows);
    this.operations.splice(0, this.operations.length, ...saved.operations);
  }
}

// The key rows sit next to ListTransaction.rows and are rolled back together with them; there is no lifetime here.
class ListOperationKeys implements OperationKeys {
  completed = 0;

  constructor(private readonly transaction: ListTransaction) {}

  async claim(claim: OperationClaim): AppResult<ClaimResult> {
    this.transaction.journal.push("claim");
    const current = this.transaction.operations.find(
      (row) => row.claim.operation === claim.operation && row.claim.key === claim.key,
    );
    if (current === undefined) {
      this.transaction.operations.push({ claim, outcome: null });
      return ok({ kind: "claimed" });
    }
    return current.claim.fingerprint === claim.fingerprint
      ? ok({ kind: "replayed", outcome: current.outcome })
      : err(operationKeyReused(claim, PIPELINE_DOMAIN));
  }

  async complete(claim: OperationClaim, outcome: unknown): AppResult<void> {
    this.transaction.journal.push("complete");
    this.completed += 1;
    const index = this.transaction.operations.findIndex(
      (row) => row.claim.operation === claim.operation && row.claim.key === claim.key,
    );
    this.transaction.operations.splice(index, 1, { claim, outcome });
    return ok(undefined);
  }

  async sweep(): Promise<number> {
    return 0;
  }
}

function keyOf(ctx: Row): string {
  return ctx.key ?? ctx.id;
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
      .claim(new ListOperationKeys(transaction), OPERATION, keyOf)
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
  expect(transaction.journal).toEqual(["write-open", "claim", "load", "ensure", "write", "complete", "write-commit"]);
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
      .claim(new ListOperationKeys(transaction), OPERATION, keyOf)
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
  expect(transaction.journal).toEqual(["write-open", "claim", "write-rollback"]);
});

it("pipeline transact refusal rolls back and skips after", async () => {
  const blockTransaction = new ListTransaction();
  let blockEffected = false;
  const blocked = await Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(blockTransaction, (p) => p
      .claim(new ListOperationKeys(blockTransaction), OPERATION, keyOf)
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
      .claim(new ListOperationKeys(thrownTransaction), OPERATION, keyOf)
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
    .transact(afterTransaction, (p) => p
      .claim(new ListOperationKeys(afterTransaction), OPERATION, keyOf)
      .write(async (ctx) => {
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
      .claim(new ListOperationKeys(repeatTransaction), OPERATION, keyOf)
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

it("pipeline command claim, block, map and complete run inside write, after runs after the commit", async () => {
  const transaction = new ListTransaction();
  const written = await Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(transaction, (p) => p
      .claim(new ListOperationKeys(transaction), OPERATION, keyOf)
      .load(async (ctx) => {
        transaction.journal.push("load");
        return ok(ctx);
      })
      .write(async (ctx) => {
        transaction.journal.push("write");
        transaction.rows.push(ctx.id);
        return ok(ctx);
      }))
    .after((p) => p.effect(async () => {
      transaction.journal.push("effect");
    }))
    .map((ctx) => {
      transaction.journal.push("map");
      return ctx.id;
    })
    .run({ id: "r1" });

  expect(written).toMatchObject({ ok: true, value: "r1" });
  expect(transaction.journal).toEqual(["write-open", "claim", "load", "write", "map", "complete", "write-commit", "effect"]);
  expect(transaction.operations).toEqual([
    { claim: { operation: OPERATION, key: "r1", fingerprint: expect.any(String) }, outcome: "r1" },
  ]);
});

function journaledCommand(transaction: ListTransaction, operationKeys: ListOperationKeys) {
  return Pipeline.command<Row>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(transaction, (p) => p
      .claim(operationKeys, OPERATION, keyOf)
      .ensure(async (ctx) => {
        transaction.journal.push("ensure");
        return ctx.id.startsWith("refused") ? err(BLOCK_REFUSED) : ok(undefined);
      })
      .write(async (ctx) => {
        transaction.journal.push("write");
        transaction.rows.push(ctx.id);
        return ok(ctx);
      }))
    .after((p) => p.effect(async () => {
      transaction.journal.push("effect");
    }))
    .map((ctx) => {
      transaction.journal.push("map");
      return { id: ctx.id };
    });
}

it("pipeline command repeat with the same key returns the saved outcome without the block, map and after", async () => {
  const transaction = new ListTransaction();
  const operationKeys = new ListOperationKeys(transaction);
  const first = await journaledCommand(transaction, operationKeys).run({ id: "r1", key: "k1" });
  transaction.journal.splice(0);

  const repeated = await journaledCommand(transaction, operationKeys).run({ id: "r1", key: "k1" });

  expect(repeated).toEqual(first);
  expect(repeated).toEqual({ ok: true, value: { id: "r1" } });
  expect(transaction.journal).toEqual(["write-open", "claim", "write-commit"]);
  expect(transaction.rows).toEqual(["r1"]);
  expect(operationKeys.completed).toBe(1);
});

it("pipeline command key reused with another command rolls back and skips the block and after", async () => {
  const transaction = new ListTransaction();
  const operationKeys = new ListOperationKeys(transaction);
  await journaledCommand(transaction, operationKeys).run({ id: "r1", key: "k1" });
  transaction.journal.splice(0);

  const reused = await journaledCommand(transaction, operationKeys).run({ id: "r2", key: "k1" });

  expect(reasonOf(reused)).toBe("OPERATION_KEY_REUSED");
  expect(transaction.journal).toEqual(["write-open", "claim", "write-rollback"]);
  expect(transaction.rows).toEqual(["r1"]);
  expect(transaction.operations).toHaveLength(1);
});

it("pipeline command block refusal skips complete and frees the key for the next run", async () => {
  const transaction = new ListTransaction();
  const operationKeys = new ListOperationKeys(transaction);

  const refused = await journaledCommand(transaction, operationKeys).run({ id: "refused-r1", key: "k1" });

  expect(reasonOf(refused)).toBe("BLOCK_REFUSED");
  expect(transaction.journal).toEqual(["write-open", "claim", "ensure", "write-rollback"]);
  expect(operationKeys.completed).toBe(0);
  expect(transaction.operations).toEqual([]);

  transaction.journal.splice(0);
  const written = await journaledCommand(transaction, operationKeys).run({ id: "r1", key: "k1" });

  expect(written).toEqual({ ok: true, value: { id: "r1" } });
  expect(transaction.journal).toEqual(["write-open", "claim", "ensure", "write", "map", "complete", "write-commit", "effect"]);
});

it("pipeline command transaction retry runs claim again", async () => {
  const transaction = new ListTransaction(2);
  const operationKeys = new ListOperationKeys(transaction);

  const written = await journaledCommand(transaction, operationKeys).run({ id: "r1", key: "k1" });

  expect(written).toEqual({ ok: true, value: { id: "r1" } });
  expect(transaction.journal).toEqual([
    "write-open", "claim", "ensure", "write", "map", "complete", "write-commit",
    "write-retry",
    "write-open", "claim", "ensure", "write", "map", "complete", "write-commit",
    "effect",
  ]);
  expect(transaction.rows).toEqual(["r1"]);
  expect(transaction.operations).toEqual([
    { claim: { operation: OPERATION, key: "k1", fingerprint: expect.any(String) }, outcome: { id: "r1" } },
  ]);
});

it("pipeline type rules reject a malformed chain", () => {
  const transaction = new ListTransaction();
  const step = async (ctx: Row): AppResult<Row> => ok(ctx);
  const pass = async (): AppResult<void> => ok(undefined);
  const query = () => Pipeline.query<Row>().accept((p) => p.normalize((ctx) => ctx).validate(() => ok(undefined)));
  const command = () => Pipeline.command<Row>().accept((p) => p.normalize((ctx) => ctx).validate(() => ok(undefined)));

  const operationKeys = new ListOperationKeys(transaction);

  const malformed: Array<() => unknown> = [
    // @ts-expect-error a read has no write in a transact block
    () => query().transact(transaction, (p) => p.load(step).write(step)),
    () => query()
      .transact(transaction, (p) => p.load(step))
      // @ts-expect-error a read has no after
      .after((p) => p.effect(async () => undefined)),
    // @ts-expect-error a read has no claim
    () => query().transact(transaction, (p) => p.claim(operationKeys, OPERATION, keyOf)),
    // @ts-expect-error a command block without claim does not fit transact
    () => command().transact(transaction, (p) => p),
    // @ts-expect-error the start of a command block has no load
    () => command().transact(transaction, (p) => p.load(step).write(step)),
    // @ts-expect-error the start of a command block has no ensure
    () => command().transact(transaction, (p) => p.ensure(pass).write(step)),
    // @ts-expect-error the start of a command block has no write
    () => command().transact(transaction, (p) => p.write(step)),
    // @ts-expect-error claim after load is not allowed
    () => command().transact(transaction, (p) => p.claim(operationKeys, OPERATION, keyOf).load(step).claim(operationKeys, OPERATION, keyOf).write(step)),
    // @ts-expect-error a command after write has no load
    () => command().transact(transaction, (p) => p.claim(operationKeys, OPERATION, keyOf).write(step).load(step)),
    // @ts-expect-error a command after write has no ensure
    () => command().transact(transaction, (p) => p.claim(operationKeys, OPERATION, keyOf).write(step).ensure(pass)),
    // @ts-expect-error a command block without write does not fit transact
    () => command().transact(transaction, (p) => p.claim(operationKeys, OPERATION, keyOf).load(step).ensure(pass)),
    // @ts-expect-error a read without transact has no map
    () => query().map((ctx) => ctx.id),
    // @ts-expect-error a command without transact has no map
    () => command().map((ctx) => ctx.id),
    // @ts-expect-error Pipeline.start has no input
    () => Pipeline.start<Row>(),
  ];

  expect(malformed).toHaveLength(14);
});
