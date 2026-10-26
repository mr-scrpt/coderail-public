import { randomUUID } from "node:crypto";
import request from "supertest";
import type { Test } from "supertest";
import type { App } from "supertest/types";
import { OPERATION_KEY_HEADER } from "@packages/transport-http";

export function postCommand(http: App, path: string, key: string = randomUUID()): Test {
  return request(http).post(path).set(OPERATION_KEY_HEADER, key);
}
