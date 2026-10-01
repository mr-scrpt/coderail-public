import { Controller } from "@nestjs/common";
import { LoanService } from "./loan.service";
import { CreateLoanDto } from "./dto/create-loan.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("loans")
export class LoanController {
  constructor(private readonly loanService: LoanService) {}

  async create(dto: CreateLoanDto) {
    await this.loanService.assertEligible(dto.memberId);
    await this.loanService.assertAvailable(dto.bookId);
    return prepareResult(await this.loanService.create(dto));
  }

  async returnLoan(id: string) {
    return prepareResult(await this.loanService.returnLoan(id));
  }
}
