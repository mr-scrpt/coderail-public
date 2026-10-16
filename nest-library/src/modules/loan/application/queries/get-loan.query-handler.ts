import { Inject, Injectable } from "@nestjs/common";
import { AppErrors } from "../../../../shared/kernel/app-error";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { err, ok } from "../../../../shared/kernel/app-result";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { loanNormalizer } from "../../domain/loan.normalizer";
import { LOAN_ERROR_DOMAIN, LOAN_ERROR_REASONS, LOAN_INVALID_INPUT } from "../constants/loan.constant-error-codes";
import type { LoanView } from "./loan.view";
import { GetLoanCriteriaSchema } from "./get-loan.criteria";
import type { GetLoanCriteria } from "./get-loan.criteria";
import type { LoanPortQuery } from "../ports/loan.port-query";
import { LOAN_PORT_QUERY } from "../ports/loan.port-query";

type GetLoanCtx = { criteria: GetLoanCriteria };
type FoundLoanCtx = GetLoanCtx & { view: LoanView };

@Injectable()
export class GetLoanQueryHandler {
  constructor(@Inject(LOAN_PORT_QUERY) private readonly loanPortQuery: LoanPortQuery) {}

  async execute(criteria: GetLoanCriteria): AppResult<LoanView> {
    return Pipeline.start<GetLoanCtx>()
      .normalize((ctx) => this.normalizeCriteria(ctx))
      .validate((ctx) => checkSchema(GetLoanCriteriaSchema, ctx.criteria, LOAN_INVALID_INPUT))
      .step((ctx) => this.findLoan(ctx))
      .map((ctx) => this.toView(ctx))
      .run({ criteria });
  }

  private normalizeCriteria(ctx: GetLoanCtx): GetLoanCtx {
    return { ...ctx, criteria: { ...ctx.criteria, id: loanNormalizer.id(ctx.criteria.id) } };
  }

  private async findLoan(ctx: GetLoanCtx): AppResult<FoundLoanCtx> {
    const view = await this.loanPortQuery.getLoan(ctx.criteria);
    return view
      ? ok({ ...ctx, view })
      : err(
          AppErrors.notFound(`loan ${ctx.criteria.id} not found`, {
            reason: LOAN_ERROR_REASONS.LOAN_NOT_FOUND,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }

  private toView(ctx: FoundLoanCtx): LoanView {
    return ctx.view;
  }
}
