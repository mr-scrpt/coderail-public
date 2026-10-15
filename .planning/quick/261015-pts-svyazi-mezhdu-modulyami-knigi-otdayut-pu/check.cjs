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

// ---------- стадия docs ----------

const ARCH_PATH = "docs/architecture.md";
const EXAMPLES_PATH = ".claude/skills/symmetry/examples.md";
const DISPOSITION_PATH = ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md";
const ARCH_STATUS_COUNT = "двадцать семь видов, 85 файлов в `src/` (87 с прогоном и проверкой импортов)";

// Тело раздела: от строки, начинающейся с heading, до следующей строки, начинающейся с "## ". Нет раздела — null.
function sectionBody(text, heading) {
  const rows = lines(text);
  const start = rows.findIndex((row) => row.startsWith(heading));
  if (start < 0) {
    return null;
  }
  let end = rows.length;
  for (let index = start + 1; index < rows.length; index += 1) {
    if (rows[index].startsWith("## ")) {
      end = index;
      break;
    }
  }
  return rows.slice(start + 1, end).join("\n");
}

function needBody(body, name, needles) {
  if (body === null) {
    return [`нет раздела ${name}`];
  }
  return missing(body, needles).map((fault) => `${name}: ${fault}`);
}

function lineStartingWith(text, prefix) {
  return lines(text).find((row) => row.startsWith(prefix));
}

function d1() {
  const rows = lines(read(ARCH_PATH));
  const hits = rows.map((row, index) => (row === "### Связи между модулями" ? index : -1)).filter((index) => index >= 0);
  if (hits.length !== 1) {
    return [`заголовок «### Связи между модулями» ${hits.length} раз, ожидался один`];
  }
  const s2 = rows.findIndex((row) => row.startsWith("## 2. Владение портами"));
  const s3 = rows.findIndex((row) => row.startsWith("## 3. Хранилище"));
  const faults = [];
  if (!(s2 >= 0 && s3 > s2 && hits[0] > s2 && hits[0] < s3)) {
    faults.push("подраздел не между «## 2. Владение портами» и «## 3. Хранилище»");
  }
  let end = rows.length;
  for (let index = hits[0] + 1; index < rows.length; index += 1) {
    if (rows[index].startsWith("## ")) {
      end = index;
      break;
    }
  }
  const body = rows.slice(hits[0] + 1, end).join("\n");
  faults.push(
    ...missing(body, [
      "модуль владеет своими таблицами",
      "чужую таблицу никто не читает",
      "факт на момент события копируется в свою запись",
      "только публичный API в папке `api/`",
      "из соседа не импортирует ничего ни на одном уровне",
      "только сборка (`app.module.ts`)",
      "модули надо слить",
      "LoanModule.register",
      "BOOK_API",
      "@Module({})",
      "Cockburn",
      "Seemann",
      "Spring Modulith",
      "SystemView",
      "vault/mount.go:1824",
      "Shopify",
      "eshop",
      "CreateOrderCommandHandler.cs:42-45",
      "IN-01",
    ]),
  );
  return faults;
}

function d2() {
  const text = read(ARCH_PATH);
  const rows = lines(text);
  const faults = [];
  const moduleRow = rows.indexOf("  <module>.module.ts");
  if (moduleRow < 0 || rows[moduleRow + 1] === undefined || !/^ {2}api\/ +\*\.api\.ts$/.test(rows[moduleRow + 1])) {
    faults.push("в дереве модуля нет строки «  api/  *.api.ts» сразу за «  <module>.module.ts»");
  } else {
    const kindColumn = rows.find((row) => /^ {2}domain\/ +\*\.entity\.ts/.test(row));
    const apiColumn = rows[moduleRow + 1].indexOf("*.api.ts");
    if (kindColumn === undefined || kindColumn.indexOf("*.entity.ts") !== apiColumn) {
      faults.push("*.api.ts не в той же колонке, что *.entity.ts");
    }
  }
  const tableRows = rows.filter((row) => row === "| `modules/*/api` | только `shared/kernel` |");
  if (tableRows.length !== 1) {
    faults.push(`строка таблицы импортов для modules/*/api ${tableRows.length} раз, ожидалась одна`);
  }
  faults.push(
    ...needBody(sectionBody(text, "## 1."), "§1", [
      "api-only-from-module",
      "импортируют только файлы сборки",
      "на папку публичного API `api/`",
    ]),
  );
  return faults;
}

