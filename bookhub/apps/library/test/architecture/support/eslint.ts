import { createProjectGraphAsync } from "@nx/devkit";
import { ESLint } from "eslint";
import * as fs from "node:fs";
import * as path from "node:path";
import { expect } from "vitest";

export const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");
const CASES_ROOT = path.resolve(import.meta.dirname, "../cases");

export type CaseLevel = "layers" | "workspace" | "docs" | "comments";

const CODE_FILE = /\.(ts|mts|mjs)$/;

export interface Violation {
  file: string;
  line: number;
  ruleId: string;
  message: string;
}

export function violation(file: string, line: number, ruleId: string, message: string): Violation {
  return { file, line, ruleId, message };
}

export function enterWorkspace(): void {
  process.chdir(WORKSPACE_ROOT);
}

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
    .filter((file) => CODE_FILE.test(file))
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

async function lintCaseOnOwnPaths(eslint: ESLint, level: CaseLevel, name: string): Promise<Violation[]> {
  const dir = path.join(CASES_ROOT, level, name);
  const files = caseFiles(dir).map((file) => path.join(dir, file));
  expect(files, `sample ${name} without files`).not.toEqual([]);
  const results = await eslint.lintFiles(files);
  return violationsOf(results, (result) => path.relative(dir, result.filePath).split(path.sep).join("/"));
}

export async function lintLayerCase(eslint: ESLint, name: string): Promise<Violation[]> {
  return lintCaseOnOwnPaths(eslint, "layers", name);
}

export async function lintCommentCase(eslint: ESLint, name: string): Promise<Violation[]> {
  return lintCaseOnOwnPaths(eslint, "comments", name);
}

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

export function expectViolations(got: Violation[], expected: Violation[]): void {
  expect(got.length, "the sample produced no violations at all").toBeGreaterThan(0);
  expect(sorted(got)).toEqual(
    sorted(expected).map((item) => ({ ...item, message: expect.stringMatching(new RegExp(`^${escapeRegExp(item.message)}`)) })),
  );
}
