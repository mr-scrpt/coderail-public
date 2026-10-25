import type { PgColumn } from "drizzle-orm/pg-core";
import type { LoanEventSortKey } from "../../../application/constants/loan-event.constant-sort-keys";
import { POSTGRES_LOAN_EVENT_TABLE } from "../records/postgres-loan-event.record";

export const POSTGRES_LOAN_EVENT_SORT_COLUMNS = {
  occurredAt: POSTGRES_LOAN_EVENT_TABLE.occurredAt,
  kind: POSTGRES_LOAN_EVENT_TABLE.kind,
} as const satisfies Record<LoanEventSortKey, PgColumn>;
