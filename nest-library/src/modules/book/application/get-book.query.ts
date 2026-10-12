import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../shared/kernel/app-result";
import { err, ok } from "../../../shared/kernel/app-result";
import type { BookView } from "./book.view";
import type { GetBookCriteria } from "./get-book.criteria";
import type { BookPortQuery } from "./book.port-query";
import { BOOK_PORT_QUERY } from "./book.port-query";

@Injectable()
export class GetBookQuery {
  constructor(@Inject(BOOK_PORT_QUERY) private readonly books: BookPortQuery) {}

  async execute(criteria: GetBookCriteria): AppResult<BookView> {
    const view = await this.books.getBook(criteria);
    return view ? ok(view) : err("not-found", `book ${criteria.bookId} not found`);
  }
}
