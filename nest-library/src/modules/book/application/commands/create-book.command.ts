import { z } from "zod";
import { BookSchema } from "../../domain/book.entity";

export const CreateBookCommandSchema = BookSchema.pick({ id: true, title: true, author: true });

export type CreateBookCommand = z.infer<typeof CreateBookCommandSchema>;
