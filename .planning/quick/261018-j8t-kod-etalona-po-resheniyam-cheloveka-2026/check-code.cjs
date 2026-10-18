"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "cb70c87";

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

function lineCount(text, needle) {
  return text.split("\n").filter((line) => line.includes(needle)).length;
}

// Replaces `old` with `next` in `text`; null when `old` is not met exactly once.
function replaceOnce(text, old, next) {
  if (countOf(text, old) !== 1) return null;
  return text.replace(old, () => next);
}

// Base text of `rel` with the given [old, next] replacements; null when the base or a replacement fails.
function baseWith(rel, replacements) {
  let text = baseText(rel);
  if (text === null) return null;
  for (const [old, next] of replacements) {
    text = replaceOnce(text, old, next);
    if (text === null) return null;
  }
  return text;
}

function expectSame(item, rel, expected, what) {
  if (expected === null) {
    fault(item, rel + ": cannot build the expected text from " + BASE + " (" + what + ")");
    return;
  }
  const actual = read(rel);
  if (actual !== expected) fault(item, rel + ": differs from " + BASE + " beyond the decided change (" + what + ")");
}

// ---- texts of the decision ----

const PIPELINE = "nest-library/src/shared/kernel/pipeline.ts";
const NORMALIZATION = "nest-library/src/shared/kernel/text-normalization.ts";
const BOOK_NORMALIZER = "nest-library/src/modules/book/domain/book.normalizer.ts";
const LOAN_NORMALIZER = "nest-library/src/modules/loan/domain/loan.normalizer.ts";
const MEMORY_READ = "nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts";
const SMOKE = "nest-library/test/smoke.ts";
const README = "nest-library/README.md";
const ARCHITECTURE = "docs/architecture.md";
const WIRE = "docs/wire-contract.md";

const NORMALIZATION_TEXT = [
  "export function normalizeText(value: string): string {",
  "  return value.trim();",
  "}",
  "",
  "export function normalizeUuid(value: string): string {",
  "  return normalizeText(value).toLowerCase();",
  "}",
  "",
].join("\n");

const BOOK_NORMALIZER_TEXT = [
  'import { normalizeText, normalizeUuid } from "../../../shared/kernel/text-normalization";',
  "",
  "export const bookNormalizer = {",
  "  id: normalizeUuid,",
  "  title: normalizeText,",
  "  author: normalizeText,",
  "};",
  "",
].join("\n");

const LOAN_NORMALIZER_TEXT = [
  'import { normalizeText, normalizeUuid } from "../../../shared/kernel/text-normalization";',
  "",
  "export const loanNormalizer = {",
  "  id: normalizeUuid,",
  "  bookId: normalizeUuid,",
  "  memberId: normalizeText,",
  "};",
  "",
].join("\n");

const SKIP_GUARD = [
  "  if (!Number.isSafeInteger(page.skip) || page.skip < 0) {",
  '    return refusePage("skip", FIELD_REASONS.VALUE_NOT_ALLOWED, "skip must be a non-negative integer");',
  "  }",
  "",
].join("\n");

const SMOKE_BLOCK = [
  "",
  "  const upperBookId = await send<BookBody>(baseUrl, `/books/${dune?.id?.toUpperCase()}`);",
  "  check(",
  '    "GET /books/:id upper-case id 200",',
  "    upperBookId.status === 200 && upperBookId.body.id === dune?.id && upperBookId.body.title === dune?.title,",
  "    `expected=200 with the same book for the upper-case id got=${upperBookId.status} ${JSON.stringify(upperBookId.body)}`,",
  "  );",
  "",
  "  const upperLoanId = await send<LoanBody>(baseUrl, `/loans/${loanReply.body.id?.toUpperCase()}`);",
  "  check(",
  '    "GET /loans/:id upper-case id 200",',
  "    upperLoanId.status === 200 &&",
  "      upperLoanId.body.id === loanReply.body.id &&",
  "      upperLoanId.body.bookId === dune?.id &&",
  '      upperLoanId.body.memberId === "member-1",',
  "    `expected=200 with the same loan for the upper-case id got=${upperLoanId.status} ${JSON.stringify(upperLoanId.body)}`,",
  "  );",
  "",
].join("\n");

