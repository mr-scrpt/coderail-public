import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { unwrap } from "../../../../shared/app-result";
import { CreateBookMutation } from "../../application/create-book.mutation";
import { GetBookQuery } from "../../application/get-book.query";
import { bookMapperRequest } from "./book.mapper-request";
import type { CreateBookDtoRequest } from "./create-book.dto-request";
import type { GetBookDtoRequest } from "./get-book.dto-request";
import { bookMapperResponse } from "./book.mapper-response";
import type { BookDtoResponse } from "./book.dto-response";

@Controller("books")
export class BookController {
  constructor(
    private readonly createBook: CreateBookMutation,
    private readonly getBook: GetBookQuery,
  ) {}

  @Post()
  async create(@Body() dto: CreateBookDtoRequest): Promise<BookDtoResponse> {
    const outcome = unwrap(await this.createBook.execute(bookMapperRequest.toCreateBookCommand(dto)));
    return bookMapperResponse.toCreatedBookResponse(outcome);
  }

  @Get(":id")
  async get(@Param() dto: GetBookDtoRequest): Promise<BookDtoResponse> {
    const view = unwrap(await this.getBook.execute(bookMapperRequest.toGetBookCriteria(dto)));
    return bookMapperResponse.toBookResponse(view);
  }
}
