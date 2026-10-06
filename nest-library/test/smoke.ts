import { createApp } from "../src/app";

async function main(): Promise<void> {
  const app = await createApp();
  await app.listen(0, "127.0.0.1");
  const baseUrl = await app.getUrl();

  const total = 1;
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

  await app.close();

  if (anyFailed) {
    process.exitCode = 1;
    return;
  }

  console.log(`SMOKE PASSED ${passed}/${total}`);
}

main();
