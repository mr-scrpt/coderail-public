import { Body, Controller, Get, Inject, Param, Post, Query } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateBookMutation } from "../../application/create-book.mutation";
import { GetBookQuery } from "../../application/get-book.query";
import { ListBooksQuery } from "../../application/list-books.query";
import { bookMapperRequest } from "./book.mapper-request";
import { CreateBookDtoRequest } from "./create-book.dto-request";
import { GetBookDtoRequest } from "./get-book.dto-request";
import { ListBooksDtoRequest } from "./list-books.dto-request";
import { bookMapperResponse } from "./book.mapper-response";
import type { BookDtoResponse, BookPageDtoResponse } from "./book.dto-response";

@Controller("books")
export class BookController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly replier: HttpReplier,
    private readonly createBook: CreateBookMutation,
    private readonly getBook: GetBookQuery,
    private readonly listBooks: ListBooksQuery,
  ) {}

  @Post()
  async create(@Body() dto: CreateBookDtoRequest): Promise<BookDtoResponse> {
    return this.replier.reply(await this.createBook.execute(bookMapperRequest.toCreateBookCommand(dto)), bookMapperResponse.toCreatedBookResponse);
  }

  @Get()
  async list(@Query() dto: ListBooksDtoRequest): Promise<BookPageDtoResponse> {
    return this.replier.reply(await this.listBooks.execute(bookMapperRequest.toListBooksCriteria(dto)), bookMapperResponse.toBookPageResponse);
  }

  @Get(":id")
  async get(@Param() dto: GetBookDtoRequest): Promise<BookDtoResponse> {
    return this.replier.reply(await this.getBook.execute(bookMapperRequest.toGetBookCriteria(dto)), bookMapperResponse.toBookResponse);
  }
}
