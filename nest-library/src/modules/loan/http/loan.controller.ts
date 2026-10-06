import { Body, Controller, Post } from "@nestjs/common";
import { unwrap } from "../../../shared/app-result";
import type { CreatedLoanDto } from "../application/create-loan.service";
import { CreateLoanService } from "../application/create-loan.service";
import { toCreateLoanCommand } from "./create-loan.mapper";
import type { CreateLoanRequest } from "./create-loan.mapper";

export interface CreateLoanResponse {
  id: string;
  bookId: string;
  memberId: string;
  issuedAt: string;
}

@Controller("loans")
export class LoanController {
  constructor(private readonly createLoan: CreateLoanService) {}

  @Post()
  async create(@Body() req: CreateLoanRequest): Promise<CreateLoanResponse> {
    const result = await this.createLoan.execute(toCreateLoanCommand(req));
    return this.toCreateLoanResponse(unwrap(result));
  }

  private toCreateLoanResponse(dto: CreatedLoanDto): CreateLoanResponse {
    return { id: dto.id, bookId: dto.bookId, memberId: dto.memberId, issuedAt: dto.issuedAt };
  }
}
