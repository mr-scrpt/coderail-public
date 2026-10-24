import type { PgColumn } from "drizzle-orm/pg-core";
import type { BookSortKey } from "../../../application/constants/book.constant-sort-keys";
import { PGLITE_BOOK_TABLE } from "../records/pglite-book.record";

export const PGLITE_BOOK_SORT_COLUMNS = {
  title: PGLITE_BOOK_TABLE.title,
  author: PGLITE_BOOK_TABLE.author,
} as const satisfies Record<BookSortKey, PgColumn>;
