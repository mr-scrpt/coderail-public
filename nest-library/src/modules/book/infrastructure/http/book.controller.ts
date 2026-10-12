import { Body, Controller, Inject, Post } from "@nestjs/common";
import { HTTP_REPLIER } from "../../../../shared/infrastructure/http/http-replier";
import type { HttpReplier } from "../../../../shared/infrastructure/http/http-replier";
import { CreateBookMutation } from "../../application/create-book.mutation";
import { bookMapperRequest } from "./book.mapper-request";
import { CreateBookDtoRequest } from "./create-book.dto-request";
import { bookMapperResponse } from "./book.mapper-response";
import type { BookDtoResponse } from "./book.dto-response";

@Controller("books")
export class BookController {
  constructor(
    @Inject(HTTP_REPLIER) private readonly replier: HttpReplier,
    private readonly createBook: CreateBookMutation,
  ) {}

  @Post()
  async create(@Body() dto: CreateBookDtoRequest): Promise<BookDtoResponse> {
    return this.replier.reply(await this.createBook.execute(bookMapperRequest.toCreateBookCommand(dto)), bookMapperResponse.toCreatedBookResponse);
  }
}
