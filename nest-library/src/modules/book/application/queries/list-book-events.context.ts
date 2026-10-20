import type { Page } from "../../../../shared/kernel/page";
import type { BookEventView } from "./book-event.view";
import type { ListBookEventsQuery } from "./list-book-events.query";

export type ListBookEventsContext = { query: ListBookEventsQuery };
export type ListedBookEventsContext = ListBookEventsContext & { page: Page<BookEventView> };
