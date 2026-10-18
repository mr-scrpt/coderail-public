"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "aa8205f";

if (process.argv.length > 2) {
  console.error("CHECK FAULT usage: node check-code.cjs (no arguments)");
  process.exit(1);
}

const faults = [];

function fault(item, message) {
  faults.push(item);
  console.log("CHECK FAULT (" + item + ") " + message);
}

function git(args) {
  return spawnSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function lines(text) {
  return text.split("\n").filter((line) => line !== "");
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function read(rel) {
  return exists(rel) ? fs.readFileSync(path.join(ROOT, rel), "utf8") : "";
}

// Base text of a file; null when git cannot show it (that is a fault of the item that asked).
function baseText(rel) {
  const result = git(["show", BASE + ":" + rel]);
  return result.status === 0 ? result.stdout : null;
}

function walkFiles(relDir, filter) {
  const out = [];
  const abs = path.join(ROOT, relDir);
  if (!fs.existsSync(abs)) return out;
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name === "dist") continue;
        walk(full);
      } else {
        const rel = path.relative(ROOT, full).split(path.sep).join("/");
        if (!filter || filter(rel)) out.push(rel);
      }
    }
  };
  walk(abs);
  return out.sort();
}

function countOf(text, needle) {
  return needle === "" ? 0 : text.split(needle).length - 1;
}

// Applies the edits in order. A replace edit needs its `old` text exactly once in the current text;
// an insert edit needs exactly one whole line equal to its anchor and puts `line` right after it.
// Returns the new text, or { error } when an edit does not meet its condition.
function applyEdits(text, edits) {
  let current = text;
  for (const edit of edits) {
    if (edit.type === "replace") {
      if (countOf(current, edit.old) !== 1) return { error: edit.id + ": text to replace is not met exactly once" };
      current = current.replace(edit.old, () => edit.next);
    } else {
      const all = current.split("\n");
      const hits = all.reduce((acc, line, index) => (line === edit.anchor ? acc.concat(index) : acc), []);
      if (hits.length !== 1) return { error: edit.id + ": anchor line is met " + hits.length + " times, expected once" };
      all.splice(hits[0] + 1, 0, edit.line);
      current = all.join("\n");
    }
  }
  return current;
}

// The base of `rel` plus the edits must equal the current file byte for byte.
function compareDoc(item, rel, edits) {
  const base = baseText(rel);
  if (base === null) {
    fault(item, rel + ": cannot read the base text from " + BASE);
    return;
  }
  const expected = applyEdits(base, edits);
  if (typeof expected !== "string") {
    fault(item, rel + ": cannot build the expected text from " + BASE + " (" + expected.error + ")");
    return;
  }
  const actual = read(rel);
  if (actual === expected) return;
  const a = actual.split("\n");
  const e = expected.split("\n");
  let n = 0;
  while (n < a.length && n < e.length && a[n] === e[n]) n += 1;
  fault(item, rel + ": differs from " + BASE + " plus the decided edits; first differing line " + (n + 1));
}

function mustHave(item, rel, needle) {
  if (!read(rel).includes(needle)) fault(item, rel + ": does not contain " + JSON.stringify(needle));
}

function mustNotHave(item, rel, needle) {
  if (read(rel).includes(needle)) fault(item, rel + ": still contains " + JSON.stringify(needle));
}

// ---- (а) route constant files ----

const MODULES = [
  { m: "book", M: "BOOK" },
  { m: "loan", M: "LOAN" },
];

for (const { m, M } of MODULES) {
  const rel = "nest-library/src/modules/" + m + "/infrastructure/http/constants/" + m + ".constant-routes.ts";
  const expected = "export const " + M + "_ROUTES = {\n  collection: \"" + m + "s\",\n  item: \":id\",\n} as const;\n";
  if (!exists(rel)) fault("а", rel + ": missing");
  else if (read(rel) !== expected) fault("а", rel + ": differs from the decided text");
  const dir = "nest-library/src/modules/" + m + "/infrastructure/http/constants";
  const files = walkFiles(dir);
  if (files.length !== 1) fault("а", dir + ": " + files.length + " files (expected exactly 1)");
  const dtoRel = "nest-library/src/modules/" + m + "/infrastructure/http/dto/get-" + m + ".dto-request.ts";
  if (!lines(read(dtoRel)).includes("  id!: string;")) fault("а", dtoRel + ": no line '  id!: string;' (item template :id must match the field)");
}

// ---- (б) controllers take paths only from the constants ----

