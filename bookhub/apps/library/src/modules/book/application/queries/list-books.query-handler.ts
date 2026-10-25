import { Inject, Injectable } from "@nestjs/common";
import { ok, Pipeline, checkSchema, normalizeText, TRANSACTION } from "@packages/core";
import type { AppResult, Page, Transaction } from "@packages/core";
import { bookNormalizer } from "../../domain/book.normalizer";
import { BOOK_INVALID_INPUT } from "../constants/book.constant-error-codes";
import type { BookView } from "./book.view";
import { ListBooksQuerySchema } from "./list-books.query";
import type { ListBooksQuery } from "./list-books.query";
import type { ListBooksContext, ListedBooksContext } from "./list-books.context";
import type { BookQueries } from "../ports/book.queries";
import { BOOK_QUERIES } from "../ports/book.queries";

@Injectable()
export class ListBooksQueryHandler {
  constructor(
    @Inject(TRANSACTION) private readonly transaction: Transaction,
    @Inject(BOOK_QUERIES) private readonly bookQueries: BookQueries,
  ) {}

  async execute(query: ListBooksQuery): AppResult<Page<BookView>> {
    return Pipeline.query<ListBooksContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeQuery(ctx))
        .validate((ctx) => checkSchema(ListBooksQuerySchema, ctx.query, BOOK_INVALID_INPUT)))
      .transact(this.transaction, (p) => p.load((ctx) => this.listBooks(ctx)))
      .map((ctx) => this.toPage(ctx))
      .run({ query });
  }

  private normalizeQuery(ctx: ListBooksContext): ListBooksContext {
    return {
      ...ctx,
      query: {
        ...ctx.query,
        author: ctx.query.author === undefined ? undefined : bookNormalizer.author(ctx.query.author),
        search: ctx.query.search === undefined ? undefined : normalizeText(ctx.query.search),
      },
    };
  }

  private async listBooks(ctx: ListBooksContext): AppResult<ListedBooksContext> {
    const result = await this.bookQueries.listBooks(ctx.query);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
  }

  private toPage(ctx: ListedBooksContext): Page<BookView> {
    return ctx.page;
  }
}
