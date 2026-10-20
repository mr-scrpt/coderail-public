import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { AppErrors } from "../../../../shared/kernel/app-error";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { err, ok } from "../../../../shared/kernel/app-result";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { TRANSACTION } from "../../../../shared/kernel/transaction";
import type { Transaction } from "../../../../shared/kernel/transaction";
import { bookNormalizer } from "../../domain/book.normalizer";
import { WithdrawBookCommandSchema } from "./withdraw-book.command";
import type { WithdrawBookCommand } from "./withdraw-book.command";
import type { WithdrawBookContext, TakenBookContext, WithdrawnBookContext, AddedBookEventContext } from "./withdraw-book.context";
import type { BookOutcome } from "./book.outcome";
import { BOOK_ERROR_DOMAIN, BOOK_ERROR_REASONS, BOOK_INVALID_INPUT } from "../constants/book.constant-error-codes";
import type { BookRepository } from "../ports/book.repository";
import { BOOK_REPOSITORY } from "../ports/book.repository";
import type { BookEventRepository } from "../ports/book-event.repository";
import { BOOK_EVENT_REPOSITORY } from "../ports/book-event.repository";
import type { BookQueries } from "../ports/book.queries";
import { BOOK_QUERIES } from "../ports/book.queries";

@Injectable()
export class WithdrawBookCommandHandler {
  constructor(
    @Inject(BOOK_QUERIES) private readonly bookQueries: BookQueries,
    @Inject(TRANSACTION) private readonly transaction: Transaction,
    @Inject(BOOK_REPOSITORY) private readonly bookRepository: BookRepository,
    @Inject(BOOK_EVENT_REPOSITORY) private readonly bookEventRepository: BookEventRepository,
  ) {}

  async execute(command: WithdrawBookCommand): AppResult<BookOutcome> {
    return Pipeline.start<WithdrawBookContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeCommand(ctx))
        .validate((ctx) => checkSchema(WithdrawBookCommandSchema, ctx.command, BOOK_INVALID_INPUT)))
      .inspect((p) => p
        .load((ctx) => this.takeBook(ctx))
        .ensure((ctx) => this.ensureAvailable(ctx)))
      .transact(this.transaction, (p) => p
        .write((ctx) => this.markWithdrawn(ctx))
        .write((ctx) => this.addBookEvent(ctx)))
      .map((ctx) => this.toOutcome(ctx))
      .run({ command });
  }

  private normalizeCommand(ctx: WithdrawBookContext): WithdrawBookContext {
    return { ...ctx, command: { ...ctx.command, id: bookNormalizer.id(ctx.command.id) } };
  }

  private async takeBook(ctx: WithdrawBookContext): AppResult<TakenBookContext> {
    const current = await this.bookQueries.getBook({ id: ctx.command.id });
    return current
      ? ok({ ...ctx, current })
      : err(
          AppErrors.notFound(`book ${ctx.command.id} not found`, {
            reason: BOOK_ERROR_REASONS.BOOK_NOT_FOUND,
            domain: BOOK_ERROR_DOMAIN,
          }),
        );
  }

  private async ensureAvailable(ctx: TakenBookContext): AppResult<void> {
    return ctx.current.status === "AVAILABLE"
      ? ok(undefined)
      : err(
          AppErrors.failedPrecondition(`book ${ctx.current.id} is already withdrawn`, {
            reason: BOOK_ERROR_REASONS.BOOK_ALREADY_WITHDRAWN,
            domain: BOOK_ERROR_DOMAIN,
          }),
        );
  }

  private async markWithdrawn(ctx: TakenBookContext): AppResult<WithdrawnBookContext> {
    const marked = await this.bookRepository.markWithdrawn(ctx.current.id);
    return marked.ok ? ok({ ...ctx, book: marked.value }) : marked;
  }

  private async addBookEvent(ctx: WithdrawnBookContext): AppResult<AddedBookEventContext> {
    const added = await this.bookEventRepository.add({
      id: randomUUID(),
      bookId: ctx.book.id,
      kind: "WITHDRAWN",
      occurredAt: new Date().toISOString(),
    });
    return added.ok ? ok({ ...ctx, bookEvent: added.value }) : added;
  }

  private toOutcome(ctx: AddedBookEventContext): BookOutcome {
    return { id: ctx.book.id, title: ctx.book.title, author: ctx.book.author, status: ctx.book.status };
  }
}
