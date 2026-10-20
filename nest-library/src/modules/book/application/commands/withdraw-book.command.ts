import { z } from "zod";
import { BookSchema } from "../../domain/book.entity";

export const WithdrawBookCommandSchema = BookSchema.pick({ id: true });

export type WithdrawBookCommand = z.infer<typeof WithdrawBookCommandSchema>;
