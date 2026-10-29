import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { AppErrors, err, ok, Pipeline, checkSchema, OPERATION_KEYS, TRANSACTION } from "@packages/core";
import type { AppResult, OperationKeys, Transaction } from "@packages/core";
import { loanNormalizer } from "../../domain/loan.normalizer";
import { RenewLoanCommandSchema } from "./renew-loan.command";
import type { RenewLoanCommand } from "./renew-loan.command";
import type { RenewLoanContext, TakenLoanContext, RenewedLoanContext, AddedLoanEventContext } from "./renew-loan.context";
import type { LoanOutcome } from "./loan.outcome";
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
export class RenewLoanCommandHandler {
  constructor(
    @Inject(LOAN_CONFIG) private readonly config: LoanConfig,
    @Inject(TRANSACTION) private readonly transaction: Transaction,
    @Inject(OPERATION_KEYS) private readonly operationKeys: OperationKeys,
    @Inject(LOAN_QUERIES) private readonly loanQueries: LoanQueries,
    @Inject(LOAN_REPOSITORY) private readonly loanRepository: LoanRepository,
    @Inject(LOAN_EVENT_REPOSITORY) private readonly loanEventRepository: LoanEventRepository,
  ) {}

  async execute(command: RenewLoanCommand): AppResult<LoanOutcome> {
    return Pipeline.command<RenewLoanContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeCommand(ctx))
        .validate((ctx) => checkSchema(RenewLoanCommandSchema, ctx.command, LOAN_INVALID_INPUT)))
      .transact(this.transaction, (p) => p
        .claim(this.operationKeys, LOAN_OPERATIONS.RENEW_LOAN, (ctx) => ctx.command.operationKey)
        .load((ctx) => this.takeLoan(ctx))
        .ensure((ctx) => this.ensureActive(ctx))
        .ensure((ctx) => this.ensureDueAtMatches(ctx))
        .write((ctx) => this.renewLoan(ctx))
        .write((ctx) => this.addLoanEvent(ctx)))
      .map((ctx) => this.toOutcome(ctx))
      .run({ command });
  }

  private normalizeCommand(ctx: RenewLoanContext): RenewLoanContext {
    return { ...ctx, command: { ...ctx.command, id: loanNormalizer.id(ctx.command.id) } };
  }

  private async takeLoan(ctx: RenewLoanContext): AppResult<TakenLoanContext> {
    const current = await this.loanQueries.getLoan({ id: ctx.command.id });
    return current
      ? ok({ ...ctx, current })
      : err(
          AppErrors.notFound(`loan ${ctx.command.id} not found`, {
            reason: LOAN_ERROR_REASONS.LOAN_NOT_FOUND,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }

  private async ensureActive(ctx: TakenLoanContext): AppResult<void> {
    return ctx.current.status === "ACTIVE"
      ? ok(undefined)
      : err(
          AppErrors.failedPrecondition(`loan ${ctx.current.id} is already returned`, {
            reason: LOAN_ERROR_REASONS.LOAN_ALREADY_RETURNED,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }

  private async ensureDueAtMatches(ctx: TakenLoanContext): AppResult<void> {
    return ctx.current.dueAt === ctx.command.currentDueAt
      ? ok(undefined)
      : err(
          AppErrors.failedPrecondition(`loan ${ctx.current.id} is not due at ${ctx.command.currentDueAt}`, {
            reason: LOAN_ERROR_REASONS.LOAN_DUE_DATE_MISMATCH,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }

  private async renewLoan(ctx: TakenLoanContext): AppResult<RenewedLoanContext> {
    const dueAt = new Date(Date.parse(ctx.current.dueAt) + this.config.period.durationMs).toISOString();
    const renewed = await this.loanRepository.renew(ctx.current.id, ctx.command.currentDueAt, dueAt);
    return renewed.ok ? ok({ ...ctx, loan: renewed.value }) : renewed;
  }

  private async addLoanEvent(ctx: RenewedLoanContext): AppResult<AddedLoanEventContext> {
    const added = await this.loanEventRepository.add({
      id: randomUUID(),
      loanId: ctx.loan.id,
      kind: "RENEWED",
      occurredAt: new Date().toISOString(),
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
