import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { unwrap } from "../../../shared/app-result";
import type { CreatedBookDto } from "../application/create-book.service";
import { CreateBookService } from "../application/create-book.service";
import { toCreateBookCommand } from "./create-book.mapper";
import type { CreateBookRequest } from "./create-book.mapper";
import type { BookDto } from "../application/get-book.service";
import { GetBookService } from "../application/get-book.service";
import { toGetBookCommand } from "./get-book.mapper";
import type { GetBookRequest } from "./get-book.mapper";

export interface CreateBookResponse {
  id: string;
  title: string;
  author: string;
}

export interface GetBookResponse {
  id: string;
  title: string;
  author: string;
}

@Controller("books")
export class BookController {
  constructor(
    private readonly createBook: CreateBookService,
    private readonly getBook: GetBookService,
  ) {}

  @Post()
  async create(@Body() req: CreateBookRequest): Promise<CreateBookResponse> {
    const result = await this.createBook.execute(toCreateBookCommand(req));
    return this.toCreateBookResponse(unwrap(result));
  }

  @Get(":id")
  async get(@Param() req: GetBookRequest): Promise<GetBookResponse> {
    const result = await this.getBook.execute(toGetBookCommand(req));
    return this.toGetBookResponse(unwrap(result));
  }

  private toCreateBookResponse(dto: CreatedBookDto): CreateBookResponse {
    return { id: dto.id, title: dto.title, author: dto.author };
  }

  private toGetBookResponse(dto: BookDto): GetBookResponse {
    return { id: dto.id, title: dto.title, author: dto.author };
  }
}
