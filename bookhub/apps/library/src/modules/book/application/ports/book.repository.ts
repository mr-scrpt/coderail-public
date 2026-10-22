import type { Result } from "@bookhub/core";
import type { Book } from "../../domain/book.entity";

export interface BookRepository {
  add(book: Book): Promise<Result<Book>>;
  markWithdrawn(id: string): Promise<Result<Book>>;
}

export const BOOK_REPOSITORY = Symbol("BookRepository");