function d3() {
  return needBody(sectionBody(read(ARCH_PATH), "## 3."), "§3", ["Хранилище общее только как технология"]);
}

function d4() {
  const text = read(ARCH_PATH);
  const faults = needBody(sectionBody(text, "## 6."), "§6", ["Двадцать семь видов."]);
  const rows = lines(text);
  const api = rows.map((row, index) => (row === "### Публичный API модуля" ? index : -1)).filter((index) => index >= 0);
  const http = rows.indexOf("### HTTP");
  const assembly = rows.indexOf("### Сборка");
  if (api.length !== 1) {
    faults.push(`«### Публичный API модуля» ${api.length} раз, ожидался один`);
  } else if (!(http >= 0 && assembly > http && api[0] > http && api[0] < assembly)) {
    faults.push("«### Публичный API модуля» не между «### HTTP» и «### Сборка»");
  }
  if (lineStartingWith(text, "| `*.api.ts` |") === undefined) {
    faults.push("нет строки, начинающейся с «| `*.api.ts` |»");
  }
  return faults;
}

function d5() {
  const faults = [];
  if (!read(ARCH_PATH).includes(ARCH_STATUS_COUNT)) {
    faults.push(`в статусе architecture.md нет «${ARCH_STATUS_COUNT}»`);
  }
  for (const rel of [ARCH_PATH, README_PATH]) {
    const text = read(rel);
    for (const stale of ["вадцать шесть видов", "двадцати шести"]) {
      if (text.includes(stale)) {
        faults.push(`${rel} содержит «${stale}»`);
      }
    }
  }
  return faults;
}

function d6() {
  const body = sectionBody(read(ARCH_PATH), "## 9.");
  if (body === null) {
    return ["нет раздела §9"];
  }
  const items = lines(body).filter((row) => row.startsWith("- "));
  return ["Seemann", "Spring Modulith", "Vault", "Shopify"]
    .filter((name) => !items.some((row) => row.includes(name)))
    .map((name) => `§9: нет пункта списка с «${name}»`);
}

function d7() {
  const text = read(README_PATH);
  const faults = missing(text, [
    "## Каталог двадцати семи видов файлов",
    "### Публичный API модуля",
    "Итого 60 файлов видов.",
    "Итог: 60 файлов видов + 25 вне каталога = 85 в `src/`",
    "87 файлов `.ts` в проекте",
  ]);
  const apiRow = lineStartingWith(text, "| `*.api.ts` |");
  if (apiRow === undefined || !apiRow.includes("nest-library/src/modules/book/api/book.api.ts")) {
    faults.push("нет строки «| `*.api.ts` |» с путём book.api.ts");
  }
  const paragraph = lineStartingWith(text, "Оба вопроса сценария выдачи");
  if (paragraph === undefined) {
    faults.push("нет абзаца «Оба вопроса сценария выдачи…»");
  } else {
    faults.push(
      ...missing(paragraph, [
        "nest-library/src/modules/book/api/book.api.ts",
        "LoanModule.register",
        "модуль выдач из модуля книг не импортирует ничего",
      ]).map((fault) => `абзац о двух вопросах: ${fault}`),
    );
  }
  const appRow = lineStartingWith(text, "- `nest-library/src/app.module.ts`");
  if (appRow === undefined || !appRow.includes("LoanModule.register")) {
    faults.push("строка app.module.ts в «Модули и точки входа» без LoanModule.register");
  }
  const loanRow = lineStartingWith(text, "- `nest-library/src/modules/loan/loan.module.ts`");
  if (loanRow === undefined || !loanRow.includes("динамический")) {
    faults.push("строка loan.module.ts без слова «динамический»");
  }
  const bookRow = lineStartingWith(text, "- `nest-library/src/modules/book/book.module.ts`");
  if (bookRow === undefined || !bookRow.includes("BOOK_API")) {
    faults.push("строка book.module.ts без BOOK_API");
  }
  return faults;
}

function liveKinds() {
  const kinds = new Map();
  let files = 0;
  for (const rel of walk(SRC, ".ts")) {
    const parts = path.basename(rel).split(".");
    if (parts.length < 3) {
      continue;
    }
    const kind = parts[parts.length - 2];
    if (kind === "module") {
      continue;
    }
    kinds.set(kind, (kinds.get(kind) || 0) + 1);
    files += 1;
  }
  return { kinds, files };
}

