import type { Result } from "../../../../shared/kernel/app-result";
import type { Page } from "../../../../shared/kernel/page";
import type { BookView } from "../queries/book.view";
import type { GetBookQuery } from "../queries/get-book.query";
import type { ListBooksQuery } from "../queries/list-books.query";

export interface BookQueries {
  getBook(query: GetBookQuery): Promise<BookView | undefined>;
  listBooks(query: ListBooksQuery): Promise<Result<Page<BookView>>>;
  existsById(id: string): Promise<boolean>;
  existsAvailableById(id: string): Promise<boolean>;
}

export const BOOK_QUERIES = Symbol("BookQueries");
