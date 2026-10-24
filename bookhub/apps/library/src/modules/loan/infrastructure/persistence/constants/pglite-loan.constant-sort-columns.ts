import type { PgColumn } from "drizzle-orm/pg-core";
import type { LoanSortKey } from "../../../application/constants/loan.constant-sort-keys";
import { PGLITE_LOAN_TABLE } from "../records/pglite-loan.record";

export const PGLITE_LOAN_SORT_COLUMNS = {
  issuedAt: PGLITE_LOAN_TABLE.issuedAt,
  memberId: PGLITE_LOAN_TABLE.memberId,
} as const satisfies Record<LoanSortKey, PgColumn>;
