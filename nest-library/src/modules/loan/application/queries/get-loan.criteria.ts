import { z } from "zod";
import { LoanSchema } from "../../domain/loan.entity";

export const GetLoanCriteriaSchema = LoanSchema.pick({ id: true });

export type GetLoanCriteria = z.infer<typeof GetLoanCriteriaSchema>;
