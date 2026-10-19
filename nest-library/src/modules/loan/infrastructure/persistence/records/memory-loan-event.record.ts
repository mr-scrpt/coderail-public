import { AppErrors } from "../../../../../shared/kernel/app-error";
import { APP_ERROR_DOMAIN, ERROR_REASONS } from "../../../../../shared/kernel/error-reasons";
import type { MemoryConstraints } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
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
        domain: APP_ERROR_DOMAIN,
      }),
  },
} as const satisfies MemoryConstraints<MemoryLoanEventRecord>;
