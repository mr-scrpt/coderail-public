import type { BookSortKey } from "../../application/book-sort-key.constant-sort-keys";
import type { MemoryBookRecord } from "./memory-book.record";

export const MEMORY_BOOK_SORT_COLUMNS = {
  title: "title",
  author: "author",
} as const satisfies Record<BookSortKey, keyof MemoryBookRecord>;
