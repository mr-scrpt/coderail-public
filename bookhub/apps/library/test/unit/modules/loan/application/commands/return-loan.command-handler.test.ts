import "reflect-metadata";
import { beforeEach, expect, it } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";
import { ok } from "@project/core";
import type { Transaction } from "@project/core";
import { ReturnLoanCommandHandler } from "../../../../../../src/modules/loan/application/commands/return-loan.command-handler";
import type { LoanQueries } from "../../../../../../src/modules/loan/application/ports/loan.queries";
import type { LoanRepository } from "../../../../../../src/modules/loan/application/ports/loan.repository";
import type { LoanEventRepository } from "../../../../../../src/modules/loan/application/ports/loan-event.repository";
import type { LoanView } from "../../../../../../src/modules/loan/application/queries/loan.view";

const LOAN_ID = "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02";
const ACTIVE_LOAN: LoanView = {
  id: LOAN_ID,
  bookId: "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01",
  memberId: "member-1",
  status: "ACTIVE",
  issuedAt: "2026-10-19T10:00:00.000Z",
  dueAt: "2026-11-02T10:00:00.000Z",
};

let loanQueries: MockProxy<LoanQueries>;
let transaction: MockProxy<Transaction>;
let loanRepository: MockProxy<LoanRepository>;
let loanEventRepository: MockProxy<LoanEventRepository>;
let handler: ReturnLoanCommandHandler;

beforeEach(() => {
  loanQueries = mock<LoanQueries>();
  loanQueries.getLoan.mockResolvedValue(ACTIVE_LOAN);
  transaction = mock<Transaction>();
  transaction.run.mockImplementation((work) => work());
  loanRepository = mock<LoanRepository>();
  loanRepository.markReturned.mockImplementation(async (id) => ok({ ...ACTIVE_LOAN, id, status: "RETURNED" }));
  loanEventRepository = mock<LoanEventRepository>();
  loanEventRepository.add.mockImplementation(async (loanEvent) => ok(loanEvent));
  handler = new ReturnLoanCommandHandler(loanQueries, transaction, loanRepository, loanEventRepository);
});

function expectNoWrite(): void {
  expect(transaction.run).not.toHaveBeenCalled();
  expect(loanRepository.markReturned).not.toHaveBeenCalled();
  expect(loanEventRepository.add).not.toHaveBeenCalled();
}

it("return loan marks the active loan returned and writes its RETURNED event", async () => {
  const returned = await handler.execute({ id: `${LOAN_ID.toUpperCase()} ` });

  expect(returned).toEqual({ ok: true, value: { ...ACTIVE_LOAN, status: "RETURNED" } });
  expect(loanQueries.getLoan).toHaveBeenCalledWith({ id: LOAN_ID });
  expect(transaction.run).toHaveBeenCalledTimes(1);
  expect(loanRepository.markReturned).toHaveBeenCalledWith(LOAN_ID);
  expect(loanEventRepository.add).toHaveBeenCalledWith(expect.objectContaining({ loanId: LOAN_ID, kind: "RETURNED" }));
});

it("return loan with a bad id refused before reading", async () => {
  const returned = await handler.execute({ id: "not-a-uuid" });

  expect(returned).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "VALIDATION_FAILED", reason: "LOAN_INVALID", domain: "loan" }),
  });
  expect(loanQueries.getLoan).not.toHaveBeenCalled();
  expectNoWrite();
});

it("return loan of a missing loan refused as not found", async () => {
  loanQueries.getLoan.mockResolvedValue(undefined);

  const returned = await handler.execute({ id: LOAN_ID });

  expect(returned).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "NOT_FOUND", reason: "LOAN_NOT_FOUND", domain: "loan" }),
  });
  expectNoWrite();
});

it("return loan of a returned loan refused by the precondition", async () => {
  loanQueries.getLoan.mockResolvedValue({ ...ACTIVE_LOAN, status: "RETURNED" });

  const returned = await handler.execute({ id: LOAN_ID });

  expect(returned).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "FAILED_PRECONDITION", reason: "LOAN_ALREADY_RETURNED", domain: "loan" }),
  });
  expectNoWrite();
});