function d8() {
  const faults = [];
  const live = liveKinds();
  if (live.kinds.size !== 27 || live.files !== 60) {
    faults.push(`живой счёт: видов ${live.kinds.size}, файлов ${live.files}, ожидалось 27 и 60`);
  }
  const text = read(README_PATH);
  const row = lineStartingWith(text, "Счёт по видам:");
  if (row === undefined) {
    return [...faults, "в README нет строки «Счёт по видам:»"];
  }
  const total = row.match(/Итого (\d+) /);
  if (total === null || Number(total[1]) !== 60) {
    faults.push(`число после «Итого» ${total === null ? "не найдено" : total[1]}, ожидалось 60`);
  }
  const listed = new Map();
  const listText = row.slice("Счёт по видам:".length).split("Итого")[0].trim().replace(/\.$/, "");
  for (const pair of listText.split(", ")) {
    const hit = pair.trim().match(/^`([^`]+)` (\d+)$/);
    if (hit === null) {
      faults.push(`не разобрана пара «${pair}»`);
    } else {
      listed.set(hit[1], Number(hit[2]));
    }
  }
  for (const [kind, number] of live.kinds) {
    if (listed.get(kind) !== number) {
      faults.push(`вид ${kind}: в README ${listed.get(kind)}, по живому счёту ${number}`);
    }
  }
  for (const kind of listed.keys()) {
    if (!live.kinds.has(kind)) {
      faults.push(`вид ${kind} есть в README, но нет в src`);
    }
  }
  return faults;
}

function d9() {
  const faults = [];
  const targets = [README_PATH, ...walk("docs", ""), ...walk(".claude/skills", "")];
  for (const rel of targets) {
    lines(read(rel)).forEach((row, index) => {
      if (row.includes("memory-loan-book")) {
        faults.push(`${rel}:${index + 1} содержит memory-loan-book`);
      }
    });
  }
  for (const rel of [README_PATH, ARCH_PATH, EXAMPLES_PATH]) {
    for (const hit of new Set(read(rel).match(/nest-library\/src\/[A-Za-z0-9_\/.\-]+\.ts/g) || [])) {
      if (!exists(hit)) {
        faults.push(`${rel}: путь не существует: ${hit}`);
      }
    }
  }
  return faults;
}

function d10() {
  const text = read(EXAMPLES_PATH);
  const rows = lines(text);
  const faults = [];
  if (!(rows[2] || "").includes("261015-pts")) {
    faults.push("строка 3 examples.md не содержит 261015-pts");
  }
  const first = text.indexOf("## 1.");
  const second = text.indexOf("## 2.");
  const example1 = first >= 0 && second > first ? text.slice(first, second) : null;
  faults.push(
    ...needBody(example1, "пример 1", [
      "nest-library/src/app.module.ts",
      "nest-library/src/modules/book/api/book.api.ts",
      "existsById",
    ]),
  );
  const nonEmpty = rows.filter((row) => row.trim() !== "");
  const last = nonEmpty[nonEmpty.length - 1] || "";
  if (!last.startsWith("- ") || !last.includes("loan-book.port-query.ts") || !last.includes("двойника у книг не имеет")) {
    faults.push("последняя строка файла не пункт с loan-book.port-query.ts и «двойника у книг не имеет»");
  }
  return faults;
}

function d11() {
  const untouched = [
    "docs/wire-contract.md",
    DISPOSITION_PATH,
    "CLAUDE.md",
    ".claude/CLAUDE.md",
    ".claude/skills/symmetry/SKILL.md",
  ];
  return gitQuiet(["diff", "--quiet", BASE, "--", ...untouched]) ? [] : [`изменены с базы: ${untouched.join(", ")}`];
}

function d12() {
  const expected = [...TASK1_PATHS, README_PATH, ARCH_PATH, EXAMPLES_PATH];
  return sameSet(changedPaths([NEST, "docs", ".claude/skills"]), expected);
}

// ---------- таблица стадий ----------

const STAGES = {
  docs: [
    ["D1", d1],
    ["D2", d2],
    ["D3", d3],
    ["D4", d4],
    ["D5", d5],
    ["D6", d6],
    ["D7", d7],
    ["D8", d8],
    ["D9", d9],
    ["D10", d10],
    ["D11", d11],
    ["D12", d12],
  ],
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
