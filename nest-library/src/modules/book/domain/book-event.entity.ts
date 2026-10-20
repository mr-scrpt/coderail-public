import { z } from "zod";

export const BookEventSchema = z.object({
  id: z.uuid(),
  bookId: z.uuid(),
  kind: z.enum(["CREATED", "WITHDRAWN"]),
  occurredAt: z.iso.datetime(),
});

export type BookEvent = z.infer<typeof BookEventSchema>;
