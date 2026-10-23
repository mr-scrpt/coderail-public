import type { Result, Page } from "@packages/core";
import type { BookEventView } from "../queries/book-event.view";
import type { ListBookEventsQuery } from "../queries/list-book-events.query";

export interface BookEventQueries {
  listBookEvents(query: ListBookEventsQuery): Promise<Result<Page<BookEventView>>>;
}

export const BOOK_EVENT_QUERIES = Symbol("BookEventQueries");
