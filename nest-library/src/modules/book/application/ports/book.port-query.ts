import type { Result } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import type { BookView } from "../queries/book.view";
import type { GetBookCriteria } from "../queries/get-book.criteria";
import type { ListBooksCriteria } from "../queries/list-books.criteria";

export interface BookPortQuery {
  getBook(criteria: GetBookCriteria): Promise<BookView | undefined>;
  listBooks(criteria: ListBooksCriteria): Promise<Result<Page<BookView>>>;
  existsById(id: string): Promise<boolean>;
}

export const BOOK_PORT_QUERY = Symbol("BookPortQuery");
