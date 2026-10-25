import { OPERATION_KEY_HEADER } from "@packages/transport-http";
import type { OperationKeyHeader } from "@packages/transport-http";
import type { CreateBookCommand } from "../../../application/commands/create-book.command";
import type { CreateBookDtoRequest } from "../dto/create-book.dto-request";
import type { WithdrawBookCommand } from "../../../application/commands/withdraw-book.command";
import type { WithdrawBookPathDtoRequest } from "../dto/withdraw-book.dto-request";
import type { GetBookQuery } from "../../../application/queries/get-book.query";
import type { GetBookDtoRequest } from "../dto/get-book.dto-request";
import type { ListBooksQuery } from "../../../application/queries/list-books.query";
import type { ListBooksDtoRequest } from "../dto/list-books.dto-request";
import type { ListBookEventsQuery } from "../../../application/queries/list-book-events.query";
import type { ListBookEventsDtoRequest, ListBookEventsPathDtoRequest } from "../dto/list-book-events.dto-request";

export const bookMapperRequest = {
  toCreateBookCommand(dto: CreateBookDtoRequest, header: OperationKeyHeader): CreateBookCommand {
    return { id: dto.id, title: dto.title, author: dto.author, operationKey: header[OPERATION_KEY_HEADER] };
  },
  toWithdrawBookCommand(path: WithdrawBookPathDtoRequest, header: OperationKeyHeader): WithdrawBookCommand {
    return { id: path.id, operationKey: header[OPERATION_KEY_HEADER] };
  },
  toGetBookQuery(dto: GetBookDtoRequest): GetBookQuery {
    return { id: dto.id };
  },
  toListBooksQuery(dto: ListBooksDtoRequest): ListBooksQuery {
    return {
      author: dto.author,
      search: dto.search,
      sort: { key: dto.sortKey, direction: dto.sortDir },
      page: { pageSize: dto.pageSize, pageToken: dto.pageToken, skip: dto.skip },
    };
  },
  toListBookEventsQuery(path: ListBookEventsPathDtoRequest, dto: ListBookEventsDtoRequest): ListBookEventsQuery {
    return {
      bookId: path.id,
      sort: { key: dto.sortKey, direction: dto.sortDir },
      page: { pageSize: dto.pageSize, pageToken: dto.pageToken, skip: dto.skip },
    };
  },
};
