import type { CreateBookCommand } from "../../application/create-book.command";
import type { CreateBookDtoRequest } from "./create-book.dto-request";
import type { GetBookCriteria } from "../../application/get-book.criteria";
import type { GetBookDtoRequest } from "./get-book.dto-request";

export const bookMapperRequest = {
  toCreateBookCommand(dto: CreateBookDtoRequest): CreateBookCommand {
    return { title: dto.title, author: dto.author };
  },
  toGetBookCriteria(dto: GetBookDtoRequest): GetBookCriteria {
    return { bookId: dto.id };
  },
};
