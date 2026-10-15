import type { LoanView } from "../queries/loan.view";

export const LOAN_SORT_KEYS = ["issuedAt", "memberId"] as const satisfies readonly (keyof LoanView)[];

export type LoanSortKey = (typeof LOAN_SORT_KEYS)[number];
