import { Body, Controller, Get, Inject, Param, Post, Query } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateBookMutation } from "../../application/mutations/create-book.mutation";
import { GetBookQuery } from "../../application/queries/get-book.query";
import { ListBooksQuery } from "../../application/queries/list-books.query";
import { bookMapperRequest } from "./mappers/book.mapper-request";
import { CreateBookDtoRequest } from "./dto/create-book.dto-request";
import { GetBookDtoRequest } from "./dto/get-book.dto-request";
import { ListBooksDtoRequest } from "./dto/list-books.dto-request";
import { bookMapperResponse } from "./mappers/book.mapper-response";
import type { BookDtoResponse, BookPageDtoResponse } from "./dto/book.dto-response";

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
