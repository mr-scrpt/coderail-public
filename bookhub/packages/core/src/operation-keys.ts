import { createHash } from "node:crypto";
import { AppErrors } from "./app-error";
import type { AppError } from "./app-error";
import type { AppResult } from "./app-result";
import { ERROR_REASONS } from "./error-reasons";

export interface OperationClaim {
  readonly operation: string;
  readonly key: string;
  readonly fingerprint: string;
}

export type ClaimResult = { readonly kind: "claimed" } | { readonly kind: "replayed"; readonly outcome: unknown };

// claim and complete run only inside an open write and write in the same transaction as the block.
// A live row with the same fingerprint gives replayed, with a different one it gives err OPERATION_KEY_REUSED;
// a row older than ttlMs is treated as absent. sweep deletes expired rows in its own write transaction
// and returns their count.
export interface OperationKeys {
  claim(claim: OperationClaim): AppResult<ClaimResult>;
  complete(claim: OperationClaim, outcome: unknown): AppResult<void>;
  sweep(): Promise<number>;
}

export const OPERATION_KEYS = Symbol("OperationKeys");

// One lifetime for HTTP keys and incoming event keys (decision 8 of M003, R005); Stripe keeps keys for at least 24 hours.
export const OPERATION_KEY_RETENTION = { ttlMs: 86_400_000, sweepIntervalMs: 3_600_000 } as const;

// sha256 hex of canonical JSON: object keys in alphabetical order at any depth, arrays in their own order,
// undefined fields are omitted, as in JSON.stringify.
export function operationFingerprint(value: unknown): string {
  const canonical = JSON.stringify(value, sortedKeys) ?? "";
  return createHash("sha256").update(canonical).digest("hex");
}

function sortedKeys(_key: string, value: unknown): unknown {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }
  const record = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.keys(record)
      .sort()
      .map((name) => [name, record[name]]),
  );
}

export function operationKeyReused(claim: OperationClaim, domain: string): AppError {
  return AppErrors.failedPrecondition(`operation key ${claim.key} is already used by another ${claim.operation} request`, {
    reason: ERROR_REASONS.OPERATION_KEY_REUSED,
    domain,
  });
}
