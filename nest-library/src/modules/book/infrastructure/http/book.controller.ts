import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { unwrap } from "../../../../shared/kernel/app-result";
import { CreateBookMutation } from "../../application/create-book.mutation";
import { GetBookQuery } from "../../application/get-book.query";
import { ListBooksQuery } from "../../application/list-books.query";
import { bookMapperRequest } from "./book.mapper-request";
import type { CreateBookDtoRequest } from "./create-book.dto-request";
import type { GetBookDtoRequest } from "./get-book.dto-request";
import type { ListBooksDtoRequest } from "./list-books.dto-request";
import { bookMapperResponse } from "./book.mapper-response";
import type { BookDtoResponse, BookPageDtoResponse } from "./book.dto-response";

@Controller("books")
export class BookController {
  constructor(
    private readonly createBook: CreateBookMutation,
    private readonly getBook: GetBookQuery,
    private readonly listBooks: ListBooksQuery,
  ) {}

  @Post()
  async create(@Body() dto: CreateBookDtoRequest): Promise<BookDtoResponse> {
    const outcome = unwrap(await this.createBook.execute(bookMapperRequest.toCreateBookCommand(dto)));
    return bookMapperResponse.toCreatedBookResponse(outcome);
  }

  @Get()
  async list(@Query() dto: ListBooksDtoRequest): Promise<BookPageDtoResponse> {
    const criteria = unwrap(bookMapperRequest.toListBooksCriteria(dto));
    const page = unwrap(await this.listBooks.execute(criteria));
    return bookMapperResponse.toBookPageResponse(page);
  }

  @Get(":id")
  async get(@Param() dto: GetBookDtoRequest): Promise<BookDtoResponse> {
    const view = unwrap(await this.getBook.execute(bookMapperRequest.toGetBookCriteria(dto)));
    return bookMapperResponse.toBookResponse(view);
  }
}
