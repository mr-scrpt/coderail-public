"use strict";
// Сверка квика 261015-pts: код, связи во время работы, документы. Запуск: node check.cjs code|docs
const fs = require("node:fs");
const path = require("node:path");
const childProcess = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "fbe6a97";
const NEST = "nest-library";
const SRC = `${NEST}/src`;

const BOOK_API_PATH = `${SRC}/modules/book/api/book.api.ts`;
const DELETED_PATHS = [
  `${SRC}/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts`,
  `${SRC}/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts`,
];
const TASK1_PATHS = [
  `${SRC}/modules/book/application/ports/book.port-query.ts`,
  `${SRC}/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts`,
  BOOK_API_PATH,
  `${SRC}/modules/book/book.module.ts`,
  `${SRC}/modules/loan/loan.module.ts`,
  `${SRC}/app.module.ts`,
  `${NEST}/test/smoke.ts`,
  `${NEST}/test/check-imports.ts`,
  ...DELETED_PATHS,
];
const README_PATH = `${NEST}/README.md`;
const EXPECTED_SRC_FILES = 85;
const LOAN_FORBIDDEN = /modules\/book|BookModule|MEMORY_LOAN_BOOK|"books"/;
const SMOKE_ADDED_LINE = "  existsById: () => Promise.reject(new Error(STORAGE_FAILURE)),";
const LOAN_REGISTER_SIGNATURE =
  'static register(wiring: { imports: NonNullable<DynamicModule["imports"]>; providers: Provider[] }): DynamicModule';

function abs(rel) {
  return path.join(ROOT, rel);
}

function exists(rel) {
  return fs.existsSync(abs(rel));
}

function read(rel) {
  return fs.readFileSync(abs(rel), "utf8");
}

function git(args) {
  return childProcess.execFileSync("git", args, { cwd: ROOT, encoding: "utf8" });
}

function gitQuiet(args) {
  try {
    childProcess.execFileSync("git", args, { cwd: ROOT, stdio: "ignore" });
    return true;
  } catch (error) {
    return false;
  }
}

function walk(relDir, suffix) {
  const found = [];
  for (const entry of fs.readdirSync(abs(relDir), { withFileTypes: true })) {
    const rel = `${relDir}/${entry.name}`;
    if (entry.isDirectory()) {
      found.push(...walk(rel, suffix));
    } else if (entry.isFile() && entry.name.endsWith(suffix)) {
      found.push(rel);
    }
  }
  return found;
}

function lines(text) {
  return text.split("\n");
}

function count(text, needle) {
  return text.split(needle).length - 1;
}

function missing(text, needles) {
  return needles.filter((needle) => !text.includes(needle)).map((needle) => `нет подстроки: ${needle}`);
}

function changedPaths(scopes) {
  const tracked = git(["diff", "--name-only", BASE, "--", ...scopes]).split("\n");
  const untracked = git(["ls-files", "--others", "--exclude-standard", "--", ...scopes]).split("\n");
  return [...new Set([...tracked, ...untracked].filter((line) => line !== ""))].sort();
}

function sameSet(actual, expected) {
  const faults = [];
  for (const item of expected) {
    if (!actual.includes(item)) {
      faults.push(`нет в изменённых: ${item}`);
    }
  }
  for (const item of actual) {
    if (!expected.includes(item)) {
      faults.push(`лишний изменённый путь: ${item}`);
    }
  }
  return faults;
}

// ---------- стадия code ----------

function c1() {
  const faults = [];
  if (!exists(BOOK_API_PATH)) {
    faults.push(`нет файла ${BOOK_API_PATH}`);
  }
  for (const rel of DELETED_PATHS) {
    if (exists(rel)) {
      faults.push(`файл не удалён: ${rel}`);
    }
  }
  const total = walk(SRC, ".ts").length;
  if (total !== EXPECTED_SRC_FILES) {
    faults.push(`файлов .ts под ${SRC}: ${total}, ожидалось ${EXPECTED_SRC_FILES}`);
  }
  return faults;
}

function c2() {
  if (!exists(BOOK_API_PATH)) {
    return [`нет файла ${BOOK_API_PATH}`];
  }
  const text = read(BOOK_API_PATH);
  const rows = lines(text);
  const faults = [];
  for (const row of rows) {
    if (row.startsWith("import")) {
      faults.push(`есть импорт: ${row}`);
    }
  }
  const required = [
    "export interface BookApi {",
    "  existsById(id: string): Promise<boolean>;",
    'export const BOOK_API = Symbol("BookApi");',
  ];
  for (const row of required) {
    if (!rows.includes(row)) {
      faults.push(`нет строки: ${row}`);
    }
  }
  const open = rows.indexOf("export interface BookApi {");
  if (open >= 0) {
    const close = rows.indexOf("}", open);
    const inside = close < 0 ? [] : rows.slice(open + 1, close).filter((row) => row.trim() !== "");
    if (inside.length !== 1) {
      faults.push(`в интерфейсе непустых строк ${inside.length}, ожидалась одна`);
    }
  }
  return faults;
}

