"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const TSC = path.join(ROOT, "nest-library/node_modules/typescript/bin/tsc");

const EXPECTED_FILES = [
  "src/modules/book/application/create-book.mutation.ts",
  "src/modules/book/application/get-book.query.ts",
  "src/modules/book/application/list-books.query.ts",
  "src/modules/loan/application/create-loan.mutation.ts",
];

function fail(message) {
  console.log("GUARD FAULT " + message);
  process.exit(1);
}

if (!fs.existsSync(TSC)) fail("install first");

const result = spawnSync(process.execPath, [TSC, "-p", "nest-library", "--noEmit", "--pretty", "false"], {
  cwd: ROOT,
  encoding: "utf8",
});

if (result.status === 0) fail("tsc exited with 0, expected a failure");

const errorLines = (result.stdout || "")
  .split("\n")
  .filter((line) => /^.+\(\d+,\d+\): error TS\d+: /.test(line));

if (errorLines.length === 0) fail("no tsc error lines in output");

const files = new Set();
const rootFiles = new Set();
for (const line of errorLines) {
  const file = /^(.+?)\(\d+,\d+\): error/.exec(line)[1];
  const matched = EXPECTED_FILES.find((expected) => file.endsWith(expected));
  if (!matched) fail("error in an unexpected file: " + line);
  files.add(matched);
  if (line.includes("error TS2339: Property 'validate' does not exist on type 'PipelineStart<")) rootFiles.add(matched);
  else if (!line.includes("error TS7006: Parameter 'ctx' implicitly has an 'any' type.")) fail("error is neither the root cause nor its cascade: " + line);
}

const missing = EXPECTED_FILES.filter((expected) => !files.has(expected));
if (missing.length > 0) fail("no error in scenarios: " + missing.join(", "));
const noRoot = EXPECTED_FILES.filter((expected) => !rootFiles.has(expected));
if (noRoot.length > 0) fail("no validate-on-PipelineStart error in scenarios: " + noRoot.join(", "));

for (const line of errorLines) console.log(line);
console.log("GUARD OK");
