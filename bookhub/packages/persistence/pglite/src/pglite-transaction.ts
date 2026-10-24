import { Inject, Injectable } from "@nestjs/common";
import { TransactionRollbackError } from "drizzle-orm/errors";
import type { PgTransactionConfig } from "drizzle-orm/pg-core";
import type { AppResult, Err, Transaction } from "@packages/core";
import { PGLITE_DB } from "./pglite-db";
import type { PgliteDb, PgliteFrame } from "./pglite-db";

const KIND_CONFIG: Record<PgliteFrame["kind"], PgTransactionConfig> = {
  read: { accessMode: "read only" },
  write: {},
};

// Blocks run one at a time on their own: PGlite has one connection, and it opens a transaction under its own mutex.
@Injectable()
export class PgliteTransaction implements Transaction {
  constructor(@Inject(PGLITE_DB) private readonly db: PgliteDb) {}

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
    return this.attempt("write", work);
  }

  // A failure rolls back a read too: for a read-only transaction rollback and commit are equivalent.
  private async attempt<T>(kind: PgliteFrame["kind"], work: () => AppResult<T>): AppResult<T> {
    let refused: Err | undefined;
    try {
      return await this.db.root.transaction(async (tx) => {
        const frame: PgliteFrame = { tx, kind, open: true };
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
