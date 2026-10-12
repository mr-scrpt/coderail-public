import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../shared/kernel/app-result";
import { ok } from "../../../shared/kernel/app-result";
import { Pipeline } from "../../../shared/kernel/pipeline";
import type { Book } from "../domain/book.entity";
import type { CreateBookCommand } from "./create-book.command";
import type { CreatedBookOutcome } from "./created-book.outcome";
import type { BookPortMutation } from "./book.port-mutation";
import { BOOK_PORT_MUTATION } from "./book.port-mutation";

type CreateBookCtx = { command: CreateBookCommand };
type AddedBookCtx = CreateBookCtx & { book: Book };

@Injectable()
export class CreateBookMutation {
  constructor(@Inject(BOOK_PORT_MUTATION) private readonly books: BookPortMutation) {}

  async execute(command: CreateBookCommand): AppResult<CreatedBookOutcome> {
    return Pipeline.start<CreateBookCtx>()
      .step((ctx) => this.addBook(ctx))
      .step((ctx) => this.toOutcome(ctx))
      .run({ command });
  }

  private async addBook(ctx: CreateBookCtx): AppResult<AddedBookCtx> {
    const book = await this.books.add({ id: randomUUID(), title: ctx.command.title, author: ctx.command.author });
    return ok({ ...ctx, book });
  }

  private async toOutcome(ctx: AddedBookCtx): AppResult<CreatedBookOutcome> {
    return ok({ id: ctx.book.id, title: ctx.book.title, author: ctx.book.author });
  }
}
