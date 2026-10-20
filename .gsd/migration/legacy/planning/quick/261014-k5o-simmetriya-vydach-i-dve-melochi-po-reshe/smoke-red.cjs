"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const SMOKE = path.resolve(__dirname, "../../../nest-library/dist/test/smoke.js");
const LIBRARY = path.resolve(__dirname, "../../../nest-library");

const NEW_CASES = [
  "POST /books blank title 400",
  "GET /books?pageToken=padded 400",
  "POST /books padded title 201",
  "GET /books/:id padded title 200",
  "GET /books?author padded 200",
];

function fail(message) {
  console.log("RED FAULT " + message);
  process.exit(1);
}

if (!fs.existsSync(SMOKE)) fail("build first");

const result = spawnSync(process.execPath, [SMOKE], {
  cwd: LIBRARY,
  env: { ...process.env, PORT: "0" },
  encoding: "utf8",
  timeout: 120000,
});

const lines = (result.stdout || "").split("\n");

if (result.status !== 1) fail("exit code is " + result.status + ", expected 1");

for (const name of NEW_CASES) {
  const prefix = lines.find((line) => line.startsWith("SMOKE ") && line.includes(" " + name + " FAILED"));
  if (!prefix || !/^SMOKE \d+ /.test(prefix)) fail("case is not FAILED: " + name);
  console.log(prefix);
}

const nonEmpty = lines.filter((line) => line.trim() !== "");
const last = nonEmpty[nonEmpty.length - 1] || "";
if (!last.startsWith("SMOKE FAILED")) fail("last line is [" + last + "], expected to start with SMOKE FAILED");
console.log(last);

console.log("RED OK");
