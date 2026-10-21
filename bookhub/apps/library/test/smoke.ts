import { randomUUID } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { configureApp, createApp } from "../src/app";
import { AppModule } from "../src/app.module";
import { SERVER_CONFIG } from "../src/bootstrap/config/app-config.constant-token";
import type { ServerConfig } from "../src/bootstrap/config/app-config.constant-token";
import { SERVER } from "../src/bootstrap/config/server.constant-tuning";
import { BOOK_QUERIES } from "../src/modules/book/application/ports/book.queries";
import type { BookQueries } from "../src/modules/book/application/ports/book.queries";
import { LOAN_PERIOD } from "../src/modules/loan/application/constants/loan.constant-tuning";

const TOTAL_CASES = 125;

const MISSING_BOOK_ID = "00000000-0000-0000-0000-000000000000";
const MISSING_LOAN_ID = "00000000-0000-0000-0000-000000000000";

const ERROR_TYPE_BASE = "urn:nest-library:error";
const PROBLEM_CONTENT_TYPE = "application/problem+json";
const PROBLEM_KEYS = ["type", "status", "title", "detail", "instance", "errors"];
const PROBLEM_REQUIRED_KEYS = ["type", "status", "title", "detail", "instance"];
const TITLE_VALIDATION = "Validation failed";
const TITLE_NOT_FOUND = "Resource not found";
const TITLE_PRECONDITION = "Precondition failed";
const TITLE_ALREADY_EXISTS = "Resource already exists";
const TITLE_INTERNAL = "Internal server error";
const TITLE_BAD_REQUEST = "Bad Request";
const TITLE_STATUS_NOT_FOUND = "Not Found";
const TITLE_PAYLOAD_TOO_LARGE = "Payload Too Large";
const TITLE_UNSUPPORTED_MEDIA_TYPE = "Unsupported Media Type";
const DETAIL_MALFORMED = "Request is malformed";
const DETAIL_UNSUPPORTED_ENCODING = "Request body encoding is not supported";
const DETAIL_TOO_LARGE = "Request body is too large";
const BLANK_TYPE = "about:blank";
const STORAGE_FAILURE = "smoke storage failure marker";

let passed = 0;
let performed = 0;

function check(name: string, ok: boolean, detail: string): void {
  performed += 1;
  passed += ok ? 1 : 0;
  console.log(ok ? `SMOKE ${performed} ${name} OK` : `SMOKE ${performed} ${name} FAILED ${detail}`);
}

function failLabel(): string {
  const label = `SMOKE FAILED ${passed}/${TOTAL_CASES}`;
  return performed === TOTAL_CASES ? label : `${label} performed ${performed}`;
}

interface BookBody {
  id?: string;
  title?: string;
  author?: string;
  status?: string;
}

interface BookPageBody {
  items?: BookBody[];
  nextPageToken?: string;
  totalSize?: number;
}

interface LoanBody {
  id?: string;
  bookId?: string;
  memberId?: string;
  status?: string;
  issuedAt?: string;
  dueAt?: string;
}

interface LoanPageBody {
  items?: LoanBody[];
  nextPageToken?: string;
  totalSize?: number;
}

interface LoanEventBody {
  id?: string;
  loanId?: string;
  kind?: string;
  occurredAt?: string;
}

interface LoanEventPageBody {
  items?: LoanEventBody[];
  nextPageToken?: string;
  totalSize?: number;
}

interface BookEventBody {
  id?: string;
  bookId?: string;
  kind?: string;
  occurredAt?: string;
}

interface BookEventPageBody {
  items?: BookEventBody[];
  nextPageToken?: string;
  totalSize?: number;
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
  reason?: string;
  instance: string;
  detail?: string;
  violation?: ExpectedViolation;
  hidden?: string;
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
  const expectedType = expected.reason === undefined ? BLANK_TYPE : `${ERROR_TYPE_BASE}/${expected.reason}`;
  if (body.type !== expectedType) {
    faults.push(`type=${body.type} want ${expectedType}`);
  }
  if (expected.hidden !== undefined && JSON.stringify(body).includes(expected.hidden)) {
    faults.push(`body leaks ${expected.hidden}`);
  }
  if (body.instance !== expected.instance) {
    faults.push(`instance=${body.instance} want ${expected.instance}`);
  }
  if (typeof body.detail !== "string" || body.detail.length === 0) {
    faults.push("detail is not a non-empty string");
  }
  if (expected.detail !== undefined && body.detail !== expected.detail) {
    faults.push(`detail=${body.detail} want ${expected.detail}`);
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

const BOOK_LIST_DEFAULTS: Readonly<Record<string, string>> = {
  pageSize: "20",
  pageToken: "",
  skip: "0",
  sortKey: "title",
  sortDir: "asc",
};

const LOAN_LIST_DEFAULTS: Readonly<Record<string, string>> = {
  pageSize: "20",
  pageToken: "",
  skip: "0",
  sortKey: "memberId",
  sortDir: "asc",
};

const LOAN_EVENT_LIST_DEFAULTS: Readonly<Record<string, string>> = {
  pageSize: "20",
  pageToken: "",
  skip: "0",
  sortKey: "occurredAt",
  sortDir: "asc",
};

const BOOK_EVENT_LIST_DEFAULTS: Readonly<Record<string, string>> = {
  pageSize: "20",
  pageToken: "",
  skip: "0",
  sortKey: "occurredAt",
  sortDir: "asc",
};

function listPath(
  collection: string,
  defaults: Readonly<Record<string, string>>,
  overrides: Readonly<Record<string, string | undefined>>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...defaults, ...overrides })) {
    if (value !== undefined) {
      params.set(key, value);
    }
  }
  return `/${collection}?${params.toString()}`;
}

function listBooks(baseUrl: string, overrides: Readonly<Record<string, string | undefined>>): Promise<Reply<BookPageBody>> {
  return send<BookPageBody>(baseUrl, listPath("books", BOOK_LIST_DEFAULTS, overrides));
}

function listBooksProblem(baseUrl: string, overrides: Readonly<Record<string, string | undefined>>): Promise<Reply<ProblemBody>> {
  return send<ProblemBody>(baseUrl, listPath("books", BOOK_LIST_DEFAULTS, overrides));
}

function listLoans(baseUrl: string, overrides: Readonly<Record<string, string | undefined>>): Promise<Reply<LoanPageBody>> {
  return send<LoanPageBody>(baseUrl, listPath("loans", LOAN_LIST_DEFAULTS, overrides));
}

function listLoansProblem(baseUrl: string, overrides: Readonly<Record<string, string | undefined>>): Promise<Reply<ProblemBody>> {
  return send<ProblemBody>(baseUrl, listPath("loans", LOAN_LIST_DEFAULTS, overrides));
}

