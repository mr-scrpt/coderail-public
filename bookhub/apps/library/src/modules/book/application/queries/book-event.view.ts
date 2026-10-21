import type { BookEvent } from "../../domain/book-event.entity";

export interface BookEventView {
  id: string;
  bookId: string;
  kind: BookEvent["kind"];
  occurredAt: string;
}
