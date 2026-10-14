const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const check = path.resolve(__dirname, "../../../nest-library/dist/test/check-imports.js");

function fault(reason) {
  console.log(`RED FAULT ${reason}`);
  process.exit(1);
}

if (!fs.existsSync(check)) {
  fault("build first");
}

const run = spawnSync(process.execPath, [check], { encoding: "utf8" });
const lines = run.stdout.split("\n").filter((line) => line.trim() !== "");
const expected = [
  "IMPORT VIOLATION src/modules/loan/application/create-loan.mutation.ts -> ../../book/domain/book.entity (cross-module)",
  "IMPORT VIOLATION src/modules/loan/application/create-loan.mutation.ts -> ../../book/application/book.port-mutation (cross-module)",
  "IMPORTS FAILED 2 violations in 67 files",
];

if (run.status !== 1) {
  fault(`exit code ${run.status}, expected 1`);
}
if (JSON.stringify(lines) !== JSON.stringify(expected)) {
  fault(`output differs:\n${lines.join("\n")}`);
}
console.log("RED OK");
