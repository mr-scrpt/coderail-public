import { Body, Controller, Get, Inject, Param, Post, Query } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateBookCommandHandler } from "../../application/commands/create-book.command-handler";
import { GetBookQueryHandler } from "../../application/queries/get-book.query-handler";
import { ListBooksQueryHandler } from "../../application/queries/list-books.query-handler";
import { bookMapperRequest } from "./mappers/book.mapper-request";
import { CreateBookDtoRequest } from "./dto/create-book.dto-request";
import { GetBookDtoRequest } from "./dto/get-book.dto-request";
import { ListBooksDtoRequest } from "./dto/list-books.dto-request";
import { bookMapperResponse } from "./mappers/book.mapper-response";
import type { BookDtoResponse, BookPageDtoResponse } from "./dto/book.dto-response";

@Controller("books")
export class BookController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly httpReplier: HttpReplier,
    private readonly createBookCommandHandler: CreateBookCommandHandler,
    private readonly getBookQueryHandler: GetBookQueryHandler,
    private readonly listBooksQueryHandler: ListBooksQueryHandler,
  ) {}

  @Post()
  async create(@Body() dto: CreateBookDtoRequest): Promise<BookDtoResponse> {
    return this.httpReplier.reply(await this.createBookCommandHandler.execute(bookMapperRequest.toCreateBookCommand(dto)), bookMapperResponse.toCreatedBookResponse);
  }

  @Get()
  async list(@Query() dto: ListBooksDtoRequest): Promise<BookPageDtoResponse> {
    return this.httpReplier.reply(await this.listBooksQueryHandler.execute(bookMapperRequest.toListBooksCriteria(dto)), bookMapperResponse.toBookPageResponse);
  }

  @Get(":id")
  async get(@Param() dto: GetBookDtoRequest): Promise<BookDtoResponse> {
    return this.httpReplier.reply(await this.getBookQueryHandler.execute(bookMapperRequest.toGetBookCriteria(dto)), bookMapperResponse.toBookResponse);
  }
}
