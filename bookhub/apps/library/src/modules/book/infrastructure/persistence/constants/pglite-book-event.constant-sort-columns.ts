import type { PgColumn } from "drizzle-orm/pg-core";
import type { BookEventSortKey } from "../../../application/constants/book-event.constant-sort-keys";
import { PGLITE_BOOK_EVENT_TABLE } from "../records/pglite-book-event.record";

export const PGLITE_BOOK_EVENT_SORT_COLUMNS = {
  occurredAt: PGLITE_BOOK_EVENT_TABLE.occurredAt,
  kind: PGLITE_BOOK_EVENT_TABLE.kind,
} as const satisfies Record<BookEventSortKey, PgColumn>;
