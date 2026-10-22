import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

const RULES = ["link", "anchored", "ts-suffix"];

const REPO_ROOT = path.resolve(__dirname, "../../../../..");
const CASES_ROOT = path.resolve(__dirname, "../../test/doc-path-cases");
const CHECK_DOC_PATHS = path.join(__dirname, "check-doc-paths.js");
const DOC_FILE = "doc.md";
const EXPECTED_FILE = "expected.txt";
const VIOLATION_PREFIX = "DOC PATH MISSING ";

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
  const docPath = path.join(dir, DOC_FILE);
  const expectedPath = path.join(dir, EXPECTED_FILE);
  if (!fs.existsSync(docPath) || !fs.existsSync(expectedPath)) {
    return "missing";
  }
  const expected = linesOf(fs.readFileSync(expectedPath, "utf8"));
  if (expected.length === 0) {
    return "missing";
  }
  const doc = path.relative(REPO_ROOT, docPath).split(path.sep).join("/");
  const foreign = expected.find((line) => !line.startsWith(`${VIOLATION_PREFIX}${doc}:`));
  if (foreign !== undefined) {
    return `foreign=${foreign}`;
  }
  const run = spawnSync(process.execPath, [CHECK_DOC_PATHS, doc], { encoding: "utf8" });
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
    console.log(failure === "" ? `DOC PATH CASE ${rule} OK` : `DOC PATH CASE ${rule} FAILED ${failure}`);
  }
  for (const name of extra) {
    console.log(`DOC PATH CASE ${name} FAILED extra`);
  }
  if (passed === total) {
    console.log(`DOC PATH CASES PASSED ${passed}/${total}`);
    return;
  }
  console.log(`DOC PATH CASES FAILED ${passed}/${total}`);
  process.exitCode = 1;
}

main();
