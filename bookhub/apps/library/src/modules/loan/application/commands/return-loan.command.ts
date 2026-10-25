import { z } from "zod";
import { LoanSchema } from "../../domain/loan.entity";

export const ReturnLoanCommandSchema = LoanSchema.pick({ id: true }).extend({ operationKey: z.uuid() });

export type ReturnLoanCommand = z.infer<typeof ReturnLoanCommandSchema>;
