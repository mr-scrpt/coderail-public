import type { BookSortKey } from "../../../application/constants/book.constant-sort-keys";
import type { MemoryBookRecord } from "../records/memory-book.record";

export const MEMORY_BOOK_SORT_COLUMNS = {
  title: "title",
  author: "author",
} as const satisfies Record<BookSortKey, keyof MemoryBookRecord>;
