import { Body, Controller, Post } from "@nestjs/common";
import { unwrap } from "../../../../shared/app-result";
import { CreateBookMutation } from "../../application/create-book.mutation";
import { bookMapperRequest } from "./book.mapper-request";
import type { CreateBookDtoRequest } from "./create-book.dto-request";
import { bookMapperResponse } from "./book.mapper-response";
import type { BookDtoResponse } from "./book.dto-response";

@Controller("books")
export class BookController {
  constructor(private readonly createBook: CreateBookMutation) {}

  @Post()
  async create(@Body() dto: CreateBookDtoRequest): Promise<BookDtoResponse> {
    const outcome = unwrap(await this.createBook.execute(bookMapperRequest.toCreateBookCommand(dto)));
    return bookMapperResponse.toCreatedBookResponse(outcome);
  }
}
