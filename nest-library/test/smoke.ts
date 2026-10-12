import { createApp } from "../src/app";
import { SERVER_CONFIG } from "../src/bootstrap/config/app-config.constant-token";
import type { ServerConfig } from "../src/bootstrap/config/app-config.constant-token";
import { SERVER } from "../src/bootstrap/config/server.constant-tuning";

const TOTAL_CASES = 14;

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

interface BookPageBody {
  items?: BookBody[];
  total?: number;
}

interface ErrorBody {
  error?: { kind?: string };
}

interface LoanBody {
  id?: string;
  bookId?: string;
  memberId?: string;
  issuedAt?: string;
}

async function main(): Promise<void> {
  const app = await createApp();
  const config = app.get<ServerConfig>(SERVER_CONFIG);
  await app.listen(config.port, SERVER.host);
  const baseUrl = await app.getUrl();

  const emptyResponse = await fetch(`${baseUrl}/books`);
  const emptyBody = (await emptyResponse.json()) as BookPageBody;
  check(
    1,
    "GET /books empty 200",
    emptyResponse.status === 200 &&
      Array.isArray(emptyBody.items) &&
      emptyBody.items.length === 0 &&
      emptyBody.total === 0,
    `expected=200 with an empty page got=${emptyResponse.status} ${JSON.stringify(emptyBody)}`,
  );

  const seeds = [
    { title: "Dune", author: "Frank Herbert" },
    { title: "Dune Messiah", author: "Frank Herbert" },
    { title: "Neuromancer", author: "William Gibson" },
  ];
  const created: BookBody[] = [];
  let createOk = true;
  let createDetail = "";
  for (const seed of seeds) {
    const response = await fetch(`${baseUrl}/books`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(seed),
    });
    const body = (await response.json()) as BookBody;
    created.push(body);
    const caseOk =
      response.status === 201 &&
      typeof body.id === "string" &&
      body.id.length > 0 &&
      body.title === seed.title &&
      body.author === seed.author;
    createOk = createOk && caseOk;
    if (!caseOk) {
      createDetail += `expected=201 with own id/title/author for ${seed.title} got=${response.status} ${JSON.stringify(body)}; `;
    }
  }
  check(2, "POST /books x3 201", createOk, createDetail);

  const [dune, , neuromancer] = created;

  const getResponse = await fetch(`${baseUrl}/books/${dune?.id}`);
  const getBody = (await getResponse.json()) as BookBody;
  check(
    3,
    "GET /books/:id 200",
    getResponse.status === 200 &&
      getBody.id === dune?.id &&
      getBody.title === dune?.title &&
      getBody.author === dune?.author,
    `expected=200 with the same book got=${getResponse.status} ${JSON.stringify(getBody)}`,
  );

  const missingResponse = await fetch(`${baseUrl}/books/unknown`);
  const missingBody = (await missingResponse.json()) as ErrorBody;
  check(
    4,
    "GET /books/unknown 404",
    missingResponse.status === 404 && missingBody.error?.kind === "not-found",
    `expected=404 with error.kind=not-found got=${missingResponse.status} ${JSON.stringify(missingBody)}`,
  );

  const authorResponse = await fetch(`${baseUrl}/books?author=${encodeURIComponent("Frank Herbert")}`);
  const authorBody = (await authorResponse.json()) as BookPageBody;
  check(
    5,
    "GET /books?author 200",
    authorResponse.status === 200 &&
      authorBody.total === 2 &&
      (authorBody.items ?? []).every((item) => item.author === "Frank Herbert"),
    `expected=200 with total 2 of Frank Herbert got=${authorResponse.status} ${JSON.stringify(authorBody)}`,
  );

  const searchResponse = await fetch(`${baseUrl}/books?search=neuro`);
  const searchBody = (await searchResponse.json()) as BookPageBody;
  check(
    6,
    "GET /books?search 200",
    searchResponse.status === 200 &&
      searchBody.total === 1 &&
      (searchBody.items ?? [])[0]?.title === neuromancer?.title,
    `expected=200 with total 1 Neuromancer got=${searchResponse.status} ${JSON.stringify(searchBody)}`,
  );

  const sortResponse = await fetch(`${baseUrl}/books?sort=title&direction=desc`);
  const sortBody = (await sortResponse.json()) as BookPageBody;
  const sortItems = sortBody.items ?? [];
  check(
    7,
    "GET /books?sort 200",
    sortResponse.status === 200 &&
      sortItems[0]?.title === "Neuromancer" &&
      sortItems[sortItems.length - 1]?.title === "Dune",
    `expected=200 with Neuromancer first and Dune last got=${sortResponse.status} ${JSON.stringify(sortBody)}`,
  );

  const pageResponse = await fetch(`${baseUrl}/books?offset=1&size=1`);
  const pageBody = (await pageResponse.json()) as BookPageBody;
  check(
    8,
    "GET /books?offset&size 200",
    pageResponse.status === 200 && (pageBody.items ?? []).length === 1 && pageBody.total === 3,
    `expected=200 with exactly one item and total 3 got=${pageResponse.status} ${JSON.stringify(pageBody)}`,
  );

  const badSortResponse = await fetch(`${baseUrl}/books?sort=unknown`);
  const badSortBody = (await badSortResponse.json()) as ErrorBody;
  check(
    9,
    "GET /books?sort=unknown 400",
    badSortResponse.status === 400 && badSortBody.error?.kind === "bad-request",
    `expected=400 with error.kind=bad-request got=${badSortResponse.status} ${JSON.stringify(badSortBody)}`,
  );

  const badSizeResponse = await fetch(`${baseUrl}/books?size=9999`);
  const badSizeBody = (await badSizeResponse.json()) as ErrorBody;
  check(
    10,
    "GET /books?size=9999 400",
    badSizeResponse.status === 400 && badSizeBody.error?.kind === "bad-request",
    `expected=400 with error.kind=bad-request got=${badSizeResponse.status} ${JSON.stringify(badSizeBody)}`,
  );

  const longSearch = "x".repeat(200);
  const badSearchResponse = await fetch(`${baseUrl}/books?search=${longSearch}`);
  const badSearchBody = (await badSearchResponse.json()) as ErrorBody;
  check(
    11,
    "GET /books?search=long 400",
    badSearchResponse.status === 400 && badSearchBody.error?.kind === "bad-request",
    `expected=400 with error.kind=bad-request got=${badSearchResponse.status} ${JSON.stringify(badSearchBody)}`,
  );

  const loanResponse = await fetch(`${baseUrl}/loans`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ bookId: dune?.id, memberId: "member-1" }),
  });
  const loanBody = (await loanResponse.json()) as LoanBody;
  check(
    12,
    "POST /loans 201",
    loanResponse.status === 201 &&
      typeof loanBody.id === "string" &&
      loanBody.id.length > 0 &&
      loanBody.bookId === dune?.id &&
      loanBody.memberId === "member-1" &&
      typeof loanBody.issuedAt === "string" &&
      loanBody.issuedAt.length > 0,
    `expected=201 with own id/bookId/memberId/issuedAt got=${loanResponse.status} ${JSON.stringify(loanBody)}`,
  );

  const conflictResponse = await fetch(`${baseUrl}/loans`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ bookId: dune?.id, memberId: "member-2" }),
  });
  const conflictBody = (await conflictResponse.json()) as ErrorBody;
  check(
    13,
    "POST /loans 409",
    conflictResponse.status === 409 && conflictBody.error?.kind === "conflict",
    `expected=409 with error.kind=conflict got=${conflictResponse.status} ${JSON.stringify(conflictBody)}`,
  );

  const unknownLoanResponse = await fetch(`${baseUrl}/loans`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ bookId: "unknown", memberId: "member-3" }),
  });
  const unknownLoanBody = (await unknownLoanResponse.json()) as ErrorBody;
  check(
    14,
    "POST /loans 404",
    unknownLoanResponse.status === 404 && unknownLoanBody.error?.kind === "not-found",
    `expected=404 with error.kind=not-found got=${unknownLoanResponse.status} ${JSON.stringify(unknownLoanBody)}`,
  );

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
