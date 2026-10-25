import type { PgColumn } from "drizzle-orm/pg-core";
import type { LoanSortKey } from "../../../application/constants/loan.constant-sort-keys";
import { POSTGRES_LOAN_TABLE } from "../records/postgres-loan.record";

export const POSTGRES_LOAN_SORT_COLUMNS = {
  issuedAt: POSTGRES_LOAN_TABLE.issuedAt,
  memberId: POSTGRES_LOAN_TABLE.memberId,
} as const satisfies Record<LoanSortKey, PgColumn>;
