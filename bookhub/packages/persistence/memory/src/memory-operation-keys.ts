import { Inject, Injectable } from "@nestjs/common";
import { OPERATION_KEY_RETENTION, TRANSACTION, ok, err, operationKeyReused } from "@packages/core";
import type { AppResult, ClaimResult, OperationClaim, OperationKeys } from "@packages/core";
import { MEMORY_PERSISTENCE_OPTIONS, MEMORY_STORE } from "./memory-store";
import type { MemoryGuard, MemoryPersistenceOptions, MemoryStore, MemoryTable } from "./memory-store";
import type { MemoryTransaction } from "./memory-transaction";

const PROCESSED_OPERATIONS_TABLE = "processed_operations";

interface ProcessedOperation {
  id: string;
  operation: string;
  operationKey: string;
  fingerprint: string;
  outcome: unknown;
  claimedAt: Date;
}

// The primary key is the operation kind plus the key, like the processed_operations table on pglite and postgres.
function processedOperationId(claim: OperationClaim): string {
  return `${claim.operation}\u0000${claim.key}`;
}

// A row is live while claimedAt > now − ttlMs: one millisecond before the end of the lifetime it is still live, exactly at the end it is already expired;
// sweep deletes exactly the rows that are not live (claimedAt ≤ now − ttlMs).
function isLive(row: ProcessedOperation, now: Date): boolean {
  return row.claimedAt.getTime() > now.getTime() - OPERATION_KEY_RETENTION.ttlMs;
}

// The rows live in MemoryStore, so the snapshot and rollback of a write block cover the claim too.
@Injectable()
export class MemoryOperationKeys implements OperationKeys {
  constructor(
    @Inject(MEMORY_STORE) private readonly memoryStore: MemoryStore,
    @Inject(MEMORY_PERSISTENCE_OPTIONS) private readonly options: MemoryPersistenceOptions,
    @Inject(TRANSACTION) private readonly transaction: MemoryTransaction,
  ) {}

  async claim(claim: OperationClaim): AppResult<ClaimResult> {
    if (!this.transaction.writing()) {
      throw new Error("claim outside write transaction");
    }
    const now = new Date();
    const id = processedOperationId(claim);
    const current = this.rows().get(id);
    if (current !== undefined && isLive(current, now)) {
      return current.fingerprint === claim.fingerprint
        ? ok({ kind: "replayed", outcome: structuredClone(current.outcome) })
        : err(operationKeyReused(claim, this.options.errorDomain));
    }
    const put = this.rows().put({
      id,
      operation: claim.operation,
      operationKey: claim.key,
      fingerprint: claim.fingerprint,
      outcome: null,
      claimedAt: now,
    });
    return put.ok ? ok({ kind: "claimed" }) : put;
  }

  async complete(claim: OperationClaim, outcome: unknown): AppResult<void> {
    if (!this.transaction.writing()) {
      throw new Error("complete outside write transaction");
    }
    const updated = this.rows().update(processedOperationId(claim), { outcome: structuredClone(outcome) }, this.sameFingerprint(claim));
    return updated.ok ? ok(undefined) : updated;
  }

  async sweep(): Promise<number> {
    const swept = await this.transaction.write(async () => {
      const now = new Date();
      const rows = this.rows();
      const expired = rows.values().filter((row) => !isLive(row, now));
      for (const row of expired) {
        rows.remove(row.id);
      }
      return ok(expired.length);
    });
    if (!swept.ok) {
      throw new Error(`sweep of ${PROCESSED_OPERATIONS_TABLE} failed: ${swept.error.message}`);
    }
    return swept.value;
  }

  private rows(): MemoryTable<ProcessedOperation> {
    return this.memoryStore.table<ProcessedOperation>(PROCESSED_OPERATIONS_TABLE, {});
  }

  private sameFingerprint(claim: OperationClaim): MemoryGuard<ProcessedOperation> {
    return {
      when: (row) => row.fingerprint === claim.fingerprint,
      otherwise: () => operationKeyReused(claim, this.options.errorDomain),
    };
  }
}
