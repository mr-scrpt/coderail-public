import type { BookEventSortKey } from "../../../application/constants/book-event.constant-sort-keys";
import type { MemoryBookEventRecord } from "../records/memory-book-event.record";

export const MEMORY_BOOK_EVENT_SORT_COLUMNS = {
  occurredAt: "occurredAt",
  kind: "kind",
} as const satisfies Record<BookEventSortKey, keyof MemoryBookEventRecord>;