for (const { m, M } of MODULES) {
  const rel = "nest-library/src/modules/" + m + "/infrastructure/http/" + m + ".controller.ts";
  const classLine = "@Controller(\"" + m + "s\")";
  const itemLine = "  @Get(\":id\")";
  const anchor = "import type { " + M.charAt(0) + m.slice(1) + "DtoResponse, " + M.charAt(0) + m.slice(1) + "PageDtoResponse } from \"./dto/" + m + ".dto-response\";";
  const base = baseText(rel);
  if (base === null) {
    fault("б", rel + ": cannot read the base text from " + BASE);
    continue;
  }
  const baseLines = base.split("\n");
  if (baseLines.filter((line) => line === classLine).length !== 1) fault("б", rel + ": base does not have the class decorator " + classLine + " exactly once");
  if (baseLines.filter((line) => line === itemLine).length !== 1) fault("б", rel + ": base does not have the item decorator '" + itemLine + "' exactly once");
  if (baseLines.filter((line) => line === anchor).length !== 1) fault("б", rel + ": base does not have the response import anchor exactly once");
  const expected = applyEdits(base, [
    { id: "импорт " + M + "_ROUTES", type: "insert", anchor, line: "import { " + M + "_ROUTES } from \"./constants/" + m + ".constant-routes\";" },
    { id: "декоратор класса", type: "replace", old: classLine, next: "@Controller(" + M + "_ROUTES.collection)" },
    { id: "декоратор элемента", type: "replace", old: itemLine, next: "  @Get(" + M + "_ROUTES.item)" },
  ]);
  if (typeof expected !== "string") {
    fault("б", rel + ": cannot build the expected text (" + expected.error + ")");
  } else if (read(rel) !== expected) {
    const a = read(rel).split("\n");
    const e = expected.split("\n");
    let n = 0;
    while (n < a.length && n < e.length && a[n] === e[n]) n += 1;
    fault("б", rel + ": differs from " + BASE + " plus the three decided edits; first differing line " + (n + 1));
  }
}

