import { Inject, Injectable } from "@nestjs/common";
import { and, eq, getTableName, lte } from "drizzle-orm";
import { AppErrors, ERROR_REASONS, OPERATION_KEY_RETENTION, TRANSACTION, err, ok, operationKeyReused } from "@packages/core";
import type { AppResult, ClaimResult, OperationClaim, OperationKeys } from "@packages/core";
import { POSTGRES_DB } from "./postgres-db";
import type { PostgresDb } from "./postgres-db";
import { POSTGRES_OPERATION_KEYS_TABLE } from "./postgres-operation-keys.table";
import type { PostgresTransaction } from "./postgres-transaction";

type ProcessedOperation = typeof POSTGRES_OPERATION_KEYS_TABLE.$inferSelect;

// A row is live while claimedAt > now − ttlMs: one millisecond before the end of the lifetime it is still live, exactly at the end it is already expired;
// sweep deletes exactly the rows that are not live (claimedAt ≤ now − ttlMs). The time is taken from the process, not from the database, as in memory.
function isLive(row: ProcessedOperation, now: Date): boolean {
  return row.claimedAt.getTime() > now.getTime() - OPERATION_KEY_RETENTION.ttlMs;
}

// Queries go through current() and write in the transaction of the open write block: rolling back the block rolls back the claim too.
// The row is read before the insert: a concurrent insert of the same key in SERIALIZABLE gives 40001, PostgresTransaction
// retries the block, and the retry sees the neighbor row as replayed (D114).
@Injectable()
export class PostgresOperationKeys implements OperationKeys {
  constructor(
    @Inject(POSTGRES_DB) private readonly db: PostgresDb,
    @Inject(TRANSACTION) private readonly transaction: PostgresTransaction,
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
      .insert(POSTGRES_OPERATION_KEYS_TABLE)
      .values({ operation: claim.operation, operationKey: claim.key, fingerprint: claim.fingerprint, outcome: null, claimedAt: now })
      .onConflictDoUpdate({
        target: [POSTGRES_OPERATION_KEYS_TABLE.operation, POSTGRES_OPERATION_KEYS_TABLE.operationKey],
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
        AppErrors.internal(`operation key ${claim.key} of ${claim.operation} is missing in ${getTableName(POSTGRES_OPERATION_KEYS_TABLE)}`, {
          reason: ERROR_REASONS.INTERNAL_ERROR,
          domain: this.db.errorDomain,
        }),
      );
    }
    if (current.fingerprint !== claim.fingerprint) {
      return err(operationKeyReused(claim, this.db.errorDomain));
    }
    await this.db.current().update(POSTGRES_OPERATION_KEYS_TABLE).set({ outcome }).where(this.byClaim(claim));
    return ok(undefined);
  }

  async sweep(): Promise<number> {
    const swept = await this.transaction.write(async () => {
      const expiredBy = new Date(Date.now() - OPERATION_KEY_RETENTION.ttlMs);
      const removed = await this.db
        .current()
        .delete(POSTGRES_OPERATION_KEYS_TABLE)
        .where(lte(POSTGRES_OPERATION_KEYS_TABLE.claimedAt, expiredBy))
        .returning({ operation: POSTGRES_OPERATION_KEYS_TABLE.operation });
      return ok(removed.length);
    });
    if (!swept.ok) {
      throw new Error(`sweep of ${getTableName(POSTGRES_OPERATION_KEYS_TABLE)} failed: ${swept.error.message}`);
    }
    return swept.value;
  }

  private async find(claim: OperationClaim): Promise<ProcessedOperation | undefined> {
    const [row] = await this.db.current().select().from(POSTGRES_OPERATION_KEYS_TABLE).where(this.byClaim(claim));
    return row;
  }

  private byClaim(claim: OperationClaim) {
    return and(eq(POSTGRES_OPERATION_KEYS_TABLE.operation, claim.operation), eq(POSTGRES_OPERATION_KEYS_TABLE.operationKey, claim.key));
  }
}
