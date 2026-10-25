import { randomUUID } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import type { App } from "supertest/types";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BOOK_QUERIES } from "@apps/library/modules/book/application/ports/book.queries";
import type { BookQueries } from "@apps/library/modules/book/application/ports/book.queries";
import { MISSING_ID, listPath, startApp, startAppWith } from "./support/app";
import { postCommand } from "./support/command";
import {
  DETAIL_MALFORMED,
  DETAIL_TOO_LARGE,
  DETAIL_UNSUPPORTED_ENCODING,
  TITLE_ALREADY_EXISTS,
  TITLE_BAD_REQUEST,
  TITLE_INTERNAL,
  TITLE_NOT_FOUND,
  TITLE_PAYLOAD_TOO_LARGE,
  TITLE_PRECONDITION,
  TITLE_STATUS_NOT_FOUND,
  TITLE_UNSUPPORTED_MEDIA_TYPE,
  TITLE_VALIDATION,
  expectProblem,
} from "./support/problem";
import type { ExpectedViolation } from "./support/problem";

const STORAGE_FAILURE = "e2e storage failure marker";

const BOOK_LIST_DEFAULTS: Readonly<Record<string, string>> = {
  pageSize: "20",
  pageToken: "",
  skip: "0",
  sortKey: "title",
  sortDir: "asc",
};

const BOOK_EVENT_LIST_DEFAULTS: Readonly<Record<string, string>> = {
  pageSize: "20",
  pageToken: "",
  skip: "0",
  sortKey: "occurredAt",
  sortDir: "asc",
};

interface BookBody {
  id: string;
  title: string;
  author: string;
  status: string;
}

interface PageBody<T> {
  items: T[];
  nextPageToken: string;
  totalSize: number;
}

interface ListProblemCase {
  name: string;
  overrides: Readonly<Record<string, string | undefined>>;
  reason: string;
  violation: ExpectedViolation;
}

function titlesOf(body: PageBody<BookBody>): string[] {
  return body.items.map((item) => item.title);
}

function kindsOf(body: PageBody<{ kind: string }>): string[] {
  return body.items.map((item) => item.kind);
}

