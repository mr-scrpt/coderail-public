import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

const RULES = [
  "outside-table",
  "package",
  "unresolved",
  "cross-module",
  "api",
  "api-only-from-module",
  "domain",
  "application",
  "infrastructure",
  "adjacent-adapter",
  "project-package",
  "project-entry",
];

const CASES_ROOT = path.resolve(__dirname, "../../test/import-cases");
const CHECK_IMPORTS = path.join(__dirname, "check-imports.js");
const EXPECTED_FILE = "expected.txt";
const VIOLATION_PREFIX = "IMPORT VIOLATION ";

function linesOf(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
}

function sameLines(left: string[], right: string[]): boolean {
  const a = [...left].sort();
  const b = [...right].sort();
  return a.length === b.length && a.every((line, index) => line === b[index]);
}

function runCase(rule: string): string {
  const dir = path.join(CASES_ROOT, rule);
  const expectedPath = path.join(dir, EXPECTED_FILE);
  if (!fs.existsSync(dir) || !fs.existsSync(expectedPath)) {
    return "missing";
  }
  const expected = linesOf(fs.readFileSync(expectedPath, "utf8"));
  if (expected.length === 0) {
    return "missing";
  }
  const foreign = expected.find((line) => !line.endsWith(`(${rule})`));
  if (foreign !== undefined) {
    return `foreign=${foreign}`;
  }
  const run = spawnSync(process.execPath, [CHECK_IMPORTS, dir], { encoding: "utf8" });
  const got = linesOf(run.stdout ?? "").filter((line) => line.startsWith(VIOLATION_PREFIX));
  if (run.status !== 0 && run.status !== null && sameLines(expected, got)) {
    return "";
  }
  return `expected=${[...expected].sort().join(" | ")} got=${[...got].sort().join(" | ")} status=${run.status}`;
}

function main(): void {
  const present = fs.existsSync(CASES_ROOT)
    ? fs
        .readdirSync(CASES_ROOT, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];
  const extra = present.filter((name) => !RULES.includes(name)).sort();
  const total = RULES.length + extra.length;
  let passed = 0;
  for (const rule of RULES) {
    const failure = runCase(rule);
    passed += failure === "" ? 1 : 0;
    console.log(failure === "" ? `IMPORT CASE ${rule} OK` : `IMPORT CASE ${rule} FAILED ${failure}`);
  }
  for (const name of extra) {
    console.log(`IMPORT CASE ${name} FAILED extra`);
  }
  if (passed === total) {
    console.log(`IMPORT CASES PASSED ${passed}/${total}`);
    return;
  }
  console.log(`IMPORT CASES FAILED ${passed}/${total}`);
  process.exitCode = 1;
}

main();
