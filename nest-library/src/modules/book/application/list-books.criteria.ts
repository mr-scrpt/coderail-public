import type { BookSortKey } from "./book-sort-key.constant-sort-keys";

export interface ListBooksCriteria {
  author: string | undefined;
  search: string | undefined;
  sort: { key: BookSortKey; direction: "asc" | "desc" };
  page: { offset: number; size: number };
}
