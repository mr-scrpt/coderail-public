"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const LIBRARY = path.join(ROOT, "nest-library");
const SMOKE = path.join(LIBRARY, "dist/test/smoke.js");
const SMOKE_SOURCE = path.join(LIBRARY, "test/smoke.ts");

const RED_CASES = [
  "GET /books?pageSize=empty 400",
  "GET /books?skip=empty 400",
  "GET /books?pageSize=1e1 400",
];
const GUARD_CASES = [
  "GET /books without pageToken 400",
  "GET /books without skip 400",
  "GET /books without sortKey 400",
  "GET /books without sortDir 400",
  "GET /books?skip=-1 400",
];

function fail(message) {
  console.log("RED FAULT " + message);
  process.exit(1);
}

if (!fs.existsSync(SMOKE) || fs.statSync(SMOKE).mtimeMs < fs.statSync(SMOKE_SOURCE).mtimeMs) fail("build first");

const totalMatch = /const TOTAL_CASES = (\d+);/.exec(fs.readFileSync(SMOKE_SOURCE, "utf8"));
if (!totalMatch) fail("TOTAL_CASES not found in smoke.ts");
const T = Number(totalMatch[1]);

const result = spawnSync(process.execPath, [SMOKE], {
  cwd: LIBRARY,
  env: { ...process.env, PORT: "0" },
  encoding: "utf8",
  timeout: 120000,
});

const lines = (result.stdout || "").split("\n");

if (result.status !== 1) fail("exit code is " + result.status + ", expected 1");

for (const name of RED_CASES) {
  const line = lines.find((l) => new RegExp("^SMOKE \\d+ " + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " FAILED").test(l));
  if (!line) fail("case is not FAILED: " + name);
  console.log(line);
}

for (const name of GUARD_CASES) {
  const line = lines.find((l) => new RegExp("^SMOKE \\d+ " + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " OK").test(l));
  if (!line) fail("case is not OK: " + name);
  console.log(line);
}

const failedLines = lines.filter((l) => /^SMOKE \d+ .* FAILED/.test(l));
if (failedLines.length !== 3) fail("FAILED lines: " + failedLines.length + ", expected exactly 3");

const nonEmpty = lines.filter((l) => l.trim() !== "");
const last = nonEmpty[nonEmpty.length - 1] || "";
const expectedLast = "SMOKE FAILED " + (T - 3) + "/" + T;
if (last !== expectedLast) fail("last line is [" + last + "], expected [" + expectedLast + "]");
console.log(last);

console.log("RED OK");
