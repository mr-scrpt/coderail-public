import type { LoanSortKey } from "../../../application/constants/loan.constant-sort-keys";
import type { MemoryLoanRecord } from "../records/memory-loan.record";

export const MEMORY_LOAN_SORT_COLUMNS = {
  issuedAt: "issuedAt",
  memberId: "memberId",
} as const satisfies Record<LoanSortKey, keyof MemoryLoanRecord>;
