import { Body, Controller, Inject, Post } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateLoanMutation } from "../../application/mutations/create-loan.mutation";
import { loanMapperRequest } from "./mappers/loan.mapper-request";
import { CreateLoanDtoRequest } from "./dto/create-loan.dto-request";
import { loanMapperResponse } from "./mappers/loan.mapper-response";
import type { LoanDtoResponse } from "./dto/loan.dto-response";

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
