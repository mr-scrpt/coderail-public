const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "../../..");
const lib = path.join(root, "nest-library");
const src = path.join(lib, "src");
const BASE = "521dfb6";
const faults = [];

function fault(message) {
  faults.push(`CODE FAULT ${message}`);
}

function git(...args) {
  return spawnSync("git", args, { encoding: "utf8", cwd: root });
}

function walk(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...walk(full));
    } else if (entry.isFile()) {
      found.push(full);
    }
  }
  return found;
}

function read(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

function relSrc(file) {
  return path.relative(src, file).split(path.sep).join("/");
}

function requireText(file, needles) {
  const text = read(file);
  if (text === null) {
    fault(`missing file ${path.relative(root, file)}`);
    return;
  }
  for (const needle of needles) {
    if (!text.includes(needle)) {
      fault(`${path.relative(root, file)} lacks: ${needle}`);
    }
  }
}

const srcFiles = walk(src).filter((file) => file.endsWith(".ts"));

const loanDir = path.join(src, "modules/loan");
const portFile = path.join(loanDir, "application/loan-book.port-query.ts");
const recordFile = path.join(loanDir, "infrastructure/persistence/memory-loan-book.record.ts");
const adapterFile = path.join(loanDir, "infrastructure/persistence/memory-loan-book.repository-query.ts");
const mutationFile = path.join(loanDir, "application/create-loan.mutation.ts");

requireText(portFile, [
  "export interface LoanBookPortQuery",
  "exists(bookId: string): Promise<boolean>;",
  'export const LOAN_BOOK_PORT_QUERY = Symbol("LoanBookPortQuery");',
]);
requireText(recordFile, ['export const MEMORY_LOAN_BOOK_TABLE = "books";', "export interface MemoryLoanBookRecord"]);
const recordText = read(recordFile);
if (recordText !== null) {
  const body = /export interface MemoryLoanBookRecord \{([^}]*)\}/.exec(recordText);
  const fields = body ? body[1].split(";").map((part) => part.trim()).filter((part) => part !== "") : [];
  if (JSON.stringify(fields) !== JSON.stringify(["id: string"])) {
    fault(`MemoryLoanBookRecord fields are ${JSON.stringify(fields)}, expected only id: string`);
  }
}
requireText(adapterFile, [
  "implements LoanBookPortQuery",
  "@Inject(MEMORY_STORE)",
  "store.table<MemoryLoanBookRecord>(MEMORY_LOAN_BOOK_TABLE)",
  "this.table.has(bookId)",
]);

for (const file of srcFiles.filter((candidate) => candidate.startsWith(loanDir + path.sep))) {
  const text = fs.readFileSync(file, "utf8");
  const specifiers = [...text.matchAll(/\bfrom\s*["']([^"']+)["']/g)].map((match) => match[1]);
  for (const specifier of specifiers) {
    if (specifier.includes("/book/")) {
      fault(`${relSrc(file)} imports ${specifier}`);
    }
  }
  if (/\bBookModule\b/.test(text)) {
    fault(`${relSrc(file)} mentions BookModule`);
  }
}
requireText(mutationFile, ["@Inject(LOAN_BOOK_PORT_QUERY)", "this.books.exists(ctx.command.bookId)"]);
const mutationText = read(mutationFile);
if (mutationText !== null) {
  if (mutationText.includes("takeById")) {
    fault("create-loan.mutation.ts still calls takeById");
  }
  if (/\bBook\b/.test(mutationText)) {
    fault("create-loan.mutation.ts still mentions the word Book");
  }
}

requireText(path.join(src, "modules/loan/loan.module.ts"), [
  "provide: LOAN_BOOK_PORT_QUERY, useClass: MemoryLoanBookRepositoryQuery",
]);
requireText(path.join(src, "modules/book/book.module.ts"), [
  "provide: BOOK_PORT_MUTATION, useClass: MemoryBookRepositoryMutation",
]);
const bookModuleText = read(path.join(src, "modules/book/book.module.ts"));
if (bookModuleText !== null && /\bexports\b/.test(bookModuleText)) {
  fault("book.module.ts still has exports");
}

