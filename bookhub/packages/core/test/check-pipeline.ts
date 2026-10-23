import { AppErrors, err, ok, Pipeline } from "../src/index";
import type { AppResult, Result, Transaction } from "../src/index";

const TOTAL_CASES = 3;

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

let passed = 0;
let performed = 0;

function check(name: string, isOk: boolean, detail: string): void {
  performed += 1;
  passed += isOk ? 1 : 0;
  console.log(isOk ? `PIPELINE ${performed} ${name} OK` : `PIPELINE ${performed} ${name} FAILED ${detail}`);
}

function failLabel(): string {
  const label = `PIPELINE FAILED ${passed}/${TOTAL_CASES}`;
  return performed === TOTAL_CASES ? label : `${label} performed ${performed}`;
}

function reasonOf(result: Result<unknown>): string {
  return result.ok ? "ok" : result.error.reason;
}

async function pipelineCases(): Promise<void> {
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
  check(
    "pipeline inspect refusal skips transact",
    reasonOf(inspected) === "BLOCK_REFUSED" && !inspectWrote && inspectTransaction.rows.length === 0,
    `run=${reasonOf(inspected)} wrote=${inspectWrote} rows=${JSON.stringify(inspectTransaction.rows)}`,
  );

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
  check(
    "pipeline transact refusal rolls back and skips after",
    reasonOf(blocked) === "BLOCK_REFUSED" && !blockTransaction.rows.includes("r1") && !blockEffected,
    `run=${reasonOf(blocked)} effected=${blockEffected} rows=${JSON.stringify(blockTransaction.rows)}`,
  );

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
  check(
    "pipeline after runs after the commit",
    committed.ok && committed.value === "r1" && seenAfter && order.join(" | ") === "write | effect",
    `run=${reasonOf(committed)} seen=${seenAfter} order=${order.join(" | ")}`,
  );
}

async function main(): Promise<void> {
  await pipelineCases();

  if (performed === TOTAL_CASES && passed === performed) {
    console.log(`PIPELINE PASSED ${passed}/${TOTAL_CASES}`);
    return;
  }

  console.log(failLabel());
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  console.log(failLabel());
  process.exitCode = 1;
});
