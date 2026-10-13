const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const faults = [];

const run = spawnSync(process.execPath, [path.join("nest-library", "dist", "test", "smoke.js")], {
  env: { ...process.env, PORT: "0" },
  encoding: "utf8",
  timeout: 60000,
});
if (run.status !== 0) {
  faults.push(`smoke exit status ${run.status}`);
}
const runnerPairs = (run.stdout ?? "")
  .split("\n")
  .map((line) => /^SMOKE (\d+) (.+) OK$/.exec(line))
  .filter((m) => m !== null)
  .map((m) => `${m[1]} ${m[2]}`);

const readme = fs.readFileSync(path.join("nest-library", "README.md"), "utf8");
const start = readme.indexOf("## Случаи прогона");
if (start === -1) {
  faults.push("README has no section 'Случаи прогона'");
}
const rest = start === -1 ? "" : readme.slice(start + "## Случаи прогона".length);
const next = rest.indexOf("\n## ");
const section = next === -1 ? rest : rest.slice(0, next);
const readmePairs = section
  .split("\n")
  .map((line) => /^(\d+)\. `(.+)`$/.exec(line))
  .filter((m) => m !== null)
  .map((m) => `${m[1]} ${m[2]}`);

if (runnerPairs.length !== 36) faults.push(`runner printed ${runnerPairs.length} cases`);
if (readmePairs.length !== 36) faults.push(`README lists ${readmePairs.length} cases`);
const longest = Math.max(runnerPairs.length, readmePairs.length);
for (let i = 0; i < longest; i += 1) {
  if (runnerPairs[i] !== readmePairs[i]) {
    faults.push(`position ${i + 1}: runner '${runnerPairs[i]}' README '${readmePairs[i]}'`);
  }
}

for (const needle of ["SMOKE PASSED 36/36", "SMOKE FAILED", "Тридцать шесть случаев", "configureApp"]) {
  if (!readme.includes(needle)) faults.push(`README lacks ${needle}`);
}
for (const needle of ["34/34", "Тридцать четыре", "тридцать четыре"]) {
  if (readme.includes(needle)) faults.push(`README still has ${needle}`);
}

const architecture = fs.readFileSync(path.join("docs", "architecture.md"), "utf8");
if (!architecture.includes("прогон 36/36")) faults.push("architecture lacks 'прогон 36/36'");
if (architecture.includes("прогон 34/34")) faults.push("architecture still has 'прогон 34/34'");

if (faults.length === 0) {
  console.log("DOCS OK");
} else {
  for (const fault of faults) console.log(`DOCS FAULT ${fault}`);
  process.exitCode = 1;
}
