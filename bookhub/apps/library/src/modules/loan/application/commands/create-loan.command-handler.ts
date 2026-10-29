import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { AppErrors, err, ok, Pipeline, checkSchema, OPERATION_KEYS, TRANSACTION } from "@packages/core";
import type { AppResult, OperationKeys, Transaction } from "@packages/core";
import { loanNormalizer } from "../../domain/loan.normalizer";
import { CreateLoanCommandSchema } from "./create-loan.command";
import type { CreateLoanCommand } from "./create-loan.command";
import type { CreateLoanContext, AddedLoanContext, AddedLoanEventContext } from "./create-loan.context";
import type { LoanOutcome } from "./loan.outcome";
import type { LoanBookQueries } from "../ports/loan-book.queries";
import { LOAN_BOOK_QUERIES } from "../ports/loan-book.queries";
import { LOAN_ERROR_DOMAIN, LOAN_ERROR_REASONS, LOAN_INVALID_INPUT } from "../constants/loan.constant-error-codes";
import { LOAN_OPERATIONS } from "../constants/loan.constant-operations";
import { LOAN_CONFIG } from "../config/loan.config-token";
import type { LoanConfig } from "../config/loan.config-token";
import type { LoanRepository } from "../ports/loan.repository";
import { LOAN_REPOSITORY } from "../ports/loan.repository";
import type { LoanEventRepository } from "../ports/loan-event.repository";
import { LOAN_EVENT_REPOSITORY } from "../ports/loan-event.repository";
import type { LoanQueries } from "../ports/loan.queries";
import { LOAN_QUERIES } from "../ports/loan.queries";

@Injectable()
export class CreateLoanCommandHandler {
  constructor(
    @Inject(LOAN_CONFIG) private readonly config: LoanConfig,
    @Inject(TRANSACTION) private readonly transaction: Transaction,
    @Inject(OPERATION_KEYS) private readonly operationKeys: OperationKeys,
    @Inject(LOAN_BOOK_QUERIES) private readonly loanBookQueries: LoanBookQueries,
    @Inject(LOAN_QUERIES) private readonly loanQueries: LoanQueries,
    @Inject(LOAN_REPOSITORY) private readonly loanRepository: LoanRepository,
    @Inject(LOAN_EVENT_REPOSITORY) private readonly loanEventRepository: LoanEventRepository,
  ) {}

  async execute(command: CreateLoanCommand): AppResult<LoanOutcome> {
    return Pipeline.command<CreateLoanContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeCommand(ctx))
        .validate((ctx) => checkSchema(CreateLoanCommandSchema, ctx.command, LOAN_INVALID_INPUT)))
      .transact(this.transaction, (p) => p
        .claim(this.operationKeys, LOAN_OPERATIONS.CREATE_LOAN, (ctx) => ctx.command.operationKey)
        .ensure((ctx) => this.ensureLoanAbsent(ctx))
        .ensure((ctx) => this.ensureBookExists(ctx))
        .ensure((ctx) => this.ensureBookAvailable(ctx))
        .ensure((ctx) => this.ensureBookFree(ctx))
        .write((ctx) => this.addLoan(ctx))
        .write((ctx) => this.addLoanEvent(ctx)))
      .map((ctx) => this.toOutcome(ctx))
      .run({ command });
  }

  private normalizeCommand(ctx: CreateLoanContext): CreateLoanContext {
    return {
      ...ctx,
      command: {
        ...ctx.command,
        id: loanNormalizer.id(ctx.command.id),
        bookId: loanNormalizer.bookId(ctx.command.bookId),
        memberId: loanNormalizer.memberId(ctx.command.memberId),
      },
    };
  }

  private async ensureLoanAbsent(ctx: CreateLoanContext): AppResult<void> {
    const exists = await this.loanQueries.existsById(ctx.command.id);
    return exists
      ? err(
          AppErrors.alreadyExists(`loan ${ctx.command.id} already exists`, {
            reason: LOAN_ERROR_REASONS.LOAN_ALREADY_EXISTS,
            domain: LOAN_ERROR_DOMAIN,
          }),
        )
      : ok(undefined);
  }

  private async ensureBookExists(ctx: CreateLoanContext): AppResult<void> {
    const exists = await this.loanBookQueries.existsById(ctx.command.bookId);
    return exists
      ? ok(undefined)
      : err(
          AppErrors.notFound(`book ${ctx.command.bookId} not found`, {
            reason: LOAN_ERROR_REASONS.BOOK_NOT_FOUND,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }

  private async ensureBookAvailable(ctx: CreateLoanContext): AppResult<void> {
    const available = await this.loanBookQueries.existsAvailableById(ctx.command.bookId);
    return available
      ? ok(undefined)
      : err(
          AppErrors.failedPrecondition(`book ${ctx.command.bookId} is withdrawn`, {
            reason: LOAN_ERROR_REASONS.BOOK_WITHDRAWN,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }

  private async ensureBookFree(ctx: CreateLoanContext): AppResult<void> {
    const loaned = await this.loanQueries.existsActiveByBookId(ctx.command.bookId);
    return loaned
      ? err(
          AppErrors.failedPrecondition(`book ${ctx.command.bookId} is already loaned`, {
            reason: LOAN_ERROR_REASONS.BOOK_ALREADY_LOANED,
            domain: LOAN_ERROR_DOMAIN,
          }),
        )
      : ok(undefined);
  }

  private async addLoan(ctx: CreateLoanContext): AppResult<AddedLoanContext> {
    const issuedAt = new Date().toISOString();
    const added = await this.loanRepository.add({
      id: ctx.command.id,
      bookId: ctx.command.bookId,
      memberId: ctx.command.memberId,
      status: "ACTIVE",
      issuedAt,
      dueAt: new Date(Date.parse(issuedAt) + this.config.period.durationMs).toISOString(),
    });
    return added.ok ? ok({ ...ctx, loan: added.value }) : added;
  }

  private async addLoanEvent(ctx: AddedLoanContext): AppResult<AddedLoanEventContext> {
    const added = await this.loanEventRepository.add({
      id: randomUUID(),
      loanId: ctx.loan.id,
      kind: "ISSUED",
      occurredAt: ctx.loan.issuedAt,
    });
    return added.ok ? ok({ ...ctx, loanEvent: added.value }) : added;
  }

  private toOutcome(ctx: AddedLoanEventContext): LoanOutcome {
    return {
      id: ctx.loan.id,
      bookId: ctx.loan.bookId,
      memberId: ctx.loan.memberId,
      status: ctx.loan.status,
      issuedAt: ctx.loan.issuedAt,
      dueAt: ctx.loan.dueAt,
    };
  }
}
