import type { PostgresInsertRow } from "@packages/persistence-postgres";
import type { BookEvent } from "../../../domain/book-event.entity";
import type { BookEventView } from "../../../application/queries/book-event.view";
import type { POSTGRES_BOOK_EVENT_TABLE, PostgresBookEventRecord } from "../records/postgres-book-event.record";

export const postgresBookEventMapperPersistence = {
  toPostgresBookEventRecord(bookEvent: BookEvent): PostgresInsertRow<typeof POSTGRES_BOOK_EVENT_TABLE> {
    return { id: bookEvent.id, bookId: bookEvent.bookId, kind: bookEvent.kind, occurredAt: new Date(bookEvent.occurredAt) };
  },
  toBookEventView(record: PostgresBookEventRecord): BookEventView {
    return { id: record.id, bookId: record.bookId, kind: record.kind, occurredAt: record.occurredAt.toISOString() };
  },
};
