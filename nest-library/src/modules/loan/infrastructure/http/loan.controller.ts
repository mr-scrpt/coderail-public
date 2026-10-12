import { Body, Controller, Inject, Post } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateLoanMutation } from "../../application/create-loan.mutation";
import { loanMapperRequest } from "./loan.mapper-request";
import { CreateLoanDtoRequest } from "./create-loan.dto-request";
import { loanMapperResponse } from "./loan.mapper-response";
import type { LoanDtoResponse } from "./loan.dto-response";

@Controller("loans")
export class LoanController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly replier: HttpReplier,
    private readonly createLoan: CreateLoanMutation,
  ) {}

  @Post()
  async create(@Body() dto: CreateLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.replier.reply(await this.createLoan.execute(loanMapperRequest.toCreateLoanCommand(dto)), loanMapperResponse.toCreatedLoanResponse);
  }
}
