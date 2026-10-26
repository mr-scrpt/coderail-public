import { Inject, Injectable } from "@nestjs/common";
import { DrizzleQueryError, TransactionRollbackError } from "drizzle-orm/errors";
import type { PgTransactionConfig } from "drizzle-orm/pg-core";
import { AppErrors, err, ERROR_REASONS, RetriesExhaustedError, retry } from "@packages/core";
import type { AppResult, Err, RetryPolicy, Transaction } from "@packages/core";
import { POSTGRES_DB } from "./postgres-db";
import type { PostgresDb, PostgresFrame } from "./postgres-db";

const RETRYABLE_SQLSTATES: ReadonlySet<string> = new Set(["40001", "40P01"]);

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

function sqlState(error: unknown): string | undefined {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  if (typeof cause !== "object" || cause === null) {
    return undefined;
  }
  const { code } = cause as { code?: unknown };
  return typeof code === "string" ? code : undefined;
}
