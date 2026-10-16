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
import { ListBooksCriteriaSchema } from "./list-books.criteria";
import type { ListBooksCriteria } from "./list-books.criteria";
import type { BookPortQuery } from "../ports/book.port-query";
import { BOOK_PORT_QUERY } from "../ports/book.port-query";

type ListBooksCtx = { criteria: ListBooksCriteria };
type ListedBooksCtx = ListBooksCtx & { page: Page<BookView> };

@Injectable()
export class ListBooksQueryHandler {
  constructor(@Inject(BOOK_PORT_QUERY) private readonly bookPortQuery: BookPortQuery) {}

  async execute(criteria: ListBooksCriteria): AppResult<Page<BookView>> {
    return Pipeline.start<ListBooksCtx>()
      .normalize((ctx) => this.normalizeCriteria(ctx))
      .validate((ctx) => checkSchema(ListBooksCriteriaSchema, ctx.criteria, BOOK_INVALID_INPUT))
      .step((ctx) => this.listBooks(ctx))
      .map((ctx) => this.toPage(ctx))
      .run({ criteria });
  }

  private normalizeCriteria(ctx: ListBooksCtx): ListBooksCtx {
    return {
      ...ctx,
      criteria: {
        ...ctx.criteria,
        author: ctx.criteria.author === undefined ? undefined : bookNormalizer.author(ctx.criteria.author),
        search: ctx.criteria.search === undefined ? undefined : normalizeText(ctx.criteria.search),
      },
    };
  }

  private async listBooks(ctx: ListBooksCtx): AppResult<ListedBooksCtx> {
    const result = await this.bookPortQuery.listBooks(ctx.criteria);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
  }

  private toPage(ctx: ListedBooksCtx): Page<BookView> {
    return ctx.page;
  }
}
