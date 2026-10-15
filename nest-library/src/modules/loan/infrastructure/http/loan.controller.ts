import { Body, Controller, Get, Inject, Param, Post } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateLoanMutation } from "../../application/mutations/create-loan.mutation";
import { GetLoanQuery } from "../../application/queries/get-loan.query";
import { loanMapperRequest } from "./mappers/loan.mapper-request";
import { CreateLoanDtoRequest } from "./dto/create-loan.dto-request";
import { GetLoanDtoRequest } from "./dto/get-loan.dto-request";
import { loanMapperResponse } from "./mappers/loan.mapper-response";
import type { LoanDtoResponse } from "./dto/loan.dto-response";

@Controller("loans")
export class LoanController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly replier: HttpReplier,
    private readonly createLoan: CreateLoanMutation,
    private readonly getLoan: GetLoanQuery,
  ) {}

  @Post()
  async create(@Body() dto: CreateLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.replier.reply(await this.createLoan.execute(loanMapperRequest.toCreateLoanCommand(dto)), loanMapperResponse.toCreatedLoanResponse);
  }

  @Get(":id")
  async get(@Param() dto: GetLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.replier.reply(await this.getLoan.execute(loanMapperRequest.toGetLoanCriteria(dto)), loanMapperResponse.toLoanResponse);
  }
}
