import type { BookView } from "./book.view";

export const BOOK_SORT_KEYS = ["title", "author"] as const satisfies readonly (keyof BookView)[];

export type BookSortKey = (typeof BOOK_SORT_KEYS)[number];
