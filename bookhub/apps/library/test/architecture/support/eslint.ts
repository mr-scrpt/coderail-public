import { createProjectGraphAsync } from "@nx/devkit";
import { ESLint } from "eslint";
import * as fs from "node:fs";
import * as path from "node:path";
import { expect } from "vitest";

export const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");
const CASES_ROOT = path.resolve(import.meta.dirname, "../cases");

export type CaseLevel = "layers" | "workspace" | "docs";

export interface Violation {
  // The file path relative to the sample directory.
  file: string;
  line: number;
  ruleId: string;
  // The start of the first line of the message.
  message: string;
}

export function violation(file: string, line: number, ruleId: string, message: string): Violation {
  return { file, line, ruleId, message };
}

// The Nx rule takes the workspace root from process.cwd(), not from the cwd option of ESLint (L002), so
// the linter runs from the bookhub root computed from this file, not from the launch directory.
export function enterWorkspace(): void {
  process.chdir(WORKSPACE_ROOT);
}

// The project graph is rebuilt rather than taken from the .nx cache: without a graph the Nx rule silently skips the file.
export async function buildProjectGraph(): Promise<void> {
  await createProjectGraphAsync({ exitOnError: false });
}

export function caseNames(level: CaseLevel): string[] {
  return fs
    .readdirSync(path.join(CASES_ROOT, level), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function caseFiles(dir: string): string[] {
  return fs
    .readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .map((file) => file.split(path.sep).join("/"))
    .sort();
}

function violationsOf(results: ESLint.LintResult[], fileOf: (result: ESLint.LintResult) => string): Violation[] {
  return results.flatMap((result) =>
    result.messages.map((message) =>
      violation(fileOf(result), message.line, message.ruleId ?? "none", message.message.split("\n")[0]),
    ),
  );
}

// The files of a layers sample are linted at their real paths: the element patterns match the real src.
export async function lintLayerCase(eslint: ESLint, name: string): Promise<Violation[]> {
  const dir = path.join(CASES_ROOT, "layers", name);
  const files = caseFiles(dir).map((file) => path.join(dir, file));
  expect(files, `sample ${name} without files`).not.toEqual([]);
  const results = await eslint.lintFiles(files);
  return violationsOf(results, (result) => path.relative(dir, result.filePath).split(path.sep).join("/"));
}

// The files of a workspace sample are linted as text at workspace paths: this is how the Nx rule sees them.
export async function lintWorkspaceCase(eslint: ESLint, name: string): Promise<Violation[]> {
  const dir = path.join(CASES_ROOT, "workspace", name);
  const files = caseFiles(dir);
  expect(files, `sample ${name} without files`).not.toEqual([]);
  const found: Violation[] = [];
  for (const file of files) {
    const text = fs.readFileSync(path.join(dir, file), "utf8");
    const results = await eslint.lintText(text, { filePath: path.join(WORKSPACE_ROOT, file) });
    found.push(...violationsOf(results, () => file));
  }
  return found;
}

function keyOf(item: Violation): string {
  return `${item.file}:${String(item.line).padStart(6, "0")} ${item.ruleId}`;
}

function sorted(items: Violation[]): Violation[] {
  return [...items].sort((left, right) => (keyOf(left) < keyOf(right) ? -1 : keyOf(left) > keyOf(right) ? 1 : 0));
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Zero violations where they are expected is a failure, not a silent success (lesson from the S01 acceptance).
export function expectViolations(got: Violation[], expected: Violation[]): void {
  expect(got.length, "the sample produced no violations at all").toBeGreaterThan(0);
  expect(sorted(got)).toEqual(
    sorted(expected).map((item) => ({ ...item, message: expect.stringMatching(new RegExp(`^${escapeRegExp(item.message)}`)) })),
  );
}
