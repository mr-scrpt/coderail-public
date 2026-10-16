import { Inject, Injectable } from "@nestjs/common";
import { AppErrors } from "../../../../shared/kernel/app-error";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { err, ok } from "../../../../shared/kernel/app-result";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { bookNormalizer } from "../../domain/book.normalizer";
import { BOOK_ERROR_DOMAIN, BOOK_ERROR_REASONS, BOOK_INVALID_INPUT } from "../constants/book.constant-error-codes";
import type { BookView } from "./book.view";
import { GetBookQuerySchema } from "./get-book.query";
import type { GetBookQuery } from "./get-book.query";
import type { BookPortQuery } from "../ports/book.port-query";
import { BOOK_PORT_QUERY } from "../ports/book.port-query";

type GetBookCtx = { query: GetBookQuery };
type FoundBookCtx = GetBookCtx & { view: BookView };

@Injectable()
export class GetBookQueryHandler {
  constructor(@Inject(BOOK_PORT_QUERY) private readonly bookPortQuery: BookPortQuery) {}

  async execute(query: GetBookQuery): AppResult<BookView> {
    return Pipeline.start<GetBookCtx>()
      .normalize((ctx) => this.normalizeQuery(ctx))
      .validate((ctx) => checkSchema(GetBookQuerySchema, ctx.query, BOOK_INVALID_INPUT))
      .step((ctx) => this.findBook(ctx))
      .map((ctx) => this.toView(ctx))
      .run({ query });
  }

  private normalizeQuery(ctx: GetBookCtx): GetBookCtx {
    return { ...ctx, query: { ...ctx.query, id: bookNormalizer.id(ctx.query.id) } };
  }

  private async findBook(ctx: GetBookCtx): AppResult<FoundBookCtx> {
    const view = await this.bookPortQuery.getBook(ctx.query);
    return view
      ? ok({ ...ctx, view })
      : err(
          AppErrors.notFound(`book ${ctx.query.id} not found`, {
            reason: BOOK_ERROR_REASONS.BOOK_NOT_FOUND,
            domain: BOOK_ERROR_DOMAIN,
          }),
        );
  }

  private toView(ctx: FoundBookCtx): BookView {
    return ctx.view;
  }
}
