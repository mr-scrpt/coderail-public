import { randomUUID } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import type { App } from "supertest/types";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LOAN_PERIOD } from "@apps/library/modules/loan/application/constants/loan.constant-tuning";
import { MISSING_ID, listPath, startApp } from "./support/app";
import { postCommand } from "./support/command";
import {
  DETAIL_MALFORMED,
  TITLE_ALREADY_EXISTS,
  TITLE_BAD_REQUEST,
  TITLE_NOT_FOUND,
  TITLE_PRECONDITION,
  TITLE_STATUS_NOT_FOUND,
  TITLE_VALIDATION,
  expectProblem,
} from "./support/problem";
import type { ExpectedViolation } from "./support/problem";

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

interface BookBody {
  id: string;
  title: string;
  author: string;
}

interface LoanBody {
  id: string;
  bookId: string;
  memberId: string;
  status: string;
  issuedAt: string;
  dueAt: string;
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

function memberIdsOf(body: PageBody<LoanBody>): string[] {
  return body.items.map((item) => item.memberId);
}

function kindsOf(body: PageBody<{ kind: string }>): string[] {
  return body.items.map((item) => item.kind);
}

function dueAfter(moment: string): string {
  return new Date(Date.parse(moment) + LOAN_PERIOD.durationMs).toISOString();
}

describe("loans", () => {
  let app: INestApplication;
  let http: App;
  // Books that this file loans; they are created over HTTP before the first case.
  const dune: BookBody = { id: randomUUID(), title: "Dune", author: "Frank Herbert" };
  const duneMessiah: BookBody = { id: randomUUID(), title: "Dune Messiah", author: "Frank Herbert" };
  const neuromancer: BookBody = { id: randomUUID(), title: "Neuromancer", author: "William Gibson" };
  const solaris: BookBody = { id: randomUUID(), title: "Solaris", author: "Stanislaw Lem" };
  const firstLoanId = randomUUID();
  const secondLoanId = randomUUID();
  let firstLoan: LoanBody;
  let afterRefusalsLoan: LoanBody;
  let secondLoan: LoanBody;
  let firstToken = "";
  let nextToken = "";

  function listLoans(overrides: Readonly<Record<string, string | undefined>> = {}) {
    return request(http).get(listPath("loans", LOAN_LIST_DEFAULTS, overrides));
  }

  function listLoanEvents(loanId: string, overrides: Readonly<Record<string, string | undefined>> = {}) {
    return request(http).get(listPath(`loans/${loanId}/events`, LOAN_EVENT_LIST_DEFAULTS, overrides));
  }

  beforeAll(async () => {
    app = await startApp();
    http = app.getHttpServer();
    for (const book of [dune, duneMessiah, neuromancer, solaris]) {
      const reply = await postCommand(http, "/books").send(book);
      expect(reply.status).toBe(201);
    }
  });

  afterAll(async () => {
    await app.close();
  });

  it("POST /loans 201", async () => {
    const reply = await postCommand(http, "/loans").send({ id: firstLoanId, bookId: dune.id, memberId: "member-1" });
    firstLoan = reply.body as LoanBody;

    expect(reply.status).toBe(201);
    expect(firstLoan).toMatchObject({ id: firstLoanId, bookId: dune.id, memberId: "member-1", status: "ACTIVE" });
    expect(firstLoan.issuedAt).toEqual(expect.any(String));
    expect(firstLoan.issuedAt).not.toBe("");
    expect(firstLoan.dueAt).toBe(dueAfter(firstLoan.issuedAt));
  });

  it("POST /loans again 400", async () => {
    expectProblem(await postCommand(http, "/loans").send({ id: randomUUID(), bookId: dune.id, memberId: "member-2" }), {
      status: 400,
      title: TITLE_PRECONDITION,
      reason: "BOOK_ALREADY_LOANED",
      instance: "/loans",
    });
  });

  it("POST /loans missing book 404", async () => {
    expectProblem(await postCommand(http, "/loans").send({ id: randomUUID(), bookId: MISSING_ID, memberId: "member-3" }), {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "BOOK_NOT_FOUND",
      instance: "/loans",
    });
  });

  it("POST /loans empty body 400", async () => {
    expectProblem(await postCommand(http, "/loans").send({}), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/loans",
      violation: { field: "id", code: "FIELD_REQUIRED" },
    });
  });

  it("POST /loans wrong types 400", async () => {
    expectProblem(await postCommand(http, "/loans").send({ id: randomUUID(), bookId: neuromancer.id, memberId: 2 }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/loans",
      violation: { field: "memberId", code: "WRONG_TYPE" },
    });
  });

  it("POST /loans unknown book id 400", async () => {
    expectProblem(await postCommand(http, "/loans").send({ id: randomUUID(), bookId: "unknown", memberId: "member-4" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "LOAN_INVALID",
      instance: "/loans",
      violation: { field: "bookId", code: "INVALID_UUID" },
    });
  });

  it("POST /loans after refusals 201", async () => {
    const reply = await postCommand(http, "/loans").send({ id: randomUUID(), bookId: neuromancer.id, memberId: "member-5" });
    afterRefusalsLoan = reply.body as LoanBody;

    expect(reply.status).toBe(201);
    expect(afterRefusalsLoan.bookId).toBe(neuromancer.id);
  });

  it("POST /loans padded ids 201", async () => {
    const paddedLoanUuid = randomUUID();
    const reply = await postCommand(http, "/loans")
      .send({ id: ` ${paddedLoanUuid.toUpperCase()} `, bookId: ` ${duneMessiah.id} `, memberId: " member-6 " });
    const loan = reply.body as LoanBody;

    expect(reply.status).toBe(201);
    expect(loan).toMatchObject({ id: paddedLoanUuid, bookId: duneMessiah.id, memberId: "member-6" });
    expect(loan.issuedAt).toEqual(expect.any(String));
    expect(loan.issuedAt).not.toBe("");
  });

  it("GET /loans/:id 200", async () => {
    const reply = await request(http).get(`/loans/${firstLoan.id}`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({
      id: firstLoan.id,
      bookId: firstLoan.bookId,
      memberId: firstLoan.memberId,
      status: firstLoan.status,
      issuedAt: firstLoan.issuedAt,
      dueAt: firstLoan.dueAt,
    });
  });

  it("GET /loans/:id missing 404", async () => {
    expectProblem(await request(http).get(`/loans/${MISSING_ID}`), {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "LOAN_NOT_FOUND",
      instance: `/loans/${MISSING_ID}`,
    });
  });

  it("GET /loans/unknown 400", async () => {
    expectProblem(await request(http).get("/loans/unknown"), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "LOAN_INVALID",
      instance: "/loans/unknown",
      violation: { field: "id", code: "INVALID_UUID" },
    });
  });

  it("GET /loans 200", async () => {
    const reply = await listLoans();

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ totalSize: 3, nextPageToken: "" });
    expect(memberIdsOf(reply.body)).toEqual(["member-1", "member-5", "member-6"]);
  });

