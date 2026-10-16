import { z } from "zod";
import { LoanSchema } from "../../domain/loan.entity";

export const GetLoanQuerySchema = LoanSchema.pick({ id: true });

export type GetLoanQuery = z.infer<typeof GetLoanQuerySchema>;
