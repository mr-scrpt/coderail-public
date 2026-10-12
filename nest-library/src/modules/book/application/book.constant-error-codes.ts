import type { AppErrorOrigin } from "../../../shared/kernel/app-error";

export const BOOK_ERROR_DOMAIN = "book";

export const BOOK_ERROR_REASONS = {
  BOOK_INVALID: "BOOK_INVALID",
  BOOK_NOT_FOUND: "BOOK_NOT_FOUND",
} as const;

export type BookErrorReason = (typeof BOOK_ERROR_REASONS)[keyof typeof BOOK_ERROR_REASONS];

export const BOOK_INVALID_INPUT: AppErrorOrigin = { domain: BOOK_ERROR_DOMAIN, reason: BOOK_ERROR_REASONS.BOOK_INVALID };
