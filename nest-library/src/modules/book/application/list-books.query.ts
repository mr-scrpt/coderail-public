import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../shared/kernel/app-result";
import { ok } from "../../../shared/kernel/app-result";
import type { Page } from "../../../shared/kernel/page";
import type { BookView } from "./book.view";
import type { ListBooksCriteria } from "./list-books.criteria";
import type { BookPortQuery } from "./book.port-query";
import { BOOK_PORT_QUERY } from "./book.port-query";

@Injectable()
export class ListBooksQuery {
  constructor(@Inject(BOOK_PORT_QUERY) private readonly books: BookPortQuery) {}

  async execute(criteria: ListBooksCriteria): AppResult<Page<BookView>> {
    return ok(await this.books.listBooks(criteria));
  }
}
