import { Inject, Injectable } from "@nestjs/common";
import { AppErrors } from "../../../shared/kernel/app-error";
import type { AppResult } from "../../../shared/kernel/app-result";
import { err, ok } from "../../../shared/kernel/app-result";
import { Pipeline } from "../../../shared/kernel/pipeline";
import { checkSchema } from "../../../shared/kernel/schema-check";
import { BOOK_ERROR_DOMAIN, BOOK_ERROR_REASONS, BOOK_INVALID_INPUT } from "./book.constant-error-codes";
import type { BookView } from "./book.view";
import { GetBookCriteriaSchema } from "./get-book.criteria";
import type { GetBookCriteria } from "./get-book.criteria";
import type { BookPortQuery } from "./book.port-query";
import { BOOK_PORT_QUERY } from "./book.port-query";

type GetBookCtx = { criteria: GetBookCriteria };
type FoundBookCtx = GetBookCtx & { view: BookView };

@Injectable()
export class GetBookQuery {
  constructor(@Inject(BOOK_PORT_QUERY) private readonly books: BookPortQuery) {}

  async execute(criteria: GetBookCriteria): AppResult<BookView> {
    return Pipeline.start<GetBookCtx>()
      .validate((ctx) => checkSchema(GetBookCriteriaSchema, ctx.criteria, BOOK_INVALID_INPUT))
      .step((ctx) => this.findBook(ctx))
      .map((ctx) => this.toView(ctx))
      .run({ criteria });
  }

  private async findBook(ctx: GetBookCtx): AppResult<FoundBookCtx> {
    const view = await this.books.getBook(ctx.criteria);
    return view
      ? ok({ ...ctx, view })
      : err(
          AppErrors.notFound(`book ${ctx.criteria.id} not found`, {
            reason: BOOK_ERROR_REASONS.BOOK_NOT_FOUND,
            domain: BOOK_ERROR_DOMAIN,
          }),
        );
  }

  private toView(ctx: FoundBookCtx): BookView {
    return ctx.view;
  }
}
