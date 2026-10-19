import type { LoanEventSortKey } from "../../../application/constants/loan-event.constant-sort-keys";
import type { MemoryLoanEventRecord } from "../records/memory-loan-event.record";

export const MEMORY_LOAN_EVENT_SORT_COLUMNS = {
  occurredAt: "occurredAt",
  kind: "kind",
} as const satisfies Record<LoanEventSortKey, keyof MemoryLoanEventRecord>;