const SMOKE_ANCHOR = [
  "    `expected=200 with the same loan for the padded id got=${paddedLoanId.status} ${JSON.stringify(paddedLoanId.body)}`,",
  "  );",
  "}",
  "",
].join("\n");

const R17 =
  "- **Поле зависимости — порт, обработчик, служба, пришедшие через конструктор, — и параметр конструктора или фабрики, через который зависимость приходит, называются именем своего типа с маленькой буквы** (`loanRepository: LoanRepository`, `createLoanCommandHandler: CreateLoanCommandHandler`, `memoryStore: MemoryStore`, `useFactory: (bookQueries: BookQueries)`); внутреннее состояние и функции под правило не подпадают (решение 2026-10-16; расширено на параметры решением 2026-10-18). Образцы: eshop `src/Ordering.API/Application/Commands/CreateOrderCommandHandler.cs:9-13` (`_orderRepository: IOrderRepository`, `_identityService: IIdentityService`, `_mediator: IMediator`); nomulus `core/src/main/java/google/registry/flows/domain/DomainCreateFlow.java:215-226` (`extensionManager: ExtensionManager`, `historyBuilder: DomainHistory.Builder`).";

const R13 = "- машинерия страницы — `PAGE_SIZE_OUT_OF_BOUNDS`, `PAGE_TOKEN_INVALID`, `VALUE_NOT_ALLOWED` (`VALUE_NOT_ALLOWED` — поле `skip`).";

// ---- (а) единственный вход в конвейер ----

{
  const text = read(PIPELINE);
  const exports = text.split("\n").filter((line) => line.startsWith("export"));
  if (exports.length !== 1 || exports[0] !== "export class Pipeline {") {
    fault("а", PIPELINE + ": lines starting with export must be exactly [export class Pipeline {], got " + JSON.stringify(exports));
  }
  expectSame(
    "а",
    PIPELINE,
    baseWith(PIPELINE, [
      ["export class PipelineStart<In> {", "class PipelineStart<In> {"],
      ["export class PipelineNormalized<In> {", "class PipelineNormalized<In> {"],
      ["export class PipelineSteps<In, Cur> {", "class PipelineSteps<In, Cur> {"],
      ["export class PipelineEnd<In, Out> {", "class PipelineEnd<In, Out> {"],
    ]),
    "four state classes lose export, nothing else",
  );
}

// ---- (б) имена параметров зависимости по типу ----

