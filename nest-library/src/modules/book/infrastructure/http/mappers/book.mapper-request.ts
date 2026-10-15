import type { CreateBookCommand } from "../../../application/mutations/create-book.command";
import type { CreateBookDtoRequest } from "../dto/create-book.dto-request";
import type { GetBookCriteria } from "../../../application/queries/get-book.criteria";
import type { GetBookDtoRequest } from "../dto/get-book.dto-request";
import type { ListBooksCriteria } from "../../../application/queries/list-books.criteria";
import type { ListBooksDtoRequest } from "../dto/list-books.dto-request";

export const bookMapperRequest = {
  toCreateBookCommand(dto: CreateBookDtoRequest): CreateBookCommand {
    return { title: dto.title, author: dto.author };
  },
  toGetBookCriteria(dto: GetBookDtoRequest): GetBookCriteria {
    return { id: dto.id };
  },
  toListBooksCriteria(dto: ListBooksDtoRequest): ListBooksCriteria {
    return {
      author: dto.author,
      search: dto.search,
      sort: { key: dto.sortKey, direction: dto.sortDir },
      page: { pageSize: dto.pageSize, pageToken: dto.pageToken, skip: dto.skip },
    };
  },
};
