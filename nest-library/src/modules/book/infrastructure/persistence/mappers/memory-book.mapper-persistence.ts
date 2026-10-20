import type { Book } from "../../../domain/book.entity";
import type { BookView } from "../../../application/queries/book.view";
import type { MemoryBookRecord } from "../records/memory-book.record";

export const memoryBookMapperPersistence = {
  toMemoryBookRecord(book: Book): MemoryBookRecord {
    return { id: book.id, title: book.title, author: book.author, status: book.status };
  },
  toBook(record: MemoryBookRecord): Book {
    return { id: record.id, title: record.title, author: record.author, status: record.status };
  },
  toBookView(record: MemoryBookRecord): BookView {
    return { id: record.id, title: record.title, author: record.author, status: record.status };
  },
};
