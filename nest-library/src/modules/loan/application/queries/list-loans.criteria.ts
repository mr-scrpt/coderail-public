import { z } from "zod";
import { SORT_DIRECTIONS } from "../../../../shared/kernel/sort-direction";
import { LOAN_SORT_KEYS } from "../constants/loan.constant-sort-keys";
import { LIST_LOANS } from "../constants/list-loans.constant-tuning";

const FILTER_TEXT = z.string().min(1).max(LIST_LOANS.maxTextLength).optional();

export const ListLoansCriteriaSchema = z.object({
  bookId: FILTER_TEXT,
  memberId: FILTER_TEXT,
  sort: z.object({ key: z.enum(LOAN_SORT_KEYS), direction: z.enum(SORT_DIRECTIONS) }),
  page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int() }),
});

export type ListLoansCriteria = z.infer<typeof ListLoansCriteriaSchema>;
