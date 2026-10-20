const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const SRC = "nest-library/src";
const KERNEL = "nest-library/src/shared/kernel/app-error.ts";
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
const PAIRS = [
  ["validationFailed", "VALIDATION_FAILED"],
  ["notFound", "NOT_FOUND"],
  ["alreadyExists", "ALREADY_EXISTS"],
  ["failedPrecondition", "FAILED_PRECONDITION"],
  ["aborted", "ABORTED"],
  ["forbidden", "FORBIDDEN"],
  ["unauthorized", "UNAUTHORIZED"],
  ["internal", "INTERNAL"],
  ["unavailable", "UNAVAILABLE"],
];
const CALL_MAP = {
  "nest-library/src/modules/book/application/get-book.query.ts": { notFound: 1 },
  "nest-library/src/modules/loan/application/create-loan.mutation.ts": { notFound: 1, failedPrecondition: 1 },
  "nest-library/src/shared/kernel/schema-check.ts": { validationFailed: 1 },
  "nest-library/src/shared/infrastructure/http/validation-exception-factory.ts": { validationFailed: 1 },
  "nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts": { validationFailed: 1 },
  "nest-library/src/shared/infrastructure/http/app-error-filter.ts": { internal: 1, validationFailed: 1, notFound: 1 },
};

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

const files = walk(SRC);
const text = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, "utf8")]));
const lines = (f) => text[f].split("\n");

const codeRe = /\bcode:\s*["'`]([^"'`]*)/;
const codeHits = {};
for (const f of files) {
  for (const l of lines(f)) {
    const m = codeRe.exec(l);
    if (m) (codeHits[f] ||= []).push(m[1]);
  }
}
for (const f of Object.keys(codeHits)) {
  if (f !== KERNEL) fail("code literal outside kernel: " + f);
}
const kernelCodes = (codeHits[KERNEL] || []).slice().sort();
const expectedCodes = PAIRS.map((p) => p[1]).sort();
if (JSON.stringify(kernelCodes) !== JSON.stringify(expectedCodes)) {
  fail("kernel code literals " + JSON.stringify(kernelCodes) + " != " + JSON.stringify(expectedCodes));
}

const kl = lines(KERNEL);
const count = (pred) => kl.filter(pred).length;
if (count((l) => l === "export const AppErrors = {") !== 1) fail("export const AppErrors = { not exactly once");
if (
  count(
    (l) =>
      l.startsWith("export type AppErrorOptions = AppErrorOrigin & {") &&
      l.includes("fieldViolations?: ReadonlyArray<AppFieldViolation>"),
  ) !== 1
) {
  fail("AppErrorOptions type missing");
}
if (count((l) => l === "} as const;") < 1) fail("} as const; missing");
for (const [name, code] of PAIRS) {
  const want = `  ${name}: (message: string, opts: AppErrorOptions): AppError => ({ code: "${code}", message, ...opts }),`;
  if (count((l) => l === want) !== 1) fail("factory line for " + name);
}
if (count((l) => l.startsWith("import")) !== 0) fail("kernel app-error.ts has imports");
if (count((l) => l.trim() === "readonly reason: string;") !== 2) fail("readonly reason: string; count != 2");
if (count((l) => l.trim() === "readonly domain: string;") !== 1) fail("readonly domain: string; count != 1");

const callRe = /AppErrors\.([A-Za-z]+)\(/g;
for (const f of files) {
  if (f === KERNEL) continue;
  const found = {};
  let m;
  while ((m = callRe.exec(text[f]))) found[m[1]] = (found[m[1]] || 0) + 1;
  const want = CALL_MAP[f] || {};
  if (JSON.stringify(Object.entries(found).sort()) !== JSON.stringify(Object.entries(want).sort())) {
    fail("call map mismatch in " + f + ": " + JSON.stringify(found));
  }
}
for (const f of Object.keys(CALL_MAP)) {
  if (!lines(f).some((l) => l.startsWith('import { AppErrors } from "') && l.endsWith('app-error";'))) {
    fail("no AppErrors import in " + f);
  }
}

const rdRe = /\b(?:reason|domain):\s*["'`]/;
for (const f of files) {
  lines(f).forEach((l, i) => {
    if (rdRe.test(l)) fail(`reason/domain literal ${f}:${i + 1}`);
  });
}

const throwFiles = files.filter((f) => /\bthrow\b/.test(text[f])).sort();
if (JSON.stringify(throwFiles) !== JSON.stringify(["nest-library/src/shared/infrastructure/http/http-replier.ts"])) {
  fail("throw files: " + JSON.stringify(throwFiles));
}
const mapFiles = files.filter((f) => /new Map/.test(text[f])).sort();
if (JSON.stringify(mapFiles) !== JSON.stringify(["nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts"])) {
  fail("new Map files: " + JSON.stringify(mapFiles));
}

for (const f of TEN) {
  fs.readFileSync(f, "utf8")
    .split("\n")
    .forEach((l, i) => {
      const t = l.trim();
      if (t.startsWith("//") || t.startsWith("/*")) fail(`comment ${f}:${i + 1}`);
    });
}

const diff = spawnSync("git", ["diff", "--name-only", "b11adaf", "--", "nest-library"], { encoding: "utf8" });
if (diff.status !== 0) {
  fail("git diff failed");
} else {
  for (const p of diff.stdout.split("\n").filter(Boolean)) {
    if (!TEN.includes(p)) fail("file outside scope changed: " + p);
  }
}

if (fails.length === 0) {
  console.log("FACTORIES OK");
} else {
  console.log(fails.join("\n"));
  process.exit(1);
}