function c3() {
  const faults = [];
  const portPath = `${SRC}/modules/book/application/ports/book.port-query.ts`;
  const repoPath = `${SRC}/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts`;
  const port = read(portPath);
  if (count(port, "existsById") !== 1) {
    faults.push(`в ${portPath} подстрока existsById ${count(port, "existsById")} раз, ожидалась одна`);
  }
  const portRows = lines(port);
  const listIndex = portRows.findIndex((row) => row.includes("listBooks("));
  if (listIndex < 0 || portRows[listIndex + 1] !== "  existsById(id: string): Promise<boolean>;") {
    faults.push(`в ${portPath} строка existsById не стоит сразу за listBooks(`);
  }
  const repoRows = lines(read(repoPath));
  const head = repoRows.findIndex((row) => row.includes("async existsById(id: string): Promise<boolean> {"));
  if (head < 0) {
    faults.push(`в ${repoPath} нет метода existsById`);
  } else {
    const next = repoRows.slice(head + 1).find((row) => row.trim() !== "");
    if (next === undefined || next.trim() !== "return this.table.has(id);") {
      faults.push(`в ${repoPath} после existsById не return this.table.has(id);`);
    }
  }
  return faults;
}

function c4() {
  const text = read(`${SRC}/modules/book/book.module.ts`);
  const faults = missing(text, [
    "useFactory: (books: BookPortQuery): BookApi => books",
    "inject: [BOOK_PORT_QUERY]",
    "exports: [BOOK_API]",
  ]);
  if (count(text, "exports:") !== 1) {
    faults.push(`подстрока exports: ${count(text, "exports:")} раз, ожидалась одна`);
  }
  return faults;
}

function c5() {
  const faults = [];
  for (const rel of walk(`${SRC}/modules/loan`, ".ts")) {
    lines(read(rel)).forEach((row, index) => {
      if (LOAN_FORBIDDEN.test(row)) {
        faults.push(`${rel}:${index + 1} ${row.trim()}`);
      }
    });
  }
  const loanModule = read(`${SRC}/modules/loan/loan.module.ts`);
  faults.push(...missing(loanModule, ["@Module({})", LOAN_REGISTER_SIGNATURE, "...wiring.imports", "...wiring.providers"]));
  if (loanModule.includes("LOAN_BOOK_PORT_QUERY")) {
    faults.push("loan.module.ts содержит токен порта книги выдач");
  }
  if (!gitQuiet(["diff", "--quiet", BASE, "--", `${SRC}/modules/loan/application/ports/loan-book.port-query.ts`])) {
    faults.push("loan-book.port-query.ts изменён с базы");
  }
  return faults;
}

function c6() {
  const text = read(`${SRC}/app.module.ts`);
  const faults = missing(text, [
    "imports: [BookModule]",
    "useFactory: (books: BookApi): LoanBookPortQuery => books",
    "inject: [BOOK_API]",
    "AppConfigModule",
  ]);
  if (count(text, "LoanModule.register") !== 1) {
    faults.push(`LoanModule.register ${count(text, "LoanModule.register")} раз, ожидалась одна`);
  }
  return faults;
}