describe("books", () => {
  let app: INestApplication;
  let http: App;
  const seeds = [
    { id: randomUUID(), title: "Dune", author: "Frank Herbert" },
    { id: randomUUID(), title: "Dune Messiah", author: "Frank Herbert" },
    { id: randomUUID(), title: "Neuromancer", author: "William Gibson" },
  ];
  const [dune, duneMessiah, neuromancer] = seeds as [BookBody, BookBody, BookBody];
  const solarisId = randomUUID();
  let firstToken = "";
  let nextToken = "";

  function listBooks(overrides: Readonly<Record<string, string | undefined>> = {}) {
    return request(http).get(listPath("books", BOOK_LIST_DEFAULTS, overrides));
  }

  function listBookEvents(bookId: string, overrides: Readonly<Record<string, string | undefined>> = {}) {
    return request(http).get(listPath(`books/${bookId}/events`, BOOK_EVENT_LIST_DEFAULTS, overrides));
  }

  beforeAll(async () => {
    app = await startApp();
    http = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  it("POST /books x3 201", async () => {
    const replies = [];
    for (const seed of seeds) {
      replies.push(await postCommand(http, "/books").send(seed));
    }

    expect(replies.map((reply) => [reply.status, reply.body])).toEqual(
      seeds.map((seed) => [201, expect.objectContaining({ ...seed, status: "AVAILABLE" })]),
    );
  });

  it("POST /books empty body 400", async () => {
    expectProblem(await postCommand(http, "/books").send({}), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/books",
      violation: { field: "id", code: "FIELD_REQUIRED" },
    });
  });

  it("POST /books wrong types 400", async () => {
    expectProblem(await postCommand(http, "/books").send({ id: randomUUID(), title: 1, author: 2 }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/books",
      violation: { field: "title", code: "WRONG_TYPE" },
    });
  });

  it("POST /books extra field 400", async () => {
    const reply = await postCommand(http, "/books")
      .send({ id: randomUUID(), title: "Solaris", author: "Stanislaw Lem", extra: 1 });

    expectProblem(reply, {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/books",
      violation: { field: "extra", code: "VALUE_NOT_ALLOWED" },
    });
  });

  it("POST /books long title 400", async () => {
    expectProblem(await postCommand(http, "/books").send({ id: randomUUID(), title: "x".repeat(201), author: "Someone" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books",
      violation: { field: "title", code: "LENGTH_OUT_OF_RANGE" },
    });
  });

  it("POST /books blank title 400", async () => {
    expectProblem(await postCommand(http, "/books").send({ id: randomUUID(), title: "   ", author: "Someone" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books",
      violation: { field: "title", code: "LENGTH_OUT_OF_RANGE" },
    });
  });

  it("POST /books malformed json 400", async () => {
    expectProblem(await postCommand(http, "/books").set("content-type", "application/json").send('{"title":'), {
      status: 400,
      title: TITLE_BAD_REQUEST,
      reason: "MALFORMED_REQUEST",
      instance: "/books",
      detail: DETAIL_MALFORMED,
      hidden: "Unexpected end of JSON input",
    });
  });

  it("POST /books array body 400", async () => {
    expectProblem(await postCommand(http, "/books").send([{ id: randomUUID(), title: "Array", author: "Someone" }]), {
      status: 400,
      title: TITLE_BAD_REQUEST,
      reason: "MALFORMED_REQUEST",
      instance: "/books",
      detail: DETAIL_MALFORMED,
    });
  });

  it("POST /books body over 100kb 413", async () => {
    const reply = await postCommand(http, "/books")
      .send({ id: randomUUID(), title: "x".repeat(110 * 1024), author: "Someone" });

    expectProblem(reply, {
      status: 413,
      title: TITLE_PAYLOAD_TOO_LARGE,
      reason: "PAYLOAD_TOO_LARGE",
      instance: "/books",
      detail: DETAIL_TOO_LARGE,
      hidden: "request entity too large",
    });
  });

  it("POST /books charset=iso-8859-1 415", async () => {
    const reply = await postCommand(http, "/books")
      .set("content-type", "application/json; charset=iso-8859-1")
      .send(JSON.stringify({ id: randomUUID(), title: "Solaris", author: "Stanislaw Lem" }));

    expectProblem(reply, {
      status: 415,
      title: TITLE_UNSUPPORTED_MEDIA_TYPE,
      reason: "UNSUPPORTED_MEDIA_TYPE",
      instance: "/books",
      detail: DETAIL_UNSUPPORTED_ENCODING,
      hidden: "unsupported charset",
    });
  });

  it("GET /books/:id 200", async () => {
    const reply = await request(http).get(`/books/${dune.id}`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: dune.id, title: dune.title });
  });

  it("GET /books/:id missing 404", async () => {
    expectProblem(await request(http).get(`/books/${MISSING_ID}`), {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "BOOK_NOT_FOUND",
      instance: `/books/${MISSING_ID}`,
    });
  });

  it("GET /books/unknown 400", async () => {
    expectProblem(await request(http).get("/books/unknown"), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books/unknown",
      violation: { field: "id", code: "INVALID_UUID" },
    });
  });

  it("GET /books/%FF 400", async () => {
    expectProblem(await request(http).get("/books/%FF"), {
      status: 400,
      title: TITLE_BAD_REQUEST,
      reason: "MALFORMED_REQUEST",
      instance: "/books/%FF",
      detail: DETAIL_MALFORMED,
      hidden: "Failed to decode param",
    });
  });

  it("GET /books 200", async () => {
    const reply = await listBooks();

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ totalSize: 3, nextPageToken: "" });
    expect(titlesOf(reply.body)).toEqual(["Dune", "Dune Messiah", "Neuromancer"]);
  });

  it("GET /books no match 200", async () => {
    const reply = await listBooks({ author: "Nobody" });

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ items: [], totalSize: 0, nextPageToken: "" });
  });

  it("GET /books?author 200", async () => {
    const reply = await listBooks({ author: "Frank Herbert" });
    const body = reply.body as PageBody<BookBody>;

    expect(reply.status).toBe(200);
    expect(body.totalSize).toBe(2);
    expect(body.items.filter((item) => item.author !== "Frank Herbert")).toEqual([]);
  });

  it("GET /books?search 200", async () => {
    const reply = await listBooks({ search: "neuro" });

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ totalSize: 1 });
    expect(titlesOf(reply.body)[0]).toBe(neuromancer.title);
  });

  it("GET /books?sortDir=desc 200", async () => {
    const reply = await listBooks({ sortDir: "desc" });
    const titles = titlesOf(reply.body);

    expect(reply.status).toBe(200);
    expect([titles[0], titles[2]]).toEqual(["Neuromancer", "Dune"]);
  });

  it("GET /books first page 200", async () => {
    const reply = await listBooks({ pageSize: "1" });
    const body = reply.body as PageBody<BookBody>;
    firstToken = body.nextPageToken;

    expect(reply.status).toBe(200);
    expect(titlesOf(body)).toEqual(["Dune"]);
    expect(firstToken).not.toBe("");
    expect(body.totalSize).toBe(3);
  });

  it("GET /books next page 200", async () => {
    const reply = await listBooks({ pageSize: "1", pageToken: firstToken });
    const body = reply.body as PageBody<BookBody>;
    nextToken = body.nextPageToken;

    expect(reply.status).toBe(200);
    expect(titlesOf(body)).toEqual([duneMessiah.title]);
    expect(nextToken).not.toBe("");
  });

  it("GET /books last page 200", async () => {
    const reply = await listBooks({ pageSize: "1", pageToken: nextToken });

    expect(reply.status).toBe(200);
    expect(titlesOf(reply.body)).toEqual(["Neuromancer"]);
    expect(reply.body).toMatchObject({ nextPageToken: "" });
  });

  it("GET /books?skip 200", async () => {
    const reply = await listBooks({ pageSize: "1", skip: "1" });

    expect(reply.status).toBe(200);
    expect(titlesOf(reply.body)).toEqual(["Dune Messiah"]);
    expect(reply.body).toMatchObject({ nextPageToken: nextToken, totalSize: 3 });
  });

  it("GET /books skip past end 200", async () => {
    const reply = await listBooks({ skip: "100" });

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ items: [], nextPageToken: "", totalSize: 3 });
  });

  it.each<ListProblemCase>([
    { name: "GET /books without pageSize 400", overrides: { pageSize: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "pageSize", code: "FIELD_REQUIRED" } },
    { name: "GET /books?pageSize=empty 400", overrides: { pageSize: "" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "pageSize", code: "FIELD_REQUIRED" } },
    { name: "GET /books without pageToken 400", overrides: { pageToken: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "pageToken", code: "FIELD_REQUIRED" } },
    { name: "GET /books without skip 400", overrides: { skip: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "skip", code: "FIELD_REQUIRED" } },
    { name: "GET /books?skip=empty 400", overrides: { skip: "" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "skip", code: "FIELD_REQUIRED" } },
    { name: "GET /books without sortKey 400", overrides: { sortKey: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "sortKey", code: "FIELD_REQUIRED" } },
    { name: "GET /books without sortDir 400", overrides: { sortDir: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "sortDir", code: "FIELD_REQUIRED" } },
    { name: "GET /books?pageSize=1e1 400", overrides: { pageSize: "1e1" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "pageSize", code: "WRONG_TYPE" } },
    { name: "GET /books?skip=-1 400", overrides: { skip: "-1" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "skip", code: "VALUE_NOT_ALLOWED" } },
    { name: "GET /books?sortKey=unknown 400", overrides: { sortKey: "unknown" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "sortKey", code: "VALUE_NOT_ALLOWED" } },
    { name: "GET /books extra param 400", overrides: { bogus: "1" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "bogus", code: "VALUE_NOT_ALLOWED" } },
    { name: "GET /books?pageSize=101 400", overrides: { pageSize: "101" }, reason: "PAGE_REQUEST_INVALID", violation: { field: "pageSize", code: "PAGE_SIZE_OUT_OF_BOUNDS" } },
    { name: "GET /books?pageSize=0 400", overrides: { pageSize: "0" }, reason: "PAGE_REQUEST_INVALID", violation: { field: "pageSize", code: "PAGE_SIZE_OUT_OF_BOUNDS" } },
    { name: "GET /books?pageToken=bad 400", overrides: { pageToken: "not-a-token" }, reason: "PAGE_REQUEST_INVALID", violation: { field: "pageToken", code: "PAGE_TOKEN_INVALID" } },
  ])("$name", async (testCase) => {
    expectProblem(await listBooks(testCase.overrides), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: testCase.reason,
      instance: "/books",
      violation: testCase.violation,
    });
  });

  it("GET /books?pageToken=padded 400", async () => {
    expectProblem(await listBooks({ pageToken: `${firstToken}=` }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "PAGE_REQUEST_INVALID",
      instance: "/books",
      violation: { field: "pageToken", code: "PAGE_TOKEN_INVALID" },
    });
  });

  it.each<ListProblemCase>([
    { name: "GET /books?search=long 400", overrides: { search: "x".repeat(101) }, reason: "BOOK_INVALID", violation: { field: "search", code: "LENGTH_OUT_OF_RANGE" } },
    { name: "GET /books?author=empty 400", overrides: { author: "" }, reason: "BOOK_INVALID", violation: { field: "author", code: "LENGTH_OUT_OF_RANGE" } },
  ])("$name", async (testCase) => {
    expectProblem(await listBooks(testCase.overrides), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: testCase.reason,
      instance: "/books",
      violation: testCase.violation,
    });
  });

  it("POST /books padded title 201", async () => {
    const reply = await postCommand(http, "/books")
      .send({ id: ` ${solarisId.toUpperCase()} `, title: " Solaris ", author: " Stanislaw Lem " });

    expect(reply.status).toBe(201);
    expect(reply.body).toMatchObject({ id: solarisId, title: "Solaris", author: "Stanislaw Lem" });
  });

  it("GET /books/:id padded title 200", async () => {
    const reply = await request(http).get(`/books/${solarisId}`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ title: "Solaris", author: "Stanislaw Lem" });
  });

  it("GET /books?author padded 200", async () => {
    const reply = await listBooks({ author: " Frank Herbert " });
    const body = reply.body as PageBody<BookBody>;

    expect(reply.status).toBe(200);
    expect(body.totalSize).toBe(2);
    expect(body.items.filter((item) => item.author !== "Frank Herbert")).toEqual([]);
  });

  it("GET /books/:id padded id 200", async () => {
    const reply = await request(http).get(`/books/%20${dune.id}%20`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: dune.id, title: dune.title });
  });

  it("GET /books/:id upper-case id 200", async () => {
    const reply = await request(http).get(`/books/${dune.id.toUpperCase()}`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: dune.id, title: dune.title });
  });

  it("POST /books without id 400", async () => {
    expectProblem(await postCommand(http, "/books").send({ title: "Ubik", author: "Philip K. Dick" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/books",
      violation: { field: "id", code: "FIELD_REQUIRED" },
    });
  });

  it("POST /books bad id 400", async () => {
    expectProblem(await postCommand(http, "/books").send({ id: "not-a-uuid", title: "Ubik", author: "Philip K. Dick" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books",
      violation: { field: "id", code: "INVALID_UUID" },
    });
  });

  it("POST /books same id 409", async () => {
    expectProblem(await postCommand(http, "/books").send({ id: dune.id, title: "Ubik", author: "Philip K. Dick" }), {
      status: 409,
      title: TITLE_ALREADY_EXISTS,
      reason: "BOOK_ALREADY_EXISTS",
      instance: "/books",
    });
  });

  it("GET /books/:id after same id 200", async () => {
    const reply = await request(http).get(`/books/${dune.id}`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: dune.id, title: "Dune", author: "Frank Herbert" });
  });

  it("POST /books/:id:withdraw array body 400", async () => {
    expectProblem(await postCommand(http, `/books/${solarisId}:withdraw`).send([]), {
      status: 400,
      title: TITLE_BAD_REQUEST,
      reason: "MALFORMED_REQUEST",
      instance: `/books/${solarisId}:withdraw`,
      detail: DETAIL_MALFORMED,
    });
  });

  it("POST /books/:id:withdraw 200", async () => {
    const reply = await postCommand(http, `/books/${solarisId}:withdraw`).send({});

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: solarisId, title: "Solaris", author: "Stanislaw Lem", status: "WITHDRAWN" });
  });

  it("POST /books/:id:withdraw again 400", async () => {
    expectProblem(await postCommand(http, `/books/${solarisId}:withdraw`).send({}), {
      status: 400,
      title: TITLE_PRECONDITION,
      reason: "BOOK_ALREADY_WITHDRAWN",
      instance: `/books/${solarisId}:withdraw`,
    });
  });

  it("POST /books/:id:withdraw missing 404", async () => {
    expectProblem(await postCommand(http, `/books/${MISSING_ID}:withdraw`).send({}), {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "BOOK_NOT_FOUND",
      instance: `/books/${MISSING_ID}:withdraw`,
    });
  });

  it("POST /books/:id:withdraw extra field 400", async () => {
    expectProblem(await postCommand(http, `/books/${neuromancer.id}:withdraw`).send({ extra: 1 }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: `/books/${neuromancer.id}:withdraw`,
      violation: { field: "extra", code: "VALUE_NOT_ALLOWED" },
    });
  });

  it("POST /books/:id:bogus 404", async () => {
    expectProblem(await postCommand(http, `/books/${neuromancer.id}:bogus`).send({}), {
      status: 404,
      title: TITLE_STATUS_NOT_FOUND,
      reason: "ROUTE_NOT_FOUND",
      instance: `/books/${neuromancer.id}:bogus`,
    });
  });

  it("GET /books/:id withdrawn 200", async () => {
    const reply = await request(http).get(`/books/${solarisId}`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: solarisId, status: "WITHDRAWN" });
  });

  it("GET /books/:id/events 200", async () => {
    const reply = await listBookEvents(solarisId);
    const body = reply.body as PageBody<{ bookId: string; kind: string }>;

    expect(reply.status).toBe(200);
    expect(body.totalSize).toBe(2);
    expect(kindsOf(body)).toEqual(["CREATED", "WITHDRAWN"]);
    expect(body.items.filter((item) => item.bookId !== solarisId)).toEqual([]);
    expect(body.nextPageToken).toBe("");
  });

  it("GET /books/:id/events first page 200", async () => {
    const reply = await listBookEvents(solarisId, { pageSize: "1" });

    expect(reply.status).toBe(200);
    expect(kindsOf(reply.body)).toEqual(["CREATED"]);
    expect(reply.body.nextPageToken).not.toBe("");
  });

  it("GET /books/:id/events missing 404", async () => {
    expectProblem(await listBookEvents(MISSING_ID), {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "BOOK_NOT_FOUND",
      instance: `/books/${MISSING_ID}/events`,
    });
  });

  it("GET /books/unknown/events 400", async () => {
    expectProblem(await listBookEvents("unknown"), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "BOOK_INVALID",
      instance: "/books/unknown/events",
      violation: { field: "bookId", code: "INVALID_UUID" },
    });
  });

  it("GET /books/:id/events without pageSize 400", async () => {
    expectProblem(await listBookEvents(solarisId, { pageSize: undefined }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: `/books/${solarisId}/events`,
      violation: { field: "pageSize", code: "FIELD_REQUIRED" },
    });
  });
});

