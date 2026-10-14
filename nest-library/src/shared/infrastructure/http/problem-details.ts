import { STATUS_CODES } from "node:http";
import type { AppError, AppErrorCode } from "../../kernel/app-error";

export const PROBLEM_CONTENT_TYPE = "application/problem+json";

export const ERROR_TYPE_BASE = "urn:nest-library:error";

export const HTTP_STATUS_BY_CODE: Record<AppErrorCode, number> = {
  VALIDATION_FAILED: 400,
  NOT_FOUND: 404,
  ALREADY_EXISTS: 409,
  FAILED_PRECONDITION: 400,
  ABORTED: 409,
  FORBIDDEN: 403,
  UNAUTHORIZED: 401,
  INTERNAL: 500,
  UNAVAILABLE: 503,
};

export const TITLE_BY_CODE: Record<AppErrorCode, string> = {
  VALIDATION_FAILED: "Validation failed",
  NOT_FOUND: "Resource not found",
  ALREADY_EXISTS: "Resource already exists",
  FAILED_PRECONDITION: "Precondition failed",
  ABORTED: "Operation aborted",
  FORBIDDEN: "Operation not permitted",
  UNAUTHORIZED: "Authentication required",
  INTERNAL: "Internal server error",
  UNAVAILABLE: "Service temporarily unavailable",
};

const INTERNAL_DETAIL = "An internal error occurred";

const BLANK_TYPE = "about:blank";

const CLIENT_ERROR_TITLE = "Client Error";

export interface ProblemFieldViolation {
  field: string;
  code: string;
  message: string;
}

export interface ProblemDetails {
  type: string;
  status: number;
  title: string;
  detail: string;
  instance: string;
  errors?: ProblemFieldViolation[];
}

export interface TransportRejection {
  readonly status: number;
  readonly reason: string | null;
  readonly detail: string;
}

export function toProblemDetails(error: AppError, instance: string): ProblemDetails {
  const status = HTTP_STATUS_BY_CODE[error.code];
  const title = TITLE_BY_CODE[error.code];
  if (error.code === "INTERNAL") {
    return { type: BLANK_TYPE, status, title, detail: INTERNAL_DETAIL, instance };
  }
  const body: ProblemDetails = {
    type: `${ERROR_TYPE_BASE}/${error.reason}`,
    status,
    title,
    detail: error.message,
    instance,
  };
  if (error.fieldViolations && error.fieldViolations.length > 0) {
    body.errors = error.fieldViolations.map((violation) => ({
      field: violation.field,
      code: violation.reason,
      message: violation.message,
    }));
  }
  return body;
}

export function toTransportProblemDetails(rejection: TransportRejection, instance: string): ProblemDetails {
  return {
    type: rejection.reason === null ? BLANK_TYPE : `${ERROR_TYPE_BASE}/${rejection.reason}`,
    status: rejection.status,
    title: STATUS_CODES[rejection.status] ?? CLIENT_ERROR_TITLE,
    detail: rejection.detail,
    instance,
  };
}
