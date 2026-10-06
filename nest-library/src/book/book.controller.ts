import { Body, Controller, Post } from "@nestjs/common";
import { unwrap } from "../shared/app-result";
import type { CreatedBookDto } from "./create-book.service";
import { CreateBookService } from "./create-book.service";
import { toCreateBookCommand } from "./create-book.mapper";
import type { CreateBookRequest } from "./create-book.mapper";

export interface CreateBookResponse {
  id: string;
  title: string;
  author: string;
}

@Controller("books")
export class BookController {
  constructor(private readonly createBook: CreateBookService) {}

  @Post()
  async create(@Body() req: CreateBookRequest): Promise<CreateBookResponse> {
    const result = await this.createBook.execute(toCreateBookCommand(req));
    return this.toCreateBookResponse(unwrap(result));
  }

  private toCreateBookResponse(dto: CreatedBookDto): CreateBookResponse {
    return { id: dto.id, title: dto.title, author: dto.author };
  }
}
