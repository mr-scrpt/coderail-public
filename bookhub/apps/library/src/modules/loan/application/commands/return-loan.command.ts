import { z } from "zod";
import { LoanSchema } from "../../domain/loan.entity";

export const ReturnLoanCommandSchema = LoanSchema.pick({ id: true });

export type ReturnLoanCommand = z.infer<typeof ReturnLoanCommandSchema>;
