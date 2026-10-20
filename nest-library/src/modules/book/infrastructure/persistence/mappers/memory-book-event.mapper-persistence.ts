import type { BookEvent } from "../../../domain/book-event.entity";
import type { MemoryBookEventRecord } from "../records/memory-book-event.record";

export const memoryBookEventMapperPersistence = {
  toMemoryBookEventRecord(bookEvent: BookEvent): MemoryBookEventRecord {
    return { id: bookEvent.id, bookId: bookEvent.bookId, kind: bookEvent.kind, occurredAt: bookEvent.occurredAt };
  },
};
