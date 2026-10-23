import { expect, it } from "vitest";
import { AppErrors, err, ok, Pipeline } from "../../src/index";
import type { AppResult, Result, Transaction } from "../../src/index";

const PIPELINE_DOMAIN = "pipeline";

const BLOCK_REFUSED = AppErrors.failedPrecondition("the block is refused", {
  reason: "BLOCK_REFUSED",
  domain: PIPELINE_DOMAIN,
});

class ListTransaction implements Transaction {
  readonly rows: string[] = [];

  async run<T>(work: () => AppResult<T>): AppResult<T> {
    const saved = [...this.rows];
    let settled = false;
    try {
      const result = await work();
      if (!result.ok) {
        this.restore(saved);
      }
      settled = true;
      return result;
    } finally {
      if (!settled) {
        this.restore(saved);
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

it("pipeline inspect refusal skips transact", async () => {
  const inspectTransaction = new ListTransaction();
  let inspectWrote = false;
  const inspected = await Pipeline.start<{ id: string }>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .inspect((p) => p.ensure(async () => err(BLOCK_REFUSED)))
    .transact(inspectTransaction, (p) => p.write(async (ctx) => {
      inspectWrote = true;
      inspectTransaction.rows.push(ctx.id);
      return ok(ctx);
    }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });

  expect(reasonOf(inspected)).toBe("BLOCK_REFUSED");
  expect(inspectWrote).toBe(false);
  expect(inspectTransaction.rows).toEqual([]);
});

it("pipeline transact refusal rolls back and skips after", async () => {
  const blockTransaction = new ListTransaction();
  let blockEffected = false;
  const blocked = await Pipeline.start<{ id: string }>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(blockTransaction, (p) => p
      .write(async (ctx) => {
        blockTransaction.rows.push(ctx.id);
        return ok(ctx);
      })
      .write(async (): AppResult<{ id: string }> => err(BLOCK_REFUSED)))
    .after((p) => p.effect(async () => {
      blockEffected = true;
    }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });

  expect(reasonOf(blocked)).toBe("BLOCK_REFUSED");
  expect(blockTransaction.rows).not.toContain("r1");
  expect(blockEffected).toBe(false);
});

it("pipeline after runs after the commit", async () => {
  const afterTransaction = new ListTransaction();
  const order: string[] = [];
  let seenAfter = false;
  const committed = await Pipeline.start<{ id: string }>()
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
