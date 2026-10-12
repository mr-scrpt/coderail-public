export const APP_ERROR_CODES = [
  "VALIDATION_FAILED",
  "NOT_FOUND",
  "ALREADY_EXISTS",
  "FAILED_PRECONDITION",
  "ABORTED",
  "FORBIDDEN",
  "UNAUTHORIZED",
  "INTERNAL",
  "UNAVAILABLE",
] as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[number];

export interface AppFieldViolation {
  readonly field: string;
  readonly reason: string;
  readonly message: string;
}

export interface AppError {
  readonly code: AppErrorCode;
  readonly message: string;
  readonly reason: string;
  readonly domain: string;
  readonly fieldViolations?: ReadonlyArray<AppFieldViolation>;
}

export type AppErrorOrigin = Pick<AppError, "domain" | "reason">;
