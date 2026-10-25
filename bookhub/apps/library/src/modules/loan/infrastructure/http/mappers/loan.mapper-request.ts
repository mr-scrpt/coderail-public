import { OPERATION_KEY_HEADER } from "@packages/transport-http";
import type { OperationKeyHeader } from "@packages/transport-http";
import type { CreateLoanCommand } from "../../../application/commands/create-loan.command";
import type { CreateLoanDtoRequest } from "../dto/create-loan.dto-request";
import type { ReturnLoanCommand } from "../../../application/commands/return-loan.command";
import type { ReturnLoanPathDtoRequest } from "../dto/return-loan.dto-request";
import type { RenewLoanCommand } from "../../../application/commands/renew-loan.command";
import type { RenewLoanDtoRequest, RenewLoanPathDtoRequest } from "../dto/renew-loan.dto-request";
import type { GetLoanQuery } from "../../../application/queries/get-loan.query";
import type { GetLoanDtoRequest } from "../dto/get-loan.dto-request";
import type { ListLoansQuery } from "../../../application/queries/list-loans.query";
import type { ListLoansDtoRequest } from "../dto/list-loans.dto-request";
import type { ListLoanEventsQuery } from "../../../application/queries/list-loan-events.query";
import type { ListLoanEventsDtoRequest, ListLoanEventsPathDtoRequest } from "../dto/list-loan-events.dto-request";

export const loanMapperRequest = {
  toCreateLoanCommand(dto: CreateLoanDtoRequest, header: OperationKeyHeader): CreateLoanCommand {
    return { id: dto.id, bookId: dto.bookId, memberId: dto.memberId, operationKey: header[OPERATION_KEY_HEADER] };
  },
  toReturnLoanCommand(path: ReturnLoanPathDtoRequest, header: OperationKeyHeader): ReturnLoanCommand {
    return { id: path.id, operationKey: header[OPERATION_KEY_HEADER] };
  },
  toRenewLoanCommand(path: RenewLoanPathDtoRequest, dto: RenewLoanDtoRequest, header: OperationKeyHeader): RenewLoanCommand {
    return { id: path.id, currentDueAt: dto.currentDueAt, operationKey: header[OPERATION_KEY_HEADER] };
  },
  toGetLoanQuery(dto: GetLoanDtoRequest): GetLoanQuery {
    return { id: dto.id };
  },
  toListLoansQuery(dto: ListLoansDtoRequest): ListLoansQuery {
    return {
      bookId: dto.bookId,
      memberId: dto.memberId,
      sort: { key: dto.sortKey, direction: dto.sortDir },
      page: { pageSize: dto.pageSize, pageToken: dto.pageToken, skip: dto.skip },
    };
  },
  toListLoanEventsQuery(path: ListLoanEventsPathDtoRequest, dto: ListLoanEventsDtoRequest): ListLoanEventsQuery {
    return {
      loanId: path.id,
      sort: { key: dto.sortKey, direction: dto.sortDir },
      page: { pageSize: dto.pageSize, pageToken: dto.pageToken, skip: dto.skip },
    };
  },
};