function listLoanEvents(
  baseUrl: string,
  loanId: string,
  overrides: Readonly<Record<string, string | undefined>>,
): Promise<Reply<LoanEventPageBody>> {
  return send<LoanEventPageBody>(baseUrl, listPath(`loans/${loanId}/events`, LOAN_EVENT_LIST_DEFAULTS, overrides));
}

function listLoanEventsProblem(
  baseUrl: string,
  loanId: string,
  overrides: Readonly<Record<string, string | undefined>>,
): Promise<Reply<ProblemBody>> {
  return send<ProblemBody>(baseUrl, listPath(`loans/${loanId}/events`, LOAN_EVENT_LIST_DEFAULTS, overrides));
}

function listBookEvents(
  baseUrl: string,
  bookId: string,
  overrides: Readonly<Record<string, string | undefined>>,
): Promise<Reply<BookEventPageBody>> {
  return send<BookEventPageBody>(baseUrl, listPath(`books/${bookId}/events`, BOOK_EVENT_LIST_DEFAULTS, overrides));
}

function listBookEventsProblem(
  baseUrl: string,
  bookId: string,
  overrides: Readonly<Record<string, string | undefined>>,
): Promise<Reply<ProblemBody>> {
  return send<ProblemBody>(baseUrl, listPath(`books/${bookId}/events`, BOOK_EVENT_LIST_DEFAULTS, overrides));
}

function titlesOf(body: BookPageBody): string[] {
  return (body.items ?? []).map((item) => item.title ?? "");
}

function memberIdsOf(body: LoanPageBody): string[] {
  return (body.items ?? []).map((item) => item.memberId ?? "");
}

function kindsOf(body: { items?: { kind?: string }[] }): string[] {
  return (body.items ?? []).map((item) => item.kind ?? "");
}

function dueAfter(moment: string | undefined): string {
  return new Date(Date.parse(moment ?? "") + LOAN_PERIOD.durationMs).toISOString();
}

function checkProblem(name: string, reply: Reply<ProblemBody>, expected: ExpectedProblem): void {
  const faults = problemFaults(reply, expected);
  check(name, faults === "", `${faults} body=${JSON.stringify(reply.body)}`);
}

const failingBookQueries: BookQueries = {
  getBook: () => Promise.reject(new Error(STORAGE_FAILURE)),
  listBooks: () => Promise.reject(new Error(STORAGE_FAILURE)),
  existsById: () => Promise.reject(new Error(STORAGE_FAILURE)),
  existsAvailableById: () => Promise.reject(new Error(STORAGE_FAILURE)),
};

async function createFailingApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(BOOK_QUERIES)
    .useValue(failingBookQueries)
    .compile();
  return configureApp(moduleRef.createNestApplication());
}

async function serve(app: INestApplication, run: (baseUrl: string) => Promise<void>): Promise<void> {
  try {
    const config = app.get<ServerConfig>(SERVER_CONFIG);
    await app.listen(config.port, SERVER.host);
    await run(await app.getUrl());
  } finally {
    await app.close();
  }
}

