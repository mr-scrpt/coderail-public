import { z } from "zod";
import { BookSchema } from "../../domain/book.entity";

export const GetBookCriteriaSchema = BookSchema.pick({ id: true });

export type GetBookCriteria = z.infer<typeof GetBookCriteriaSchema>;
