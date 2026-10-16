import { Body, Controller, Get, Inject, Param, Post, Query } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateLoanCommandHandler } from "../../application/commands/create-loan.command-handler";
import { GetLoanQueryHandler } from "../../application/queries/get-loan.query-handler";
import { ListLoansQueryHandler } from "../../application/queries/list-loans.query-handler";
import { loanMapperRequest } from "./mappers/loan.mapper-request";
import { CreateLoanDtoRequest } from "./dto/create-loan.dto-request";
import { GetLoanDtoRequest } from "./dto/get-loan.dto-request";
import { ListLoansDtoRequest } from "./dto/list-loans.dto-request";
import { loanMapperResponse } from "./mappers/loan.mapper-response";
import type { LoanDtoResponse, LoanPageDtoResponse } from "./dto/loan.dto-response";

@Controller("loans")
export class LoanController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly httpReplier: HttpReplier,
    private readonly createLoanCommandHandler: CreateLoanCommandHandler,
    private readonly getLoanQueryHandler: GetLoanQueryHandler,
    private readonly listLoansQueryHandler: ListLoansQueryHandler,
  ) {}

  @Post()
  async create(@Body() dto: CreateLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.httpReplier.reply(await this.createLoanCommandHandler.execute(loanMapperRequest.toCreateLoanCommand(dto)), loanMapperResponse.toCreatedLoanResponse);
  }

  @Get()
  async list(@Query() dto: ListLoansDtoRequest): Promise<LoanPageDtoResponse> {
    return this.httpReplier.reply(await this.listLoansQueryHandler.execute(loanMapperRequest.toListLoansCriteria(dto)), loanMapperResponse.toLoanPageResponse);
  }

  @Get(":id")
  async get(@Param() dto: GetLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.httpReplier.reply(await this.getLoanQueryHandler.execute(loanMapperRequest.toGetLoanCriteria(dto)), loanMapperResponse.toLoanResponse);
  }
}
