import * as fs from "node:fs";
import * as path from "node:path";
import { expect, it } from "vitest";

const TEST_ROOT = path.resolve(import.meta.dirname, "..");
const SRC_ROOT = path.resolve(TEST_ROOT, "../src");
// Violation samples are separate trees with their own src/, so their relative paths are legal.
const CASES_ROOT = path.join(TEST_ROOT, "architecture/cases");
const SPECIFIER = /\b(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']*)["']/g;

// Relative paths that lead from a file into the src of the app: tests take src by the @library/* alias.
export function relativeSrcImports(file: string, source: string): string[] {
  return [...source.matchAll(SPECIFIER)]
    .map((match) => match[1])
    .filter((specifier) => {
      const target = path.resolve(path.dirname(file), specifier);
      return target === SRC_ROOT || target.startsWith(`${SRC_ROOT}${path.sep}`);
    });
}

function testFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (full === CASES_ROOT) return [];
    return entry.isDirectory() ? testFiles(full) : entry.name.endsWith(".ts") ? [full] : [];
  });
}

// A detector that stays silent on a violation is a failure of the check itself, not a success.
it("detector sees ../ in src", () => {
  const file = path.join(TEST_ROOT, "unit/modules/book/domain/book.entity.test.ts");
  const sample = 'import { Book } from "../../../../../src/modules/book/domain/book.entity";\nimport { x } from "./y";';
  expect(relativeSrcImports(file, sample)).toEqual(["../../../../../src/modules/book/domain/book.entity"]);
  expect(relativeSrcImports(file, 'import { y } from "@library/modules/book/domain/book.entity";')).toEqual([]);
});

it("test/ files take src by the @library/* alias, not via ../", () => {
  const files = testFiles(TEST_ROOT);
  expect(files.length).toBeGreaterThan(0);
  const found = files.flatMap((file) =>
    relativeSrcImports(file, fs.readFileSync(file, "utf8")).map(
      (specifier) => `${path.relative(TEST_ROOT, file)}: ${specifier}`,
    ),
  );
  expect(found).toEqual([]);
});