async function c7() {
  const faults = [];
  if (process.env.PORT === undefined || process.env.PORT === "") {
    process.env.PORT = "0";
  }
  const nodeModules = (name) => require(path.join(ROOT, NEST, "node_modules", name));
  nodeModules("reflect-metadata");
  const { Test } = nodeModules("@nestjs/testing");
  const dist = (rel) => require(path.join(ROOT, NEST, "dist/src", rel));
  const { AppModule } = dist("app.module.js");
  const { BOOK_PORT_QUERY } = dist("modules/book/application/ports/book.port-query.js");
  const { BOOK_API } = dist("modules/book/api/book.api.js");
  const { LOAN_BOOK_PORT_QUERY } = dist("modules/loan/application/ports/loan-book.port-query.js");

  const real = await Test.createTestingModule({ imports: [AppModule] }).compile();
  try {
    const port = real.get(BOOK_PORT_QUERY, { strict: false });
    const api = real.get(BOOK_API, { strict: false });
    const loanPort = real.get(LOAN_BOOK_PORT_QUERY, { strict: false });
    if (port !== api || port !== loanPort) {
      faults.push("во время работы BOOK_PORT_QUERY, BOOK_API и LOAN_BOOK_PORT_QUERY не один объект");
    } else if (port.constructor.name !== "MemoryBookRepositoryQuery") {
      faults.push(`конструктор общего объекта ${port.constructor.name}, ожидался MemoryBookRepositoryQuery`);
    } else {
      console.log("WIRING real OK");
    }
  } finally {
    await real.close();
  }

  const stub = {
    getBook: async () => undefined,
    listBooks: async () => undefined,
    existsById: async () => true,
  };
  const overridden = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(BOOK_PORT_QUERY)
    .useValue(stub)
    .compile();
  try {
    const api = overridden.get(BOOK_API, { strict: false });
    const loanPort = overridden.get(LOAN_BOOK_PORT_QUERY, { strict: false });
    if (api !== stub || loanPort !== stub) {
      faults.push("подмена BOOK_PORT_QUERY не дошла до BOOK_API или до LOAN_BOOK_PORT_QUERY");
    } else {
      console.log("WIRING override OK");
    }
  } finally {
    await overridden.close();
  }
  return faults;
}

function c8() {
  const faults = [];
  const numstat = git(["diff", "--numstat", BASE, "--", `${NEST}/test/smoke.ts`]).trim();
  const [added, removed] = numstat.split("\t");
  if (added !== "1" || removed !== "0") {
    faults.push(`smoke.ts: добавлено ${added}, удалено ${removed}, ожидалось 1 и 0`);
  }
  const diff = git(["diff", "-U0", BASE, "--", `${NEST}/test/smoke.ts`]);
  const addedRows = lines(diff).filter((row) => row.startsWith("+") && !row.startsWith("+++"));
  if (addedRows.length !== 1 || addedRows[0] !== `+${SMOKE_ADDED_LINE}`) {
    faults.push(`smoke.ts: добавленная строка не та: ${addedRows.join(" | ")}`);
  }
  if (!read(`${NEST}/test/smoke.ts`).includes("const TOTAL_CASES = 83;")) {
    faults.push("smoke.ts: нет строки const TOTAL_CASES = 83;");
  }
  return faults;
}

function c9() {
  const text = read(`${NEST}/test/check-imports.ts`);
  const faults = missing(text, [
    'parts[2] === "api"',
    'zone("api", module)',
    'source.kind === "application" || source.kind === "api"',
    'source.kind === "api"',
    '"api-only-from-module"',
  ]);
  // второе вхождение: правило источника в relativeViolates, не только условие пакетов
  if (count(text, 'source.kind === "api"') < 2) {
    faults.push('source.kind === "api" встречается меньше двух раз: нет правила источника в relativeViolates');
  }
  return faults;
}

function c10() {
  if (gitQuiet(["diff", "--quiet", BASE, "--", `${NEST}/package.json`, `${NEST}/package-lock.json`])) {
    return [];
  }
  return ["package.json или package-lock.json изменены с базы"];
}

function c11() {
  // README.md входит в коммит задачи 3 и лежит под nest-library: после неё он допустим (отклонение от плана, см. SUMMARY).
  const actual = changedPaths([NEST]).filter((rel) => rel !== README_PATH);
  return sameSet(actual, TASK1_PATHS);
}

// ---------- таблица стадий ----------

const STAGES = {
  code: [
    ["C1", c1],
    ["C2", c2],
    ["C3", c3],
    ["C4", c4],
    ["C5", c5],
    ["C6", c6],
    ["C7", c7],
    ["C8", c8],
    ["C9", c9],
    ["C10", c10],
    ["C11", c11],
  ],
};

async function main() {
  const stage = process.argv[2];
  const items = STAGES[stage];
  if (items === undefined) {
    console.log(`CHECK FAULT stage ${stage}`);
    process.exitCode = 1;
    return;
  }
  let faultCount = 0;
  for (const [id, item] of items) {
    let faults;
    try {
      faults = await item();
    } catch (error) {
      faults = [`исключение: ${error && error.message ? error.message : String(error)}`];
    }
    for (const detail of faults) {
      console.log(`CHECK FAULT ${id} ${detail}`);
      faultCount += 1;
    }
  }
  if (faultCount === 0) {
    console.log(`CHECK OK ${stage}`);
    return;
  }
  process.exitCode = 1;
}

main();
