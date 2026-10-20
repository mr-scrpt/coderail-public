import type { Result } from "../../../../shared/kernel/app-result";
import type { BookEvent } from "../../domain/book-event.entity";

export interface BookEventRepository {
  add(bookEvent: BookEvent): Promise<Result<BookEvent>>;
}

export const BOOK_EVENT_REPOSITORY = Symbol("BookEventRepository");
