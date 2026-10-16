import type { Book } from "../../domain/book.entity";

export interface BookRepository {
  add(book: Book): Promise<Book>;
}

export const BOOK_REPOSITORY = Symbol("BookRepository");
