import type { Book } from "../../domain/book.entity";
import type { BookEvent } from "../../domain/book-event.entity";
import type { BookView } from "../queries/book.view";
import type { WithdrawBookCommand } from "./withdraw-book.command";

export type WithdrawBookContext = { command: WithdrawBookCommand };
export type TakenBookContext = WithdrawBookContext & { current: BookView };
export type WithdrawnBookContext = TakenBookContext & { book: Book };
export type AddedBookEventContext = WithdrawnBookContext & { bookEvent: BookEvent };
