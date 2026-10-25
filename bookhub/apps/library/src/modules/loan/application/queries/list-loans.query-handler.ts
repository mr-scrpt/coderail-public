import { Inject, Injectable } from "@nestjs/common";
import { ok, Pipeline, checkSchema, TRANSACTION } from "@packages/core";
import type { AppResult, Page, Transaction } from "@packages/core";
import { loanNormalizer } from "../../domain/loan.normalizer";
import { LOAN_INVALID_INPUT } from "../constants/loan.constant-error-codes";
import type { LoanView } from "./loan.view";
import { ListLoansQuerySchema } from "./list-loans.query";
import type { ListLoansQuery } from "./list-loans.query";
import type { ListLoansContext, ListedLoansContext } from "./list-loans.context";
import type { LoanQueries } from "../ports/loan.queries";
import { LOAN_QUERIES } from "../ports/loan.queries";

@Injectable()
export class ListLoansQueryHandler {
  constructor(
    @Inject(TRANSACTION) private readonly transaction: Transaction,
    @Inject(LOAN_QUERIES) private readonly loanQueries: LoanQueries,
  ) {}

  async execute(query: ListLoansQuery): AppResult<Page<LoanView>> {
    return Pipeline.query<ListLoansContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeQuery(ctx))
        .validate((ctx) => checkSchema(ListLoansQuerySchema, ctx.query, LOAN_INVALID_INPUT)))
      .transact(this.transaction, (p) => p.load((ctx) => this.listLoans(ctx)))
      .map((ctx) => this.toPage(ctx))
      .run({ query });
  }

  private normalizeQuery(ctx: ListLoansContext): ListLoansContext {
    return {
      ...ctx,
      query: {
        ...ctx.query,
        bookId: ctx.query.bookId === undefined ? undefined : loanNormalizer.bookId(ctx.query.bookId),
        memberId: ctx.query.memberId === undefined ? undefined : loanNormalizer.memberId(ctx.query.memberId),
      },
    };
  }

  private async listLoans(ctx: ListLoansContext): AppResult<ListedLoansContext> {
    const result = await this.loanQueries.listLoans(ctx.query);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
  }

  private toPage(ctx: ListedLoansContext): Page<LoanView> {
    return ctx.page;
  }
}
