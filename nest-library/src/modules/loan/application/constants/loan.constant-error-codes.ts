import type { AppErrorOrigin } from "../../../../shared/kernel/app-error";

export const LOAN_ERROR_DOMAIN = "loan";

export const LOAN_ERROR_REASONS = {
  LOAN_INVALID: "LOAN_INVALID",
  LOAN_NOT_FOUND: "LOAN_NOT_FOUND",
  BOOK_NOT_FOUND: "BOOK_NOT_FOUND",
  BOOK_ALREADY_LOANED: "BOOK_ALREADY_LOANED",
  LOAN_ALREADY_EXISTS: "LOAN_ALREADY_EXISTS",
} as const;

export const LOAN_INVALID_INPUT: AppErrorOrigin = { domain: LOAN_ERROR_DOMAIN, reason: LOAN_ERROR_REASONS.LOAN_INVALID };
