import { z } from "zod";

export const BookSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(200),
  author: z.string().min(1).max(200),
  status: z.enum(["AVAILABLE", "WITHDRAWN"]),
});

export type Book = z.infer<typeof BookSchema>;
