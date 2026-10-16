import type { Page } from "../../../../shared/kernel/page";
import type { BookView } from "./book.view";
import type { ListBooksQuery } from "./list-books.query";

export type ListBooksContext = { query: ListBooksQuery };
export type ListedBooksContext = ListBooksContext & { page: Page<BookView> };
