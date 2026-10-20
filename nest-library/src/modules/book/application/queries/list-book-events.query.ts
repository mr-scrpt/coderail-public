import { z } from "zod";
import { SORT_DIRECTIONS } from "../../../../shared/kernel/sort-direction";
import { BookSchema } from "../../domain/book.entity";
import { BOOK_EVENT_SORT_KEYS } from "../constants/book-event.constant-sort-keys";

export const ListBookEventsQuerySchema = z.object({
  bookId: BookSchema.shape.id,
  sort: z.object({ key: z.enum(BOOK_EVENT_SORT_KEYS), direction: z.enum(SORT_DIRECTIONS) }),
  page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int() }),
});

export type ListBookEventsQuery = z.infer<typeof ListBookEventsQuerySchema>;
