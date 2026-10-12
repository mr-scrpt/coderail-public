import type { Result } from "../../../shared/kernel/app-result";
import type { Page } from "../../../shared/kernel/page";
import type { BookView } from "./book.view";
import type { GetBookCriteria } from "./get-book.criteria";
import type { ListBooksCriteria } from "./list-books.criteria";

export interface BookPortQuery {
  getBook(criteria: GetBookCriteria): Promise<BookView | undefined>;
  listBooks(criteria: ListBooksCriteria): Promise<Result<Page<BookView>>>;
}

export const BOOK_PORT_QUERY = Symbol("BookPortQuery");
