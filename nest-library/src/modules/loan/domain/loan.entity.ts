import { z } from "zod";

export const LoanSchema = z.object({
  id: z.uuid(),
  bookId: z.uuid(),
  memberId: z.string().min(1).max(100),
  issuedAt: z.iso.datetime(),
});

export type Loan = z.infer<typeof LoanSchema>;
