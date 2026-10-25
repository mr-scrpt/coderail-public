import { Body, Controller, Get, HttpCode, HttpStatus, Inject, Param, Post, Query } from "@nestjs/common";
import { HTTP_REPLIER, OperationKey, OperationKeyHeader } from "@packages/transport-http";
import type { HttpReplier } from "@packages/transport-http";
import { CreateLoanCommandHandler } from "../../application/commands/create-loan.command-handler";
import { ReturnLoanCommandHandler } from "../../application/commands/return-loan.command-handler";
import { RenewLoanCommandHandler } from "../../application/commands/renew-loan.command-handler";
import { GetLoanQueryHandler } from "../../application/queries/get-loan.query-handler";
import { ListLoansQueryHandler } from "../../application/queries/list-loans.query-handler";
import { ListLoanEventsQueryHandler } from "../../application/queries/list-loan-events.query-handler";
import { loanMapperRequest } from "./mappers/loan.mapper-request";
import { CreateLoanDtoRequest } from "./dto/create-loan.dto-request";
import { ReturnLoanDtoRequest, ReturnLoanPathDtoRequest } from "./dto/return-loan.dto-request";
import { RenewLoanDtoRequest, RenewLoanPathDtoRequest } from "./dto/renew-loan.dto-request";
import { GetLoanDtoRequest } from "./dto/get-loan.dto-request";
import { ListLoansDtoRequest } from "./dto/list-loans.dto-request";
import { ListLoanEventsDtoRequest, ListLoanEventsPathDtoRequest } from "./dto/list-loan-events.dto-request";
import { loanMapperResponse } from "./mappers/loan.mapper-response";
import type { LoanDtoResponse, LoanPageDtoResponse } from "./dto/loan.dto-response";
import type { LoanEventPageDtoResponse } from "./dto/loan-event.dto-response";
import { LOAN_ROUTES } from "./constants/loan.constant-routes";

@Controller(LOAN_ROUTES.collection)
export class LoanController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly httpReplier: HttpReplier,
    private readonly createLoanCommandHandler: CreateLoanCommandHandler,
    private readonly returnLoanCommandHandler: ReturnLoanCommandHandler,
    private readonly renewLoanCommandHandler: RenewLoanCommandHandler,
    private readonly getLoanQueryHandler: GetLoanQueryHandler,
    private readonly listLoansQueryHandler: ListLoansQueryHandler,
    private readonly listLoanEventsQueryHandler: ListLoanEventsQueryHandler,
  ) {}

  @Post()
  async create(@Body() dto: CreateLoanDtoRequest, @OperationKey() header: OperationKeyHeader): Promise<LoanDtoResponse> {
    return this.httpReplier.reply(await this.createLoanCommandHandler.execute(loanMapperRequest.toCreateLoanCommand(dto, header)), loanMapperResponse.toLoanOutcomeResponse);
  }

  @Post(LOAN_ROUTES.return)
  @HttpCode(HttpStatus.OK)
  async return(@Param() path: ReturnLoanPathDtoRequest, @Body() dto: ReturnLoanDtoRequest, @OperationKey() header: OperationKeyHeader): Promise<LoanDtoResponse> {
    return this.httpReplier.reply(await this.returnLoanCommandHandler.execute(loanMapperRequest.toReturnLoanCommand(path, header)), loanMapperResponse.toLoanOutcomeResponse);
  }

  @Post(LOAN_ROUTES.renew)
  @HttpCode(HttpStatus.OK)
  async renew(@Param() path: RenewLoanPathDtoRequest, @Body() dto: RenewLoanDtoRequest, @OperationKey() header: OperationKeyHeader): Promise<LoanDtoResponse> {
    return this.httpReplier.reply(await this.renewLoanCommandHandler.execute(loanMapperRequest.toRenewLoanCommand(path, dto, header)), loanMapperResponse.toLoanOutcomeResponse);
  }

  @Get()
  async list(@Query() dto: ListLoansDtoRequest): Promise<LoanPageDtoResponse> {
    return this.httpReplier.reply(await this.listLoansQueryHandler.execute(loanMapperRequest.toListLoansQuery(dto)), loanMapperResponse.toLoanPageResponse);
  }

  @Get(LOAN_ROUTES.item)
  async get(@Param() dto: GetLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.httpReplier.reply(await this.getLoanQueryHandler.execute(loanMapperRequest.toGetLoanQuery(dto)), loanMapperResponse.toLoanResponse);
  }

  @Get(LOAN_ROUTES.events)
  async listEvents(@Param() path: ListLoanEventsPathDtoRequest, @Query() dto: ListLoanEventsDtoRequest): Promise<LoanEventPageDtoResponse> {
    return this.httpReplier.reply(await this.listLoanEventsQueryHandler.execute(loanMapperRequest.toListLoanEventsQuery(path, dto)), loanMapperResponse.toLoanEventPageResponse);
  }
}
