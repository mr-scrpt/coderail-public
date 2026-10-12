import type { Book } from "../../domain/book.entity";
import type { BookView } from "../../application/book.view";
import type { MemoryBookRecord } from "./memory-book.record";

export const memoryBookMapperPersistence = {
  toMemoryBookRecord(book: Book): MemoryBookRecord {
    return { id: book.id, title: book.title, author: book.author };
  },
  toBook(record: MemoryBookRecord): Book {
    return { id: record.id, title: record.title, author: record.author };
  },
  toBookView(record: MemoryBookRecord): BookView {
    return { id: record.id, title: record.title, author: record.author };
  },
};
