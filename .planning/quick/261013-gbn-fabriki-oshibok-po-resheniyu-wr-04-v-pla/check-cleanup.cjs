const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const TEN = [
  "nest-library/src/shared/kernel/app-error.ts",
  "nest-library/src/modules/book/application/get-book.query.ts",
  "nest-library/src/shared/kernel/schema-check.ts",
  "nest-library/src/shared/infrastructure/http/validation-exception-factory.ts",
  "nest-library/src/shared/infrastructure/http/app-error-filter.ts",
  "nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts",
  "nest-library/src/modules/loan/application/create-loan.mutation.ts",
  "nest-library/src/shared/kernel/error-reasons.ts",
  "nest-library/src/modules/book/application/book.constant-error-codes.ts",
  "nest-library/src/modules/loan/application/loan.constant-error-codes.ts",
];

const fails = [];
const fail = (m) => fails.push("FAIL: " + m);

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name).split(path.sep).join("/");
    if (e.isDirectory()) out.push(...walk(p));
    else if (p.endsWith(".ts")) out.push(p);
  }
  return out;
}

const names = ["ErrorReason", "BookErrorReason", "LoanErrorReason"];
for (const f of [...walk("nest-library/src"), ...walk("nest-library/test")]) {
  const t = fs.readFileSync(f, "utf8");
  for (const n of names) {
    if (new RegExp("(?<![A-Za-z0-9_$])" + n + "(?![A-Za-z0-9_$])").test(t)) fail(`${n} still present in ${f}`);
  }
}

const mustContain = {
  "nest-library/src/shared/kernel/field-reasons.ts": ["export type FieldReason ="],
  "nest-library/src/shared/kernel/error-reasons.ts": ["export const ERROR_REASONS = {", "export const APP_ERROR_DOMAIN"],
  "nest-library/src/modules/book/application/book.constant-error-codes.ts": [
    "export const BOOK_ERROR_REASONS = {",
    "export const BOOK_INVALID_INPUT",
  ],
  "nest-library/src/modules/loan/application/loan.constant-error-codes.ts": [
    "export const LOAN_ERROR_REASONS = {",
    "export const LOAN_INVALID_INPUT",
  ],
};
for (const [f, subs] of Object.entries(mustContain)) {
  const t = fs.readFileSync(f, "utf8");
  for (const s of subs) if (!t.includes(s)) fail(`${f} lacks ${s}`);
}

const doc = fs.readFileSync("docs/wire-contract.md", "utf8").split("\n");
function section(from, to) {
  const a = doc.findIndex((l) => l.startsWith(from));
  const b = doc.findIndex((l) => l.startsWith(to));
  if (a < 0 || b < 0 || b <= a) {
    fail(`section ${from} .. ${to} not found`);
    return [];
  }
  return doc.slice(a, b);
}

const s10 = section("## 10. ", "## 11. ");
const row = s10.filter((l) => l.includes("`shared/kernel/app-error.ts`"));
if (row.length !== 1) fail("section 10 rows with app-error.ts: " + row.length);
else if (!row[0].startsWith("| модель ошибки и фабрики по коду |") || !row[0].includes("AppErrors")) {
  fail("section 10 row wrong: " + row[0]);
}
if (s10.join("\n").includes("модель ошибки приложения, девять кодов")) fail("section 10 keeps old row text");

const s6 = section("## 6. ", "## 7. ");
const rule = s6.filter((l) => l.includes("AppErrors"));
if (rule.length !== 1) fail("section 6 lines with AppErrors: " + rule.length);
else {
  for (const sub of [
    "shared/kernel/app-error.ts",
    "ERROR_REASONS",
    "FIELD_REASONS",
    "APP_ERROR_DOMAIN",
    "*_ERROR_REASONS",
    "*_ERROR_DOMAIN",
    "`string`",
    "architecture.md",
    "§1",
  ]) {
    if (!rule[0].includes(sub)) fail("section 6 rule lacks " + sub);
  }
}

const diff = spawnSync("git", ["diff", "--name-only", "b11adaf", "--", "nest-library", "docs"], { encoding: "utf8" });
if (diff.status !== 0) {
  fail("git diff failed");
} else {
  const got = diff.stdout.split("\n").filter(Boolean).sort();
  const want = [...TEN, "docs/wire-contract.md"].sort();
  if (JSON.stringify(got) !== JSON.stringify(want)) fail("changed set " + JSON.stringify(got) + " != " + JSON.stringify(want));
}

if (fails.length === 0) {
  console.log("CLEANUP OK");
} else {
  console.log(fails.join("\n"));
  process.exit(1);
}
