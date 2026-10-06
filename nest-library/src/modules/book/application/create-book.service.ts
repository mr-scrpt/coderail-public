import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { AppResult, ok } from "../../../shared/app-result";
import { Pipeline } from "../../../shared/pipeline";
import type { Book } from "../domain/book.entity";
import { BookRepository } from "../infrastructure/book.repository";

export interface CreateBookCommand {
  title: string;
  author: string;
}

export interface CreatedBookDto {
  id: string;
  title: string;
  author: string;
}

interface CreateBookCtx {
  cmd: CreateBookCommand;
}

interface CreatedBookCtx extends CreateBookCtx {
  book: Book;
}

@Injectable()
export class CreateBookService {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute(cmd: CreateBookCommand): AppResult<CreatedBookDto> {
    return Pipeline.start<CreateBookCtx>()
      .step((ctx) => this.insertBook(ctx))
      .step((ctx) => this.toDto(ctx))
      .run({ cmd });
  }

  private async insertBook(ctx: CreateBookCtx): AppResult<CreatedBookCtx> {
    const book = await this.bookRepository.insert({
      id: randomUUID(),
      title: ctx.cmd.title,
      author: ctx.cmd.author,
    });
    return ok({ ...ctx, book });
  }

  private async toDto(ctx: CreatedBookCtx): AppResult<CreatedBookDto> {
    return ok({ id: ctx.book.id, title: ctx.book.title, author: ctx.book.author });
  }
}
