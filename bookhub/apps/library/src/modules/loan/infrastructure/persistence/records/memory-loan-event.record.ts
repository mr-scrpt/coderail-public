import { AppErrors, ERROR_REASONS } from "@packages/core";
import { PROJECT } from "@packages/identity";
import type { MemoryConstraints } from "@packages/persistence-memory";
import type { LoanEvent } from "../../../domain/loan-event.entity";

export const MEMORY_LOAN_EVENT_TABLE = "loan_events";

export interface MemoryLoanEventRecord {
  id: string;
  loanId: string;
  kind: LoanEvent["kind"];
  occurredAt: string;
}

export const MEMORY_LOAN_EVENT_CONSTRAINTS = {
  loan_events_pkey: {
    key: (record) => record.id,
    violation: (record) =>
      AppErrors.internal(`loan event ${record.id} collides with an existing one`, {
        reason: ERROR_REASONS.INTERNAL_ERROR,
        domain: PROJECT.name,
      }),
  },
} as const satisfies MemoryConstraints<MemoryLoanEventRecord>;
