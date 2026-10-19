import { z } from "zod";

export const LoanEventSchema = z.object({
  id: z.uuid(),
  loanId: z.uuid(),
  kind: z.enum(["ISSUED", "RETURNED", "RENEWED"]),
  occurredAt: z.iso.datetime(),
});

export type LoanEvent = z.infer<typeof LoanEventSchema>;
