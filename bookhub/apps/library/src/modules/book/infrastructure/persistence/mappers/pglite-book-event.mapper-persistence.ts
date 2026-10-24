import type { PgliteInsertRow } from "@packages/persistence-pglite";
import type { BookEvent } from "../../../domain/book-event.entity";
import type { BookEventView } from "../../../application/queries/book-event.view";
import type { PGLITE_BOOK_EVENT_TABLE, PgliteBookEventRecord } from "../records/pglite-book-event.record";

export const pgliteBookEventMapperPersistence = {
  toPgliteBookEventRecord(bookEvent: BookEvent): PgliteInsertRow<typeof PGLITE_BOOK_EVENT_TABLE> {
    return { id: bookEvent.id, bookId: bookEvent.bookId, kind: bookEvent.kind, occurredAt: new Date(bookEvent.occurredAt) };
  },
  toBookEventView(record: PgliteBookEventRecord): BookEventView {
    return { id: record.id, bookId: record.bookId, kind: record.kind, occurredAt: record.occurredAt.toISOString() };
  },
};