const tablePairs = [];
for (const file of srcFiles) {
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (/["'`]books["'`]/.test(line)) {
      tablePairs.push(`${relSrc(file)} -- ${line.trim()}`);
    }
  }
}
tablePairs.sort();
const wantPairs = [
  'modules/book/infrastructure/http/book.controller.ts -- @Controller("books")',
  'modules/book/infrastructure/persistence/memory-book.record.ts -- export const MEMORY_BOOK_TABLE = "books";',
  'modules/loan/infrastructure/persistence/memory-loan-book.record.ts -- export const MEMORY_LOAN_BOOK_TABLE = "books";',
].sort();
for (const pair of tablePairs.filter((candidate) => !wantPairs.includes(candidate))) {
  const duplicated = pair.startsWith("modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts");
  fault(`extra books literal: ${pair}${duplicated ? " (table literal duplicated in the loan adapter, T-cz3-02)" : ""}`);
}
for (const pair of wantPairs.filter((candidate) => !tablePairs.includes(candidate))) {
  fault(`missing books literal: ${pair}`);
}
if (tablePairs.length !== wantPairs.length) {
  fault(`books literal count ${tablePairs.length}, expected ${wantPairs.length}`);
}
if (fs.existsSync(path.join(loanDir, "infrastructure/persistence/memory-loan-book.mapper-persistence.ts"))) {
  fault("memory-loan-book.mapper-persistence.ts must not exist");
}

const throwFiles = [];
const mapFiles = [];
const commentFiles = [];
const commentTargets = [...srcFiles, path.join(lib, "test/check-imports.ts")];
for (const file of commentTargets) {
  const text = read(file);
  if (text === null) {
    fault(`missing file ${path.relative(root, file)}`);
    continue;
  }
  const rel = path.relative(lib, file).split(path.sep).join("/");
  if (/\bthrow\b/.test(text)) {
    throwFiles.push(rel);
  }
  if (/new Map\b/.test(text)) {
    mapFiles.push(rel);
  }
  if (text.split("\n").some((line) => /(^|[^:])\/\//.test(line) || line.includes("/*"))) {
    commentFiles.push(rel);
  }
}
if (JSON.stringify(throwFiles) !== JSON.stringify(["src/shared/infrastructure/http/http-replier.ts"])) {
  fault(`throw files: ${JSON.stringify(throwFiles)}`);
}
if (JSON.stringify(mapFiles) !== JSON.stringify(["src/shared/infrastructure/persistence/memory/memory-store.ts"])) {
  fault(`new Map files: ${JSON.stringify(mapFiles)}`);
}
if (commentFiles.length > 0) {
  fault(`comments in: ${JSON.stringify(commentFiles)}`);
}

const pkg = JSON.parse(fs.readFileSync(path.join(lib, "package.json"), "utf8"));
const basePkg = JSON.parse(git("show", `${BASE}:nest-library/package.json`).stdout);
try {
  assert.deepStrictEqual(pkg.scripts, {
    build: "tsc",
    "check:imports": "node dist/test/check-imports.js",
    start: "node dist/src/main.js",
    smoke: "node dist/test/check-imports.js && PORT=0 node dist/test/smoke.js",
  });
} catch (error) {
  fault(`package.json scripts differ: ${JSON.stringify(pkg.scripts)}`);
}
try {
  assert.deepStrictEqual(pkg.dependencies, basePkg.dependencies);
  assert.deepStrictEqual(pkg.devDependencies, basePkg.devDependencies);
} catch (error) {
  fault("package.json dependencies differ from the base");
}
if (git("diff", "--quiet", BASE, "--", "nest-library/package-lock.json").status !== 0) {
  fault("package-lock.json changed");
}

if (faults.length > 0) {
  console.log(faults.join("\n"));
  process.exitCode = 1;
} else {
  console.log("CODE OK");
}
