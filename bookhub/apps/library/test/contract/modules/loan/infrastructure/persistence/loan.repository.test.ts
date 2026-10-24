import { expect, it } from "vitest";
import type { Loan } from "@apps/library/modules/loan/domain/loan.entity";
import { createPersistence } from "../../../../support/persistence-variant";

const BOOK_ID = "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01";
const OTHER_BOOK_ID = "9e8d7c6b-5a49-4382-a1b0-c9d8e7f6a503";
const LOAN_ID = "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02";
const NEXT_LOAN_ID = "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d03";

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

it("loan same id refused by the declared key", async () => {
  const { loanRepository } = await createPersistence();

  const first = await loanRepository.add(loan(LOAN_ID, BOOK_ID));
  const same = await loanRepository.add(loan(LOAN_ID, OTHER_BOOK_ID));

  expect(first.ok).toBe(true);
  expect(same.ok ? undefined : same.error.reason).toBe("LOAN_ALREADY_EXISTS");
});

it("loan second active loan of a book refused by the declared key", async () => {
  const { loanRepository } = await createPersistence();

  const first = await loanRepository.add(loan(LOAN_ID, BOOK_ID));
  const second = await loanRepository.add(loan(NEXT_LOAN_ID, BOOK_ID));

  expect(first.ok).toBe(true);
  expect(second.ok ? undefined : second.error.reason).toBe("BOOK_ALREADY_LOANED");
});

it("loan returned frees the book for a new loan", async () => {
  const { loanRepository } = await createPersistence();
  await loanRepository.add(loan(LOAN_ID, BOOK_ID));

  const marked = await loanRepository.markReturned(LOAN_ID);
  const next = await loanRepository.add(loan(NEXT_LOAN_ID, BOOK_ID));

  expect(marked.ok ? marked.value.status : marked.error.reason).toBe("RETURNED");
  expect(next.ok).toBe(true);
});

it("loan return of a returned loan refused by the guard", async () => {
  const { loanRepository } = await createPersistence();
  await loanRepository.add(loan(LOAN_ID, BOOK_ID));
  await loanRepository.markReturned(LOAN_ID);

  const again = await loanRepository.markReturned(LOAN_ID);

  expect(again.ok ? undefined : again.error.reason).toBe("LOAN_ALREADY_RETURNED");
});

it("loan renew with a stale due date aborted by the guard", async () => {
  const { loanRepository } = await createPersistence();
  await loanRepository.add(loan(LOAN_ID, BOOK_ID));

  const stale = await loanRepository.renew(LOAN_ID, "2026-10-20T10:00:00.000Z", "2026-11-03T10:00:00.000Z");

  expect(stale.ok).toBe(false);
  expect(stale.ok ? undefined : { code: stale.error.code, reason: stale.error.reason }).toEqual({
    code: "ABORTED",
    reason: "LOAN_CHANGED_CONCURRENTLY",
  });
});
