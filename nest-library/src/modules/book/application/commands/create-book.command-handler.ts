import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { ok } from "../../../../shared/kernel/app-result";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import type { Book } from "../../domain/book.entity";
import { bookNormalizer } from "../../domain/book.normalizer";
import { BOOK_INVALID_INPUT } from "../constants/book.constant-error-codes";
import { CreateBookCommandSchema } from "./create-book.command";
import type { CreateBookCommand } from "./create-book.command";
import type { CreatedBookOutcome } from "./book.outcome";
import type { BookPortMutation } from "../ports/book.port-mutation";
import { BOOK_PORT_MUTATION } from "../ports/book.port-mutation";

type CreateBookCtx = { command: CreateBookCommand };
type AddedBookCtx = CreateBookCtx & { book: Book };

@Injectable()
export class CreateBookCommandHandler {
  constructor(@Inject(BOOK_PORT_MUTATION) private readonly bookPortMutation: BookPortMutation) {}

  async execute(command: CreateBookCommand): AppResult<CreatedBookOutcome> {
    return Pipeline.start<CreateBookCtx>()
      .normalize((ctx) => this.normalizeCommand(ctx))
      .validate((ctx) => checkSchema(CreateBookCommandSchema, ctx.command, BOOK_INVALID_INPUT))
      .step((ctx) => this.addBook(ctx))
      .map((ctx) => this.toOutcome(ctx))
      .run({ command });
  }

  private normalizeCommand(ctx: CreateBookCtx): CreateBookCtx {
    return {
      ...ctx,
      command: {
        ...ctx.command,
        title: bookNormalizer.title(ctx.command.title),
        author: bookNormalizer.author(ctx.command.author),
      },
    };
  }

  private async addBook(ctx: CreateBookCtx): AppResult<AddedBookCtx> {
    const book = await this.bookPortMutation.add({ id: randomUUID(), title: ctx.command.title, author: ctx.command.author });
    return ok({ ...ctx, book });
  }

  private toOutcome(ctx: AddedBookCtx): CreatedBookOutcome {
    return { id: ctx.book.id, title: ctx.book.title, author: ctx.book.author };
  }
}
