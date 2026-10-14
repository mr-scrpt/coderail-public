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

export type AppErrorOptions = AppErrorOrigin & {
  readonly fieldViolations?: ReadonlyArray<AppFieldViolation>;
};

export const AppErrors = {
  validationFailed: (message: string, opts: AppErrorOptions): AppError => ({ code: "VALIDATION_FAILED", message, ...opts }),
  notFound: (message: string, opts: AppErrorOptions): AppError => ({ code: "NOT_FOUND", message, ...opts }),
  alreadyExists: (message: string, opts: AppErrorOptions): AppError => ({ code: "ALREADY_EXISTS", message, ...opts }),
  failedPrecondition: (message: string, opts: AppErrorOptions): AppError => ({ code: "FAILED_PRECONDITION", message, ...opts }),
  aborted: (message: string, opts: AppErrorOptions): AppError => ({ code: "ABORTED", message, ...opts }),
  forbidden: (message: string, opts: AppErrorOptions): AppError => ({ code: "FORBIDDEN", message, ...opts }),
  unauthorized: (message: string, opts: AppErrorOptions): AppError => ({ code: "UNAUTHORIZED", message, ...opts }),
  internal: (message: string, opts: AppErrorOptions): AppError => ({ code: "INTERNAL", message, ...opts }),
  unavailable: (message: string, opts: AppErrorOptions): AppError => ({ code: "UNAVAILABLE", message, ...opts }),
} as const;
