import type { PgliteInsertRow } from "@packages/persistence-pglite";
import type { Book } from "../../../domain/book.entity";
import type { BookView } from "../../../application/queries/book.view";
import type { PGLITE_BOOK_TABLE, PgliteBookRecord } from "../records/pglite-book.record";

export const pgliteBookMapperPersistence = {
  toPgliteBookRecord(book: Book): PgliteInsertRow<typeof PGLITE_BOOK_TABLE> {
    return { id: book.id, title: book.title, author: book.author, status: book.status };
  },
  toBook(record: PgliteBookRecord): Book {
    return { id: record.id, title: record.title, author: record.author, status: record.status };
  },
  toBookView(record: PgliteBookRecord): BookView {
    return { id: record.id, title: record.title, author: record.author, status: record.status };
  },
};
