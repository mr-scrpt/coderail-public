import type { PgColumn } from "drizzle-orm/pg-core";
import type { LoanEventSortKey } from "../../../application/constants/loan-event.constant-sort-keys";
import { PGLITE_LOAN_EVENT_TABLE } from "../records/pglite-loan-event.record";

export const PGLITE_LOAN_EVENT_SORT_COLUMNS = {
  occurredAt: PGLITE_LOAN_EVENT_TABLE.occurredAt,
  kind: PGLITE_LOAN_EVENT_TABLE.kind,
} as const satisfies Record<LoanEventSortKey, PgColumn>;
