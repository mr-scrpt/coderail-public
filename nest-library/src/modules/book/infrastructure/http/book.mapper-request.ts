import type { CreateBookCommand } from "../../application/create-book.command";
import type { CreateBookDtoRequest } from "./create-book.dto-request";

export const bookMapperRequest = {
  toCreateBookCommand(dto: CreateBookDtoRequest): CreateBookCommand {
    return { title: dto.title, author: dto.author };
  },
};
