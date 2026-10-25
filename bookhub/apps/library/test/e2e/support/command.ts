import { randomUUID } from "node:crypto";
import request from "supertest";
import type { Test } from "supertest";
import type { App } from "supertest/types";
import { OPERATION_KEY_HEADER } from "@packages/transport-http";

// POST of a command with a new operation key in Idempotency-Key: each call is a new operation.
export function postCommand(http: App, path: string): Test {
  return request(http).post(path).set(OPERATION_KEY_HEADER, randomUUID());
}
