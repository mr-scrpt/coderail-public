import type { CreateLoanCommand } from "../../../application/mutations/create-loan.command";
import type { CreateLoanDtoRequest } from "../dto/create-loan.dto-request";
import type { GetLoanCriteria } from "../../../application/queries/get-loan.criteria";
import type { GetLoanDtoRequest } from "../dto/get-loan.dto-request";

export const loanMapperRequest = {
  toCreateLoanCommand(dto: CreateLoanDtoRequest): CreateLoanCommand {
    return { bookId: dto.bookId, memberId: dto.memberId };
  },
  toGetLoanCriteria(dto: GetLoanDtoRequest): GetLoanCriteria {
    return { id: dto.id };
  },
};
