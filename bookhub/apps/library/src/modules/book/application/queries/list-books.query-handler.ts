import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { ok } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { normalizeText } from "../../../../shared/kernel/text-normalization";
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
  constructor(@Inject(BOOK_QUERIES) private readonly bookQueries: BookQueries) {}

  async execute(query: ListBooksQuery): AppResult<Page<BookView>> {
    return Pipeline.start<ListBooksContext>()
      .accept((p) => p
        .normalize((ctx) => this.normalizeQuery(ctx))
        .validate((ctx) => checkSchema(ListBooksQuerySchema, ctx.query, BOOK_INVALID_INPUT)))
      .inspect((p) => p.load((ctx) => this.listBooks(ctx)))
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
