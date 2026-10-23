import { AppErrors, ERROR_REASONS } from "@packages/core";
import { PROJECT } from "@packages/identity";
import type { MemoryConstraints } from "@packages/persistence-memory";
import type { BookEvent } from "../../../domain/book-event.entity";

export const MEMORY_BOOK_EVENT_TABLE = "book_events";

export interface MemoryBookEventRecord {
  id: string;
  bookId: string;
  kind: BookEvent["kind"];
  occurredAt: string;
}

export const MEMORY_BOOK_EVENT_CONSTRAINTS = {
  book_events_pkey: {
    key: (record) => record.id,
    violation: (record) =>
      AppErrors.internal(`book event ${record.id} collides with an existing one`, {
        reason: ERROR_REASONS.INTERNAL_ERROR,
        domain: PROJECT.name,
      }),
  },
} as const satisfies MemoryConstraints<MemoryBookEventRecord>;
