import type { BookView } from "./book.view";
import type { GetBookCriteria } from "./get-book.criteria";

export interface BookPortQuery {
  getBook(criteria: GetBookCriteria): Promise<BookView | undefined>;
}

export const BOOK_PORT_QUERY = Symbol("BookPortQuery");
