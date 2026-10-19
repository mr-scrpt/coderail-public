import type { CreateBookCommand } from "../../../application/commands/create-book.command";
import type { CreateBookDtoRequest } from "../dto/create-book.dto-request";
import type { GetBookQuery } from "../../../application/queries/get-book.query";
import type { GetBookDtoRequest } from "../dto/get-book.dto-request";
import type { ListBooksQuery } from "../../../application/queries/list-books.query";
import type { ListBooksDtoRequest } from "../dto/list-books.dto-request";

export const bookMapperRequest = {
  toCreateBookCommand(dto: CreateBookDtoRequest): CreateBookCommand {
    return { id: dto.id, title: dto.title, author: dto.author };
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
};
