import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { AppErrors } from "../../../../shared/kernel/app-error";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { err, ok } from "../../../../shared/kernel/app-result";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import type { Loan } from "../../domain/loan.entity";
import { loanNormalizer } from "../../domain/loan.normalizer";
import { CreateLoanCommandSchema } from "./create-loan.command";
import type { CreateLoanCommand } from "./create-loan.command";
import type { CreatedLoanOutcome } from "./loan.outcome";
import type { LoanBookPortQuery } from "../ports/loan-book.port-query";
import { LOAN_BOOK_PORT_QUERY } from "../ports/loan-book.port-query";
import { LOAN_ERROR_DOMAIN, LOAN_ERROR_REASONS, LOAN_INVALID_INPUT } from "../constants/loan.constant-error-codes";
import type { LoanPortMutation } from "../ports/loan.port-mutation";
import { LOAN_PORT_MUTATION } from "../ports/loan.port-mutation";
import type { LoanPortQuery } from "../ports/loan.port-query";
import { LOAN_PORT_QUERY } from "../ports/loan.port-query";

type CreateLoanCtx = { command: CreateLoanCommand };
type AddedLoanCtx = CreateLoanCtx & { loan: Loan };

@Injectable()
export class CreateLoanCommandHandler {
  constructor(
    @Inject(LOAN_BOOK_PORT_QUERY) private readonly loanBookPortQuery: LoanBookPortQuery,
    @Inject(LOAN_PORT_QUERY) private readonly loanPortQuery: LoanPortQuery,
    @Inject(LOAN_PORT_MUTATION) private readonly loanPortMutation: LoanPortMutation,
  ) {}

  async execute(command: CreateLoanCommand): AppResult<CreatedLoanOutcome> {
    return Pipeline.start<CreateLoanCtx>()
      .normalize((ctx) => this.normalizeCommand(ctx))
      .validate((ctx) => checkSchema(CreateLoanCommandSchema, ctx.command, LOAN_INVALID_INPUT))
      .step((ctx) => this.ensureBookExists(ctx))
      .step((ctx) => this.ensureBookFree(ctx))
      .step((ctx) => this.addLoan(ctx))
      .map((ctx) => this.toOutcome(ctx))
      .run({ command });
  }

  private normalizeCommand(ctx: CreateLoanCtx): CreateLoanCtx {
    return {
      ...ctx,
      command: {
        ...ctx.command,
        bookId: loanNormalizer.bookId(ctx.command.bookId),
        memberId: loanNormalizer.memberId(ctx.command.memberId),
      },
    };
  }

  private async ensureBookExists(ctx: CreateLoanCtx): AppResult<CreateLoanCtx> {
    const exists = await this.loanBookPortQuery.existsById(ctx.command.bookId);
    return exists
      ? ok(ctx)
      : err(
          AppErrors.notFound(`book ${ctx.command.bookId} not found`, {
            reason: LOAN_ERROR_REASONS.BOOK_NOT_FOUND,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }

  private async ensureBookFree(ctx: CreateLoanCtx): AppResult<CreateLoanCtx> {
    const loaned = await this.loanPortQuery.existsByBookId(ctx.command.bookId);
    return loaned
      ? err(
          AppErrors.failedPrecondition(`book ${ctx.command.bookId} is already loaned`, {
            reason: LOAN_ERROR_REASONS.BOOK_ALREADY_LOANED,
            domain: LOAN_ERROR_DOMAIN,
          }),
        )
      : ok(ctx);
  }

  private async addLoan(ctx: CreateLoanCtx): AppResult<AddedLoanCtx> {
    const loan = await this.loanPortMutation.add({
      id: randomUUID(),
      bookId: ctx.command.bookId,
      memberId: ctx.command.memberId,
      issuedAt: new Date().toISOString(),
    });
    return ok({ ...ctx, loan });
  }

  private toOutcome(ctx: AddedLoanCtx): CreatedLoanOutcome {
    return { id: ctx.loan.id, bookId: ctx.loan.bookId, memberId: ctx.loan.memberId, issuedAt: ctx.loan.issuedAt };
  }
}
