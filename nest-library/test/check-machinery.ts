import "reflect-metadata";
import { AppErrors } from "../src/shared/kernel/app-error";
import { err, ok } from "../src/shared/kernel/app-result";
import type { AppResult, Result } from "../src/shared/kernel/app-result";
import { Pipeline } from "../src/shared/kernel/pipeline";
import { MemoryStore } from "../src/shared/infrastructure/persistence/memory/memory-store";
import type { MemoryConstraints, MemoryGuard, MemoryTable } from "../src/shared/infrastructure/persistence/memory/memory-store";
import { MemoryTransaction } from "../src/shared/infrastructure/persistence/memory/memory-transaction";
import { MemoryBookRepository } from "../src/modules/book/infrastructure/persistence/repositories/memory-book.repository";
import { MemoryLoanRepository } from "../src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository";
import { MemoryBookEventRepository } from "../src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository";
import { MemoryBookEventQueries } from "../src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries";
import { MemoryLoanEventRepository } from "../src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository";
import { MemoryLoanEventQueries } from "../src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries";
import type { SortDirection } from "../src/shared/kernel/sort-direction";
import type { Loan } from "../src/modules/loan/domain/loan.entity";

const TOTAL_CASES = 25;

const MACHINERY_DOMAIN = "machinery";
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

let passed = 0;
let performed = 0;

function check(name: string, isOk: boolean, detail: string): void {
  performed += 1;
  passed += isOk ? 1 : 0;
  console.log(isOk ? `MACHINERY ${performed} ${name} OK` : `MACHINERY ${performed} ${name} FAILED ${detail}`);
}

function failLabel(): string {
  const label = `MACHINERY FAILED ${passed}/${TOTAL_CASES}`;
  return performed === TOTAL_CASES ? label : `${label} performed ${performed}`;
}

function row(id: string, group: string, state: Row["state"]): Row {
  return { id, group, state };
}

function rowsOf(store: MemoryStore): MemoryTable<Row> {
  return store.table<Row>(ROWS_TABLE, ROW_CONSTRAINTS);
}

