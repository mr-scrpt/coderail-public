import { AppErrors } from "../../../../../shared/kernel/app-error";
import type { MemoryConstraints, MemoryGuard } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Loan } from "../../../domain/loan.entity";
import { LOAN_ERROR_DOMAIN, LOAN_ERROR_REASONS } from "../../../application/constants/loan.constant-error-codes";

export const MEMORY_LOAN_TABLE = "loans";

export interface MemoryLoanRecord {
  id: string;
  bookId: string;
  memberId: string;
  status: Loan["status"];
  issuedAt: string;
  dueAt: string;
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
  loans_one_active_per_book: {
    key: (record) => (record.status === "ACTIVE" ? record.bookId : null),
    violation: (record) =>
      AppErrors.failedPrecondition(`book ${record.bookId} is already loaned`, {
        reason: LOAN_ERROR_REASONS.BOOK_ALREADY_LOANED,
        domain: LOAN_ERROR_DOMAIN,
      }),
  },
} as const satisfies MemoryConstraints<MemoryLoanRecord>;

export const MEMORY_LOAN_GUARDS = {
  active: {
    when: (record) => record.status === "ACTIVE",
    otherwise: (record) =>
      AppErrors.failedPrecondition(`loan ${record.id} is already returned`, {
        reason: LOAN_ERROR_REASONS.LOAN_ALREADY_RETURNED,
        domain: LOAN_ERROR_DOMAIN,
      }),
  } satisfies MemoryGuard<MemoryLoanRecord>,
} as const;
