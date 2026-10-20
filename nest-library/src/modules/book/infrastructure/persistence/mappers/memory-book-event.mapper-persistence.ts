import type { BookEvent } from "../../../domain/book-event.entity";
import type { BookEventView } from "../../../application/queries/book-event.view";
import type { MemoryBookEventRecord } from "../records/memory-book-event.record";

export const memoryBookEventMapperPersistence = {
  toMemoryBookEventRecord(bookEvent: BookEvent): MemoryBookEventRecord {
    return { id: bookEvent.id, bookId: bookEvent.bookId, kind: bookEvent.kind, occurredAt: bookEvent.occurredAt };
  },
  toBookEventView(record: MemoryBookEventRecord): BookEventView {
    return { id: record.id, bookId: record.bookId, kind: record.kind, occurredAt: record.occurredAt };
  },
};
