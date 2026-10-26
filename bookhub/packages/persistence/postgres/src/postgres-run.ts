import { DrizzleQueryError } from "drizzle-orm/errors";
import { AppErrors, err, ok, ERROR_REASONS } from "@packages/core";
import type { Result } from "@packages/core";
import type { PostgresConstraints } from "./postgres-table";

const INTEGRITY_VIOLATION_CLASS = "23";
const CONNECTION_EXCEPTION_CLASS = "08";
const CONNECTION_LOSS_CODES: ReadonlySet<string> = new Set(["57P01", "57P02", "57P03", "ECONNRESET", "ECONNREFUSED"]);
const CONNECTION_LOSS_MESSAGES: ReadonlySet<string> = new Set([
  "Connection terminated unexpectedly",
  "Client has encountered a connection error and is not queryable",
  "Cannot use a pool after calling end on the pool",
]);

interface ConstraintViolation {
  readonly code: string;
  readonly constraint: string;
}

export async function postgresRun<T, R>(
  work: () => Promise<T>,
  record: R,
  constraints: PostgresConstraints<R>,
  errorDomain: string,
): Promise<Result<T>> {
  try {
    return ok(await work());
  } catch (error) {
    if (isConnectionLoss(error)) {
      return err(
        AppErrors.unavailable("storage is unavailable", {
          reason: ERROR_REASONS.STORAGE_UNAVAILABLE,
          domain: errorDomain,
        }),
      );
    }
    const violated = violatedConstraint(error);
    if (violated === undefined) {
      throw error;
    }
    const declared = Object.hasOwn(constraints, violated) ? constraints[violated] : undefined;
    if (declared === undefined) {
      return err(
        AppErrors.internal(`constraint ${violated} is not declared`, {
          reason: ERROR_REASONS.INTERNAL_ERROR,
          domain: errorDomain,
        }),
      );
    }
    return err(declared.violation(record));
  }
}

export function isConnectionLoss(error: unknown): boolean {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  if (!(cause instanceof Error)) {
    return false;
  }
  const { code } = cause as { code?: unknown };
  if (typeof code === "string" && (code.startsWith(CONNECTION_EXCEPTION_CLASS) || CONNECTION_LOSS_CODES.has(code))) {
    return true;
  }
  return CONNECTION_LOSS_MESSAGES.has(cause.message);
}

function violatedConstraint(error: unknown): string | undefined {
  if (!(error instanceof DrizzleQueryError) || !isConstraintViolation(error.cause)) {
    return undefined;
  }
  return error.cause.code.startsWith(INTEGRITY_VIOLATION_CLASS) ? error.cause.constraint : undefined;
}

function isConstraintViolation(cause: unknown): cause is ConstraintViolation {
  if (typeof cause !== "object" || cause === null) {
    return false;
  }
  const { code, constraint } = cause as { code?: unknown; constraint?: unknown };
  return typeof code === "string" && typeof constraint === "string" && constraint !== "";
}
