import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

const RULES = ["stale", "unclosed", "unknown", "kind-missing"];

const REPO_ROOT = path.resolve(__dirname, "../../../../..");
const CASES_ROOT = path.resolve(__dirname, "../../test/readme-cases");
const README_BLOCKS = path.join(__dirname, "readme-blocks.js");
const README_FILE = "README.md";
const EXPECTED_FILE = "expected.txt";
const VIOLATION_PREFIXES = ["README BLOCK ", "README KIND "];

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

function violation(line: string): boolean {
  return VIOLATION_PREFIXES.some((prefix) => line.startsWith(prefix));
}

function runCase(rule: string): string {
  const dir = path.join(CASES_ROOT, rule);
  const readmePath = path.join(dir, README_FILE);
  const expectedPath = path.join(dir, EXPECTED_FILE);
  if (!fs.existsSync(readmePath) || !fs.existsSync(expectedPath)) {
    return "missing";
  }
  const expected = linesOf(fs.readFileSync(expectedPath, "utf8"));
  if (expected.length === 0) {
    return "missing";
  }
  const readme = path.relative(REPO_ROOT, readmePath).split(path.sep).join("/");
  const foreign = expected.find((line) => !violation(line) || !line.includes(` ${readme}`));
  if (foreign !== undefined) {
    return `foreign=${foreign}`;
  }
  const before = fs.readFileSync(readmePath, "utf8");
  const run = spawnSync(process.execPath, [README_BLOCKS, readme], { encoding: "utf8" });
  if (fs.readFileSync(readmePath, "utf8") !== before) {
    return "changed";
  }
  const got = linesOf(run.stdout ?? "").filter(violation);
  if (run.status === 1 && sameLines(expected, got)) {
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
    console.log(failure === "" ? `README CASE ${rule} OK` : `README CASE ${rule} FAILED ${failure}`);
  }
  for (const name of extra) {
    console.log(`README CASE ${name} FAILED extra`);
  }
  if (passed === total) {
    console.log(`README CASES PASSED ${passed}/${total}`);
    return;
  }
  console.log(`README CASES FAILED ${passed}/${total}`);
  process.exitCode = 1;
}

main();
