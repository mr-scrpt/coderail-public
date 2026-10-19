import { AppErrors } from "../../../../../shared/kernel/app-error";
import type { MemoryConstraints } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import { LOAN_ERROR_DOMAIN, LOAN_ERROR_REASONS } from "../../../application/constants/loan.constant-error-codes";

export const MEMORY_LOAN_TABLE = "loans";

export interface MemoryLoanRecord {
  id: string;
  bookId: string;
  memberId: string;
  issuedAt: string;
}

export const MEMORY_LOAN_CONSTRAINTS = {
  loans_pkey: {
    key: (record) => record.id,
    violation: (record) =>
      AppErrors.alreadyExists(`loan ${record.id} already exists`, {
        reason: LOAN_ERROR_REASONS.LOAN_ALREADY_EXISTS,
        domain: LOAN_ERROR_DOMAIN,
      }),
  },
} as const satisfies MemoryConstraints<MemoryLoanRecord>;
