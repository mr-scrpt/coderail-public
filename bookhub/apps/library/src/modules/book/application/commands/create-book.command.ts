import { z } from "zod";
import { BookSchema } from "../../domain/book.entity";

export const CreateBookCommandSchema = BookSchema.pick({ id: true, title: true, author: true }).extend({ operationKey: z.uuid() });

export type CreateBookCommand = z.infer<typeof CreateBookCommandSchema>;
