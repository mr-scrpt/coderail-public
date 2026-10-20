import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { ok } from "../../../../shared/kernel/app-result";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { TRANSACTION } from "../../../../shared/kernel/transaction";
import type { Transaction } from "../../../../shared/kernel/transaction";
import { bookNormalizer } from "../../domain/book.normalizer";
import { BOOK_INVALID_INPUT } from "../constants/book.constant-error-codes";
import { CreateBookCommandSchema } from "./create-book.command";
import type { CreateBookCommand } from "./create-book.command";
import type { CreateBookContext, AddedBookContext, AddedBookEventContext } from "./create-book.context";
import type { BookOutcome } from "./book.outcome";
import type { BookRepository } from "../ports/book.repository";
import { BOOK_REPOSITORY } from "../ports/book.repository";
import type { BookEventRepository } from "../ports/book-event.repository";
import { BOOK_EVENT_REPOSITORY } from "../ports/book-event.repository";

@Injectable()
export class CreateBookCommandHandler {
  constructor(
    @Inject(TRANSACTION) private readonly transaction: Transaction,
    @Inject(BOOK_REPOSITORY) private readonly bookRepository: BookRepository,
    @Inject(BOOK_EVENT_REPOSITORY) private readonly bookEventRepository: BookEventRepository,
  ) {}

  async execute(command: CreateBookCommand): AppResult<BookOutcome> {
    return Pipeline.start<CreateBookContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeCommand(ctx))
        .validate((ctx) => checkSchema(CreateBookCommandSchema, ctx.command, BOOK_INVALID_INPUT)))
      .transact(this.transaction, (p) => p
        .write((ctx) => this.addBook(ctx))
        .write((ctx) => this.addBookEvent(ctx)))
      .map((ctx) => this.toOutcome(ctx))
      .run({ command });
  }

  private normalizeCommand(ctx: CreateBookContext): CreateBookContext {
    return {
      ...ctx,
      command: {
        ...ctx.command,
        id: bookNormalizer.id(ctx.command.id),
        title: bookNormalizer.title(ctx.command.title),
        author: bookNormalizer.author(ctx.command.author),
      },
    };
  }

  private async addBook(ctx: CreateBookContext): AppResult<AddedBookContext> {
    const added = await this.bookRepository.add({
      id: ctx.command.id,
      title: ctx.command.title,
      author: ctx.command.author,
      status: "AVAILABLE",
    });
    return added.ok ? ok({ ...ctx, book: added.value }) : added;
  }

  private async addBookEvent(ctx: AddedBookContext): AppResult<AddedBookEventContext> {
    const added = await this.bookEventRepository.add({
      id: randomUUID(),
      bookId: ctx.book.id,
      kind: "CREATED",
      occurredAt: new Date().toISOString(),
    });
    return added.ok ? ok({ ...ctx, bookEvent: added.value }) : added;
  }

  private toOutcome(ctx: AddedBookEventContext): BookOutcome {
    return { id: ctx.book.id, title: ctx.book.title, author: ctx.book.author, status: ctx.book.status };
  }
}
