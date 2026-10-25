import type { PgColumn } from "drizzle-orm/pg-core";
import type { BookSortKey } from "../../../application/constants/book.constant-sort-keys";
import { POSTGRES_BOOK_TABLE } from "../records/postgres-book.record";

export const POSTGRES_BOOK_SORT_COLUMNS = {
  title: POSTGRES_BOOK_TABLE.title,
  author: POSTGRES_BOOK_TABLE.author,
} as const satisfies Record<BookSortKey, PgColumn>;
