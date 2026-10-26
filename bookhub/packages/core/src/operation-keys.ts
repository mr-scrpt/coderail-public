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

export interface OperationKeys {
  claim(claim: OperationClaim): AppResult<ClaimResult>;
  complete(claim: OperationClaim, outcome: unknown): AppResult<void>;
  sweep(): Promise<number>;
}

export const OPERATION_KEYS = Symbol("OperationKeys");

export const OPERATION_KEY_RETENTION = { ttlMs: 86_400_000, sweepIntervalMs: 3_600_000 } as const;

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
