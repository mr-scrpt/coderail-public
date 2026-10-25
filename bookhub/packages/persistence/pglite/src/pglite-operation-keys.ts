import { Inject, Injectable } from "@nestjs/common";
import { and, eq, getTableName, lte } from "drizzle-orm";
import { AppErrors, ERROR_REASONS, OPERATION_KEY_RETENTION, TRANSACTION, err, ok, operationKeyReused } from "@packages/core";
import type { AppResult, ClaimResult, OperationClaim, OperationKeys } from "@packages/core";
import { PGLITE_DB } from "./pglite-db";
import type { PgliteDb } from "./pglite-db";
import { PGLITE_OPERATION_KEYS_TABLE } from "./pglite-operation-keys.table";
import type { PgliteTransaction } from "./pglite-transaction";

type ProcessedOperation = typeof PGLITE_OPERATION_KEYS_TABLE.$inferSelect;

// A row is live while claimedAt > now − ttlMs: one millisecond before the end of the lifetime it is still live, exactly at the end it is already expired;
// sweep deletes exactly the rows that are not live (claimedAt ≤ now − ttlMs). The time is taken from the process, not from the database, as in memory.
function isLive(row: ProcessedOperation, now: Date): boolean {
  return row.claimedAt.getTime() > now.getTime() - OPERATION_KEY_RETENTION.ttlMs;
}

// Queries go through current() and write in the transaction of the open write block: rolling back the block rolls back the claim too.
@Injectable()
export class PgliteOperationKeys implements OperationKeys {
  constructor(
    @Inject(PGLITE_DB) private readonly db: PgliteDb,
    @Inject(TRANSACTION) private readonly transaction: PgliteTransaction,
  ) {}

  async claim(claim: OperationClaim): AppResult<ClaimResult> {
    if (this.db.openFrame()?.kind !== "write") {
      throw new Error("claim outside write transaction");
    }
    const now = new Date();
    const current = await this.find(claim);
    if (current !== undefined && isLive(current, now)) {
      return current.fingerprint === claim.fingerprint
        ? ok({ kind: "replayed", outcome: current.outcome })
        : err(operationKeyReused(claim, this.db.errorDomain));
    }
    await this.db
      .current()
      .insert(PGLITE_OPERATION_KEYS_TABLE)
      .values({ operation: claim.operation, operationKey: claim.key, fingerprint: claim.fingerprint, outcome: null, claimedAt: now })
      .onConflictDoUpdate({
        target: [PGLITE_OPERATION_KEYS_TABLE.operation, PGLITE_OPERATION_KEYS_TABLE.operationKey],
        set: { fingerprint: claim.fingerprint, outcome: null, claimedAt: now },
      });
    return ok({ kind: "claimed" });
  }

  async complete(claim: OperationClaim, outcome: unknown): AppResult<void> {
    if (this.db.openFrame()?.kind !== "write") {
      throw new Error("complete outside write transaction");
    }
    const current = await this.find(claim);
    if (current === undefined) {
      return err(
        AppErrors.internal(`operation key ${claim.key} of ${claim.operation} is missing in ${getTableName(PGLITE_OPERATION_KEYS_TABLE)}`, {
          reason: ERROR_REASONS.INTERNAL_ERROR,
          domain: this.db.errorDomain,
        }),
      );
    }
    if (current.fingerprint !== claim.fingerprint) {
      return err(operationKeyReused(claim, this.db.errorDomain));
    }
    await this.db.current().update(PGLITE_OPERATION_KEYS_TABLE).set({ outcome }).where(this.byClaim(claim));
    return ok(undefined);
  }

  async sweep(): Promise<number> {
    const swept = await this.transaction.write(async () => {
      const expiredBy = new Date(Date.now() - OPERATION_KEY_RETENTION.ttlMs);
      const removed = await this.db
        .current()
        .delete(PGLITE_OPERATION_KEYS_TABLE)
        .where(lte(PGLITE_OPERATION_KEYS_TABLE.claimedAt, expiredBy))
        .returning({ operation: PGLITE_OPERATION_KEYS_TABLE.operation });
      return ok(removed.length);
    });
    if (!swept.ok) {
      throw new Error(`sweep of ${getTableName(PGLITE_OPERATION_KEYS_TABLE)} failed: ${swept.error.message}`);
    }
    return swept.value;
  }

  private async find(claim: OperationClaim): Promise<ProcessedOperation | undefined> {
    const [row] = await this.db.current().select().from(PGLITE_OPERATION_KEYS_TABLE).where(this.byClaim(claim));
    return row;
  }

  private byClaim(claim: OperationClaim) {
    return and(eq(PGLITE_OPERATION_KEYS_TABLE.operation, claim.operation), eq(PGLITE_OPERATION_KEYS_TABLE.operationKey, claim.key));
  }
}
