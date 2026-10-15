import type { CreateLoanCommand } from "../../../application/mutations/create-loan.command";
import type { CreateLoanDtoRequest } from "../dto/create-loan.dto-request";
import type { GetLoanCriteria } from "../../../application/queries/get-loan.criteria";
import type { GetLoanDtoRequest } from "../dto/get-loan.dto-request";
import type { ListLoansCriteria } from "../../../application/queries/list-loans.criteria";
import type { ListLoansDtoRequest } from "../dto/list-loans.dto-request";

export const loanMapperRequest = {
  toCreateLoanCommand(dto: CreateLoanDtoRequest): CreateLoanCommand {
    return { bookId: dto.bookId, memberId: dto.memberId };
  },
  toGetLoanCriteria(dto: GetLoanDtoRequest): GetLoanCriteria {
    return { id: dto.id };
  },
  toListLoansCriteria(dto: ListLoansDtoRequest): ListLoansCriteria {
    return {
      bookId: dto.bookId,
      memberId: dto.memberId,
      sort: { key: dto.sortKey, direction: dto.sortDir },
      page: { pageSize: dto.pageSize, pageToken: dto.pageToken, skip: dto.skip },
    };
  },
};
