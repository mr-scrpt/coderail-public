import "reflect-metadata";
import { beforeEach, expect, it } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";
import { ok } from "@packages/core";
import type { OperationKeys, Transaction } from "@packages/core";
import type { LoanConfig } from "@apps/library/modules/loan/application/config/loan.config-token";
import { LOAN_PERIOD } from "@apps/library/modules/loan/application/constants/loan.constant-tuning";
import { RenewLoanCommandHandler } from "@apps/library/modules/loan/application/commands/renew-loan.command-handler";
import type { LoanQueries } from "@apps/library/modules/loan/application/ports/loan.queries";
import type { LoanRepository } from "@apps/library/modules/loan/application/ports/loan.repository";
import type { LoanEventRepository } from "@apps/library/modules/loan/application/ports/loan-event.repository";
import type { LoanView } from "@apps/library/modules/loan/application/queries/loan.view";

const LOAN_ID = "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02";
const OPERATION_KEY = "9a7c2e4b-3d1f-4a6e-8b5c-1e2d3f4a5b6c";
const DUE_AT = "2026-11-02T10:00:00.000Z";
const RENEWED_DUE_AT = "2026-11-16T10:00:00.000Z";
const ACTIVE_LOAN: LoanView = {
  id: LOAN_ID,
  bookId: "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01",
  memberId: "member-1",
  status: "ACTIVE",
  issuedAt: "2026-10-19T10:00:00.000Z",
  dueAt: DUE_AT,
};

let loanQueries: MockProxy<LoanQueries>;
let transaction: MockProxy<Transaction>;
let operationKeys: MockProxy<OperationKeys>;
let loanRepository: MockProxy<LoanRepository>;
let loanEventRepository: MockProxy<LoanEventRepository>;
const CONFIG: LoanConfig = { period: { durationMs: LOAN_PERIOD.durationMs } };

let handler: RenewLoanCommandHandler;

beforeEach(() => {
  loanQueries = mock<LoanQueries>();
  loanQueries.getLoan.mockResolvedValue(ACTIVE_LOAN);
  transaction = mock<Transaction>();
  transaction.write.mockImplementation((work) => work());
  transaction.read.mockImplementation((work) => work());
  operationKeys = mock<OperationKeys>();
  operationKeys.claim.mockResolvedValue(ok({ kind: "claimed" }));
  operationKeys.complete.mockResolvedValue(ok(undefined));
  loanRepository = mock<LoanRepository>();
  loanRepository.renew.mockImplementation(async (id, _currentDueAt, dueAt) => ok({ ...ACTIVE_LOAN, id, dueAt }));
  loanEventRepository = mock<LoanEventRepository>();
  loanEventRepository.add.mockImplementation(async (loanEvent) => ok(loanEvent));
  handler = new RenewLoanCommandHandler(CONFIG, transaction, operationKeys, loanQueries, loanRepository, loanEventRepository);
});

function expectNoTransaction(): void {
  expect(transaction.write).not.toHaveBeenCalled();
  expect(transaction.read).not.toHaveBeenCalled();
  expect(loanRepository.renew).not.toHaveBeenCalled();
  expect(loanEventRepository.add).not.toHaveBeenCalled();
}

function expectNoWrite(): void {
  expect(transaction.write).toHaveBeenCalledTimes(1);
  expect(transaction.read).not.toHaveBeenCalled();
  expect(loanRepository.renew).not.toHaveBeenCalled();
  expect(loanEventRepository.add).not.toHaveBeenCalled();
}

it("renew loan moves the due date one loan period forward under the current due date and writes its RENEWED event", async () => {
  const renewed = await handler.execute({ id: ` ${LOAN_ID.toUpperCase()}`, currentDueAt: DUE_AT, operationKey: OPERATION_KEY });

  expect(renewed).toEqual({ ok: true, value: { ...ACTIVE_LOAN, dueAt: RENEWED_DUE_AT } });
  expect(loanQueries.getLoan).toHaveBeenCalledWith({ id: LOAN_ID });
  expect(transaction.write).toHaveBeenCalledTimes(1);
  expect(transaction.read).not.toHaveBeenCalled();
  expect(loanRepository.renew).toHaveBeenCalledWith(LOAN_ID, DUE_AT, RENEWED_DUE_AT);
  expect(loanEventRepository.add).toHaveBeenCalledWith(expect.objectContaining({ loanId: LOAN_ID, kind: "RENEWED" }));
  expect(operationKeys.complete).toHaveBeenCalledWith(
    expect.objectContaining({ operation: "renew-loan", key: OPERATION_KEY }),
    { ...ACTIVE_LOAN, dueAt: RENEWED_DUE_AT },
  );
});

it.each([
  ["id", { id: "not-a-uuid", currentDueAt: DUE_AT, operationKey: OPERATION_KEY }],
  ["currentDueAt", { id: LOAN_ID, currentDueAt: "2026-11-02T10:00:00Z", operationKey: OPERATION_KEY }],
])("renew loan with a bad %s refused before reading", async (field, command) => {
  const renewed = await handler.execute(command);

  expect(renewed).toEqual({
    ok: false,
    error: expect.objectContaining({
      code: "VALIDATION_FAILED",
      reason: "LOAN_INVALID",
      domain: "loan",
      fieldViolations: [expect.objectContaining({ field })],
    }),
  });
  expect(loanQueries.getLoan).not.toHaveBeenCalled();
  expectNoTransaction();
});

it("renew loan of a missing loan refused as not found", async () => {
  loanQueries.getLoan.mockResolvedValue(undefined);

  const renewed = await handler.execute({ id: LOAN_ID, currentDueAt: DUE_AT, operationKey: OPERATION_KEY });

  expect(renewed).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "NOT_FOUND", reason: "LOAN_NOT_FOUND", domain: "loan" }),
  });
  expectNoWrite();
});

it("renew loan of a returned loan refused by the precondition", async () => {
  loanQueries.getLoan.mockResolvedValue({ ...ACTIVE_LOAN, status: "RETURNED" });

  const renewed = await handler.execute({ id: LOAN_ID, currentDueAt: DUE_AT, operationKey: OPERATION_KEY });

  expect(renewed).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "FAILED_PRECONDITION", reason: "LOAN_ALREADY_RETURNED", domain: "loan" }),
  });
  expectNoWrite();
});

it("renew loan with another current due date refused by the precondition", async () => {
  const renewed = await handler.execute({ id: LOAN_ID, currentDueAt: "2026-11-03T10:00:00.000Z", operationKey: OPERATION_KEY });

  expect(renewed).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "FAILED_PRECONDITION", reason: "LOAN_DUE_DATE_MISMATCH", domain: "loan" }),
  });
  expectNoWrite();
});

it("renew loan repeated with the same operation key returns the saved outcome without writing", async () => {
  const saved = { ...ACTIVE_LOAN, dueAt: RENEWED_DUE_AT };
  operationKeys.claim.mockResolvedValue(ok({ kind: "replayed", outcome: saved }));

  const renewed = await handler.execute({ id: LOAN_ID, currentDueAt: DUE_AT, operationKey: OPERATION_KEY });

  expect(renewed).toEqual({ ok: true, value: saved });
  expect(loanQueries.getLoan).not.toHaveBeenCalled();
  expect(operationKeys.complete).not.toHaveBeenCalled();
  expectNoWrite();
});
