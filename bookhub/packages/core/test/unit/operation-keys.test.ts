import { expect, it } from "vitest";
import { ERROR_REASONS, OPERATION_KEY_RETENTION, operationFingerprint, operationKeyReused } from "../../src/index";
import type { OperationClaim } from "../../src/index";

const CLAIM: OperationClaim = {
  operation: "create-book",
  key: "0b9e4a52-5d3c-4f6e-9a1b-2c3d4e5f6a7b",
  fingerprint: "f".repeat(64),
};

it("fingerprint does not depend on key order at any depth", () => {
  const first = operationFingerprint({ title: "Dune", author: { last: "Herbert", first: "Frank" }, tags: [{ b: 2, a: 1 }] });
  const second = operationFingerprint({ tags: [{ a: 1, b: 2 }], author: { first: "Frank", last: "Herbert" }, title: "Dune" });

  expect(first).toBe(second);
});

it("different values give different fingerprints", () => {
  expect(operationFingerprint({ title: "Dune" })).not.toBe(operationFingerprint({ title: "Emma" }));
  expect(operationFingerprint({ tags: ["a", "b"] })).not.toBe(operationFingerprint({ tags: ["b", "a"] }));
  expect(operationFingerprint({ count: 1 })).not.toBe(operationFingerprint({ count: "1" }));
});

it("undefined field does not change the fingerprint", () => {
  expect(operationFingerprint({ title: "Dune", subtitle: undefined })).toBe(operationFingerprint({ title: "Dune" }));
});

it("fingerprint is 64 hex characters", () => {
  expect(operationFingerprint({ title: "Dune" })).toMatch(/^[0-9a-f]{64}$/);
});

it("operationKeyReused gives FAILED_PRECONDITION with OPERATION_KEY_REUSED and the given domain", () => {
  const error = operationKeyReused(CLAIM, "bookhub.example");

  expect(error).toEqual({
    code: "FAILED_PRECONDITION",
    message: `operation key ${CLAIM.key} is already used by another create-book request`,
    reason: ERROR_REASONS.OPERATION_KEY_REUSED,
    domain: "bookhub.example",
  });
});

it("operation keys live for 24 hours", () => {
  expect(OPERATION_KEY_RETENTION.ttlMs).toBe(24 * 60 * 60 * 1_000);
});
