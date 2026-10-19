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
import type { CreateBookContext, AddedBookContext } from "./create-book.context";
import type { BookOutcome } from "./book.outcome";
import type { BookRepository } from "../ports/book.repository";
import { BOOK_REPOSITORY } from "../ports/book.repository";

@Injectable()
export class CreateBookCommandHandler {
  constructor(
    @Inject(TRANSACTION) private readonly transaction: Transaction,
    @Inject(BOOK_REPOSITORY) private readonly bookRepository: BookRepository,
  ) {}

  async execute(command: CreateBookCommand): AppResult<BookOutcome> {
    return Pipeline.start<CreateBookContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeCommand(ctx))
        .validate((ctx) => checkSchema(CreateBookCommandSchema, ctx.command, BOOK_INVALID_INPUT)))
      .transact(this.transaction, (p) => p.write((ctx) => this.addBook(ctx)))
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
    const added = await this.bookRepository.add({ id: ctx.command.id, title: ctx.command.title, author: ctx.command.author });
    return added.ok ? ok({ ...ctx, book: added.value }) : added;
  }

  private toOutcome(ctx: AddedBookContext): BookOutcome {
    return { id: ctx.book.id, title: ctx.book.title, author: ctx.book.author };
  }
}