  it("GET /loans no match 200", async () => {
    const reply = await listLoans({ memberId: "nobody" });

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ items: [], totalSize: 0, nextPageToken: "" });
  });

  it("GET /loans?bookId 200", async () => {
    const reply = await listLoans({ bookId: dune.id });
    const body = reply.body as PageBody<LoanBody>;

    expect(reply.status).toBe(200);
    expect(body.totalSize).toBe(1);
    expect(body.items.filter((item) => item.bookId !== dune.id || item.memberId !== "member-1")).toEqual([]);
  });

  it("GET /loans?memberId 200", async () => {
    const reply = await listLoans({ memberId: "member-5" });
    const body = reply.body as PageBody<LoanBody>;

    expect(reply.status).toBe(200);
    expect(body.totalSize).toBe(1);
    expect(body.items.filter((item) => item.bookId !== neuromancer.id)).toEqual([]);
  });

  it("GET /loans?sortDir=desc 200", async () => {
    const reply = await listLoans({ sortDir: "desc" });
    const members = memberIdsOf(reply.body);

    expect(reply.status).toBe(200);
    expect([members[0], members[2]]).toEqual(["member-6", "member-1"]);
  });

  it("GET /loans first page 200", async () => {
    const reply = await listLoans({ pageSize: "1" });
    const body = reply.body as PageBody<LoanBody>;
    firstToken = body.nextPageToken;

    expect(reply.status).toBe(200);
    expect(memberIdsOf(body)).toEqual(["member-1"]);
    expect(firstToken).not.toBe("");
    expect(body.totalSize).toBe(3);
  });

  it("GET /loans next page 200", async () => {
    const reply = await listLoans({ pageSize: "1", pageToken: firstToken });
    const body = reply.body as PageBody<LoanBody>;
    nextToken = body.nextPageToken;

    expect(reply.status).toBe(200);
    expect(memberIdsOf(body)).toEqual(["member-5"]);
    expect(nextToken).not.toBe("");
  });

  it("GET /loans last page 200", async () => {
    const reply = await listLoans({ pageSize: "1", pageToken: nextToken });

    expect(reply.status).toBe(200);
    expect(memberIdsOf(reply.body)).toEqual(["member-6"]);
    expect(reply.body).toMatchObject({ nextPageToken: "" });
  });

  it("GET /loans?skip 200", async () => {
    const reply = await listLoans({ pageSize: "1", skip: "1" });

    expect(reply.status).toBe(200);
    expect(memberIdsOf(reply.body)).toEqual(["member-5"]);
    expect(reply.body).toMatchObject({ nextPageToken: nextToken, totalSize: 3 });
  });

  it("GET /loans skip past end 200", async () => {
    const reply = await listLoans({ skip: "100" });

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ items: [], nextPageToken: "", totalSize: 3 });
  });

  it.each<ListProblemCase>([
    { name: "GET /loans without pageSize 400", overrides: { pageSize: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "pageSize", code: "FIELD_REQUIRED" } },
    { name: "GET /loans?pageSize=empty 400", overrides: { pageSize: "" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "pageSize", code: "FIELD_REQUIRED" } },
    { name: "GET /loans without pageToken 400", overrides: { pageToken: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "pageToken", code: "FIELD_REQUIRED" } },
    { name: "GET /loans without skip 400", overrides: { skip: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "skip", code: "FIELD_REQUIRED" } },
    { name: "GET /loans?skip=empty 400", overrides: { skip: "" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "skip", code: "FIELD_REQUIRED" } },
    { name: "GET /loans without sortKey 400", overrides: { sortKey: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "sortKey", code: "FIELD_REQUIRED" } },
    { name: "GET /loans without sortDir 400", overrides: { sortDir: undefined }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "sortDir", code: "FIELD_REQUIRED" } },
    { name: "GET /loans?skip=-1 400", overrides: { skip: "-1" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "skip", code: "VALUE_NOT_ALLOWED" } },
    { name: "GET /loans?sortKey=unknown 400", overrides: { sortKey: "unknown" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "sortKey", code: "VALUE_NOT_ALLOWED" } },
    { name: "GET /loans extra param 400", overrides: { bogus: "1" }, reason: "REQUEST_VALIDATION_FAILED", violation: { field: "bogus", code: "VALUE_NOT_ALLOWED" } },
    { name: "GET /loans?pageSize=101 400", overrides: { pageSize: "101" }, reason: "PAGE_REQUEST_INVALID", violation: { field: "pageSize", code: "PAGE_SIZE_OUT_OF_BOUNDS" } },
    { name: "GET /loans?pageSize=0 400", overrides: { pageSize: "0" }, reason: "PAGE_REQUEST_INVALID", violation: { field: "pageSize", code: "PAGE_SIZE_OUT_OF_BOUNDS" } },
    { name: "GET /loans?pageToken=bad 400", overrides: { pageToken: "not-a-token" }, reason: "PAGE_REQUEST_INVALID", violation: { field: "pageToken", code: "PAGE_TOKEN_INVALID" } },
    { name: "GET /loans?memberId=long 400", overrides: { memberId: "x".repeat(101) }, reason: "LOAN_INVALID", violation: { field: "memberId", code: "LENGTH_OUT_OF_RANGE" } },
    { name: "GET /loans?bookId=empty 400", overrides: { bookId: "" }, reason: "LOAN_INVALID", violation: { field: "bookId", code: "LENGTH_OUT_OF_RANGE" } },
  ])("$name", async (testCase) => {
    expectProblem(await listLoans(testCase.overrides), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: testCase.reason,
      instance: "/loans",
      violation: testCase.violation,
    });
  });

  it("GET /loans/:id padded id 200", async () => {
    const reply = await request(http).get(`/loans/%20${firstLoan.id}%20`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: firstLoan.id, bookId: dune.id, memberId: "member-1" });
  });

  it("GET /loans/:id upper-case id 200", async () => {
    const reply = await request(http).get(`/loans/${firstLoan.id.toUpperCase()}`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: firstLoan.id, bookId: dune.id, memberId: "member-1" });
  });

  it("POST /loans without id 400", async () => {
    expectProblem(await postCommand(http, "/loans").send({ bookId: solaris.id, memberId: "member-7" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/loans",
      violation: { field: "id", code: "FIELD_REQUIRED" },
    });
  });

  it("POST /loans bad id 400", async () => {
    expectProblem(await postCommand(http, "/loans").send({ id: "not-a-uuid", bookId: solaris.id, memberId: "member-7" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "LOAN_INVALID",
      instance: "/loans",
      violation: { field: "id", code: "INVALID_UUID" },
    });
  });

  it("POST /loans same id 409", async () => {
    expectProblem(await postCommand(http, "/loans").send({ id: firstLoanId, bookId: dune.id, memberId: "member-1" }), {
      status: 409,
      title: TITLE_ALREADY_EXISTS,
      reason: "LOAN_ALREADY_EXISTS",
      instance: "/loans",
    });
  });

  it("GET /loans/:id after same id 200", async () => {
    const reply = await request(http).get(`/loans/${firstLoanId}`);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: firstLoanId, bookId: dune.id, memberId: "member-1", issuedAt: firstLoan.issuedAt });
  });

  it("POST /loans/:id:return array body 400", async () => {
    expectProblem(await postCommand(http, `/loans/${firstLoanId}:return`).send([]), {
      status: 400,
      title: TITLE_BAD_REQUEST,
      reason: "MALFORMED_REQUEST",
      instance: `/loans/${firstLoanId}:return`,
      detail: DETAIL_MALFORMED,
    });
  });

  it("POST /loans/:id:return 200", async () => {
    const reply = await postCommand(http, `/loans/${firstLoanId}:return`).send({});

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({
      id: firstLoanId,
      bookId: dune.id,
      memberId: "member-1",
      status: "RETURNED",
      issuedAt: firstLoan.issuedAt,
      dueAt: firstLoan.dueAt,
    });
  });

  it("POST /loans/:id:return again 400", async () => {
    expectProblem(await postCommand(http, `/loans/${firstLoanId}:return`).send({}), {
      status: 400,
      title: TITLE_PRECONDITION,
      reason: "LOAN_ALREADY_RETURNED",
      instance: `/loans/${firstLoanId}:return`,
    });
  });

  it("POST /loans/:id:return missing 404", async () => {
    expectProblem(await postCommand(http, `/loans/${MISSING_ID}:return`).send({}), {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "LOAN_NOT_FOUND",
      instance: `/loans/${MISSING_ID}:return`,
    });
  });

  it("POST /loans/:id:return extra field 400", async () => {
    const path = `/loans/${afterRefusalsLoan.id}:return`;

    expectProblem(await postCommand(http, path).send({ extra: 1 }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: path,
      violation: { field: "extra", code: "VALUE_NOT_ALLOWED" },
    });
  });

  it("POST /loans/:id:bogus 404", async () => {
    expectProblem(await postCommand(http, `/loans/${firstLoanId}:bogus`).send({}), {
      status: 404,
      title: TITLE_STATUS_NOT_FOUND,
      reason: "ROUTE_NOT_FOUND",
      instance: `/loans/${firstLoanId}:bogus`,
    });
  });

  it("POST /loans after return 201", async () => {
    const reply = await postCommand(http, "/loans").send({ id: secondLoanId, bookId: dune.id, memberId: "member-8" });
    secondLoan = reply.body as LoanBody;

    expect(reply.status).toBe(201);
    expect(secondLoan).toMatchObject({ id: secondLoanId, bookId: dune.id, status: "ACTIVE" });
  });

  it("POST /loans/:id:renew 200", async () => {
    const reply = await postCommand(http, `/loans/${secondLoanId}:renew`).send({ currentDueAt: secondLoan.dueAt });

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({
      id: secondLoanId,
      issuedAt: secondLoan.issuedAt,
      status: "ACTIVE",
      dueAt: dueAfter(secondLoan.dueAt),
    });
  });

  it("POST /loans/:id:renew stale 400", async () => {
    expectProblem(await postCommand(http, `/loans/${secondLoanId}:renew`).send({ currentDueAt: secondLoan.dueAt }), {
      status: 400,
      title: TITLE_PRECONDITION,
      reason: "LOAN_DUE_DATE_MISMATCH",
      instance: `/loans/${secondLoanId}:renew`,
    });
  });

  it("POST /loans/:id:renew returned 400", async () => {
    expectProblem(await postCommand(http, `/loans/${firstLoanId}:renew`).send({ currentDueAt: firstLoan.dueAt }), {
      status: 400,
      title: TITLE_PRECONDITION,
      reason: "LOAN_ALREADY_RETURNED",
      instance: `/loans/${firstLoanId}:renew`,
    });
  });

  it("POST /loans/:id:renew without currentDueAt 400", async () => {
    expectProblem(await postCommand(http, `/loans/${secondLoanId}:renew`).send({}), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: `/loans/${secondLoanId}:renew`,
      violation: { field: "currentDueAt", code: "FIELD_REQUIRED" },
    });
  });

  it("POST /loans/:id:renew bad currentDueAt 400", async () => {
    expectProblem(await postCommand(http, `/loans/${secondLoanId}:renew`).send({ currentDueAt: "2026-11-02T10:00:00Z" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "LOAN_INVALID",
      instance: `/loans/${secondLoanId}:renew`,
      violation: { field: "currentDueAt", code: "INVALID_FORMAT" },
    });
  });

  it("GET /loans/:id/events 200", async () => {
    const reply = await listLoanEvents(firstLoanId);
    const body = reply.body as PageBody<{ loanId: string; kind: string; occurredAt: string }>;

    expect(reply.status).toBe(200);
    expect(body.totalSize).toBe(2);
    expect(kindsOf(body)).toEqual(["ISSUED", "RETURNED"]);
    expect(body.items.filter((item) => item.loanId !== firstLoanId)).toEqual([]);
    expect(body.items[0]?.occurredAt).toBe(firstLoan.issuedAt);
    expect(body.nextPageToken).toBe("");
  });

  it("GET /loans/:id/events renewed 200", async () => {
    const reply = await listLoanEvents(secondLoanId);

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ totalSize: 2 });
    expect(kindsOf(reply.body)).toEqual(["ISSUED", "RENEWED"]);
  });

  it("GET /loans/:id/events first page 200", async () => {
    const reply = await listLoanEvents(secondLoanId, { pageSize: "1" });

    expect(reply.status).toBe(200);
    expect(kindsOf(reply.body)).toEqual(["ISSUED"]);
    expect(reply.body.nextPageToken).not.toBe("");
  });

  it("GET /loans/:id/events missing 404", async () => {
    expectProblem(await listLoanEvents(MISSING_ID), {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "LOAN_NOT_FOUND",
      instance: `/loans/${MISSING_ID}/events`,
    });
  });

  it("GET /loans/unknown/events 400", async () => {
    expectProblem(await listLoanEvents("unknown"), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "LOAN_INVALID",
      instance: "/loans/unknown/events",
      violation: { field: "loanId", code: "INVALID_UUID" },
    });
  });

  it("GET /loans/:id/events without pageSize 400", async () => {
    expectProblem(await listLoanEvents(firstLoanId, { pageSize: undefined }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: `/loans/${firstLoanId}/events`,
      violation: { field: "pageSize", code: "FIELD_REQUIRED" },
    });
  });

  // Loan of a written-off book: the book is written off over HTTP only here, as in the former run, after the cases above.
  describe("withdrawn book", () => {
    beforeAll(async () => {
      const reply = await postCommand(http, `/books/${solaris.id}:withdraw`).send({});
      expect(reply.status).toBe(200);
    });

    it("POST /loans withdrawn book 400", async () => {
      expectProblem(await postCommand(http, "/loans").send({ id: randomUUID(), bookId: solaris.id, memberId: "member-9" }), {
        status: 400,
        title: TITLE_PRECONDITION,
        reason: "BOOK_WITHDRAWN",
        instance: "/loans",
      });
    });
  });
});

