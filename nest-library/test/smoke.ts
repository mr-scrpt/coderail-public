import { createApp } from "../src/app";
import { SERVER_CONFIG } from "../src/bootstrap/config/app-config.constant-token";
import type { ServerConfig } from "../src/bootstrap/config/app-config.constant-token";
import { SERVER } from "../src/bootstrap/config/server.constant-tuning";

const TOTAL_CASES = 7;

const ERROR_TYPE_BASE = "urn:nest-library:error";
const PROBLEM_CONTENT_TYPE = "application/problem+json";
const PROBLEM_KEYS = ["type", "status", "title", "detail", "instance", "errors"];
const PROBLEM_REQUIRED_KEYS = ["type", "status", "title", "detail", "instance"];
const TITLE_VALIDATION = "Validation failed";
const TITLE_NOT_FOUND = "Resource not found";

let passed = 0;
let performed = 0;

function check(n: number, name: string, ok: boolean, detail: string): void {
  performed += 1;
  passed += ok ? 1 : 0;
  console.log(ok ? `SMOKE ${n} ${name} OK` : `SMOKE ${n} ${name} FAILED ${detail}`);
}

interface BookBody {
  id?: string;
  title?: string;
  author?: string;
}

interface ViolationBody {
  field?: string;
  code?: string;
  message?: string;
}

interface ProblemBody {
  type?: string;
  status?: number;
  title?: string;
  detail?: string;
  instance?: string;
  errors?: ViolationBody[];
}

interface Reply<T> {
  status: number;
  contentType: string;
  body: T;
}

interface ExpectedViolation {
  field: string;
  code: string;
}

interface ExpectedProblem {
  status: number;
  title: string;
  reason: string;
  instance: string;
  violation?: ExpectedViolation;
}

async function send<T>(baseUrl: string, path: string, init?: RequestInit): Promise<Reply<T>> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = (await response.json()) as T;
  return { status: response.status, contentType: response.headers.get("content-type") ?? "", body };
}

function postJson<T>(baseUrl: string, path: string, body: unknown): Promise<Reply<T>> {
  return send<T>(baseUrl, path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function problemFaults(reply: Reply<ProblemBody>, expected: ExpectedProblem): string {
  const faults: string[] = [];
  const body = reply.body;
  const keys = Object.keys(body);
  if (!reply.contentType.startsWith(PROBLEM_CONTENT_TYPE)) {
    faults.push(`content-type=${reply.contentType}`);
  }
  if (reply.status !== expected.status) {
    faults.push(`status=${reply.status} want ${expected.status}`);
  }
  if (!keys.every((key) => PROBLEM_KEYS.includes(key))) {
    faults.push(`keys=${keys.join(",")}`);
  }
  if (!PROBLEM_REQUIRED_KEYS.every((key) => keys.includes(key))) {
    faults.push(`a required key is missing in ${keys.join(",")}`);
  }
  if (body.status !== expected.status) {
    faults.push(`body.status=${body.status}`);
  }
  if (body.title !== expected.title) {
    faults.push(`title=${body.title} want ${expected.title}`);
  }
  if (body.type !== `${ERROR_TYPE_BASE}/${expected.reason}`) {
    faults.push(`type=${body.type} want ${ERROR_TYPE_BASE}/${expected.reason}`);
  }
  if (body.instance !== expected.instance) {
    faults.push(`instance=${body.instance} want ${expected.instance}`);
  }
  if (typeof body.detail !== "string" || body.detail.length === 0) {
    faults.push("detail is not a non-empty string");
  }
  if (expected.violation === undefined) {
    if ("errors" in body) {
      faults.push(`errors is present: ${JSON.stringify(body.errors)}`);
    }
  } else {
    const errors = body.errors;
    const only = Array.isArray(errors) && errors.length === 1 ? errors[0] : undefined;
    if (
      only === undefined ||
      only.field !== expected.violation.field ||
      only.code !== expected.violation.code ||
      typeof only.message !== "string"
    ) {
      faults.push(`errors=${JSON.stringify(errors)} want one ${expected.violation.field} / ${expected.violation.code}`);
    }
  }
  return faults.join("; ");
}

function checkProblem(n: number, name: string, reply: Reply<ProblemBody>, expected: ExpectedProblem): void {
  const faults = problemFaults(reply, expected);
  check(n, name, faults === "", `${faults} body=${JSON.stringify(reply.body)}`);
}

async function main(): Promise<void> {
  const app = await createApp();
  const config = app.get<ServerConfig>(SERVER_CONFIG);
  await app.listen(config.port, SERVER.host);
  const baseUrl = await app.getUrl();

  const seeds = [
    { title: "Dune", author: "Frank Herbert" },
    { title: "Dune Messiah", author: "Frank Herbert" },
    { title: "Neuromancer", author: "William Gibson" },
  ];
  const created: BookBody[] = [];
  let createOk = true;
  let createDetail = "";
  for (const seed of seeds) {
    const reply = await postJson<BookBody>(baseUrl, "/books", seed);
    created.push(reply.body);
    const caseOk =
      reply.status === 201 &&
      typeof reply.body.id === "string" &&
      reply.body.id.length > 0 &&
      reply.body.title === seed.title &&
      reply.body.author === seed.author;
    createOk = createOk && caseOk;
    if (!caseOk) {
      createDetail += `expected=201 with own id/title/author for ${seed.title} got=${reply.status} ${JSON.stringify(reply.body)}; `;
    }
  }
  check(1, "POST /books x3 201", createOk, createDetail);

  checkProblem(2, "POST /books empty body 400", await postJson<ProblemBody>(baseUrl, "/books", {}), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "title", code: "FIELD_REQUIRED" },
  });

  checkProblem(3, "POST /books wrong types 400", await postJson<ProblemBody>(baseUrl, "/books", { title: 1, author: 2 }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "title", code: "WRONG_TYPE" },
  });

  checkProblem(
    4,
    "POST /books extra field 400",
    await postJson<ProblemBody>(baseUrl, "/books", { title: "Solaris", author: "Stanislaw Lem", extra: 1 }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/books",
      violation: { field: "extra", code: "VALUE_NOT_ALLOWED" },
    },
  );

  checkProblem(
    5,
    "POST /books long title 400",
    await postJson<ProblemBody>(baseUrl, "/books", { title: "x".repeat(201), author: "Someone" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books",
      violation: { field: "title", code: "LENGTH_OUT_OF_RANGE" },
    },
  );

  checkProblem(6, "POST /books malformed json 400", await postJson<ProblemBody>(baseUrl, "/books", '{"title":'), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "MALFORMED_REQUEST",
    instance: "/books",
  });

  checkProblem(7, "GET /nope 404", await send<ProblemBody>(baseUrl, "/nope"), {
    status: 404,
    title: TITLE_NOT_FOUND,
    reason: "ROUTE_NOT_FOUND",
    instance: "/nope",
  });

  await app.close();

  if (performed !== TOTAL_CASES) {
    console.log(`SMOKE PASSED ${passed}/${performed} declared ${TOTAL_CASES}`);
    process.exitCode = 1;
    return;
  }

  console.log(`SMOKE PASSED ${passed}/${TOTAL_CASES}`);

  if (passed !== TOTAL_CASES) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
