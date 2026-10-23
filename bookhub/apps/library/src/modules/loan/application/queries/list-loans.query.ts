import { z } from "zod";
import { FILTER, SORT_DIRECTIONS } from "@packages/core";
import { LOAN_SORT_KEYS } from "../constants/loan.constant-sort-keys";

const FILTER_TEXT = z.string().min(1).max(FILTER.maxTextLength).optional();

export const ListLoansQuerySchema = z.object({
  bookId: FILTER_TEXT,
  memberId: FILTER_TEXT,
  sort: z.object({ key: z.enum(LOAN_SORT_KEYS), direction: z.enum(SORT_DIRECTIONS) }),
  page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int() }),
});

export type ListLoansQuery = z.infer<typeof ListLoansQuerySchema>;
