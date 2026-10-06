import { createApp } from "../src/app";

async function main(): Promise<void> {
  const app = await createApp();
  await app.listen(0, "127.0.0.1");
  const baseUrl = await app.getUrl();

  const total = 3;
  let passed = 0;
  let anyFailed = false;

  const createResponse = await fetch(`${baseUrl}/books`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Dune", author: "Frank Herbert" }),
  });
  const createBody = (await createResponse.json()) as { id?: string; title?: string; author?: string };
  const createOk =
    createResponse.status === 201 &&
    typeof createBody.id === "string" &&
    createBody.id.length > 0 &&
    createBody.title === "Dune" &&
    createBody.author === "Frank Herbert";
  anyFailed = anyFailed || !createOk;
  passed += createOk ? 1 : 0;
  console.log(
    createOk
      ? "SMOKE 1 POST /books 201 OK"
      : `SMOKE 1 POST /books FAILED expected=201 with non-empty id/title/author got=${createResponse.status} ${JSON.stringify(createBody)}`,
  );

  const createdId = createBody.id ?? "";

  const getResponse = await fetch(`${baseUrl}/books/${createdId}`);
  const getBody = (await getResponse.json()) as { id?: string; title?: string; author?: string };
  const getOk =
    getResponse.status === 200 &&
    getBody.id === createBody.id &&
    getBody.title === createBody.title &&
    getBody.author === createBody.author;
  anyFailed = anyFailed || !getOk;
  passed += getOk ? 1 : 0;
  console.log(
    getOk
      ? "SMOKE 2 GET /books/:id 200 OK"
      : `SMOKE 2 GET /books/:id FAILED expected=200 matching created book got=${getResponse.status} ${JSON.stringify(getBody)}`,
  );

  const unknownResponse = await fetch(`${baseUrl}/books/unknown`);
  const unknownBody = (await unknownResponse.json()) as { error?: { kind?: string } };
  const unknownOk = unknownResponse.status === 404 && unknownBody.error?.kind === "not-found";
  anyFailed = anyFailed || !unknownOk;
  passed += unknownOk ? 1 : 0;
  console.log(
    unknownOk
      ? "SMOKE 3 GET /books/unknown 404 OK"
      : `SMOKE 3 GET /books/unknown FAILED expected=404 kind=not-found got=${unknownResponse.status} ${JSON.stringify(unknownBody)}`,
  );

  await app.close();

  if (anyFailed) {
    process.exitCode = 1;
    return;
  }

  console.log(`SMOKE PASSED ${passed}/${total}`);
}

main();
