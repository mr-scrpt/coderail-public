import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { ok } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { loanNormalizer } from "../../domain/loan.normalizer";
import { LOAN_INVALID_INPUT } from "../constants/loan.constant-error-codes";
import type { LoanView } from "./loan.view";
import { ListLoansQuerySchema } from "./list-loans.query";
import type { ListLoansQuery } from "./list-loans.query";
import type { LoanPortQuery } from "../ports/loan.port-query";
import { LOAN_PORT_QUERY } from "../ports/loan.port-query";

type ListLoansCtx = { query: ListLoansQuery };
type ListedLoansCtx = ListLoansCtx & { page: Page<LoanView> };

@Injectable()
export class ListLoansQueryHandler {
  constructor(@Inject(LOAN_PORT_QUERY) private readonly loanPortQuery: LoanPortQuery) {}

  async execute(query: ListLoansQuery): AppResult<Page<LoanView>> {
    return Pipeline.start<ListLoansCtx>()
      .normalize((ctx) => this.normalizeQuery(ctx))
      .validate((ctx) => checkSchema(ListLoansQuerySchema, ctx.query, LOAN_INVALID_INPUT))
      .step((ctx) => this.listLoans(ctx))
      .map((ctx) => this.toPage(ctx))
      .run({ query });
  }

  private normalizeQuery(ctx: ListLoansCtx): ListLoansCtx {
    return {
      ...ctx,
      query: {
        ...ctx.query,
        bookId: ctx.query.bookId === undefined ? undefined : loanNormalizer.bookId(ctx.query.bookId),
        memberId: ctx.query.memberId === undefined ? undefined : loanNormalizer.memberId(ctx.query.memberId),
      },
    };
  }

  private async listLoans(ctx: ListLoansCtx): AppResult<ListedLoansCtx> {
    const result = await this.loanPortQuery.listLoans(ctx.query);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
  }

  private toPage(ctx: ListedLoansCtx): Page<LoanView> {
    return ctx.page;
  }
}
