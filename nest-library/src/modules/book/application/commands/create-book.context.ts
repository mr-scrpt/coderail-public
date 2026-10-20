import type { Book } from "../../domain/book.entity";
import type { BookEvent } from "../../domain/book-event.entity";
import type { CreateBookCommand } from "./create-book.command";

export type CreateBookContext = { command: CreateBookCommand };
export type AddedBookContext = CreateBookContext & { book: Book };
export type AddedBookEventContext = AddedBookContext & { bookEvent: BookEvent };
