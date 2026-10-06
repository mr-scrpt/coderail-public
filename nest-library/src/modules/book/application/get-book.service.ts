import { Injectable } from "@nestjs/common";
import { AppResult, err, ok } from "../../../shared/app-result";
import { Pipeline } from "../../../shared/pipeline";
import type { Book } from "../domain/book.entity";
import { BookRepository } from "../infrastructure/book.repository";

export interface GetBookCommand {
  bookId: string;
}

export interface BookDto {
  id: string;
  title: string;
  author: string;
}

interface GetBookCtx {
  cmd: GetBookCommand;
}

interface ResolvedBookCtx extends GetBookCtx {
  book: Book;
}

@Injectable()
export class GetBookService {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute(cmd: GetBookCommand): AppResult<BookDto> {
    return Pipeline.start<GetBookCtx>()
      .step((ctx) => this.resolveBook(ctx))
      .step((ctx) => this.toDto(ctx))
      .run({ cmd });
  }

  private async resolveBook(ctx: GetBookCtx): AppResult<ResolvedBookCtx> {
    const book = await this.bookRepository.findById(ctx.cmd.bookId);
    return book ? ok({ ...ctx, book }) : err("not-found", `book ${ctx.cmd.bookId} not found`);
  }

  private async toDto(ctx: ResolvedBookCtx): AppResult<BookDto> {
    return ok({ id: ctx.book.id, title: ctx.book.title, author: ctx.book.author });
  }
}