{
  const srcFiles = walkFiles("nest-library/src", (rel) => rel.endsWith(".ts"));
  let storeOld = 0;
  let booksQueries = 0;
  let booksApi = 0;
  let memoryStore = 0;
  for (const rel of srcFiles) {
    const text = read(rel);
    storeOld += lineCount(text, "store: MemoryStore");
    booksQueries += lineCount(text, "(books: BookQueries)");
    booksApi += lineCount(text, "(books: BookApi)");
    memoryStore += lineCount(text, "memoryStore: MemoryStore");
  }
  if (storeOld !== 0) fault("б", "lines with the old parameter name 'store: MemoryStore' in nest-library/src: " + storeOld + " (expected 0)");
  if (booksQueries !== 0) fault("б", "lines with '(books: BookQueries)' in nest-library/src: " + booksQueries + " (expected 0)");
  if (booksApi !== 0) fault("б", "lines with '(books: BookApi)' in nest-library/src: " + booksApi + " (expected 0)");
  if (memoryStore !== 4) fault("б", "lines with 'memoryStore: MemoryStore' in nest-library/src: " + memoryStore + " (expected 4)");

  const adapters = [
    ["nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts", "MemoryBookRecord", "MEMORY_BOOK_TABLE"],
    ["nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts", "MemoryBookRecord", "MEMORY_BOOK_TABLE"],
    ["nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts", "MemoryLoanRecord", "MEMORY_LOAN_TABLE"],
    ["nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts", "MemoryLoanRecord", "MEMORY_LOAN_TABLE"],
  ];
  for (const [rel, record, table] of adapters) {
    expectSame(
      "б",
      rel,
      baseWith(rel, [
        ["  constructor(@Inject(MEMORY_STORE) store: MemoryStore) {", "  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {"],
        ["    this.table = store.table<" + record + ">(" + table + ");", "    this.table = memoryStore.table<" + record + ">(" + table + ");"],
      ]),
      "constructor parameter memoryStore, two lines",
    );
  }
  expectSame(
    "б",
    "nest-library/src/modules/book/book.module.ts",
    baseWith("nest-library/src/modules/book/book.module.ts", [
      [
        "    { provide: BOOK_API, useFactory: (books: BookQueries): BookApi => books, inject: [BOOK_QUERIES] },",
        "    { provide: BOOK_API, useFactory: (bookQueries: BookQueries): BookApi => bookQueries, inject: [BOOK_QUERIES] },",
      ],
    ]),
    "factory parameter bookQueries, one line",
  );
  expectSame(
    "б",
    "nest-library/src/app.module.ts",
    baseWith("nest-library/src/app.module.ts", [
      [
        "        { provide: LOAN_BOOK_QUERIES, useFactory: (books: BookApi): LoanBookQueries => books, inject: [BOOK_API] },",
        "        { provide: LOAN_BOOK_QUERIES, useFactory: (bookApi: BookApi): LoanBookQueries => bookApi, inject: [BOOK_API] },",
      ],
    ]),
    "factory parameter bookApi, one line",
  );
}

// ---- (в) нормализаторы ----

if (read(BOOK_NORMALIZER) !== BOOK_NORMALIZER_TEXT) fault("в", BOOK_NORMALIZER + ": differs from the decided text");
if (read(LOAN_NORMALIZER) !== LOAN_NORMALIZER_TEXT) fault("в", LOAN_NORMALIZER + ": differs from the decided text");

// ---- (е) примитивы ядра ----

{
  const text = read(NORMALIZATION);
  const exportCount = text.split("\n").filter((line) => line.startsWith("export")).length;
  if (exportCount !== 2) fault("е", NORMALIZATION + ": lines starting with export: " + exportCount + " (expected 2)");
  if (text !== NORMALIZATION_TEXT) fault("е", NORMALIZATION + ": differs from the decided text");
}

// ---- (г) сдвиг страницы, (д) примитивы по собранному коду ----

