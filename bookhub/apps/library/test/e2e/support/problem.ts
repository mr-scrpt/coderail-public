import type { Response } from "supertest";
import { expect } from "vitest";

const ERROR_TYPE_BASE = "urn:bookhub:error";
const BLANK_TYPE = "about:blank";
const PROBLEM_CONTENT_TYPE = /^application\/problem\+json/;
const PROBLEM_KEYS = ["type", "status", "title", "detail", "instance", "errors"];
const PROBLEM_REQUIRED_KEYS = ["type", "status", "title", "detail", "instance"];

export const TITLE_VALIDATION = "Validation failed";
export const TITLE_NOT_FOUND = "Resource not found";
export const TITLE_PRECONDITION = "Precondition failed";
export const TITLE_ALREADY_EXISTS = "Resource already exists";
export const TITLE_INTERNAL = "Internal server error";
export const TITLE_BAD_REQUEST = "Bad Request";
export const TITLE_STATUS_NOT_FOUND = "Not Found";
export const TITLE_PAYLOAD_TOO_LARGE = "Payload Too Large";
export const TITLE_UNSUPPORTED_MEDIA_TYPE = "Unsupported Media Type";
export const DETAIL_MALFORMED = "Request is malformed";
export const DETAIL_UNSUPPORTED_ENCODING = "Request body encoding is not supported";
export const DETAIL_TOO_LARGE = "Request body is too large";

export interface ExpectedViolation {
  field: string;
  code: string;
}

export interface ExpectedProblem {
  status: number;
  title: string;
  // Without a reason the response type is about:blank (a failure without its own reason, for example INTERNAL).
  reason?: string;
  instance: string;
  detail?: string;
  violation?: ExpectedViolation;
  // Text of the original failure that must not be in the body.
  hidden?: string;
}

// RFC 9457 body per the wire contract: only its own keys, type by reason, a single finding in errors[].
export function expectProblem(response: Response, expected: ExpectedProblem): void {
  const body = response.body as Record<string, unknown>;
  const keys = Object.keys(body);

  expect(response.headers["content-type"]).toMatch(PROBLEM_CONTENT_TYPE);
  expect(response.status).toBe(expected.status);
  expect(PROBLEM_KEYS).toEqual(expect.arrayContaining(keys));
  expect(keys).toEqual(expect.arrayContaining(PROBLEM_REQUIRED_KEYS));
  expect(body.status).toBe(expected.status);
  expect(body.title).toBe(expected.title);
  expect(body.type).toBe(expected.reason === undefined ? BLANK_TYPE : `${ERROR_TYPE_BASE}/${expected.reason}`);
  if (expected.hidden !== undefined) {
    expect(JSON.stringify(body)).not.toContain(expected.hidden);
  }
  expect(body.instance).toBe(expected.instance);
  expect(body.detail).toEqual(expect.any(String));
  expect(body.detail).not.toBe("");
  if (expected.detail !== undefined) {
    expect(body.detail).toBe(expected.detail);
  }
  if (expected.violation === undefined) {
    expect(body).not.toHaveProperty("errors");
  } else {
    expect(body.errors).toEqual([
      expect.objectContaining({ ...expected.violation, message: expect.any(String) }),
    ]);
  }
}
