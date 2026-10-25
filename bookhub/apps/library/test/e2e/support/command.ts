import { randomUUID } from "node:crypto";
import request from "supertest";
import type { Test } from "supertest";
import type { App } from "supertest/types";
import { OPERATION_KEY_HEADER } from "@packages/transport-http";

// POST of a command with an operation key in Idempotency-Key: without a key each call is a new operation,
// with a key it is a repeat of the same operation.
export function postCommand(http: App, path: string, key: string = randomUUID()): Test {
  return request(http).post(path).set(OPERATION_KEY_HEADER, key);
}
