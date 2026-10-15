import { z } from "zod";
import { SORT_DIRECTIONS } from "../../../../shared/kernel/sort-direction";
import { BOOK_SORT_KEYS } from "../constants/book.constant-sort-keys";
import { LIST_BOOKS } from "../constants/list-books.constant-tuning";

const FILTER_TEXT = z.string().min(1).max(LIST_BOOKS.maxTextLength).optional();

export const ListBooksCriteriaSchema = z.object({
  author: FILTER_TEXT,
  search: FILTER_TEXT,
  sort: z.object({ key: z.enum(BOOK_SORT_KEYS), direction: z.enum(SORT_DIRECTIONS) }),
  page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int() }),
});

export type ListBooksCriteria = z.infer<typeof ListBooksCriteriaSchema>;
