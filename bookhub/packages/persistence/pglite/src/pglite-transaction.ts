import { Inject, Injectable } from "@nestjs/common";
import { TransactionRollbackError } from "drizzle-orm/errors";
import type { AppResult, Err, Transaction } from "@packages/core";
import { PGLITE_DB } from "./pglite-db";
import type { PgliteDb } from "./pglite-db";

// Blocks run one at a time on their own: PGlite has one connection, and it opens a transaction under its own mutex.
@Injectable()
export class PgliteTransaction implements Transaction {
  constructor(@Inject(PGLITE_DB) private readonly db: PgliteDb) {}

  run<T>(work: () => AppResult<T>): AppResult<T> {
    if (this.db.openFrame() !== undefined) {
      return work();
    }
    return this.attempt(work);
  }

  private async attempt<T>(work: () => AppResult<T>): AppResult<T> {
    let refused: Err | undefined;
    try {
      return await this.db.root.transaction(async (tx) => {
        const frame = { tx, open: true };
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
      });
    } catch (error) {
      if (error instanceof TransactionRollbackError && refused !== undefined) {
        return refused;
      }
      throw error;
    }
  }
}
