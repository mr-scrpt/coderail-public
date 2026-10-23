import * as fs from "node:fs";
import { builtinModules } from "node:module";
import * as path from "node:path";
import { expect, it } from "vitest";

const TEST_ROOT = path.resolve(import.meta.dirname, "..");
const APP_ROOT = path.resolve(TEST_ROOT, "..");
const SRC_ROOT = path.join(APP_ROOT, "src");
// Violation samples are separate trees with their own src/, their paths are legitimate.
const CASES_ROOT = path.join(TEST_ROOT, "architecture/cases");
const SPECIFIER = /\b(?:from|import)\s*\(?\s*["']([^"']+)["']/g;

interface Manifest {
  name: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

const MANIFEST = JSON.parse(fs.readFileSync(path.join(APP_ROOT, "package.json"), "utf8")) as Manifest;
// Names a test may write: packages from the app package.json, Node, and the app itself via the alias.
const KNOWN_PACKAGES = new Set([
  MANIFEST.name,
  ...Object.keys(MANIFEST.dependencies ?? {}),
  ...Object.keys(MANIFEST.devDependencies ?? {}),
]);

const specifiersOf = (source: string): string[] => [...source.matchAll(SPECIFIER)].map((match) => match[1]);

// A package name in the specifier: @scope/name or name.
function packageName(specifier: string): string {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

// Relative paths that lead from a file into the app src: tests take src via the alias @apps/<app>/….
export function relativeSrcImports(file: string, source: string): string[] {
  return specifiersOf(source).filter((specifier) => {
    if (!/^\.{1,2}(\/|$)/.test(specifier)) return false;
    const target = path.resolve(path.dirname(file), specifier);
    return target === SRC_ROOT || target.startsWith(`${SRC_ROOT}${path.sep}`);
  });
}

// Specifiers that are neither among the app packages nor among the Node modules: a foreign alias (@library/…, #src/…, @apps/<other>/…).
export function unknownAliasImports(source: string): string[] {
  return specifiersOf(source).filter((specifier) => {
    if (specifier.startsWith(".") || specifier.startsWith("node:")) return false;
    return !builtinModules.includes(packageName(specifier)) && !KNOWN_PACKAGES.has(packageName(specifier));
  });
}

function testFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    // Violation samples are in the detector test itself and in cases/: their specifiers are deliberately wrong.
    if (full === CASES_ROOT || full === import.meta.filename) return [];
    return entry.isDirectory() ? testFiles(full) : entry.name.endsWith(".ts") ? [full] : [];
  });
}

function offenders(find: (file: string, source: string) => string[]): string[] {
  const files = testFiles(TEST_ROOT);
  expect(files.length).toBeGreaterThan(0);
  return files.flatMap((file) =>
    find(file, fs.readFileSync(file, "utf8")).map((specifier) => `${path.relative(TEST_ROOT, file)}: ${specifier}`),
  );
}

// A detector that stays silent on a violation is a failure of the check itself, not a success.
it("detector sees ../ in src", () => {
  const file = path.join(TEST_ROOT, "unit/modules/book/domain/book.entity.test.ts");
  const sample = 'import { Book } from "../../../../../src/modules/book/domain/book.entity";\nimport { x } from "./y";';
  expect(relativeSrcImports(file, sample)).toEqual(["../../../../../src/modules/book/domain/book.entity"]);
  expect(relativeSrcImports(file, 'import { y } from "@apps/library/modules/book/domain/book.entity";')).toEqual([]);
});

it("detector sees a foreign alias", () => {
  const sample = [
    'import { a } from "@library/modules/book/domain/book.entity";',
    'import { b } from "#src/modules/book/domain/book.entity";',
    'import { c } from "@apps/notification/modules/x";',
    'import { d } from "@apps/library/modules/book/domain/book.entity";',
    'import { e } from "@packages/core";',
    'import { f } from "node:fs";',
    'import { g } from "vitest";',
  ].join("\n");
  expect(unknownAliasImports(sample)).toEqual([
    "@library/modules/book/domain/book.entity",
    "#src/modules/book/domain/book.entity",
    "@apps/notification/modules/x",
  ]);
});

it("test/ files take src by the alias @apps/<app>/…, not via ../", () => {
  expect(offenders(relativeSrcImports)).toEqual([]);
});

it("test/ files take only @packages/*, @apps/<own> and the app packages", () => {
  expect(offenders((_file, source) => unknownAliasImports(source))).toEqual([]);
});
