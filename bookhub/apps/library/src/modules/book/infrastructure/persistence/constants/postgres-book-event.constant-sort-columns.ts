import type { PgColumn } from "drizzle-orm/pg-core";
import type { BookEventSortKey } from "../../../application/constants/book-event.constant-sort-keys";
import { POSTGRES_BOOK_EVENT_TABLE } from "../records/postgres-book-event.record";

export const POSTGRES_BOOK_EVENT_SORT_COLUMNS = {
  occurredAt: POSTGRES_BOOK_EVENT_TABLE.occurredAt,
  kind: POSTGRES_BOOK_EVENT_TABLE.kind,
} as const satisfies Record<BookEventSortKey, PgColumn>;
