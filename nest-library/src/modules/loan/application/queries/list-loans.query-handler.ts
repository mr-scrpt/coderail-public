import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { ok } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { loanNormalizer } from "../../domain/loan.normalizer";
import { LOAN_INVALID_INPUT } from "../constants/loan.constant-error-codes";
import type { LoanView } from "./loan.view";
import { ListLoansCriteriaSchema } from "./list-loans.criteria";
import type { ListLoansCriteria } from "./list-loans.criteria";
import type { LoanPortQuery } from "../ports/loan.port-query";
import { LOAN_PORT_QUERY } from "../ports/loan.port-query";

type ListLoansCtx = { criteria: ListLoansCriteria };
type ListedLoansCtx = ListLoansCtx & { page: Page<LoanView> };

@Injectable()
export class ListLoansQueryHandler {
  constructor(@Inject(LOAN_PORT_QUERY) private readonly loanPortQuery: LoanPortQuery) {}

  async execute(criteria: ListLoansCriteria): AppResult<Page<LoanView>> {
    return Pipeline.start<ListLoansCtx>()
      .normalize((ctx) => this.normalizeCriteria(ctx))
      .validate((ctx) => checkSchema(ListLoansCriteriaSchema, ctx.criteria, LOAN_INVALID_INPUT))
      .step((ctx) => this.listLoans(ctx))
      .map((ctx) => this.toPage(ctx))
      .run({ criteria });
  }

  private normalizeCriteria(ctx: ListLoansCtx): ListLoansCtx {
    return {
      ...ctx,
      criteria: {
        ...ctx.criteria,
        bookId: ctx.criteria.bookId === undefined ? undefined : loanNormalizer.bookId(ctx.criteria.bookId),
        memberId: ctx.criteria.memberId === undefined ? undefined : loanNormalizer.memberId(ctx.criteria.memberId),
      },
    };
  }

  private async listLoans(ctx: ListLoansCtx): AppResult<ListedLoansCtx> {
    const result = await this.loanPortQuery.listLoans(ctx.criteria);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
  }

  private toPage(ctx: ListedLoansCtx): Page<LoanView> {
    return ctx.page;
  }
}
