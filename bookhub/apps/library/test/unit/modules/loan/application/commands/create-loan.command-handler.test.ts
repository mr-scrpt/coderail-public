import "reflect-metadata";
import { beforeEach, expect, it } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";
import { ok } from "@packages/core";
import type { OperationKeys, Transaction } from "@packages/core";
import { CreateLoanCommandHandler } from "@apps/library/modules/loan/application/commands/create-loan.command-handler";
import type { LoanConfig } from "@apps/library/modules/loan/application/config/loan.config-token";
import { LOAN_PERIOD } from "@apps/library/modules/loan/application/constants/loan.constant-tuning";
import type { LoanBookQueries } from "@apps/library/modules/loan/application/ports/loan-book.queries";
import type { LoanQueries } from "@apps/library/modules/loan/application/ports/loan.queries";
import type { LoanRepository } from "@apps/library/modules/loan/application/ports/loan.repository";
import type { LoanEventRepository } from "@apps/library/modules/loan/application/ports/loan-event.repository";

const LOAN_ID = "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02";
const OPERATION_KEY = "9a7c2e4b-3d1f-4a6e-8b5c-1e2d3f4a5b6c";
const BOOK_ID = "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01";
const COMMAND = { id: LOAN_ID, bookId: BOOK_ID, memberId: "member-1", operationKey: OPERATION_KEY };

let loanBookQueries: MockProxy<LoanBookQueries>;
let loanQueries: MockProxy<LoanQueries>;
let transaction: MockProxy<Transaction>;
let operationKeys: MockProxy<OperationKeys>;
let loanRepository: MockProxy<LoanRepository>;
let loanEventRepository: MockProxy<LoanEventRepository>;
const CONFIG: LoanConfig = { period: { durationMs: LOAN_PERIOD.durationMs } };

let handler: CreateLoanCommandHandler;

beforeEach(() => {
  loanBookQueries = mock<LoanBookQueries>();
  loanBookQueries.existsById.mockResolvedValue(true);
  loanBookQueries.existsAvailableById.mockResolvedValue(true);
  loanQueries = mock<LoanQueries>();
  loanQueries.existsById.mockResolvedValue(false);
  loanQueries.existsActiveByBookId.mockResolvedValue(false);
  transaction = mock<Transaction>();
  transaction.write.mockImplementation((work) => work());
  transaction.read.mockImplementation((work) => work());
  operationKeys = mock<OperationKeys>();
  operationKeys.claim.mockResolvedValue(ok({ kind: "claimed" }));
  operationKeys.complete.mockResolvedValue(ok(undefined));
  loanRepository = mock<LoanRepository>();
  loanRepository.add.mockImplementation(async (loan) => ok(loan));
  loanEventRepository = mock<LoanEventRepository>();
  loanEventRepository.add.mockImplementation(async (loanEvent) => ok(loanEvent));
  handler = new CreateLoanCommandHandler(CONFIG, transaction, operationKeys, loanBookQueries, loanQueries, loanRepository, loanEventRepository);
});

function expectNoTransaction(): void {
  expect(transaction.write).not.toHaveBeenCalled();
  expect(transaction.read).not.toHaveBeenCalled();
  expect(loanRepository.add).not.toHaveBeenCalled();
  expect(loanEventRepository.add).not.toHaveBeenCalled();
}

function expectNoWrite(): void {
  expect(transaction.write).toHaveBeenCalledTimes(1);
  expect(transaction.read).not.toHaveBeenCalled();
  expect(loanRepository.add).not.toHaveBeenCalled();
  expect(loanEventRepository.add).not.toHaveBeenCalled();
}

it("create loan writes an active loan due one loan period after issue and its ISSUED event", async () => {
  const created = await handler.execute({ id: ` ${LOAN_ID.toUpperCase()}`, bookId: `${BOOK_ID.toUpperCase()} `, memberId: " member-1 ", operationKey: OPERATION_KEY });

  expect(created.ok).toBe(true);
  const loan = created.ok ? created.value : undefined;
  expect(loan).toMatchObject({ id: LOAN_ID, bookId: BOOK_ID, memberId: "member-1", status: "ACTIVE" });
  expect(Date.parse(loan?.dueAt ?? "") - Date.parse(loan?.issuedAt ?? "")).toBe(CONFIG.period.durationMs);
  expect(transaction.write).toHaveBeenCalledTimes(1);
  expect(transaction.read).not.toHaveBeenCalled();
  expect(loanRepository.add).toHaveBeenCalledWith(loan);
  expect(loanEventRepository.add).toHaveBeenCalledWith(
    expect.objectContaining({ loanId: LOAN_ID, kind: "ISSUED", occurredAt: loan?.issuedAt }),
  );
  expect(operationKeys.complete).toHaveBeenCalledWith(expect.objectContaining({ operation: "create-loan", key: OPERATION_KEY }), loan);
});

it.each([
  ["id", { ...COMMAND, id: "not-a-uuid" }],
  ["bookId", { ...COMMAND, bookId: "book-1" }],
  ["memberId", { ...COMMAND, memberId: "  " }],
])("create loan with a bad %s refused before any check", async (field, command) => {
  const created = await handler.execute(command);

  expect(created).toEqual({
    ok: false,
    error: expect.objectContaining({
      code: "VALIDATION_FAILED",
      reason: "LOAN_INVALID",
      domain: "loan",
      fieldViolations: [expect.objectContaining({ field })],
    }),
  });
  expect(loanQueries.existsById).not.toHaveBeenCalled();
  expectNoTransaction();
});

it("create loan with a taken id refused as already existing", async () => {
  loanQueries.existsById.mockResolvedValue(true);

  const created = await handler.execute(COMMAND);

  expect(created).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "ALREADY_EXISTS", reason: "LOAN_ALREADY_EXISTS", domain: "loan" }),
  });
  expectNoWrite();
});

it("create loan of a missing book refused as not found", async () => {
  loanBookQueries.existsById.mockResolvedValue(false);

  const created = await handler.execute(COMMAND);

  expect(created).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "NOT_FOUND", reason: "BOOK_NOT_FOUND", domain: "loan" }),
  });
  expectNoWrite();
});

it("create loan of a withdrawn book refused by the precondition", async () => {
  loanBookQueries.existsAvailableById.mockResolvedValue(false);

  const created = await handler.execute(COMMAND);

  expect(created).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "FAILED_PRECONDITION", reason: "BOOK_WITHDRAWN", domain: "loan" }),
  });
  expectNoWrite();
});

it("create loan of a loaned book refused by the precondition", async () => {
  loanQueries.existsActiveByBookId.mockResolvedValue(true);

  const created = await handler.execute(COMMAND);

  expect(created).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "FAILED_PRECONDITION", reason: "BOOK_ALREADY_LOANED", domain: "loan" }),
  });
  expectNoWrite();
});

it("create loan repeated with the same operation key returns the saved outcome without writing", async () => {
  const saved = {
    id: LOAN_ID,
    bookId: BOOK_ID,
    memberId: "member-1",
    status: "ACTIVE",
    issuedAt: "2026-10-19T10:00:00.000Z",
    dueAt: "2026-11-02T10:00:00.000Z",
  };
  operationKeys.claim.mockResolvedValue(ok({ kind: "replayed", outcome: saved }));

  const created = await handler.execute(COMMAND);

  expect(created).toEqual({ ok: true, value: saved });
  expect(loanQueries.existsById).not.toHaveBeenCalled();
  expect(operationKeys.complete).not.toHaveBeenCalled();
  expectNoWrite();
});
