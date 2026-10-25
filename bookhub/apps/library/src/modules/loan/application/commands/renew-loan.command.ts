import { z } from "zod";
import { LoanSchema } from "../../domain/loan.entity";

export const RenewLoanCommandSchema = LoanSchema.pick({ id: true }).extend({ currentDueAt: LoanSchema.shape.dueAt, operationKey: z.uuid() });

export type RenewLoanCommand = z.infer<typeof RenewLoanCommandSchema>;
