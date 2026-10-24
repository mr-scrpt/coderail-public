import { Inject, Injectable } from "@nestjs/common";
import { DrizzleQueryError, TransactionRollbackError } from "drizzle-orm/errors";
import type { PgTransactionConfig } from "drizzle-orm/pg-core";
import { AppErrors, err, ERROR_REASONS, RetriesExhaustedError, retry } from "@packages/core";
import type { AppResult, Err, RetryPolicy, Transaction } from "@packages/core";
import { POSTGRES_DB } from "./postgres-db";
import type { PostgresDb, PostgresFrame } from "./postgres-db";

// 40001 is serialization_failure, 40P01 is deadlock_detected: a conflict with a neighboring transaction, not a block error
// (Nomulus core/src/main/java/google/registry/persistence/JpaRetries.java:28-33).
const RETRYABLE_SQLSTATES: ReadonlySet<string> = new Set(["40001", "40P01"]);

// Six attempts: Nomulus core/src/main/java/google/registry/persistence/transaction/JpaTransactionManagerImpl.java:90;
// the pause is 100 ms doubling up to 2 s: Nomulus util/src/main/java/google/registry/util/Retrier.java:76-78.
export const POSTGRES_RETRY: RetryPolicy = {
  attempts: 6,
  baseDelayMs: 100,
  maxDelayMs: 2_000,
  jitter: 0.2,
  isRetryable: (error) => RETRYABLE_SQLSTATES.has(sqlState(error) ?? ""),
};

const KIND_CONFIG: Record<PostgresFrame["kind"], PgTransactionConfig> = {
  read: { isolationLevel: "repeatable read", accessMode: "read only" },
  write: { isolationLevel: "serializable" },
};

// On 40001 and 40P01 a command is retried only by the outer block: a nested one runs in its frame, and a retry of one level
// does not multiply attempts (JpaTransactionManagerImpl.java:180). On a retry the whole block runs again,
// so inside a transaction there is only database work: an email or a call to another service would go out as many times as there are attempts.
// A read-only read in REPEATABLE READ gives no serialization conflicts and is not retried.
@Injectable()
export class PostgresTransaction implements Transaction {
  constructor(@Inject(POSTGRES_DB) private readonly db: PostgresDb) {}

  read<T>(work: () => AppResult<T>): AppResult<T> {
    if (this.db.openFrame() !== undefined) {
      return work();
    }
    return this.attempt("read", work);
  }

  write<T>(work: () => AppResult<T>): AppResult<T> {
    const frame = this.db.openFrame();
    if (frame?.kind === "read") {
      throw new Error("write inside read transaction");
    }
    if (frame !== undefined) {
      return work();
    }
    return this.command(work);
  }

  private async command<T>(work: () => AppResult<T>): AppResult<T> {
    try {
      return await retry(() => this.attempt("write", work), POSTGRES_RETRY);
    } catch (error) {
      if (error instanceof RetriesExhaustedError) {
        return err(
          AppErrors.aborted(`transaction aborted after ${error.attempts} attempts`, {
            reason: ERROR_REASONS.TRANSACTION_ABORTED,
            domain: this.db.errorDomain,
          }),
        );
      }
      throw error;
    }
  }

  // A failure rolls back a read too: for a read-only transaction rollback and commit are equivalent. A failure is not retried.
  private async attempt<T>(kind: PostgresFrame["kind"], work: () => AppResult<T>): AppResult<T> {
    let refused: Err | undefined;
    try {
      return await this.db.root.transaction(async (tx) => {
        const frame: PostgresFrame = { tx, kind, open: true };
        try {
          const result = await this.db.inFrame(frame, work);
          if (!result.ok) {
            refused = result;
            tx.rollback();
          }
          return result;
        } finally {
          frame.open = false;
        }
      }, KIND_CONFIG[kind]);
    } catch (error) {
      if (error instanceof TransactionRollbackError && refused !== undefined) {
        return refused;
      }
      throw error;
    }
  }
}

// drizzle wraps a query error in DrizzleQueryError, but not an error of pg itself.
function sqlState(error: unknown): string | undefined {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  if (typeof cause !== "object" || cause === null) {
    return undefined;
  }
  const { code } = cause as { code?: unknown };
  return typeof code === "string" ? code : undefined;
}
