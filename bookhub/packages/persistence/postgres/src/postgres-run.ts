import { DrizzleQueryError } from "drizzle-orm/errors";
import { AppErrors, err, ok, ERROR_REASONS } from "@packages/core";
import type { Result } from "@packages/core";
import type { PostgresConstraints } from "./postgres-table";

// SQLSTATE class 23 is an integrity violation: unique key, foreign key, check, exclusion.
const INTEGRITY_VIOLATION_CLASS = "23";
// Class 08 is a connection error; 57P01–57P03 mean the server closed the connection itself (pg_terminate_backend, shutdown, restart).
const CONNECTION_EXCEPTION_CLASS = "08";
const CONNECTION_LOSS_CODES: ReadonlySet<string> = new Set(["57P01", "57P02", "57P03", "ECONNRESET", "ECONNREFUSED"]);
// pg reports a broken connection and a closed pool without a code, only as text.
const CONNECTION_LOSS_MESSAGES: ReadonlySet<string> = new Set([
  "Connection terminated unexpectedly",
  "Client has encountered a connection error and is not queryable",
  "Cannot use a pool after calling end on the pool",
]);

interface ConstraintViolation {
  readonly code: string;
  readonly constraint: string;
}

// The only translation of database errors in the package: the name of the violated constraint is compared only here.
// 40001 and 40P01 are not translated here: the command transaction retries them.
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

// drizzle wraps a query error in DrizzleQueryError, but not an error of the pool handing out a connection.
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
