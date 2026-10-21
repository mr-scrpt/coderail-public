import type { BookEventView } from "../queries/book-event.view";

export const BOOK_EVENT_SORT_KEYS = ["occurredAt", "kind"] as const satisfies readonly (keyof BookEventView)[];

export type BookEventSortKey = (typeof BOOK_EVENT_SORT_KEYS)[number];
