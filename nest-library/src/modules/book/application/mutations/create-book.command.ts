import { z } from "zod";
import { BookSchema } from "../../domain/book.entity";

export const CreateBookCommandSchema = BookSchema.pick({ title: true, author: true });

export type CreateBookCommand = z.infer<typeof CreateBookCommandSchema>;
