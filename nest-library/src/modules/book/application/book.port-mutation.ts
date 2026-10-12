import type { Book } from "../domain/book.entity";

export interface BookPortMutation {
  add(book: Book): Promise<Book>;
  takeById(id: string): Promise<Book | undefined>;
}

export const BOOK_PORT_MUTATION = Symbol("BookPortMutation");