function reasonOf(result: Result<unknown>): string {
  return result.ok ? "ok" : result.error.reason;
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function orStuck<T>(work: Promise<T>): Promise<T | typeof STUCK> {
  return Promise.race([work, pause(STUCK_AFTER_MS).then((): typeof STUCK => STUCK)]);
}

function loan(id: string, bookId: string): Loan {
  return {
    id,
    bookId,
    memberId: "member-1",
    status: "ACTIVE",
    issuedAt: "2026-10-19T10:00:00.000Z",
    dueAt: "2026-11-02T10:00:00.000Z",
  };
}

function kindsOf(listed: Result<{ items: { kind: string }[] }>): string {
  return listed.ok ? listed.value.items.map((item) => item.kind).join(",") : listed.error.reason;
}

function firstPage(direction: SortDirection) {
  return { sort: { key: "occurredAt" as const, direction }, page: { pageSize: 10, pageToken: "", skip: 0 } };
}

function tableCases(): void {
  const inserting = rowsOf(new MemoryStore());
  const inserted = inserting.insert(row("r1", "g1", "OPEN"));
  check(
    "table insert ok",
    inserted.ok && inserting.get("r1")?.group === "g1" && inserting.values().length === 1,
    `insert=${reasonOf(inserted)} rows=${JSON.stringify(inserting.values())}`,
  );

  const repeating = rowsOf(new MemoryStore());
  repeating.insert(row("r1", "g1", "OPEN"));
  const repeated = repeating.insert(row("r1", "g2", "CLOSED"));
  check(
    "table insert same key refused",
    reasonOf(repeated) === "ROW_ALREADY_EXISTS" && repeating.get("r1")?.group === "g1" && repeating.values().length === 1,
    `insert=${reasonOf(repeated)} rows=${JSON.stringify(repeating.values())}`,
  );

  const partial = rowsOf(new MemoryStore());
  const open = partial.insert(row("r1", "g1", "OPEN"));
  const closed = partial.insert(row("r2", "g1", "CLOSED"));
  const secondOpen = partial.insert(row("r3", "g1", "OPEN"));
  const otherGroup = partial.insert(row("r4", "g2", "OPEN"));
  check(
    "table partial key refuses only matching rows",
    open.ok &&
      closed.ok &&
      reasonOf(secondOpen) === "GROUP_ALREADY_OPEN" &&
      otherGroup.ok &&
      partial.get("r3") === undefined &&
      partial.values().length === 3,
    `open=${reasonOf(open)} closed=${reasonOf(closed)} secondOpen=${reasonOf(secondOpen)} otherGroup=${reasonOf(otherGroup)}`,
  );

  const updating = rowsOf(new MemoryStore());
  updating.insert(row("r1", "g1", "OPEN"));
  const before = updating.get("r1");
  const updated = updating.update("r1", { state: "CLOSED" }, OPEN_GUARD);
  const after = updating.get("r1");
  check(
    "table update writes a new record",
    updated.ok && before !== undefined && after !== undefined && before !== after && before.state === "OPEN" && after.state === "CLOSED",
    `update=${reasonOf(updated)} before=${JSON.stringify(before)} after=${JSON.stringify(after)}`,
  );

  const guarded = rowsOf(new MemoryStore());
  guarded.insert(row("r1", "g1", "CLOSED"));
  const refused = guarded.update("r1", { group: "g2" }, OPEN_GUARD);
  check(
    "table update refused by guard",
    reasonOf(refused) === "ROW_NOT_OPEN" && guarded.get("r1")?.group === "g1",
    `update=${reasonOf(refused)} row=${JSON.stringify(guarded.get("r1"))}`,
  );

  const constrained = rowsOf(new MemoryStore());
  constrained.insert(row("r1", "g1", "OPEN"));
  constrained.insert(row("r2", "g2", "OPEN"));
  const itself = constrained.update("r1", { group: "g1" }, OPEN_GUARD);
  const clash = constrained.update("r2", { group: "g1" }, OPEN_GUARD);
  check(
    "table update checks constraints without itself",
    itself.ok && reasonOf(clash) === "GROUP_ALREADY_OPEN" && constrained.get("r2")?.group === "g2",
    `itself=${reasonOf(itself)} clash=${reasonOf(clash)} r2=${JSON.stringify(constrained.get("r2"))}`,
  );

  const missing = rowsOf(new MemoryStore()).update("r9", { state: "CLOSED" }, OPEN_GUARD);
  check(
    "table update of a missing row is internal",
    !missing.ok && missing.error.code === "INTERNAL" && missing.error.reason === "INTERNAL_ERROR",
    `update=${JSON.stringify(missing)}`,
  );
}

async function transactionCases(): Promise<void> {
  const keepStore = new MemoryStore();
  const keepRows = rowsOf(keepStore);
  const kept = await new MemoryTransaction(keepStore).run(async () => {
    keepRows.insert(row("r1", "g1", "OPEN"));
    return ok(undefined);
  });
  check(
    "transaction keeps writes on ok",
    kept.ok && rowsOf(keepStore).get("r1") !== undefined,
    `run=${reasonOf(kept)} rows=${JSON.stringify(rowsOf(keepStore).values())}`,
  );

  const errStore = new MemoryStore();
  const errRows = rowsOf(errStore);
  errRows.insert(row("r1", "g1", "OPEN"));
  const refused = await new MemoryTransaction(errStore).run(async () => {
    errRows.insert(row("r2", "g2", "OPEN"));
    errRows.update("r1", { state: "CLOSED" }, OPEN_GUARD);
    return err(BLOCK_REFUSED);
  });
  const errSeen = rowsOf(errStore);
  check(
    "transaction restores the snapshot on err",
    reasonOf(refused) === "BLOCK_REFUSED" && errSeen.get("r2") === undefined && errSeen.get("r1")?.state === "OPEN",
    `run=${reasonOf(refused)} rows=${JSON.stringify(errSeen.values())}`,
  );

  const throwStore = new MemoryStore();
  const throwRows = rowsOf(throwStore);
  const throwTransaction = new MemoryTransaction(throwStore);
  const thrown = await throwTransaction
    .run(async () => {
      throwRows.insert(row("r1", "g1", "OPEN"));
      throw new Error("block failed");
    })
    .then(
      () => "resolved",
      (error: Error) => error.message,
    );
  const next = await orStuck(throwTransaction.run(async () => ok("next")));
  check(
    "transaction restores the snapshot on throw and frees the queue",
    thrown === "block failed" && rowsOf(throwStore).get("r1") === undefined && next !== STUCK && next.ok,
    `thrown=${thrown} rows=${JSON.stringify(rowsOf(throwStore).values())} next=${JSON.stringify(next)}`,
  );

  const queueTransaction = new MemoryTransaction(new MemoryStore());
  const events: string[] = [];
  const first = queueTransaction.run(async () => {
    events.push("A start");
    await pause(QUEUE_PAUSE_MS);
    events.push("A end");
    return ok(undefined);
  });
  const second = queueTransaction.run(async () => {
    events.push("B start");
    events.push("B end");
    return ok(undefined);
  });
  await Promise.all([first, second]);
  check(
    "transaction runs blocks one by one",
    events.join(" | ") === "A start | A end | B start | B end",
    `events=${events.join(" | ")}`,
  );

  const nestStore = new MemoryStore();
  const nestRows = rowsOf(nestStore);
  const nestTransaction = new MemoryTransaction(nestStore);
  const nested = await orStuck(
    nestTransaction.run(async () => {
      nestRows.insert(row("r1", "g1", "OPEN"));
      return nestTransaction.run(async () => {
        nestRows.insert(row("r2", "g2", "OPEN"));
        return err(BLOCK_REFUSED);
      });
    }),
  );
  check(
    "transaction nested block joins the open one",
    nested !== STUCK && reasonOf(nested) === "BLOCK_REFUSED" && rowsOf(nestStore).values().length === 0,
    `run=${nested === STUCK ? STUCK : reasonOf(nested)} rows=${JSON.stringify(rowsOf(nestStore).values())}`,
  );

  const deferStore = new MemoryStore();
  const deferRows = rowsOf(deferStore);
  const deferTransaction = new MemoryTransaction(deferStore);
  let deferred: AppResult<undefined> | undefined;
  const committed = deferTransaction.run(async () => {
    deferRows.insert(row("a", "ga", "OPEN"));
    setTimeout(() => {
      deferred = deferTransaction.run(async () => {
        deferRows.insert(row("late", "glate", "OPEN"));
        return ok(undefined);
      });
    });
    return ok(undefined);
  });
  const holding = deferTransaction.run(async () => {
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
  check(
    "transaction deferred run after commit queues instead of joining",
    blocks !== STUCK &&
      blocks[0].ok &&
      reasonOf(blocks[1]) === "BLOCK_REFUSED" &&
      late !== STUCK &&
      late.ok &&
      deferIds.join(",") === "a,late",
    `blocks=${blocks === STUCK ? STUCK : blocks.map(reasonOf).join(",")} late=${late === STUCK ? STUCK : reasonOf(late)} rows=${JSON.stringify(deferIds)}`,
  );
}

async function pipelineCases(): Promise<void> {
  const inspectStore = new MemoryStore();
  const inspectRows = rowsOf(inspectStore);
  let inspectWrote = false;
  const inspected = await Pipeline.start<{ id: string }>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .inspect((p) => p.ensure(async () => err(BLOCK_REFUSED)))
    .transact(new MemoryTransaction(inspectStore), (p) => p.write(async (ctx) => {
      inspectWrote = true;
      inspectRows.insert(row(ctx.id, "g1", "OPEN"));
      return ok(ctx);
    }))
    .map((ctx) => ctx.id)
    .run({ id: "r1" });
  check(
    "pipeline inspect refusal skips transact",
    reasonOf(inspected) === "BLOCK_REFUSED" && !inspectWrote && inspectRows.values().length === 0,
    `run=${reasonOf(inspected)} wrote=${inspectWrote} rows=${JSON.stringify(inspectRows.values())}`,
  );

  const blockStore = new MemoryStore();
  const blockRows = rowsOf(blockStore);
  let blockEffected = false;
  const blocked = await Pipeline.start<{ id: string }>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(new MemoryTransaction(blockStore), (p) => p
      .write(async (ctx) => {
        blockRows.insert(row(ctx.id, "g1", "OPEN"));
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
    reasonOf(blocked) === "BLOCK_REFUSED" && rowsOf(blockStore).get("r1") === undefined && !blockEffected,
    `run=${reasonOf(blocked)} effected=${blockEffected} rows=${JSON.stringify(rowsOf(blockStore).values())}`,
  );

  const afterStore = new MemoryStore();
  const afterRows = rowsOf(afterStore);
  const order: string[] = [];
  let seenAfter = false;
  const committed = await Pipeline.start<{ id: string }>()
    .accept((p) => p
      .normalize((ctx) => ctx)
      .validate(() => ok(undefined)))
    .transact(new MemoryTransaction(afterStore), (p) => p.write(async (ctx) => {
      afterRows.insert(row(ctx.id, "g1", "OPEN"));
      order.push("write");
      return ok(ctx);
    }))
    .after((p) => p.effect(async (ctx) => {
      seenAfter = rowsOf(afterStore).get(ctx.id) !== undefined;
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

async function adapterCases(): Promise<void> {
  const bookRepository = new MemoryBookRepository(new MemoryStore());
  const bookId = "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01";
  const firstBook = await bookRepository.add({ id: bookId, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" });
  const sameBook = await bookRepository.add({ id: bookId, title: "Ubik", author: "Philip K. Dick", status: "AVAILABLE" });
  check(
    "book same id refused by the declared key",
    firstBook.ok && reasonOf(sameBook) === "BOOK_ALREADY_EXISTS",
    `first=${reasonOf(firstBook)} same=${reasonOf(sameBook)}`,
  );

  const loanStore = new MemoryStore();
  const loanRepository = new MemoryLoanRepository(loanStore);
  const loanId = "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02";
  const firstLoan = await loanRepository.add(loan(loanId, bookId));
  const sameLoan = await loanRepository.add(loan(loanId, "9e8d7c6b-5a49-4382-a1b0-c9d8e7f6a503"));
  check(
    "loan same id refused by the declared key",
    firstLoan.ok && reasonOf(sameLoan) === "LOAN_ALREADY_EXISTS",
    `first=${reasonOf(firstLoan)} same=${reasonOf(sameLoan)}`,
  );

  const activeRepository = new MemoryLoanRepository(new MemoryStore());
  const firstActive = await activeRepository.add(loan("l1", bookId));
  const secondActive = await activeRepository.add(loan("l2", bookId));
  check(
    "loan second active loan of a book refused by the declared key",
    firstActive.ok && reasonOf(secondActive) === "BOOK_ALREADY_LOANED",
    `first=${reasonOf(firstActive)} second=${reasonOf(secondActive)}`,
  );

  const returnRepository = new MemoryLoanRepository(new MemoryStore());
  await returnRepository.add(loan("l1", bookId));
  const marked = await returnRepository.markReturned("l1");
  const nextLoan = await returnRepository.add(loan("l2", bookId));
  check(
    "loan returned frees the book for a new loan",
    marked.ok && marked.value.status === "RETURNED" && nextLoan.ok,
    `marked=${JSON.stringify(marked)} next=${reasonOf(nextLoan)}`,
  );

  const markedAgain = await returnRepository.markReturned("l1");
  check(
    "loan return of a returned loan refused by the guard",
    reasonOf(markedAgain) === "LOAN_ALREADY_RETURNED",
    `again=${JSON.stringify(markedAgain)}`,
  );

  const renewRepository = new MemoryLoanRepository(new MemoryStore());
  await renewRepository.add(loan("l1", bookId));
  const stale = await renewRepository.renew("l1", "2026-10-20T10:00:00.000Z", "2026-11-03T10:00:00.000Z");
  check(
    "loan renew with a stale due date aborted by the guard",
    !stale.ok && stale.error.code === "ABORTED" && stale.error.reason === "LOAN_CHANGED_CONCURRENTLY",
    `renew=${JSON.stringify(stale)}`,
  );

  const withdrawRepository = new MemoryBookRepository(new MemoryStore());
  await withdrawRepository.add({ id: bookId, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" });
  const withdrawn = await withdrawRepository.markWithdrawn(bookId);
  const withdrawnAgain = await withdrawRepository.markWithdrawn(bookId);
  check(
    "book withdraw of a withdrawn book refused by the guard",
    withdrawn.ok && withdrawn.value.status === "WITHDRAWN" && reasonOf(withdrawnAgain) === "BOOK_ALREADY_WITHDRAWN",
    `first=${JSON.stringify(withdrawn)} again=${JSON.stringify(withdrawnAgain)}`,
  );

  const bookEventStore = new MemoryStore();
  const bookEventRepository = new MemoryBookEventRepository(bookEventStore);
  const bookEventQueries = new MemoryBookEventQueries(bookEventStore);
  const bookOccurredAt = "2026-10-20T10:00:00.000Z";
  await bookEventRepository.add({ id: "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e01", bookId, kind: "CREATED", occurredAt: bookOccurredAt });
  await bookEventRepository.add({ id: "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e02", bookId, kind: "WITHDRAWN", occurredAt: bookOccurredAt });
  const bookDesc = kindsOf(await bookEventQueries.listBookEvents({ bookId, ...firstPage("desc") }));
  const bookAsc = kindsOf(await bookEventQueries.listBookEvents({ bookId, ...firstPage("asc") }));
  check(
    "book events in one millisecond reversed by sortDir desc",
    bookDesc === "WITHDRAWN,CREATED" && bookAsc === "CREATED,WITHDRAWN",
    `expected desc=WITHDRAWN,CREATED asc=CREATED,WITHDRAWN got desc=${bookDesc} asc=${bookAsc}`,
  );

  const loanEventStore = new MemoryStore();
  const loanEventRepository = new MemoryLoanEventRepository(loanEventStore);
  const loanEventQueries = new MemoryLoanEventQueries(loanEventStore);
  const loanOccurredAt = "2026-10-20T10:00:00.000Z";
  await loanEventRepository.add({ id: "2d3e4f5a-6b7c-4d8e-9f0a-1b2c3d4e5f01", loanId, kind: "ISSUED", occurredAt: loanOccurredAt });
  await loanEventRepository.add({ id: "2d3e4f5a-6b7c-4d8e-9f0a-1b2c3d4e5f02", loanId, kind: "RETURNED", occurredAt: loanOccurredAt });
  const loanDesc = kindsOf(await loanEventQueries.listLoanEvents({ loanId, ...firstPage("desc") }));
  const loanAsc = kindsOf(await loanEventQueries.listLoanEvents({ loanId, ...firstPage("asc") }));
  check(
    "loan events in one millisecond reversed by sortDir desc",
    loanDesc === "RETURNED,ISSUED" && loanAsc === "ISSUED,RETURNED",
    `expected desc=RETURNED,ISSUED asc=ISSUED,RETURNED got desc=${loanDesc} asc=${loanAsc}`,
  );
}

async function main(): Promise<void> {
  tableCases();
  await transactionCases();
  await pipelineCases();
  await adapterCases();

  if (performed === TOTAL_CASES && passed === performed) {
    console.log(`MACHINERY PASSED ${passed}/${TOTAL_CASES}`);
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
