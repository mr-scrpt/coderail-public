import { z } from "zod";
import { BookSchema } from "../../domain/book.entity";

export const WithdrawBookCommandSchema = BookSchema.pick({ id: true }).extend({ operationKey: z.uuid() });

export type WithdrawBookCommand = z.infer<typeof WithdrawBookCommandSchema>;