const build = spawnSync("npm", ["--prefix", "nest-library", "run", "build"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
if (build.status !== 0) {
  fault("г", "npm --prefix nest-library run build failed with code " + build.status + "; checks on the built code are skipped");
  fault("д", "built code is not available; check skipped");
} else {
  // (г)
  try {
    const mem = require(path.join(ROOT, "nest-library/dist/src/shared/infrastructure/persistence/memory/memory-read.js"));
    const identity = (x) => x;
    const data = [1, 2, 3];
    const refused = (label, page, field, reason, outer) => {
      const r = mem.readOffsetPage(data, page, identity);
      if (r.ok !== false) {
        fault("г", label + ": expected a refusal, got ok");
        return;
      }
      const e = r.error;
      const v = e.fieldViolations;
      if (e.code !== "VALIDATION_FAILED") fault("г", label + ": code " + e.code + " (expected VALIDATION_FAILED)");
      if (e.reason !== outer) fault("г", label + ": reason " + e.reason + " (expected " + outer + ")");
      if (!Array.isArray(v) || v.length !== 1 || v[0].field !== field || v[0].reason !== reason) {
        fault("г", label + ": violations " + JSON.stringify(v) + " (expected one on " + field + " with " + reason + ")");
      }
    };
    refused("skip -1", { pageSize: 1, pageToken: "", skip: -1 }, "skip", "VALUE_NOT_ALLOWED", "PAGE_REQUEST_INVALID");
    refused("skip 0.5", { pageSize: 1, pageToken: "", skip: 0.5 }, "skip", "VALUE_NOT_ALLOWED", "PAGE_REQUEST_INVALID");
    refused(
      "skip MAX_SAFE_INTEGER + 1",
      { pageSize: 1, pageToken: "", skip: Number.MAX_SAFE_INTEGER + 1 },
      "skip",
      "VALUE_NOT_ALLOWED",
      "PAGE_REQUEST_INVALID",
    );
    const good = mem.readOffsetPage(data, { pageSize: 1, pageToken: "", skip: 1 }, identity);
    if (good.ok !== true || JSON.stringify(good.value.items) !== "[2]" || good.value.totalSize !== 3) {
      fault("г", "skip 1: expected items [2] and totalSize 3, got " + JSON.stringify(good));
    }
    const sizeFirst = mem.readOffsetPage(data, { pageSize: 0, pageToken: "", skip: -1 }, identity);
    if (sizeFirst.ok !== false || !sizeFirst.error.fieldViolations || sizeFirst.error.fieldViolations[0].field !== "pageSize") {
      fault("г", "pageSize 0 with skip -1: expected a refusal on pageSize (size is checked before skip)");
    }
    const tokenFirst = mem.readOffsetPage(data, { pageSize: 1, pageToken: "bad", skip: -1 }, identity);
    if (tokenFirst.ok !== false || !tokenFirst.error.fieldViolations || tokenFirst.error.fieldViolations[0].field !== "pageToken") {
      fault("г", "pageToken bad with skip -1: expected a refusal on pageToken (token is checked before skip)");
    }
  } catch (error) {
    fault("г", "memory-read.js cannot be run: " + (error && error.message));
  }
  const baseRead = baseText(MEMORY_READ);
  const anchor = "  const offset = base + page.skip;";
  const expectedRead = baseRead === null ? null : replaceOnce(baseRead, anchor, SKIP_GUARD + anchor);
  expectSame("г", MEMORY_READ, expectedRead, "three lines of the skip guard before the offset line");

  // (д)
  try {
    const norm = require(path.join(ROOT, "nest-library/dist/src/shared/kernel/text-normalization.js"));
    if (norm.normalizeUuid("  AB-1 ") !== "ab-1") fault("д", 'normalizeUuid("  AB-1 ") is not "ab-1"');
    if (norm.normalizeText("  AB-1 ") !== "AB-1") fault("д", 'normalizeText("  AB-1 ") is not "AB-1"');
    const id = require("node:crypto").randomUUID();
    if (norm.normalizeUuid("  " + id.toUpperCase() + " ") !== id) fault("д", "normalizeUuid of an upper-case padded UUID is not the issued UUID");
  } catch (error) {
    fault("д", "text-normalization.js cannot be run: " + (error && error.message));
  }
}

// ---- (ж) прогон и документы ----

{
  const smokeBase = baseText(SMOKE);
  let expectedSmoke = smokeBase;
  if (expectedSmoke !== null) expectedSmoke = replaceOnce(expectedSmoke, "const TOTAL_CASES = 83;", "const TOTAL_CASES = 85;");
  if (expectedSmoke !== null) {
    expectedSmoke = replaceOnce(
      expectedSmoke,
      SMOKE_ANCHOR,
      SMOKE_ANCHOR.replace("}\n", SMOKE_BLOCK.replace(/^\n/, "\n") + "}\n"),
    );
  }
  expectSame("ж", SMOKE, expectedSmoke, "TOTAL_CASES 85 and two upper-case id cases");

  const readme = read(README);
  const readmeLines = readme.split("\n");
  const must = (item, label, text, needles) => {
    for (const needle of needles) if (!text.includes(needle)) fault(item, label + ": missing «" + needle + "»");
  };
  const mustNot = (item, label, text, needles) => {
    for (const needle of needles) if (text.includes(needle)) fault(item, label + ": must not contain «" + needle + "»");
  };
  for (const line of [
    "83. `GET /books/:id upper-case id 200`",
    "84. `GET /loans/:id upper-case id 200`",
    "85. `GET /books/:id storage failure 500`",
  ]) {
    if (!readmeLines.includes(line)) fault("ж", README + ": missing the line «" + line + "»");
  }
  if (readmeLines.includes("83. `GET /books/:id storage failure 500`")) {
    fault("ж", README + ": still has the old line «83. `GET /books/:id storage failure 500`»");
  }
  must("ж", README, readme, [
    "восемьдесят пять случаев подряд",
    "Восемьдесят пять случаев `npm run smoke`",
    "`SMOKE PASSED 85/85`",
    "`SMOKE FAILED <прошло>/85`",
    "случаи 83 и 84, по одному на модуль",
    "размер, токен и сдвиг страницы",
    "`normalizeUuid`: обрезка тем же `normalizeText`",
  ]);
  mustNot("ж", README, readme, ["83/83", "/83`", "восемьдесят три", "Восемьдесят три", "сегодня только обрезка"]);

  const architecture = read(ARCHITECTURE);
  must("ж", ARCHITECTURE, architecture, [
    "прогон 85/85",
    "решение 2026-10-18 по WR-01 и WR-02",
    "решение 2026-10-18 по WR-03",
    "решение 2026-10-18 по IN-02",
    "расширено на параметры решением 2026-10-18",
  ]);
  if (!architecture.split("\n").includes(R17)) fault("ж", ARCHITECTURE + ": missing the whole line of the parameter-name rule");
  mustNot("ж", ARCHITECTURE, architecture, ["83/83", "сегодня только обрезка", "сегодня у всех полей"]);

  const wire = read(WIRE);
  must("ж", WIRE, wire, ["решение 2026-10-18 по WR-02", "у идентификаторов ещё строчные буквы (`normalizeUuid`)"]);
  if (!wire.split("\n").includes(R13)) fault("ж", WIRE + ": missing the whole line of the page machinery stage");
}

// ---- (з) границы правки ----

{
  const EXPECTED = [
    "docs/architecture.md",
    "docs/wire-contract.md",
    "nest-library/README.md",
    "nest-library/src/app.module.ts",
    "nest-library/src/modules/book/book.module.ts",
    "nest-library/src/modules/book/domain/book.normalizer.ts",
    "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts",
    "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts",
    "nest-library/src/modules/loan/domain/loan.normalizer.ts",
    "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts",
    "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts",
    "nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts",
    "nest-library/src/shared/kernel/pipeline.ts",
    "nest-library/src/shared/kernel/text-normalization.ts",
    "nest-library/test/smoke.ts",
  ];
  const diff = git(["diff", "--name-only", BASE, "--", "nest-library", "docs"]);
  const untracked = git(["ls-files", "--others", "--exclude-standard", "--", "nest-library", "docs"]);
  if (diff.status !== 0 || untracked.status !== 0) {
    fault("з", "git diff or git ls-files failed");
  } else {
    const changed = [...new Set([...lines(diff.stdout), ...lines(untracked.stdout)])].sort();
    const missing = EXPECTED.filter((p) => !changed.includes(p));
    const extra = changed.filter((p) => !EXPECTED.includes(p));
    if (changed.length !== 15 || missing.length > 0 || extra.length > 0) {
      fault("з", "changed paths against " + BASE + ": " + changed.length + " (expected 15); missing " + JSON.stringify(missing) + ", extra " + JSON.stringify(extra));
    }
  }
  const untouched = git([
    "diff",
    "--quiet",
    BASE,
    "--",
    "CLAUDE.md",
    ".claude/CLAUDE.md",
    ".claude/skills",
    ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md",
    ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md",
  ]);
  if (untouched.status !== 0) fault("з", "CLAUDE.md, .claude/CLAUDE.md, .claude/skills, 06-REVIEW.md or 06-REVIEW-DISPOSITION.md differs from " + BASE);
  const tsCount = walkFiles("nest-library/src", (rel) => rel.endsWith(".ts")).length;
  if (tsCount !== 90) fault("з", "files .ts under nest-library/src: " + tsCount + " (expected 90)");
}

if (faults.length === 0) {
  console.log("CHECK PASSED");
  process.exit(0);
}
process.exit(1);
