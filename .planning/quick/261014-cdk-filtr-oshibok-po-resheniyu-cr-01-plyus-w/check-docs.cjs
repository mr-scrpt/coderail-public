const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const BASE = "e6f7234";
const faults = [];

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function slice(text, from, to) {
  const a = text.indexOf(from);
  if (a === -1) return null;
  const b = text.indexOf(to, a + from.length);
  return b === -1 ? text.slice(a) : text.slice(a, b);
}

const run = spawnSync(process.execPath, [path.join("nest-library", "dist", "test", "smoke.js")], {
  env: { ...process.env, PORT: "0" },
  encoding: "utf8",
  timeout: 60000,
});
if (run.status !== 0) faults.push(`smoke exit status ${run.status}`);
const runnerPairs = (run.stdout ?? "")
  .split("\n")
  .map((line) => /^SMOKE (\d+) (.+) OK$/.exec(line))
  .filter((m) => m !== null)
  .map((m) => `${m[1]} ${m[2]}`);

const readme = read(path.join("nest-library", "README.md"));
const section = slice(readme, "## Случаи прогона", "\n## ");
if (section === null) faults.push("README has no section 'Случаи прогона'");
const readmePairs = (section ?? "")
  .split("\n")
  .map((line) => /^(\d+)\. `(.+)`$/.exec(line))
  .filter((m) => m !== null)
  .map((m) => `${m[1]} ${m[2]}`);

if (runnerPairs.length !== 39) faults.push(`runner printed ${runnerPairs.length} cases`);
if (readmePairs.length !== 39) faults.push(`README lists ${readmePairs.length} cases`);
const longest = Math.max(runnerPairs.length, readmePairs.length);
for (let i = 0; i < longest; i += 1) {
  if (runnerPairs[i] !== readmePairs[i]) {
    faults.push(`position ${i + 1}: runner '${runnerPairs[i]}' README '${readmePairs[i]}'`);
  }
}
for (const pair of [
  "7 POST /books body over 100kb 413",
  "8 POST /books charset=iso-8859-1 415",
  "13 GET /books/%FF 400",
  "39 GET /books/:id storage failure 500",
]) {
  if (!runnerPairs.includes(pair)) faults.push(`runner lacks '${pair}'`);
  if (!readmePairs.includes(pair)) faults.push(`README lacks '${pair}'`);
}

for (const needle of [
  "SMOKE PASSED 39/39",
  "SMOKE FAILED <прошло>/39",
  "тридцать девять случаев",
  "Тридцать девять случаев",
  "configureApp",
  "PAYLOAD_TOO_LARGE",
  "UNSUPPORTED_MEDIA_TYPE",
  "Payload Too Large",
  "Logger",
]) {
  if (!readme.includes(needle)) faults.push(`README lacks ${needle}`);
}
for (const needle of [
  "36/36",
  "<прошло>/36",
  "тридцать шесть",
  "Тридцать шесть",
  "любое исключение в тело ошибки",
]) {
  if (readme.includes(needle)) faults.push(`README still has ${needle}`);
}

const architecture = read(path.join("docs", "architecture.md"));
if (!architecture.includes("прогон 39/39")) faults.push("architecture lacks 'прогон 39/39'");
if (architecture.includes("прогон 36/36")) faults.push("architecture still has 'прогон 36/36'");

const contractFile = path.join("docs", "wire-contract.md");
const contract = read(contractFile);
const oldContractRun = spawnSync("git", ["show", `${BASE}:docs/wire-contract.md`], { encoding: "utf8" });
if (oldContractRun.status !== 0) faults.push(`cannot read wire-contract.md at ${BASE}`);
const oldContract = oldContractRun.stdout ?? "";

const NEW_BULLET =
  "- Это правило для ошибок приложения; у отказа транспорта (тело или путь не разобраны, тело слишком большое, кодировка тела не поддерживается, маршрута нет) статус свой, транспортный, а `title` — стандартная фраза статуса, см. §9.";
const section3 = slice(contract, "\n## 3.", "\n## 4.");
const oldSection3 = slice(oldContract, "\n## 3.", "\n## 4.");
if (section3 === null || oldSection3 === null) {
  faults.push("section 3 not found");
} else {
  const lines = section3.split("\n");
  const hits = lines.filter((line) => line === NEW_BULLET).length;
  if (hits !== 1) faults.push(`section 3 has ${hits} copies of the new bullet`);
  const at = lines.indexOf(NEW_BULLET);
  if (at > 0 && !lines[at - 1].startsWith("- `status` и `title` берутся из двух таблиц")) {
    faults.push("the new bullet does not follow the two-tables bullet");
  }
  const without = lines.filter((line) => line !== NEW_BULLET).join("\n");
  if (without !== oldSection3) faults.push("section 3 differs from the old one beyond the new bullet");
}

const section6 = slice(contract, "\n## 6.", "\n## 7.") ?? "";
for (const needle of ["семь причин", "`PAYLOAD_TOO_LARGE`", "`UNSUPPORTED_MEDIA_TYPE`"]) {
  if (!section6.includes(needle)) faults.push(`section 6 lacks ${needle}`);
}
if (section6.includes("пять причин")) faults.push("section 6 still has 'пять причин'");

const section9 = slice(contract, "\n## 9.", "\n## 10.") ?? "";
for (const needle of [
  "фильтр, ошибка приложения — таблица «код → статус», закрытая типом",
  "фильтр, отказ транспорта — статус самого транспорта",
  "STATUS_CODES",
  "node:http",
  "Logger.error",
  "Request is malformed",
  "400 MALFORMED_REQUEST",
  "404 ROUTE_NOT_FOUND",
  "413 PAYLOAD_TOO_LARGE",
  "415 UNSUPPORTED_MEDIA_TYPE",
  "about:blank",
]) {
  if (!section9.includes(needle)) faults.push(`section 9 lacks ${needle}`);
}
if (section9.split("\n").some((line) => line === "фильтр — таблица «код → статус», закрытая типом")) {
  faults.push("section 9 still has the old filter line");
}

const allowed = new Set([
  "nest-library/src/shared/kernel/error-reasons.ts",
  "nest-library/src/shared/infrastructure/http/problem-details.ts",
  "nest-library/src/shared/infrastructure/http/app-error-filter.ts",
  "nest-library/test/smoke.ts",
  "nest-library/README.md",
  "docs/wire-contract.md",
  "docs/architecture.md",
]);
const diff = spawnSync("git", ["diff", "--name-only", BASE, "--", "nest-library", "docs"], { encoding: "utf8" });
const names = (diff.stdout ?? "").split("\n").filter((line) => line !== "");
for (const name of names) {
  if (!allowed.has(name)) faults.push(`out of scope change ${name}`);
}
for (const name of allowed) {
  if (!names.includes(name)) faults.push(`expected change missing in ${name}`);
}
if (names.length !== 7) faults.push(`diff names ${names.length} files, want 7`);

if (faults.length === 0) {
  console.log("DOCS OK");
} else {
  for (const fault of faults) console.log(`DOCS FAULT ${fault}`);
  process.exitCode = 1;
}
