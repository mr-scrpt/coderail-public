import type { Book } from "../../domain/book.entity";
import type { CreateBookCommand } from "./create-book.command";

export type CreateBookContext = { command: CreateBookCommand };
export type AddedBookContext = CreateBookContext & { book: Book };
