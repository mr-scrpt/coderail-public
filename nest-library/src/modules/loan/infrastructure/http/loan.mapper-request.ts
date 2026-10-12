import type { CreateLoanCommand } from "../../application/create-loan.command";
import type { CreateLoanDtoRequest } from "./create-loan.dto-request";

export const loanMapperRequest = {
  toCreateLoanCommand(dto: CreateLoanDtoRequest): CreateLoanCommand {
    return { bookId: dto.bookId, memberId: dto.memberId };
  },
};
