import type { BookView } from "./book.view";
import type { GetBookQuery } from "./get-book.query";

export type GetBookContext = { query: GetBookQuery };
export type FoundBookContext = GetBookContext & { view: BookView };