// Operation key: own app instance and own books, so that repeats do not shift totalSize in the cases above.
describe("loans operation key", () => {
  let app: INestApplication;
  let http: App;
  const foundation: BookBody = { id: randomUUID(), title: "Foundation", author: "Isaac Asimov" };
  const hyperion: BookBody = { id: randomUUID(), title: "Hyperion", author: "Dan Simmons" };
  const ubik: BookBody = { id: randomUUID(), title: "Ubik", author: "Philip K. Dick" };
  const roadsidePicnic: BookBody = { id: randomUUID(), title: "Roadside Picnic", author: "Strugatsky" };
  const contact: BookBody = { id: randomUUID(), title: "Contact", author: "Carl Sagan" };
  const issueKey = randomUUID();
  const parallelKey = randomUUID();
  let issuedLoan: LoanBody;
  let parallelLoan: LoanBody;

  function listLoans(overrides: Readonly<Record<string, string | undefined>> = {}) {
    return request(http).get(listPath("loans", LOAN_LIST_DEFAULTS, overrides));
  }

  function listLoanEvents(loanId: string) {
    return request(http).get(listPath(`loans/${loanId}/events`, LOAN_EVENT_LIST_DEFAULTS));
  }

  beforeAll(async () => {
    app = await startApp();
    http = app.getHttpServer();
    for (const book of [foundation, hyperion, ubik, roadsidePicnic, contact]) {
      const reply = await postCommand(http, "/books").send(book);
      expect(reply.status).toBe(201);
    }
  });

  afterAll(async () => {
    await app.close();
  });

  it("POST /loans same key 201", async () => {
    const body = { id: randomUUID(), bookId: foundation.id, memberId: "member-1" };
    const first = await postCommand(http, "/loans", issueKey).send(body);
    const again = await postCommand(http, "/loans", issueKey).send(body);
    issuedLoan = first.body as LoanBody;

    expect(first.status).toBe(201);
    expect(again.status).toBe(201);
    expect(again.body).toEqual(first.body);
    expect((await listLoans({ bookId: foundation.id })).body).toMatchObject({ totalSize: 1 });
    expect(kindsOf((await listLoanEvents(issuedLoan.id)).body)).toEqual(["ISSUED"]);
  });

  it("POST /loans same key padded body 201", async () => {
    const key = randomUUID();
    const loanId = randomUUID();
    const first = await postCommand(http, "/loans", key).send({ id: loanId, bookId: hyperion.id, memberId: "member-2" });
    const again = await postCommand(http, "/loans", key)
      .send({ id: ` ${loanId.toUpperCase()} `, bookId: ` ${hyperion.id.toUpperCase()} `, memberId: " member-2 " });

    expect(first.status).toBe(201);
    expect(again.status).toBe(201);
    expect(again.body).toEqual(first.body);
    expect((await listLoans({ bookId: hyperion.id })).body).toMatchObject({ totalSize: 1 });
  });

  it("POST /loans same key in parallel 201", async () => {
    const body = { id: randomUUID(), bookId: ubik.id, memberId: "member-3" };
    const [first, second] = await Promise.all([
      postCommand(http, "/loans", parallelKey).send(body),
      postCommand(http, "/loans", parallelKey).send(body),
    ]);
    parallelLoan = first.body as LoanBody;

    expect([first.status, second.status]).toEqual([201, 201]);
    expect(second.body).toEqual(first.body);
    expect((await listLoans({ bookId: ubik.id })).body).toMatchObject({ totalSize: 1 });
    expect(kindsOf((await listLoanEvents(parallelLoan.id)).body)).toEqual(["ISSUED"]);
  });

  it("POST /loans same key other body 400", async () => {
    expectProblem(
      await postCommand(http, "/loans", issueKey).send({ id: randomUUID(), bookId: foundation.id, memberId: "member-4" }),
      {
        status: 400,
        title: TITLE_PRECONDITION,
        reason: "OPERATION_KEY_REUSED",
        instance: "/loans",
      },
    );
  });

  it("POST /loans same key after refusal 201", async () => {
    const key = randomUUID();

    expectProblem(await postCommand(http, "/loans", key).send({ id: randomUUID(), bookId: MISSING_ID, memberId: "member-5" }), {
      status: 404,
      title: TITLE_NOT_FOUND,
      reason: "BOOK_NOT_FOUND",
      instance: "/loans",
    });

    const reply = await postCommand(http, "/loans", key).send({ id: randomUUID(), bookId: roadsidePicnic.id, memberId: "member-5" });

    expect(reply.status).toBe(201);
    expect(reply.body).toMatchObject({ bookId: roadsidePicnic.id, memberId: "member-5", status: "ACTIVE" });
  });

  it("POST /loans/:id:return same key 200", async () => {
    const key = randomUUID();
    const path = `/loans/${issuedLoan.id}:return`;
    const first = await postCommand(http, path, key).send({});
    const again = await postCommand(http, path, key).send({});

    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ id: issuedLoan.id, status: "RETURNED" });
    expect(again.status).toBe(200);
    expect(again.body).toEqual(first.body);
    expect(kindsOf((await listLoanEvents(issuedLoan.id)).body)).toEqual(["ISSUED", "RETURNED"]);
  });

  it("POST /loans/:id:renew key of another operation 200", async () => {
    const reply = await postCommand(http, `/loans/${parallelLoan.id}:renew`, parallelKey).send({ currentDueAt: parallelLoan.dueAt });

    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ id: parallelLoan.id, status: "ACTIVE", dueAt: dueAfter(parallelLoan.dueAt) });
  });

  it("POST /loans without Idempotency-Key 400", async () => {
    expectProblem(await request(http).post("/loans").send({ id: randomUUID(), bookId: contact.id, memberId: "member-6" }), {
      status: 400,
      title: TITLE_VALIDATION,
      reason: "REQUEST_VALIDATION_FAILED",
      instance: "/loans",
      violation: { field: "Idempotency-Key", code: "FIELD_REQUIRED" },
    });
  });

  it("POST /loans Idempotency-Key not UUID 400", async () => {
    expectProblem(
      await postCommand(http, "/loans", "not-a-uuid").send({ id: randomUUID(), bookId: contact.id, memberId: "member-6" }),
      {
        status: 400,
        title: TITLE_VALIDATION,
        reason: "REQUEST_VALIDATION_FAILED",
        instance: "/loans",
        violation: { field: "Idempotency-Key", code: "INVALID_UUID" },
      },
    );
  });
});
