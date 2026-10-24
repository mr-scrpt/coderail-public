import { DrizzleQueryError } from "drizzle-orm/errors";
import { AppErrors, err, ok, ERROR_REASONS } from "@packages/core";
import type { Result } from "@packages/core";
import type { PgliteConstraints } from "./pglite-table";

// SQLSTATE class 23 is an integrity violation: unique key, foreign key, check, exclusion.
const INTEGRITY_VIOLATION_CLASS = "23";

interface ConstraintViolation {
  readonly code: string;
  readonly constraint: string;
}

// The only translation of database errors in the package: the name of the violated constraint is compared only here.
export async function pgliteRun<T, R>(
  work: () => Promise<T>,
  record: R,
  constraints: PgliteConstraints<R>,
  errorDomain: string,
): Promise<Result<T>> {
  try {
    return ok(await work());
  } catch (error) {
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
