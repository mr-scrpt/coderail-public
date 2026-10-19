import { z } from "zod";
import { SORT_DIRECTIONS } from "../../../../shared/kernel/sort-direction";
import { LoanSchema } from "../../domain/loan.entity";
import { LOAN_EVENT_SORT_KEYS } from "../constants/loan-event.constant-sort-keys";

export const ListLoanEventsQuerySchema = z.object({
  loanId: LoanSchema.shape.id,
  sort: z.object({ key: z.enum(LOAN_EVENT_SORT_KEYS), direction: z.enum(SORT_DIRECTIONS) }),
  page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int() }),
});

export type ListLoanEventsQuery = z.infer<typeof ListLoanEventsQuerySchema>;