// INTERNAL failure path: a second app instance with a book reading port that always fails.
describe("books storage failure", () => {
  const failingBookQueries: BookQueries = {
    getBook: () => Promise.reject(new Error(STORAGE_FAILURE)),
    listBooks: () => Promise.reject(new Error(STORAGE_FAILURE)),
    existsById: () => Promise.reject(new Error(STORAGE_FAILURE)),
    existsAvailableById: () => Promise.reject(new Error(STORAGE_FAILURE)),
  };
  let app: INestApplication;

  beforeAll(async () => {
    app = await startAppWith(BOOK_QUERIES, failingBookQueries);
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /books/:id storage failure 500", async () => {
    expectProblem(await request(app.getHttpServer()).get(`/books/${MISSING_ID}`), {
      status: 500,
      title: TITLE_INTERNAL,
      instance: `/books/${MISSING_ID}`,
      hidden: STORAGE_FAILURE,
    });
  });
});

// Operation key: own app instance, so that repeats do not shift totalSize in the cases above.
describe("books operation key", () => {
  let app: INestApplication;
  let http: App;
  const ubik = { id: randomUUID(), title: "Ubik", author: "Philip K. Dick" };

  beforeAll(async () => {
    app = await startApp();
    http = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  it("POST /books same key 201", async () => {
    const key = randomUUID();
    const first = await postCommand(http, "/books", key).send(ubik);
    const again = await postCommand(http, "/books", key).send(ubik);

    expect(first.status).toBe(201);
    expect(again.status).toBe(201);
    expect(again.body).toEqual(first.body);
    expect((await request(http).get(listPath("books", BOOK_LIST_DEFAULTS))).body).toMatchObject({ totalSize: 1 });
  });

  it("POST /books/:id:withdraw same key 200", async () => {
    const key = randomUUID();
    const path = `/books/${ubik.id}:withdraw`;
    const first = await postCommand(http, path, key).send({});
    const again = await postCommand(http, path, key).send({});

    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ id: ubik.id, status: "WITHDRAWN" });
    expect(again.status).toBe(200);
    expect(again.body).toEqual(first.body);
    expect(kindsOf((await request(http).get(listPath(`books/${ubik.id}/events`, BOOK_EVENT_LIST_DEFAULTS))).body)).toEqual([
      "CREATED",
      "WITHDRAWN",
    ]);
  });

  it("POST /books/:id:withdraw without Idempotency-Key 400", async () => {
    const path = `/books/${ubik.id}:withdraw`;

    expectProblem(await request(http).post(path).send({}), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: path,
      violation: { field: "Idempotency-Key", code: "FIELD_REQUIRED" },
    });
  });
});
