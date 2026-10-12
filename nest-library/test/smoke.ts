import { createApp } from "../src/app";
import { SERVER_CONFIG } from "../src/bootstrap/config/app-config.constant-token";
import type { ServerConfig } from "../src/bootstrap/config/app-config.constant-token";
import { SERVER } from "../src/bootstrap/config/server.constant-tuning";

const TOTAL_CASES = 3;

let passed = 0;
let performed = 0;

function check(n: number, name: string, ok: boolean, detail: string): void {
  performed += 1;
  passed += ok ? 1 : 0;
  console.log(ok ? `SMOKE ${n} ${name} OK` : `SMOKE ${n} ${name} FAILED ${detail}`);
}

async function main(): Promise<void> {
  const app = await createApp();
  const config = app.get<ServerConfig>(SERVER_CONFIG);
  await app.listen(config.port, SERVER.host);
  const baseUrl = await app.getUrl();

  const createResponse = await fetch(`${baseUrl}/books`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Dune", author: "Frank Herbert" }),
  });
  const createBody = (await createResponse.json()) as { id?: string; title?: string; author?: string };
  check(
    1,
    "POST /books 201",
    createResponse.status === 201 &&
      typeof createBody.id === "string" &&
      createBody.id.length > 0 &&
      createBody.title === "Dune" &&
      createBody.author === "Frank Herbert",
    `expected=201 with non-empty id/title/author got=${createResponse.status} ${JSON.stringify(createBody)}`,
  );

  const getResponse = await fetch(`${baseUrl}/books/${createBody.id}`);
  const getBody = (await getResponse.json()) as { id?: string; title?: string; author?: string };
  check(
    2,
    "GET /books/:id 200",
    getResponse.status === 200 &&
      getBody.id === createBody.id &&
      getBody.title === createBody.title &&
      getBody.author === createBody.author,
    `expected=200 with the same book got=${getResponse.status} ${JSON.stringify(getBody)}`,
  );

  const missingResponse = await fetch(`${baseUrl}/books/unknown`);
  const missingBody = (await missingResponse.json()) as { error?: { kind?: string } };
  check(
    3,
    "GET /books/unknown 404",
    missingResponse.status === 404 && missingBody.error?.kind === "not-found",
    `expected=404 with error.kind=not-found got=${missingResponse.status} ${JSON.stringify(missingBody)}`,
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
