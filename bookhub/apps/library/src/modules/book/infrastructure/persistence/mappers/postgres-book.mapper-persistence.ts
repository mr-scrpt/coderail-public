import type { PostgresInsertRow } from "@packages/persistence-postgres";
import type { Book } from "../../../domain/book.entity";
import type { BookView } from "../../../application/queries/book.view";
import type { POSTGRES_BOOK_TABLE, PostgresBookRecord } from "../records/postgres-book.record";

export const postgresBookMapperPersistence = {
  toPostgresBookRecord(book: Book): PostgresInsertRow<typeof POSTGRES_BOOK_TABLE> {
    return { id: book.id, title: book.title, author: book.author, status: book.status };
  },
  toBook(record: PostgresBookRecord): Book {
    return { id: record.id, title: record.title, author: record.author, status: record.status };
  },
  toBookView(record: PostgresBookRecord): BookView {
    return { id: record.id, title: record.title, author: record.author, status: record.status };
  },
};
