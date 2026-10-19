import { z } from "zod";
import { LoanSchema } from "../../domain/loan.entity";

export const CreateLoanCommandSchema = LoanSchema.pick({ id: true, bookId: true, memberId: true });

export type CreateLoanCommand = z.infer<typeof CreateLoanCommandSchema>;
