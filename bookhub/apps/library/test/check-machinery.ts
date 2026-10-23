import "reflect-metadata";
import type { Result, SortDirection } from "@project/core";
import { PROJECT } from "@project/identity";
import { MemoryStore } from "@project/persistence-memory";
import type { MemoryPersistenceOptions } from "@project/persistence-memory";
import { MemoryBookRepository } from "../src/modules/book/infrastructure/persistence/repositories/memory-book.repository";
import { MemoryLoanRepository } from "../src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository";
import { MemoryBookEventRepository } from "../src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository";
import { MemoryBookEventQueries } from "../src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries";
import { MemoryLoanEventRepository } from "../src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository";
import { MemoryLoanEventQueries } from "../src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries";
import type { Loan } from "../src/modules/loan/domain/loan.entity";

const TOTAL_CASES = 9;

const MACHINERY_OPTIONS: MemoryPersistenceOptions = { errorDomain: PROJECT.name };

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

function reasonOf(result: Result<unknown>): string {
  return result.ok ? "ok" : result.error.reason;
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

async function adapterCases(): Promise<void> {
  const bookRepository = new MemoryBookRepository(new MemoryStore(MACHINERY_OPTIONS));
  const bookId = "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01";
  const firstBook = await bookRepository.add({ id: bookId, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" });
  const sameBook = await bookRepository.add({ id: bookId, title: "Ubik", author: "Philip K. Dick", status: "AVAILABLE" });
  check(
    "book same id refused by the declared key",
    firstBook.ok && reasonOf(sameBook) === "BOOK_ALREADY_EXISTS",
    `first=${reasonOf(firstBook)} same=${reasonOf(sameBook)}`,
  );

  const loanStore = new MemoryStore(MACHINERY_OPTIONS);
  const loanRepository = new MemoryLoanRepository(loanStore);
  const loanId = "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02";
  const firstLoan = await loanRepository.add(loan(loanId, bookId));
  const sameLoan = await loanRepository.add(loan(loanId, "9e8d7c6b-5a49-4382-a1b0-c9d8e7f6a503"));
  check(
    "loan same id refused by the declared key",
    firstLoan.ok && reasonOf(sameLoan) === "LOAN_ALREADY_EXISTS",
    `first=${reasonOf(firstLoan)} same=${reasonOf(sameLoan)}`,
  );

  const activeRepository = new MemoryLoanRepository(new MemoryStore(MACHINERY_OPTIONS));
  const firstActive = await activeRepository.add(loan("l1", bookId));
  const secondActive = await activeRepository.add(loan("l2", bookId));
  check(
    "loan second active loan of a book refused by the declared key",
    firstActive.ok && reasonOf(secondActive) === "BOOK_ALREADY_LOANED",
    `first=${reasonOf(firstActive)} second=${reasonOf(secondActive)}`,
  );

  const returnRepository = new MemoryLoanRepository(new MemoryStore(MACHINERY_OPTIONS));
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

  const renewRepository = new MemoryLoanRepository(new MemoryStore(MACHINERY_OPTIONS));
  await renewRepository.add(loan("l1", bookId));
  const stale = await renewRepository.renew("l1", "2026-10-20T10:00:00.000Z", "2026-11-03T10:00:00.000Z");
  check(
    "loan renew with a stale due date aborted by the guard",
    !stale.ok && stale.error.code === "ABORTED" && stale.error.reason === "LOAN_CHANGED_CONCURRENTLY",
    `renew=${JSON.stringify(stale)}`,
  );

  const withdrawRepository = new MemoryBookRepository(new MemoryStore(MACHINERY_OPTIONS));
  await withdrawRepository.add({ id: bookId, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" });
  const withdrawn = await withdrawRepository.markWithdrawn(bookId);
  const withdrawnAgain = await withdrawRepository.markWithdrawn(bookId);
  check(
    "book withdraw of a withdrawn book refused by the guard",
    withdrawn.ok && withdrawn.value.status === "WITHDRAWN" && reasonOf(withdrawnAgain) === "BOOK_ALREADY_WITHDRAWN",
    `first=${JSON.stringify(withdrawn)} again=${JSON.stringify(withdrawnAgain)}`,
  );

  const bookEventStore = new MemoryStore(MACHINERY_OPTIONS);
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

  const loanEventStore = new MemoryStore(MACHINERY_OPTIONS);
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
