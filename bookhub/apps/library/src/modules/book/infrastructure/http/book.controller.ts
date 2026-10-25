import { Body, Controller, Get, HttpCode, HttpStatus, Inject, Param, Post, Query } from "@nestjs/common";
import { HTTP_REPLIER, OperationKey, OperationKeyHeader } from "@packages/transport-http";
import type { HttpReplier } from "@packages/transport-http";
import { CreateBookCommandHandler } from "../../application/commands/create-book.command-handler";
import { WithdrawBookCommandHandler } from "../../application/commands/withdraw-book.command-handler";
import { GetBookQueryHandler } from "../../application/queries/get-book.query-handler";
import { ListBooksQueryHandler } from "../../application/queries/list-books.query-handler";
import { ListBookEventsQueryHandler } from "../../application/queries/list-book-events.query-handler";
import { bookMapperRequest } from "./mappers/book.mapper-request";
import { CreateBookDtoRequest } from "./dto/create-book.dto-request";
import { WithdrawBookDtoRequest, WithdrawBookPathDtoRequest } from "./dto/withdraw-book.dto-request";
import { GetBookDtoRequest } from "./dto/get-book.dto-request";
import { ListBooksDtoRequest } from "./dto/list-books.dto-request";
import { ListBookEventsDtoRequest, ListBookEventsPathDtoRequest } from "./dto/list-book-events.dto-request";
import { bookMapperResponse } from "./mappers/book.mapper-response";
import type { BookDtoResponse, BookPageDtoResponse } from "./dto/book.dto-response";
import type { BookEventPageDtoResponse } from "./dto/book-event.dto-response";
import { BOOK_ROUTES } from "./constants/book.constant-routes";

@Controller(BOOK_ROUTES.collection)
export class BookController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly httpReplier: HttpReplier,
    private readonly createBookCommandHandler: CreateBookCommandHandler,
    private readonly withdrawBookCommandHandler: WithdrawBookCommandHandler,
    private readonly getBookQueryHandler: GetBookQueryHandler,
    private readonly listBooksQueryHandler: ListBooksQueryHandler,
    private readonly listBookEventsQueryHandler: ListBookEventsQueryHandler,
  ) {}

  @Post()
  async create(@Body() dto: CreateBookDtoRequest, @OperationKey() header: OperationKeyHeader): Promise<BookDtoResponse> {
    return this.httpReplier.reply(await this.createBookCommandHandler.execute(bookMapperRequest.toCreateBookCommand(dto, header)), bookMapperResponse.toBookOutcomeResponse);
  }

  @Post(BOOK_ROUTES.withdraw)
  @HttpCode(HttpStatus.OK)
  async withdraw(@Param() path: WithdrawBookPathDtoRequest, @Body() dto: WithdrawBookDtoRequest, @OperationKey() header: OperationKeyHeader): Promise<BookDtoResponse> {
    return this.httpReplier.reply(await this.withdrawBookCommandHandler.execute(bookMapperRequest.toWithdrawBookCommand(path, header)), bookMapperResponse.toBookOutcomeResponse);
  }

  @Get()
  async list(@Query() dto: ListBooksDtoRequest): Promise<BookPageDtoResponse> {
    return this.httpReplier.reply(await this.listBooksQueryHandler.execute(bookMapperRequest.toListBooksQuery(dto)), bookMapperResponse.toBookPageResponse);
  }

  @Get(BOOK_ROUTES.item)
  async get(@Param() dto: GetBookDtoRequest): Promise<BookDtoResponse> {
    return this.httpReplier.reply(await this.getBookQueryHandler.execute(bookMapperRequest.toGetBookQuery(dto)), bookMapperResponse.toBookResponse);
  }

  @Get(BOOK_ROUTES.events)
  async listEvents(@Param() path: ListBookEventsPathDtoRequest, @Query() dto: ListBookEventsDtoRequest): Promise<BookEventPageDtoResponse> {
    return this.httpReplier.reply(await this.listBookEventsQueryHandler.execute(bookMapperRequest.toListBookEventsQuery(path, dto)), bookMapperResponse.toBookEventPageResponse);
  }
}
