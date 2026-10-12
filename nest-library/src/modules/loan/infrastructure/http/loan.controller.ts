import { Body, Controller, Post } from "@nestjs/common";
import { unwrap } from "../../../../shared/kernel/app-result";
import { CreateLoanMutation } from "../../application/create-loan.mutation";
import { loanMapperRequest } from "./loan.mapper-request";
import type { CreateLoanDtoRequest } from "./create-loan.dto-request";
import { loanMapperResponse } from "./loan.mapper-response";
import type { LoanDtoResponse } from "./loan.dto-response";

@Controller("loans")
export class LoanController {
  constructor(private readonly createLoan: CreateLoanMutation) {}

  @Post()
  async create(@Body() dto: CreateLoanDtoRequest): Promise<LoanDtoResponse> {
    const outcome = unwrap(await this.createLoan.execute(loanMapperRequest.toCreateLoanCommand(dto)));
    return loanMapperResponse.toCreatedLoanResponse(outcome);
  }
}
