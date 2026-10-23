import { ESLint } from "eslint";
import * as fs from "node:fs";
import * as path from "node:path";

const RULES = [
  "core-transport-http",
  "core-persistence-memory",
  "persistence-memory-transport-http",
  "transport-http-persistence-memory",
  "package-library",
  "package-identity",
];

const WORKSPACE_ROOT = path.resolve(__dirname, "../../../..");
const CASES_ROOT = path.resolve(__dirname, "../../test/boundary-cases");
const EXPECTED_FILE = "expected.txt";
const RULE_ID = "@nx/enforce-module-boundaries";
const VIOLATION_PREFIX = "BOUNDARY VIOLATION ";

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

function caseFiles(dir: string): string[] {
  return fs
    .readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .map((file) => file.split(path.sep).join("/"))
    .sort();
}

function specifierAt(text: string, line: number): string {
  const source = text.split("\n")[line - 1] ?? "";
  return /["']([^"']+)["']/.exec(source)?.[1] ?? "?";
}

async function runCase(eslint: ESLint, rule: string): Promise<string> {
  const dir = path.join(CASES_ROOT, rule);
  const expectedPath = path.join(dir, EXPECTED_FILE);
  if (!fs.existsSync(dir) || !fs.existsSync(expectedPath)) {
    return "missing";
  }
  const expected = linesOf(fs.readFileSync(expectedPath, "utf8"));
  if (expected.length === 0) {
    return "missing";
  }
  const foreign = expected.find(
    (line) => !line.startsWith(VIOLATION_PREFIX) || !line.includes(` (${RULE_ID}) `),
  );
  if (foreign !== undefined) {
    return `foreign=${foreign}`;
  }
  const got: string[] = [];
  for (const file of caseFiles(dir)) {
    const text = fs.readFileSync(path.join(dir, file), "utf8");
    const results = await eslint.lintText(text, { filePath: path.join(WORKSPACE_ROOT, file) });
    for (const message of results.flatMap((result) => result.messages)) {
      const firstLine = message.message.split("\n")[0];
      if (message.ruleId !== RULE_ID) {
        return `rule=${message.ruleId ?? "none"} file=${file} message=${firstLine}`;
      }
      got.push(
        `${VIOLATION_PREFIX}${file}:${message.line} -> ${specifierAt(text, message.line)} (${message.ruleId}) ${firstLine}`,
      );
    }
  }
  if (got.length > 0 && sameLines(expected, got)) {
    return "";
  }
  return `expected=${[...expected].sort().join(" | ")} got=${[...got].sort().join(" | ")}`;
}

async function main(): Promise<void> {
  const present = fs.existsSync(CASES_ROOT)
    ? fs
        .readdirSync(CASES_ROOT, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];
  const extra = present.filter((name) => !RULES.includes(name)).sort();
  const total = RULES.length + extra.length;
  process.chdir(WORKSPACE_ROOT);
  const eslint = new ESLint({ cwd: WORKSPACE_ROOT });
  let passed = 0;
  for (const rule of RULES) {
    const failure = await runCase(eslint, rule);
    passed += failure === "" ? 1 : 0;
    console.log(failure === "" ? `BOUNDARY CASE ${rule} OK` : `BOUNDARY CASE ${rule} FAILED ${failure}`);
  }
  for (const name of extra) {
    console.log(`BOUNDARY CASE ${name} FAILED extra`);
  }
  if (passed === total) {
    console.log(`BOUNDARY CASES PASSED ${passed}/${total}`);
    return;
  }
  console.log(`BOUNDARY CASES FAILED ${passed}/${total}`);
  process.exitCode = 1;
}

void main();
