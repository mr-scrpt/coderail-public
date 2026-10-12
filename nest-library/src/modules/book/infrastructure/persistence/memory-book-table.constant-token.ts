import type { MemoryBookRecord } from "./memory-book.record";

export const MEMORY_BOOK_TABLE = Symbol("MemoryBookTable");

export type MemoryBookTable = Map<string, MemoryBookRecord>;
