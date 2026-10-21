import { Inject, Injectable } from "@nestjs/common";
import { AppErrors } from "../../../../shared/kernel/app-error";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { err, ok } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { bookNormalizer } from "../../domain/book.normalizer";
import { BOOK_ERROR_DOMAIN, BOOK_ERROR_REASONS, BOOK_INVALID_INPUT } from "../constants/book.constant-error-codes";
import type { BookEventView } from "./book-event.view";
import { ListBookEventsQuerySchema } from "./list-book-events.query";
import type { ListBookEventsQuery } from "./list-book-events.query";
import type { ListBookEventsContext, ListedBookEventsContext } from "./list-book-events.context";
import type { BookQueries } from "../ports/book.queries";
import { BOOK_QUERIES } from "../ports/book.queries";
import type { BookEventQueries } from "../ports/book-event.queries";
import { BOOK_EVENT_QUERIES } from "../ports/book-event.queries";

@Injectable()
export class ListBookEventsQueryHandler {
  constructor(
    @Inject(BOOK_QUERIES) private readonly bookQueries: BookQueries,
    @Inject(BOOK_EVENT_QUERIES) private readonly bookEventQueries: BookEventQueries,
  ) {}

  async execute(query: ListBookEventsQuery): AppResult<Page<BookEventView>> {
    return Pipeline.start<ListBookEventsContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeQuery(ctx))
        .validate((ctx) => checkSchema(ListBookEventsQuerySchema, ctx.query, BOOK_INVALID_INPUT)))
      .inspect((p) => p
        .ensure((ctx) => this.ensureBookExists(ctx))
        .load((ctx) => this.listBookEvents(ctx)))
      .map((ctx) => this.toPage(ctx))
      .run({ query });
  }

  private normalizeQuery(ctx: ListBookEventsContext): ListBookEventsContext {
    return { ...ctx, query: { ...ctx.query, bookId: bookNormalizer.id(ctx.query.bookId) } };
  }

  private async ensureBookExists(ctx: ListBookEventsContext): AppResult<void> {
    const exists = await this.bookQueries.existsById(ctx.query.bookId);
    return exists
      ? ok(undefined)
      : err(
          AppErrors.notFound(`book ${ctx.query.bookId} not found`, {
            reason: BOOK_ERROR_REASONS.BOOK_NOT_FOUND,
            domain: BOOK_ERROR_DOMAIN,
          }),
        );
  }

  private async listBookEvents(ctx: ListBookEventsContext): AppResult<ListedBookEventsContext> {
    const result = await this.bookEventQueries.listBookEvents(ctx.query);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
  }

  private toPage(ctx: ListedBookEventsContext): Page<BookEventView> {
    return ctx.page;
  }
}