async function libraryCases(baseUrl: string): Promise<void> {
  const seeds = [
    { id: randomUUID(), title: "Dune", author: "Frank Herbert" },
    { id: randomUUID(), title: "Dune Messiah", author: "Frank Herbert" },
    { id: randomUUID(), title: "Neuromancer", author: "William Gibson" },
  ];
  const created: BookBody[] = [];
  let createOk = true;
  let createDetail = "";
  for (const seed of seeds) {
    const reply = await postJson<BookBody>(baseUrl, "/books", seed);
    created.push(reply.body);
    const caseOk =
      reply.status === 201 &&
      reply.body.id === seed.id &&
      reply.body.title === seed.title &&
      reply.body.author === seed.author &&
      reply.body.status === "AVAILABLE";
    createOk = createOk && caseOk;
    if (!caseOk) {
      createDetail += `expected=201 with own id/title/author and status AVAILABLE for ${seed.title} got=${reply.status} ${JSON.stringify(reply.body)}; `;
    }
  }
  check("POST /books x3 201", createOk, createDetail);

  checkProblem("POST /books empty body 400", await postJson<ProblemBody>(baseUrl, "/books", {}), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "id", code: "FIELD_REQUIRED" },
  });

  checkProblem("POST /books wrong types 400", await postJson<ProblemBody>(baseUrl, "/books", { id: randomUUID(), title: 1, author: 2 }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "title", code: "WRONG_TYPE" },
  });

  checkProblem(
    "POST /books extra field 400",
    await postJson<ProblemBody>(baseUrl, "/books", { id: randomUUID(), title: "Solaris", author: "Stanislaw Lem", extra: 1 }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/books",
      violation: { field: "extra", code: "VALUE_NOT_ALLOWED" },
    },
  );

  checkProblem(
    "POST /books long title 400",
    await postJson<ProblemBody>(baseUrl, "/books", { id: randomUUID(), title: "x".repeat(201), author: "Someone" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books",
      violation: { field: "title", code: "LENGTH_OUT_OF_RANGE" },
    },
  );

  checkProblem(
    "POST /books blank title 400",
    await postJson<ProblemBody>(baseUrl, "/books", { id: randomUUID(), title: "   ", author: "Someone" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books",
      violation: { field: "title", code: "LENGTH_OUT_OF_RANGE" },
    },
  );

  checkProblem("POST /books malformed json 400", await postJson<ProblemBody>(baseUrl, "/books", '{"title":'), {
    status: 400,
    title: TITLE_BAD_REQUEST,
    reason: "MALFORMED_REQUEST",
    instance: "/books",
    detail: DETAIL_MALFORMED,
    hidden: "Unexpected end of JSON input",
  });

  checkProblem(
    "POST /books array body 400",
    await postJson<ProblemBody>(baseUrl, "/books", [{ id: randomUUID(), title: "Array", author: "Someone" }]),
    {
      status: 400,
      title: TITLE_BAD_REQUEST,
      reason: "MALFORMED_REQUEST",
      instance: "/books",
      detail: DETAIL_MALFORMED,
    },
  );

  checkProblem(
    "POST /books body over 100kb 413",
    await postJson<ProblemBody>(baseUrl, "/books", { id: randomUUID(), title: "x".repeat(110 * 1024), author: "Someone" }),
    {
      status: 413,
      title: TITLE_PAYLOAD_TOO_LARGE,
      reason: "PAYLOAD_TOO_LARGE",
      instance: "/books",
      detail: DETAIL_TOO_LARGE,
      hidden: "request entity too large",
    },
  );

  checkProblem(
    "POST /books charset=iso-8859-1 415",
    await send<ProblemBody>(baseUrl, "/books", {
      method: "POST",
      headers: { "content-type": "application/json; charset=iso-8859-1" },
      body: JSON.stringify({ id: randomUUID(), title: "Solaris", author: "Stanislaw Lem" }),
    }),
    {
      status: 415,
      title: TITLE_UNSUPPORTED_MEDIA_TYPE,
      reason: "UNSUPPORTED_MEDIA_TYPE",
      instance: "/books",
      detail: DETAIL_UNSUPPORTED_ENCODING,
      hidden: "unsupported charset",
    },
  );

  checkProblem("GET /nope 404", await send<ProblemBody>(baseUrl, "/nope"), {
    status: 404,
    title: TITLE_STATUS_NOT_FOUND,
    reason: "ROUTE_NOT_FOUND",
    instance: "/nope",
  });

  const [dune, duneMessiah, neuromancer] = created;

  const getReply = await send<BookBody>(baseUrl, `/books/${dune?.id}`);
  check(
    "GET /books/:id 200",
    getReply.status === 200 && getReply.body.id === dune?.id && getReply.body.title === dune?.title,
    `expected=200 with the same book got=${getReply.status} ${JSON.stringify(getReply.body)}`,
  );

  const missingPath = `/books/${MISSING_BOOK_ID}`;
  checkProblem("GET /books/:id missing 404", await send<ProblemBody>(baseUrl, missingPath), {
    status: 404,
    title: TITLE_NOT_FOUND,
    reason: "BOOK_NOT_FOUND",
    instance: missingPath,
  });

  checkProblem("GET /books/unknown 400", await send<ProblemBody>(baseUrl, "/books/unknown"), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "BOOK_INVALID",
    instance: "/books/unknown",
    violation: { field: "id", code: "INVALID_UUID" },
  });

  checkProblem("GET /books/%FF 400", await send<ProblemBody>(baseUrl, "/books/%FF"), {
    status: 400,
    title: TITLE_BAD_REQUEST,
    reason: "MALFORMED_REQUEST",
    instance: "/books/%FF",
    detail: DETAIL_MALFORMED,
    hidden: "Failed to decode param",
  });

  const all = await listBooks(baseUrl, {});
  check(
    "GET /books 200",
    all.status === 200 &&
      all.body.totalSize === 3 &&
      all.body.nextPageToken === "" &&
      titlesOf(all.body).join("|") === "Dune|Dune Messiah|Neuromancer",
    `expected=200 with all three books got=${all.status} ${JSON.stringify(all.body)}`,
  );

  const nobody = await listBooks(baseUrl, { author: "Nobody" });
  check(
    "GET /books no match 200",
    nobody.status === 200 &&
      (nobody.body.items ?? []).length === 0 &&
      nobody.body.totalSize === 0 &&
      nobody.body.nextPageToken === "",
    `expected=200 with an empty page got=${nobody.status} ${JSON.stringify(nobody.body)}`,
  );

  const byAuthor = await listBooks(baseUrl, { author: "Frank Herbert" });
  check(
    "GET /books?author 200",
    byAuthor.status === 200 &&
      byAuthor.body.totalSize === 2 &&
      (byAuthor.body.items ?? []).every((item) => item.author === "Frank Herbert"),
    `expected=200 with total 2 of Frank Herbert got=${byAuthor.status} ${JSON.stringify(byAuthor.body)}`,
  );

  const bySearch = await listBooks(baseUrl, { search: "neuro" });
  check(
    "GET /books?search 200",
    bySearch.status === 200 && bySearch.body.totalSize === 1 && titlesOf(bySearch.body)[0] === neuromancer?.title,
    `expected=200 with total 1 Neuromancer got=${bySearch.status} ${JSON.stringify(bySearch.body)}`,
  );

  const descending = await listBooks(baseUrl, { sortDir: "desc" });
  const descendingTitles = titlesOf(descending.body);
  check(
    "GET /books?sortDir=desc 200",
    descending.status === 200 && descendingTitles[0] === "Neuromancer" && descendingTitles[2] === "Dune",
    `expected=200 with Neuromancer first and Dune third got=${descending.status} ${JSON.stringify(descending.body)}`,
  );

  const firstPage = await listBooks(baseUrl, { pageSize: "1" });
  const firstToken = firstPage.body.nextPageToken ?? "";
  check(
    "GET /books first page 200",
    firstPage.status === 200 &&
      titlesOf(firstPage.body).join("|") === "Dune" &&
      firstToken !== "" &&
      firstPage.body.totalSize === 3,
    `expected=200 with Dune and a next token got=${firstPage.status} ${JSON.stringify(firstPage.body)}`,
  );

  const nextPage = await listBooks(baseUrl, { pageSize: "1", pageToken: firstToken });
  const nextToken = nextPage.body.nextPageToken ?? "";
  check(
    "GET /books next page 200",
    nextPage.status === 200 && titlesOf(nextPage.body).join("|") === duneMessiah?.title && nextToken !== "",
    `expected=200 with Dune Messiah and a next token got=${nextPage.status} ${JSON.stringify(nextPage.body)}`,
  );

  const lastPage = await listBooks(baseUrl, { pageSize: "1", pageToken: nextToken });
  check(
    "GET /books last page 200",
    lastPage.status === 200 &&
      titlesOf(lastPage.body).join("|") === "Neuromancer" &&
      lastPage.body.nextPageToken === "",
    `expected=200 with Neuromancer and no next token got=${lastPage.status} ${JSON.stringify(lastPage.body)}`,
  );

  const skipped = await listBooks(baseUrl, { pageSize: "1", skip: "1" });
  check(
    "GET /books?skip 200",
    skipped.status === 200 &&
      titlesOf(skipped.body).join("|") === "Dune Messiah" &&
      skipped.body.nextPageToken === nextToken &&
      skipped.body.totalSize === 3,
    `expected=200 with Dune Messiah and the token of the next page got=${skipped.status} ${JSON.stringify(skipped.body)}`,
  );

  const pastEnd = await listBooks(baseUrl, { skip: "100" });
  check(
    "GET /books skip past end 200",
    pastEnd.status === 200 &&
      (pastEnd.body.items ?? []).length === 0 &&
      pastEnd.body.nextPageToken === "" &&
      pastEnd.body.totalSize === 3,
    `expected=200 with an empty page and total 3 got=${pastEnd.status} ${JSON.stringify(pastEnd.body)}`,
  );

  checkProblem("GET /books without pageSize 400", await listBooksProblem(baseUrl, { pageSize: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "pageSize", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /books?pageSize=empty 400", await listBooksProblem(baseUrl, { pageSize: "" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "pageSize", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /books without pageToken 400", await listBooksProblem(baseUrl, { pageToken: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "pageToken", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /books without skip 400", await listBooksProblem(baseUrl, { skip: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "skip", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /books?skip=empty 400", await listBooksProblem(baseUrl, { skip: "" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "skip", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /books without sortKey 400", await listBooksProblem(baseUrl, { sortKey: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "sortKey", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /books without sortDir 400", await listBooksProblem(baseUrl, { sortDir: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "sortDir", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /books?pageSize=1e1 400", await listBooksProblem(baseUrl, { pageSize: "1e1" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "pageSize", code: "WRONG_TYPE" },
  });

  checkProblem("GET /books?skip=-1 400", await listBooksProblem(baseUrl, { skip: "-1" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "skip", code: "VALUE_NOT_ALLOWED" },
  });

  checkProblem("GET /books?sortKey=unknown 400", await listBooksProblem(baseUrl, { sortKey: "unknown" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "sortKey", code: "VALUE_NOT_ALLOWED" },
  });

  checkProblem("GET /books extra param 400", await listBooksProblem(baseUrl, { bogus: "1" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/books",
    violation: { field: "bogus", code: "VALUE_NOT_ALLOWED" },
  });

  const boundsExpected: ExpectedProblem = {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "PAGE_REQUEST_INVALID",
    instance: "/books",
    violation: { field: "pageSize", code: "PAGE_SIZE_OUT_OF_BOUNDS" },
  };
  checkProblem("GET /books?pageSize=101 400", await listBooksProblem(baseUrl, { pageSize: "101" }), boundsExpected);

  checkProblem("GET /books?pageSize=0 400", await listBooksProblem(baseUrl, { pageSize: "0" }), boundsExpected);

  checkProblem("GET /books?pageToken=bad 400", await listBooksProblem(baseUrl, { pageToken: "not-a-token" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "PAGE_REQUEST_INVALID",
    instance: "/books",
    violation: { field: "pageToken", code: "PAGE_TOKEN_INVALID" },
  });

  checkProblem("GET /books?pageToken=padded 400", await listBooksProblem(baseUrl, { pageToken: `${firstToken}=` }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "PAGE_REQUEST_INVALID",
    instance: "/books",
    violation: { field: "pageToken", code: "PAGE_TOKEN_INVALID" },
  });

  checkProblem("GET /books?search=long 400", await listBooksProblem(baseUrl, { search: "x".repeat(101) }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "BOOK_INVALID",
    instance: "/books",
    violation: { field: "search", code: "LENGTH_OUT_OF_RANGE" },
  });

  checkProblem("GET /books?author=empty 400", await listBooksProblem(baseUrl, { author: "" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "BOOK_INVALID",
    instance: "/books",
    violation: { field: "author", code: "LENGTH_OUT_OF_RANGE" },
  });

  const firstLoanId = randomUUID();
  const loanReply = await postJson<LoanBody>(baseUrl, "/loans", { id: firstLoanId, bookId: dune?.id, memberId: "member-1" });
  check(
    "POST /loans 201",
    loanReply.status === 201 &&
      loanReply.body.id === firstLoanId &&
      typeof loanReply.body.issuedAt === "string" &&
      loanReply.body.issuedAt.length > 0 &&
      loanReply.body.bookId === dune?.id &&
      loanReply.body.memberId === "member-1" &&
      loanReply.body.status === "ACTIVE" &&
      loanReply.body.dueAt === dueAfter(loanReply.body.issuedAt),
    `expected=201 with own id/issuedAt, the same bookId/memberId, status ACTIVE and dueAt one loan period later got=${loanReply.status} ${JSON.stringify(loanReply.body)}`,
  );

  checkProblem("POST /loans again 400", await postJson<ProblemBody>(baseUrl, "/loans", { id: randomUUID(), bookId: dune?.id, memberId: "member-2" }), {
    status: 400,
    title: TITLE_PRECONDITION,
    reason: "BOOK_ALREADY_LOANED",
    instance: "/loans",
  });

  checkProblem(
    "POST /loans missing book 404",
    await postJson<ProblemBody>(baseUrl, "/loans", { id: randomUUID(), bookId: MISSING_BOOK_ID, memberId: "member-3" }),
    {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "BOOK_NOT_FOUND",
      instance: "/loans",
    },
  );

  checkProblem("POST /loans empty body 400", await postJson<ProblemBody>(baseUrl, "/loans", {}), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "id", code: "FIELD_REQUIRED" },
  });

  checkProblem(
    "POST /loans wrong types 400",
    await postJson<ProblemBody>(baseUrl, "/loans", { id: randomUUID(), bookId: neuromancer?.id, memberId: 2 }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/loans",
      violation: { field: "memberId", code: "WRONG_TYPE" },
    },
  );

  checkProblem(
    "POST /loans unknown book id 400",
    await postJson<ProblemBody>(baseUrl, "/loans", { id: randomUUID(), bookId: "unknown", memberId: "member-4" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "LOAN_INVALID",
      instance: "/loans",
      violation: { field: "bookId", code: "INVALID_UUID" },
    },
  );

  const afterRefusals = await postJson<LoanBody>(baseUrl, "/loans", { id: randomUUID(), bookId: neuromancer?.id, memberId: "member-5" });
  check(
    "POST /loans after refusals 201",
    afterRefusals.status === 201 && afterRefusals.body.bookId === neuromancer?.id,
    `expected=201 for Neuromancer got=${afterRefusals.status} ${JSON.stringify(afterRefusals.body)}`,
  );

  const paddedLoanUuid = randomUUID();
  const paddedLoan = await postJson<LoanBody>(baseUrl, "/loans", {
    id: ` ${paddedLoanUuid.toUpperCase()} `,
    bookId: ` ${duneMessiah?.id} `,
    memberId: " member-6 ",
  });
  check(
    "POST /loans padded ids 201",
    paddedLoan.status === 201 &&
      paddedLoan.body.id === paddedLoanUuid &&
      typeof paddedLoan.body.issuedAt === "string" &&
      paddedLoan.body.issuedAt.length > 0 &&
      paddedLoan.body.bookId === duneMessiah?.id &&
      paddedLoan.body.memberId === "member-6",
    `expected=201 with own id/issuedAt and trimmed bookId/memberId got=${paddedLoan.status} ${JSON.stringify(paddedLoan.body)}`,
  );

  const loanGet = await send<LoanBody>(baseUrl, `/loans/${loanReply.body.id}`);
  check(
    "GET /loans/:id 200",
    loanGet.status === 200 &&
      loanGet.body.id === loanReply.body.id &&
      loanGet.body.bookId === loanReply.body.bookId &&
      loanGet.body.memberId === loanReply.body.memberId &&
      loanGet.body.status === loanReply.body.status &&
      loanGet.body.issuedAt === loanReply.body.issuedAt &&
      loanGet.body.dueAt === loanReply.body.dueAt,
    `expected=200 with the same loan got=${loanGet.status} ${JSON.stringify(loanGet.body)}`,
  );

  const missingLoanPath = `/loans/${MISSING_LOAN_ID}`;
  checkProblem("GET /loans/:id missing 404", await send<ProblemBody>(baseUrl, missingLoanPath), {
    status: 404,
    title: TITLE_NOT_FOUND,
    reason: "LOAN_NOT_FOUND",
    instance: missingLoanPath,
  });

  checkProblem("GET /loans/unknown 400", await send<ProblemBody>(baseUrl, "/loans/unknown"), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "LOAN_INVALID",
    instance: "/loans/unknown",
    violation: { field: "id", code: "INVALID_UUID" },
  });

  const allLoans = await listLoans(baseUrl, {});
  check(
    "GET /loans 200",
    allLoans.status === 200 &&
      allLoans.body.totalSize === 3 &&
      allLoans.body.nextPageToken === "" &&
      memberIdsOf(allLoans.body).join("|") === "member-1|member-5|member-6",
    `expected=200 with all three loans got=${allLoans.status} ${JSON.stringify(allLoans.body)}`,
  );

  const nobodyLoans = await listLoans(baseUrl, { memberId: "nobody" });
  check(
    "GET /loans no match 200",
    nobodyLoans.status === 200 &&
      (nobodyLoans.body.items ?? []).length === 0 &&
      nobodyLoans.body.totalSize === 0 &&
      nobodyLoans.body.nextPageToken === "",
    `expected=200 with an empty page got=${nobodyLoans.status} ${JSON.stringify(nobodyLoans.body)}`,
  );

  const byBookId = await listLoans(baseUrl, { bookId: dune?.id });
  check(
    "GET /loans?bookId 200",
    byBookId.status === 200 &&
      byBookId.body.totalSize === 1 &&
      (byBookId.body.items ?? []).every((item) => item.bookId === dune?.id && item.memberId === "member-1"),
    `expected=200 with total 1 of the Dune loan got=${byBookId.status} ${JSON.stringify(byBookId.body)}`,
  );

  const byMemberId = await listLoans(baseUrl, { memberId: "member-5" });
  check(
    "GET /loans?memberId 200",
    byMemberId.status === 200 &&
      byMemberId.body.totalSize === 1 &&
      (byMemberId.body.items ?? []).every((item) => item.bookId === neuromancer?.id),
    `expected=200 with total 1 of the Neuromancer loan got=${byMemberId.status} ${JSON.stringify(byMemberId.body)}`,
  );

  const descendingLoans = await listLoans(baseUrl, { sortDir: "desc" });
  const descendingMembers = memberIdsOf(descendingLoans.body);
  check(
    "GET /loans?sortDir=desc 200",
    descendingLoans.status === 200 && descendingMembers[0] === "member-6" && descendingMembers[2] === "member-1",
    `expected=200 with member-6 first and member-1 third got=${descendingLoans.status} ${JSON.stringify(descendingLoans.body)}`,
  );

  const firstLoanPage = await listLoans(baseUrl, { pageSize: "1" });
  const firstLoanToken = firstLoanPage.body.nextPageToken ?? "";
  check(
    "GET /loans first page 200",
    firstLoanPage.status === 200 &&
      memberIdsOf(firstLoanPage.body).join("|") === "member-1" &&
      firstLoanToken !== "" &&
      firstLoanPage.body.totalSize === 3,
    `expected=200 with member-1 and a next token got=${firstLoanPage.status} ${JSON.stringify(firstLoanPage.body)}`,
  );

  const nextLoanPage = await listLoans(baseUrl, { pageSize: "1", pageToken: firstLoanToken });
  const nextLoanToken = nextLoanPage.body.nextPageToken ?? "";
  check(
    "GET /loans next page 200",
    nextLoanPage.status === 200 && memberIdsOf(nextLoanPage.body).join("|") === "member-5" && nextLoanToken !== "",
    `expected=200 with member-5 and a next token got=${nextLoanPage.status} ${JSON.stringify(nextLoanPage.body)}`,
  );

  const lastLoanPage = await listLoans(baseUrl, { pageSize: "1", pageToken: nextLoanToken });
  check(
    "GET /loans last page 200",
    lastLoanPage.status === 200 &&
      memberIdsOf(lastLoanPage.body).join("|") === "member-6" &&
      lastLoanPage.body.nextPageToken === "",
    `expected=200 with member-6 and no next token got=${lastLoanPage.status} ${JSON.stringify(lastLoanPage.body)}`,
  );

  const skippedLoans = await listLoans(baseUrl, { pageSize: "1", skip: "1" });
  check(
    "GET /loans?skip 200",
    skippedLoans.status === 200 &&
      memberIdsOf(skippedLoans.body).join("|") === "member-5" &&
      skippedLoans.body.nextPageToken === nextLoanToken &&
      skippedLoans.body.totalSize === 3,
    `expected=200 with member-5 and the token of the next page got=${skippedLoans.status} ${JSON.stringify(skippedLoans.body)}`,
  );

  const pastEndLoans = await listLoans(baseUrl, { skip: "100" });
  check(
    "GET /loans skip past end 200",
    pastEndLoans.status === 200 &&
      (pastEndLoans.body.items ?? []).length === 0 &&
      pastEndLoans.body.nextPageToken === "" &&
      pastEndLoans.body.totalSize === 3,
    `expected=200 with an empty page and total 3 got=${pastEndLoans.status} ${JSON.stringify(pastEndLoans.body)}`,
  );

  checkProblem("GET /loans without pageSize 400", await listLoansProblem(baseUrl, { pageSize: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "pageSize", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /loans?pageSize=empty 400", await listLoansProblem(baseUrl, { pageSize: "" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "pageSize", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /loans without pageToken 400", await listLoansProblem(baseUrl, { pageToken: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "pageToken", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /loans without skip 400", await listLoansProblem(baseUrl, { skip: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "skip", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /loans?skip=empty 400", await listLoansProblem(baseUrl, { skip: "" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "skip", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /loans without sortKey 400", await listLoansProblem(baseUrl, { sortKey: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "sortKey", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /loans without sortDir 400", await listLoansProblem(baseUrl, { sortDir: undefined }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "sortDir", code: "FIELD_REQUIRED" },
  });

  checkProblem("GET /loans?skip=-1 400", await listLoansProblem(baseUrl, { skip: "-1" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "skip", code: "VALUE_NOT_ALLOWED" },
  });

  checkProblem("GET /loans?sortKey=unknown 400", await listLoansProblem(baseUrl, { sortKey: "unknown" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "sortKey", code: "VALUE_NOT_ALLOWED" },
  });

  checkProblem("GET /loans extra param 400", await listLoansProblem(baseUrl, { bogus: "1" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: "/loans",
    violation: { field: "bogus", code: "VALUE_NOT_ALLOWED" },
  });

  const loanBoundsExpected: ExpectedProblem = {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "PAGE_REQUEST_INVALID",
    instance: "/loans",
    violation: { field: "pageSize", code: "PAGE_SIZE_OUT_OF_BOUNDS" },
  };
  checkProblem("GET /loans?pageSize=101 400", await listLoansProblem(baseUrl, { pageSize: "101" }), loanBoundsExpected);

  checkProblem("GET /loans?pageSize=0 400", await listLoansProblem(baseUrl, { pageSize: "0" }), loanBoundsExpected);

  checkProblem("GET /loans?pageToken=bad 400", await listLoansProblem(baseUrl, { pageToken: "not-a-token" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "PAGE_REQUEST_INVALID",
    instance: "/loans",
    violation: { field: "pageToken", code: "PAGE_TOKEN_INVALID" },
  });

  checkProblem("GET /loans?memberId=long 400", await listLoansProblem(baseUrl, { memberId: "x".repeat(101) }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "LOAN_INVALID",
    instance: "/loans",
    violation: { field: "memberId", code: "LENGTH_OUT_OF_RANGE" },
  });

  checkProblem("GET /loans?bookId=empty 400", await listLoansProblem(baseUrl, { bookId: "" }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "LOAN_INVALID",
    instance: "/loans",
    violation: { field: "bookId", code: "LENGTH_OUT_OF_RANGE" },
  });

  const solarisId = randomUUID();
  const paddedReply = await postJson<BookBody>(baseUrl, "/books", {
    id: ` ${solarisId.toUpperCase()} `,
    title: " Solaris ",
    author: " Stanislaw Lem ",
  });
  check(
    "POST /books padded title 201",
    paddedReply.status === 201 &&
      paddedReply.body.id === solarisId &&
      paddedReply.body.title === "Solaris" &&
      paddedReply.body.author === "Stanislaw Lem",
    `expected=201 with trimmed Solaris / Stanislaw Lem got=${paddedReply.status} ${JSON.stringify(paddedReply.body)}`,
  );

  const paddedGet = await send<BookBody>(baseUrl, `/books/${paddedReply.body.id ?? MISSING_BOOK_ID}`);
  check(
    "GET /books/:id padded title 200",
    paddedGet.status === 200 && paddedGet.body.title === "Solaris" && paddedGet.body.author === "Stanislaw Lem",
    `expected=200 with stored trimmed Solaris / Stanislaw Lem got=${paddedGet.status} ${JSON.stringify(paddedGet.body)}`,
  );

  const paddedAuthor = await listBooks(baseUrl, { author: " Frank Herbert " });
  check(
    "GET /books?author padded 200",
    paddedAuthor.status === 200 &&
      paddedAuthor.body.totalSize === 2 &&
      (paddedAuthor.body.items ?? []).every((item) => item.author === "Frank Herbert"),
    `expected=200 totalSize=2 for trimmed Frank Herbert got=${paddedAuthor.status} ${JSON.stringify(paddedAuthor.body)}`,
  );

  const paddedBookId = await send<BookBody>(baseUrl, `/books/%20${dune?.id}%20`);
  check(
    "GET /books/:id padded id 200",
    paddedBookId.status === 200 && paddedBookId.body.id === dune?.id && paddedBookId.body.title === dune?.title,
    `expected=200 with the same book for the padded id got=${paddedBookId.status} ${JSON.stringify(paddedBookId.body)}`,
  );

  const paddedLoanId = await send<LoanBody>(baseUrl, `/loans/%20${loanReply.body.id}%20`);
  check(
    "GET /loans/:id padded id 200",
    paddedLoanId.status === 200 &&
      paddedLoanId.body.id === loanReply.body.id &&
      paddedLoanId.body.bookId === dune?.id &&
      paddedLoanId.body.memberId === "member-1",
    `expected=200 with the same loan for the padded id got=${paddedLoanId.status} ${JSON.stringify(paddedLoanId.body)}`,
  );

  const upperBookId = await send<BookBody>(baseUrl, `/books/${dune?.id?.toUpperCase()}`);
  check(
    "GET /books/:id upper-case id 200",
    upperBookId.status === 200 && upperBookId.body.id === dune?.id && upperBookId.body.title === dune?.title,
    `expected=200 with the same book for the upper-case id got=${upperBookId.status} ${JSON.stringify(upperBookId.body)}`,
  );

  const upperLoanId = await send<LoanBody>(baseUrl, `/loans/${loanReply.body.id?.toUpperCase()}`);
  check(
    "GET /loans/:id upper-case id 200",
    upperLoanId.status === 200 &&
      upperLoanId.body.id === loanReply.body.id &&
      upperLoanId.body.bookId === dune?.id &&
      upperLoanId.body.memberId === "member-1",
    `expected=200 with the same loan for the upper-case id got=${upperLoanId.status} ${JSON.stringify(upperLoanId.body)}`,
  );

  checkProblem(
    "POST /books without id 400",
    await postJson<ProblemBody>(baseUrl, "/books", { title: "Ubik", author: "Philip K. Dick" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/books",
      violation: { field: "id", code: "FIELD_REQUIRED" },
    },
  );

  checkProblem(
    "POST /books bad id 400",
    await postJson<ProblemBody>(baseUrl, "/books", { id: "not-a-uuid", title: "Ubik", author: "Philip K. Dick" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books",
      violation: { field: "id", code: "INVALID_UUID" },
    },
  );

  checkProblem(
    "POST /books same id 409",
    await postJson<ProblemBody>(baseUrl, "/books", { id: dune?.id, title: "Ubik", author: "Philip K. Dick" }),
    {
      status: 409,
      title: TITLE_ALREADY_EXISTS,
      reason: "BOOK_ALREADY_EXISTS",
      instance: "/books",
    },
  );

  const afterSameBookId = await send<BookBody>(baseUrl, `/books/${dune?.id}`);
  check(
    "GET /books/:id after same id 200",
    afterSameBookId.status === 200 &&
      afterSameBookId.body.id === dune?.id &&
      afterSameBookId.body.title === "Dune" &&
      afterSameBookId.body.author === "Frank Herbert",
    `expected=200 with the first Dune untouched got=${afterSameBookId.status} ${JSON.stringify(afterSameBookId.body)}`,
  );

  checkProblem(
    "POST /loans without id 400",
    await postJson<ProblemBody>(baseUrl, "/loans", { bookId: solarisId, memberId: "member-7" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/loans",
      violation: { field: "id", code: "FIELD_REQUIRED" },
    },
  );

  checkProblem(
    "POST /loans bad id 400",
    await postJson<ProblemBody>(baseUrl, "/loans", { id: "not-a-uuid", bookId: solarisId, memberId: "member-7" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "LOAN_INVALID",
      instance: "/loans",
      violation: { field: "id", code: "INVALID_UUID" },
    },
  );

  checkProblem(
    "POST /loans same id 409",
    await postJson<ProblemBody>(baseUrl, "/loans", { id: firstLoanId, bookId: dune?.id, memberId: "member-1" }),
    {
      status: 409,
      title: TITLE_ALREADY_EXISTS,
      reason: "LOAN_ALREADY_EXISTS",
      instance: "/loans",
    },
  );

  const afterSameLoanId = await send<LoanBody>(baseUrl, `/loans/${firstLoanId}`);
  check(
    "GET /loans/:id after same id 200",
    afterSameLoanId.status === 200 &&
      afterSameLoanId.body.id === firstLoanId &&
      afterSameLoanId.body.bookId === dune?.id &&
      afterSameLoanId.body.memberId === "member-1" &&
      afterSameLoanId.body.issuedAt === loanReply.body.issuedAt,
    `expected=200 with the first loan untouched got=${afterSameLoanId.status} ${JSON.stringify(afterSameLoanId.body)}`,
  );

  const returnPath = `/loans/${firstLoanId}:return`;
  checkProblem("POST /loans/:id:return array body 400", await postJson<ProblemBody>(baseUrl, returnPath, []), {
    status: 400,
    title: TITLE_BAD_REQUEST,
    reason: "MALFORMED_REQUEST",
    instance: returnPath,
    detail: DETAIL_MALFORMED,
  });

  const returned = await postJson<LoanBody>(baseUrl, returnPath, {});
  check(
    "POST /loans/:id:return 200",
    returned.status === 200 &&
      returned.body.id === firstLoanId &&
      returned.body.bookId === dune?.id &&
      returned.body.memberId === "member-1" &&
      returned.body.status === "RETURNED" &&
      returned.body.issuedAt === loanReply.body.issuedAt &&
      returned.body.dueAt === loanReply.body.dueAt,
    `expected=200 with the same loan and status RETURNED got=${returned.status} ${JSON.stringify(returned.body)}`,
  );

  checkProblem("POST /loans/:id:return again 400", await postJson<ProblemBody>(baseUrl, returnPath, {}), {
    status: 400,
    title: TITLE_PRECONDITION,
    reason: "LOAN_ALREADY_RETURNED",
    instance: returnPath,
  });

  const missingReturnPath = `/loans/${MISSING_LOAN_ID}:return`;
  checkProblem("POST /loans/:id:return missing 404", await postJson<ProblemBody>(baseUrl, missingReturnPath, {}), {
    status: 404,
    title: TITLE_NOT_FOUND,
    reason: "LOAN_NOT_FOUND",
    instance: missingReturnPath,
  });

  const extraReturnPath = `/loans/${afterRefusals.body.id}:return`;
  checkProblem("POST /loans/:id:return extra field 400", await postJson<ProblemBody>(baseUrl, extraReturnPath, { extra: 1 }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: extraReturnPath,
    violation: { field: "extra", code: "VALUE_NOT_ALLOWED" },
  });

  const bogusPath = `/loans/${firstLoanId}:bogus`;
  checkProblem("POST /loans/:id:bogus 404", await postJson<ProblemBody>(baseUrl, bogusPath, {}), {
    status: 404,
    title: TITLE_STATUS_NOT_FOUND,
    reason: "ROUTE_NOT_FOUND",
    instance: bogusPath,
  });

  const secondLoanId = randomUUID();
  const afterReturn = await postJson<LoanBody>(baseUrl, "/loans", { id: secondLoanId, bookId: dune?.id, memberId: "member-8" });
  check(
    "POST /loans after return 201",
    afterReturn.status === 201 &&
      afterReturn.body.id === secondLoanId &&
      afterReturn.body.bookId === dune?.id &&
      afterReturn.body.status === "ACTIVE",
    `expected=201 with a new loan of the returned book got=${afterReturn.status} ${JSON.stringify(afterReturn.body)}`,
  );

  const renewPath = `/loans/${secondLoanId}:renew`;
  const renewed = await postJson<LoanBody>(baseUrl, renewPath, { currentDueAt: afterReturn.body.dueAt });
  check(
    "POST /loans/:id:renew 200",
    renewed.status === 200 &&
      renewed.body.id === secondLoanId &&
      renewed.body.issuedAt === afterReturn.body.issuedAt &&
      renewed.body.status === "ACTIVE" &&
      renewed.body.dueAt === dueAfter(afterReturn.body.dueAt),
    `expected=200 with the same loan and dueAt one loan period later got=${renewed.status} ${JSON.stringify(renewed.body)}`,
  );

  checkProblem("POST /loans/:id:renew stale 400", await postJson<ProblemBody>(baseUrl, renewPath, { currentDueAt: afterReturn.body.dueAt }), {
    status: 400,
    title: TITLE_PRECONDITION,
    reason: "LOAN_DUE_DATE_MISMATCH",
    instance: renewPath,
  });

  const returnedRenewPath = `/loans/${firstLoanId}:renew`;
  checkProblem(
    "POST /loans/:id:renew returned 400",
    await postJson<ProblemBody>(baseUrl, returnedRenewPath, { currentDueAt: loanReply.body.dueAt }),
    {
      status: 400,
      title: TITLE_PRECONDITION,
      reason: "LOAN_ALREADY_RETURNED",
      instance: returnedRenewPath,
    },
  );

  checkProblem("POST /loans/:id:renew without currentDueAt 400", await postJson<ProblemBody>(baseUrl, renewPath, {}), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: renewPath,
    violation: { field: "currentDueAt", code: "FIELD_REQUIRED" },
  });

  checkProblem(
    "POST /loans/:id:renew bad currentDueAt 400",
    await postJson<ProblemBody>(baseUrl, renewPath, { currentDueAt: "2026-11-02T10:00:00Z" }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "LOAN_INVALID",
      instance: renewPath,
      violation: { field: "currentDueAt", code: "INVALID_FORMAT" },
    },
  );

  const returnedEvents = await listLoanEvents(baseUrl, firstLoanId, {});
  check(
    "GET /loans/:id/events 200",
    returnedEvents.status === 200 &&
      returnedEvents.body.totalSize === 2 &&
      kindsOf(returnedEvents.body).join("|") === "ISSUED|RETURNED" &&
      (returnedEvents.body.items ?? []).every((item) => item.loanId === firstLoanId) &&
      returnedEvents.body.items?.[0]?.occurredAt === loanReply.body.issuedAt &&
      returnedEvents.body.nextPageToken === "",
    `expected=200 with ISSUED and RETURNED of the first loan got=${returnedEvents.status} ${JSON.stringify(returnedEvents.body)}`,
  );

  const renewedEvents = await listLoanEvents(baseUrl, secondLoanId, {});
  check(
    "GET /loans/:id/events renewed 200",
    renewedEvents.status === 200 &&
      renewedEvents.body.totalSize === 2 &&
      kindsOf(renewedEvents.body).join("|") === "ISSUED|RENEWED",
    `expected=200 with ISSUED and RENEWED of the second loan got=${renewedEvents.status} ${JSON.stringify(renewedEvents.body)}`,
  );

  const firstEventPage = await listLoanEvents(baseUrl, secondLoanId, { pageSize: "1" });
  check(
    "GET /loans/:id/events first page 200",
    firstEventPage.status === 200 &&
      kindsOf(firstEventPage.body).join("|") === "ISSUED" &&
      (firstEventPage.body.nextPageToken ?? "") !== "",
    `expected=200 with ISSUED and a next token got=${firstEventPage.status} ${JSON.stringify(firstEventPage.body)}`,
  );

  const missingEventsPath = `/loans/${MISSING_LOAN_ID}/events`;
  checkProblem("GET /loans/:id/events missing 404", await listLoanEventsProblem(baseUrl, MISSING_LOAN_ID, {}), {
    status: 404,
    title: TITLE_NOT_FOUND,
    reason: "LOAN_NOT_FOUND",
    instance: missingEventsPath,
  });

  checkProblem("GET /loans/unknown/events 400", await listLoanEventsProblem(baseUrl, "unknown", {}), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "LOAN_INVALID",
    instance: "/loans/unknown/events",
    violation: { field: "loanId", code: "INVALID_UUID" },
  });

  checkProblem(
    "GET /loans/:id/events without pageSize 400",
    await listLoanEventsProblem(baseUrl, firstLoanId, { pageSize: undefined }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: `/loans/${firstLoanId}/events`,
      violation: { field: "pageSize", code: "FIELD_REQUIRED" },
    },
  );

  const withdrawPath = `/books/${solarisId}:withdraw`;
  checkProblem("POST /books/:id:withdraw array body 400", await postJson<ProblemBody>(baseUrl, withdrawPath, []), {
    status: 400,
    title: TITLE_BAD_REQUEST,
    reason: "MALFORMED_REQUEST",
    instance: withdrawPath,
    detail: DETAIL_MALFORMED,
  });

  const withdrawn = await postJson<BookBody>(baseUrl, withdrawPath, {});
  check(
    "POST /books/:id:withdraw 200",
    withdrawn.status === 200 &&
      withdrawn.body.id === solarisId &&
      withdrawn.body.title === "Solaris" &&
      withdrawn.body.author === "Stanislaw Lem" &&
      withdrawn.body.status === "WITHDRAWN",
    `expected=200 with the same book and status WITHDRAWN got=${withdrawn.status} ${JSON.stringify(withdrawn.body)}`,
  );

  checkProblem("POST /books/:id:withdraw again 400", await postJson<ProblemBody>(baseUrl, withdrawPath, {}), {
    status: 400,
    title: TITLE_PRECONDITION,
    reason: "BOOK_ALREADY_WITHDRAWN",
    instance: withdrawPath,
  });

  const missingWithdrawPath = `/books/${MISSING_BOOK_ID}:withdraw`;
  checkProblem("POST /books/:id:withdraw missing 404", await postJson<ProblemBody>(baseUrl, missingWithdrawPath, {}), {
    status: 404,
    title: TITLE_NOT_FOUND,
    reason: "BOOK_NOT_FOUND",
    instance: missingWithdrawPath,
  });

  const extraWithdrawPath = `/books/${neuromancer?.id}:withdraw`;
  checkProblem("POST /books/:id:withdraw extra field 400", await postJson<ProblemBody>(baseUrl, extraWithdrawPath, { extra: 1 }), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "REQUEST_VALIDATION_FAILED",
    instance: extraWithdrawPath,
    violation: { field: "extra", code: "VALUE_NOT_ALLOWED" },
  });

  const bogusBookPath = `/books/${neuromancer?.id}:bogus`;
  checkProblem("POST /books/:id:bogus 404", await postJson<ProblemBody>(baseUrl, bogusBookPath, {}), {
    status: 404,
    title: TITLE_STATUS_NOT_FOUND,
    reason: "ROUTE_NOT_FOUND",
    instance: bogusBookPath,
  });

  const withdrawnGet = await send<BookBody>(baseUrl, `/books/${solarisId}`);
  check(
    "GET /books/:id withdrawn 200",
    withdrawnGet.status === 200 && withdrawnGet.body.id === solarisId && withdrawnGet.body.status === "WITHDRAWN",
    `expected=200 with status WITHDRAWN got=${withdrawnGet.status} ${JSON.stringify(withdrawnGet.body)}`,
  );

  checkProblem(
    "POST /loans withdrawn book 400",
    await postJson<ProblemBody>(baseUrl, "/loans", { id: randomUUID(), bookId: solarisId, memberId: "member-9" }),
    {
      status: 400,
      title: TITLE_PRECONDITION,
      reason: "BOOK_WITHDRAWN",
      instance: "/loans",
    },
  );

  const bookEvents = await listBookEvents(baseUrl, solarisId, {});
  check(
    "GET /books/:id/events 200",
    bookEvents.status === 200 &&
      bookEvents.body.totalSize === 2 &&
      kindsOf(bookEvents.body).join("|") === "CREATED|WITHDRAWN" &&
      (bookEvents.body.items ?? []).every((item) => item.bookId === solarisId) &&
      bookEvents.body.nextPageToken === "",
    `expected=200 with CREATED and WITHDRAWN of Solaris got=${bookEvents.status} ${JSON.stringify(bookEvents.body)}`,
  );

  const firstBookEventPage = await listBookEvents(baseUrl, solarisId, { pageSize: "1" });
  check(
    "GET /books/:id/events first page 200",
    firstBookEventPage.status === 200 &&
      kindsOf(firstBookEventPage.body).join("|") === "CREATED" &&
      (firstBookEventPage.body.nextPageToken ?? "") !== "",
    `expected=200 with CREATED and a next token got=${firstBookEventPage.status} ${JSON.stringify(firstBookEventPage.body)}`,
  );

  const missingBookEventsPath = `/books/${MISSING_BOOK_ID}/events`;
  checkProblem("GET /books/:id/events missing 404", await listBookEventsProblem(baseUrl, MISSING_BOOK_ID, {}), {
    status: 404,
    title: TITLE_NOT_FOUND,
    reason: "BOOK_NOT_FOUND",
    instance: missingBookEventsPath,
  });

  checkProblem("GET /books/unknown/events 400", await listBookEventsProblem(baseUrl, "unknown", {}), {
    status: 400,
    title: TITLE_VALIDATION,
    reason: "BOOK_INVALID",
    instance: "/books/unknown/events",
    violation: { field: "bookId", code: "INVALID_UUID" },
  });

  checkProblem(
    "GET /books/:id/events without pageSize 400",
    await listBookEventsProblem(baseUrl, solarisId, { pageSize: undefined }),
    {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: `/books/${solarisId}/events`,
      violation: { field: "pageSize", code: "FIELD_REQUIRED" },
    },
  );
}

async function failureCases(baseUrl: string): Promise<void> {
  const path = `/books/${MISSING_BOOK_ID}`;
  checkProblem("GET /books/:id storage failure 500", await send<ProblemBody>(baseUrl, path), {
    status: 500,
    title: TITLE_INTERNAL,
    instance: path,
    hidden: STORAGE_FAILURE,
  });
}

async function main(): Promise<void> {
  await serve(await createApp(), libraryCases);
  await serve(await createFailingApp(), failureCases);

  if (performed === TOTAL_CASES && passed === performed) {
    console.log(`SMOKE PASSED ${passed}/${TOTAL_CASES}`);
    return;
  }

  console.log(failLabel());
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  console.log(failLabel());
  process.exitCode = 1;
});
