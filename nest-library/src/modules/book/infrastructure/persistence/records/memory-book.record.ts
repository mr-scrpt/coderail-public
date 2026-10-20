import { AppErrors } from "../../../../../shared/kernel/app-error";
import type { MemoryConstraints, MemoryGuard } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Book } from "../../../domain/book.entity";
import { BOOK_ERROR_DOMAIN, BOOK_ERROR_REASONS } from "../../../application/constants/book.constant-error-codes";

export const MEMORY_BOOK_TABLE = "books";

export interface MemoryBookRecord {
  id: string;
  title: string;
  author: string;
  status: Book["status"];
}

export const MEMORY_BOOK_CONSTRAINTS = {
  books_pkey: {
    key: (record) => record.id,
    violation: (record) =>
      AppErrors.alreadyExists(`book ${record.id} already exists`, {
        reason: BOOK_ERROR_REASONS.BOOK_ALREADY_EXISTS,
        domain: BOOK_ERROR_DOMAIN,
      }),
  },
} as const satisfies MemoryConstraints<MemoryBookRecord>;

export const MEMORY_BOOK_GUARDS = {
  available: {
    when: (record) => record.status === "AVAILABLE",
    otherwise: (record) =>
      AppErrors.failedPrecondition(`book ${record.id} is already withdrawn`, {
        reason: BOOK_ERROR_REASONS.BOOK_ALREADY_WITHDRAWN,
        domain: BOOK_ERROR_DOMAIN,
      }),
  } satisfies MemoryGuard<MemoryBookRecord>,
} as const;
