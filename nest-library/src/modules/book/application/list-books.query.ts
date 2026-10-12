import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../shared/kernel/app-result";
import { ok } from "../../../shared/kernel/app-result";
import type { Page } from "../../../shared/kernel/page";
import { Pipeline } from "../../../shared/kernel/pipeline";
import { checkSchema } from "../../../shared/kernel/schema-check";
import { BOOK_INVALID_INPUT } from "./book.constant-error-codes";
import type { BookView } from "./book.view";
import { ListBooksCriteriaSchema } from "./list-books.criteria";
import type { ListBooksCriteria } from "./list-books.criteria";
import type { BookPortQuery } from "./book.port-query";
import { BOOK_PORT_QUERY } from "./book.port-query";

type ListBooksCtx = { criteria: ListBooksCriteria };
type ListedBooksCtx = ListBooksCtx & { page: Page<BookView> };

@Injectable()
export class ListBooksQuery {
  constructor(@Inject(BOOK_PORT_QUERY) private readonly books: BookPortQuery) {}

  async execute(criteria: ListBooksCriteria): AppResult<Page<BookView>> {
    return Pipeline.start<ListBooksCtx>()
      .validate((ctx) => checkSchema(ListBooksCriteriaSchema, ctx.criteria, BOOK_INVALID_INPUT))
      .step((ctx) => this.listBooks(ctx))
      .map((ctx) => this.toPage(ctx))
      .run({ criteria });
  }

  private async listBooks(ctx: ListBooksCtx): AppResult<ListedBooksCtx> {
    const result = await this.books.listBooks(ctx.criteria);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
  }

  private toPage(ctx: ListedBooksCtx): Page<BookView> {
    return ctx.page;
  }
}
