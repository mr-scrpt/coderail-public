import { AppErrors } from "../../../../../shared/kernel/app-error";
import { APP_ERROR_DOMAIN, ERROR_REASONS } from "../../../../../shared/kernel/error-reasons";
import type { MemoryConstraints } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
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
        domain: APP_ERROR_DOMAIN,
      }),
  },
} as const satisfies MemoryConstraints<MemoryBookEventRecord>;
