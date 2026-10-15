import type { CreateLoanCommand } from "../../../application/mutations/create-loan.command";
import type { CreateLoanDtoRequest } from "../dto/create-loan.dto-request";

export const loanMapperRequest = {
  toCreateLoanCommand(dto: CreateLoanDtoRequest): CreateLoanCommand {
    return { bookId: dto.bookId, memberId: dto.memberId };
  },
};
