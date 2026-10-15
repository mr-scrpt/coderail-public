import { Body, Controller, Get, Inject, Param, Post, Query } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateLoanMutation } from "../../application/mutations/create-loan.mutation";
import { GetLoanQuery } from "../../application/queries/get-loan.query";
import { ListLoansQuery } from "../../application/queries/list-loans.query";
import { loanMapperRequest } from "./mappers/loan.mapper-request";
import { CreateLoanDtoRequest } from "./dto/create-loan.dto-request";
import { GetLoanDtoRequest } from "./dto/get-loan.dto-request";
import { ListLoansDtoRequest } from "./dto/list-loans.dto-request";
import { loanMapperResponse } from "./mappers/loan.mapper-response";
import type { LoanDtoResponse, LoanPageDtoResponse } from "./dto/loan.dto-response";

@Controller("loans")
export class LoanController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly replier: HttpReplier,
    private readonly createLoan: CreateLoanMutation,
    private readonly getLoan: GetLoanQuery,
    private readonly listLoans: ListLoansQuery,
  ) {}

  @Post()
  async create(@Body() dto: CreateLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.replier.reply(await this.createLoan.execute(loanMapperRequest.toCreateLoanCommand(dto)), loanMapperResponse.toCreatedLoanResponse);
  }

  @Get()
  async list(@Query() dto: ListLoansDtoRequest): Promise<LoanPageDtoResponse> {
    return this.replier.reply(await this.listLoans.execute(loanMapperRequest.toListLoansCriteria(dto)), loanMapperResponse.toLoanPageResponse);
  }

  @Get(":id")
  async get(@Param() dto: GetLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.replier.reply(await this.getLoan.execute(loanMapperRequest.toGetLoanCriteria(dto)), loanMapperResponse.toLoanResponse);
  }
}
