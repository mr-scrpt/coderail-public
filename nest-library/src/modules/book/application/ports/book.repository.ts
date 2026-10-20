import type { Result } from "../../../../shared/kernel/app-result";
import type { Book } from "../../domain/book.entity";

export interface BookRepository {
  add(book: Book): Promise<Result<Book>>;
  markWithdrawn(id: string): Promise<Result<Book>>;
}

export const BOOK_REPOSITORY = Symbol("BookRepository");
