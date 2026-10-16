import { z } from "zod";
import { BookSchema } from "../../domain/book.entity";

export const GetBookQuerySchema = BookSchema.pick({ id: true });

export type GetBookQuery = z.infer<typeof GetBookQuerySchema>;
