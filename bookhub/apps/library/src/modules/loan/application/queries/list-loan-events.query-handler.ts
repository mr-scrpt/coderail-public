import { Inject, Injectable } from "@nestjs/common";
import { AppErrors, err, ok, Pipeline, checkSchema, TRANSACTION } from "@packages/core";
import type { AppResult, Page, Transaction } from "@packages/core";
import { loanNormalizer } from "../../domain/loan.normalizer";
import { LOAN_ERROR_DOMAIN, LOAN_ERROR_REASONS, LOAN_INVALID_INPUT } from "../constants/loan.constant-error-codes";
import type { LoanEventView } from "./loan-event.view";
import { ListLoanEventsQuerySchema } from "./list-loan-events.query";
import type { ListLoanEventsQuery } from "./list-loan-events.query";
import type { ListLoanEventsContext, ListedLoanEventsContext } from "./list-loan-events.context";
import type { LoanQueries } from "../ports/loan.queries";
import { LOAN_QUERIES } from "../ports/loan.queries";
import type { LoanEventQueries } from "../ports/loan-event.queries";
import { LOAN_EVENT_QUERIES } from "../ports/loan-event.queries";

@Injectable()
export class ListLoanEventsQueryHandler {
  constructor(
    @Inject(TRANSACTION) private readonly transaction: Transaction,
    @Inject(LOAN_QUERIES) private readonly loanQueries: LoanQueries,
    @Inject(LOAN_EVENT_QUERIES) private readonly loanEventQueries: LoanEventQueries,
  ) {}

  async execute(query: ListLoanEventsQuery): AppResult<Page<LoanEventView>> {
    return Pipeline.query<ListLoanEventsContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeQuery(ctx))
        .validate((ctx) => checkSchema(ListLoanEventsQuerySchema, ctx.query, LOAN_INVALID_INPUT)))
      .transact(this.transaction, (p) => p
        .ensure((ctx) => this.ensureLoanExists(ctx))
        .load((ctx) => this.listLoanEvents(ctx)))
      .map((ctx) => this.toPage(ctx))
      .run({ query });
  }

  private normalizeQuery(ctx: ListLoanEventsContext): ListLoanEventsContext {
    return { ...ctx, query: { ...ctx.query, loanId: loanNormalizer.id(ctx.query.loanId) } };
  }

  private async ensureLoanExists(ctx: ListLoanEventsContext): AppResult<void> {
    const exists = await this.loanQueries.existsById(ctx.query.loanId);
    return exists
      ? ok(undefined)
      : err(
          AppErrors.notFound(`loan ${ctx.query.loanId} not found`, {
            reason: LOAN_ERROR_REASONS.LOAN_NOT_FOUND,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }

  private async listLoanEvents(ctx: ListLoanEventsContext): AppResult<ListedLoanEventsContext> {
    const result = await this.loanEventQueries.listLoanEvents(ctx.query);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
  }

  private toPage(ctx: ListedLoanEventsContext): Page<LoanEventView> {
    return ctx.page;
  }
}