const SRC_TS = walkFiles("nest-library/src", (rel) => rel.endsWith(".ts"));
const STRING_PATH = /@(Controller|Get|Post|Put|Patch|Delete)\(\s*["'`]/;
for (const rel of SRC_TS) {
  read(rel).split("\n").forEach((line, index) => {
    if (STRING_PATH.test(line)) fault("б", rel + ":" + (index + 1) + ": route decorator with a string path: " + line.trim());
  });
}

// ---- (в) counts of files ----

if (SRC_TS.length !== 92) fault("в", "files .ts under nest-library/src: " + SRC_TS.length + " (expected 92)");
const TEST_TS = walkFiles("nest-library/test", (rel) => rel.endsWith(".ts"));
if (SRC_TS.length + TEST_TS.length !== 94) fault("в", "files .ts under nest-library/src and nest-library/test: " + (SRC_TS.length + TEST_TS.length) + " (expected 94)");

// ---- (г) docs/architecture.md ----

const ARCHITECTURE = "docs/architecture.md";
compareDoc("г", ARCHITECTURE, [
  { id: "А1", type: "replace", old: "двадцать шесть видов, 90 файлов в `src/` (92 с прогоном и проверкой импортов)", next: "двадцать семь видов, 92 файла в `src/` (94 с прогоном и проверкой импортов)" },
  { id: "А2", type: "insert", anchor: "      mappers/         *.mapper-request.ts  *.mapper-response.ts", line: "      constants/       *.constant-routes.ts" },
  { id: "А3", type: "replace", old: "useFactory: (books: BookQueries): BookApi => books", next: "useFactory: (bookQueries: BookQueries): BookApi => bookQueries" },
  { id: "А4", type: "replace", old: "Двадцать шесть видов.", next: "Двадцать семь видов." },
  { id: "А5", type: "insert", anchor: "| `*.controller.ts` | только импорты и один класс |", line: "| `*.constant-routes.ts` | пути маршрутов модуля — корень коллекции и шаблон элемента, `as const`; контроллер берёт пути только отсюда, строковых путей в декораторах нет (решение 2026-10-16) |" },
]);
mustHave("г", ARCHITECTURE, "двадцать семь видов");
mustHave("г", ARCHITECTURE, "92 файла в `src/`");
mustHave("г", ARCHITECTURE, "Двадцать семь видов.");
if (!lines(read(ARCHITECTURE)).includes("      constants/       *.constant-routes.ts")) fault("г", ARCHITECTURE + ": no tree line '      constants/       *.constant-routes.ts'");
if (!read(ARCHITECTURE).split("\n").some((line) => line.startsWith("| `*.constant-routes.ts` |"))) fault("г", ARCHITECTURE + ": no table row starting with '| `*.constant-routes.ts` |'");
mustHave("г", ARCHITECTURE, "(bookQueries: BookQueries): BookApi => bookQueries");
mustNotHave("г", ARCHITECTURE, "(books: BookQueries)");
mustNotHave("г", ARCHITECTURE, "двадцать шесть видов");
mustNotHave("г", ARCHITECTURE, "Двадцать шесть видов");

// ---- (д) nest-library/README.md ----

const README = "nest-library/README.md";
const CATALOG_ROW_HEAD = "| `*.constant-routes.ts` | `infrastructure` |";
compareDoc("д", README, [
  { id: "Р1", type: "replace", old: "`mappers/` (мапперы провода); `infrastructure/persistence/`", next: "`mappers/` (мапперы провода), `constants/` (пути маршрутов); `infrastructure/persistence/`" },
  { id: "Р2", type: "replace", old: "## Каталог двадцати шести видов файлов", next: "## Каталог двадцати семи видов файлов" },
  { id: "Р3", type: "insert", anchor: "| `*.controller.ts` | `infrastructure` | импорты и один класс; тело маршрута в одну строку через реплаер | `nest-library/src/modules/book/infrastructure/http/book.controller.ts`, `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` |", line: "| `*.constant-routes.ts` | `infrastructure` | пути маршрутов модуля: корень коллекции и шаблон элемента, `as const`; контроллер берёт пути только отсюда | `nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts`, `nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts` |" },
  { id: "Р4", type: "replace", old: "`controller` 2, `api` 1", next: "`controller` 2, `constant-routes` 2, `api` 1" },
  { id: "Р5", type: "replace", old: "Итого 64 файла видов.", next: "Итого 66 файлов видов." },
  { id: "Р6", type: "replace", old: "Итог: 64 файла видов + 26 вне каталога = 90 в `src/`", next: "Итог: 66 файлов видов + 26 вне каталога = 92 в `src/`" },
  { id: "Р7", type: "replace", old: "— 92 файла `.ts` в проекте.", next: "— 94 файла `.ts` в проекте." },
]);
mustHave("д", README, "двадцати семи видов");
mustHave("д", README, "`constants/` (пути маршрутов)");
{
  const row = read(README).split("\n").find((line) => line.startsWith(CATALOG_ROW_HEAD));
  if (!row) fault("д", README + ": no catalog row starting with '" + CATALOG_ROW_HEAD + "'");
  else {
    if (!row.includes("nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts")) fault("д", README + ": catalog row has no book member");
    if (!row.includes("nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts")) fault("д", README + ": catalog row has no loan member");
  }
}
mustHave("д", README, "`constant-routes` 2");
mustHave("д", README, "Итого 66 файлов видов");
mustHave("д", README, "66 файлов видов + 26 вне каталога = 92");
mustHave("д", README, "94 файла `.ts` в проекте");
mustNotHave("д", README, "двадцати шести видов");
mustNotHave("д", README, "Итого 64");
mustNotHave("д", README, "= 90 в");

// ---- (е) .claude/skills/symmetry/examples.md ----

const EXAMPLES = ".claude/skills/symmetry/examples.md";
compareDoc("е", EXAMPLES, [
  { id: "П1", type: "replace", old: "контексты шагов в своём виде `*.context.ts`).", next: "контексты шагов в своём виде `*.context.ts`) и после квика `261018-l9w` (2026-10-18: пути маршрутов в своём виде `*.constant-routes.ts`)." },
]);
mustHave("е", EXAMPLES, "*.constant-routes.ts");

// ---- (ж) borders ----

{
  const QUICK = ".planning/quick/261018-l9w-puti-marshrutov-v-svoem-vide-constant-ro";
  const AREA = ["nest-library", "docs", "CLAUDE.md", ".claude/CLAUDE.md", ".claude/skills", QUICK];
  const REQUIRED = [
    ".claude/skills/symmetry/examples.md",
    QUICK + "/261018-l9w-PLAN.md",
    QUICK + "/check-code.cjs",
    "docs/architecture.md",
    "nest-library/README.md",
    "nest-library/src/modules/book/infrastructure/http/book.controller.ts",
    "nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts",
    "nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts",
    "nest-library/src/modules/loan/infrastructure/http/loan.controller.ts",
  ];
  const ALLOWED_EXTRA = [QUICK + "/261018-l9w-SUMMARY.md", QUICK + "/261018-l9w-VERIFICATION.md"];
  const diff = git(["diff", "--name-only", BASE, "--", ...AREA]);
  const untracked = git(["ls-files", "--others", "--exclude-standard", "--", ...AREA]);
  if (diff.status !== 0 || untracked.status !== 0) {
    fault("ж", "git diff or git ls-files failed");
  } else {
    const changed = [...new Set([...lines(diff.stdout), ...lines(untracked.stdout)])].sort();
    const missing = REQUIRED.filter((p) => !changed.includes(p));
    const extra = changed.filter((p) => !REQUIRED.includes(p) && !ALLOWED_EXTRA.includes(p));
    if (missing.length > 0 || extra.length > 0) {
      fault("ж", "changed paths against " + BASE + ": " + changed.length + "; missing " + JSON.stringify(missing) + ", extra " + JSON.stringify(extra));
    }
  }
  const untouched = git([
    "diff",
    "--quiet",
    BASE,
    "--",
    "nest-library/test",
    "nest-library/package.json",
    "nest-library/package-lock.json",
    "docs/wire-contract.md",
    "CLAUDE.md",
    ".claude/CLAUDE.md",
    ".claude/skills/strict-gsd",
    ".claude/skills/symmetry/SKILL.md",
    ".planning/ROADMAP.md",
    ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md",
    ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md",
  ]);
  if (untouched.status !== 0) fault("ж", "a protected path differs from " + BASE + " (nest-library/test, package files, wire-contract.md, CLAUDE.md files, skills strict-gsd or symmetry/SKILL.md, ROADMAP.md, 06-REVIEW.md, 06-REVIEW-DISPOSITION.md)");
}

if (faults.length === 0) {
  console.log("CHECK PASSED");
  process.exit(0);
}
process.exit(1);
