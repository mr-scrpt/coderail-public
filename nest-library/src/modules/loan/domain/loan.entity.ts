import { z } from "zod";

export const LoanSchema = z.object({
  id: z.uuid(),
  bookId: z.uuid(),
  memberId: z.string().min(1).max(100),
  status: z.enum(["ACTIVE", "RETURNED"]),
  issuedAt: z.iso.datetime(),
  dueAt: z.iso.datetime({ precision: 3 }),
});

export type Loan = z.infer<typeof LoanSchema>;
