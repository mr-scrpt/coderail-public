"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "2b0550c";

const STAGE = process.argv[2];
if (STAGE !== "code" && STAGE !== "docs") {
  console.error("CHECK FAULT usage: node check.cjs code|docs");
  process.exit(1);
}

const faults = [];

function fault(item, message) {
  faults.push(item);
  console.log("CHECK FAULT " + item + " " + message);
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

function sameSet(a, b) {
  const sa = new Set(a);
  const sb = new Set(b);
  return {
    missing: [...sb].filter((x) => !sa.has(x)),
    extra: [...sa].filter((x) => !sb.has(x)),
  };
}

function countOf(text, needle) {
  return needle === "" ? 0 : text.split(needle).length - 1;
}

function kindOf(name) {
  const parts = name.split(".");
  if (parts.length < 3) return null;
  const kind = parts[parts.length - 2];
  return kind === "module" ? null : kind;
}

// Subject replacement (fact 3): Book -> Loan, book -> loan, BOOK -> LOAN.
function subject(text) {
  return text.replace(/Book/g, "Loan").replace(/book/g, "loan").replace(/BOOK/g, "LOAN");
}

const BOOK_DIR = "nest-library/src/modules/book/";
const LOAN_DIR = "nest-library/src/modules/loan/";

// C1 twins.
function c1() {
  const bookFiles = walkFiles("nest-library/src/modules/book");
  let found = 0;
  for (const rel of bookFiles) {
    const twin = LOAN_DIR + subject(rel.slice(BOOK_DIR.length));
    if (exists(twin)) found += 1;
    else fault("C1", "no twin " + twin + " for " + rel);
  }
  if (bookFiles.length !== 28) fault("C1", "book files " + bookFiles.length + ", expected 28");
  console.log("TWINS " + found + "/28");
}

// C2 read-side kinds.
function c2() {
  const bookFiles = walkFiles("nest-library/src/modules/book");
  const loanFiles = walkFiles("nest-library/src/modules/loan");
  const suffixes = [
    [".criteria.ts", (n) => n.endsWith(".criteria.ts")],
    [".query.ts", (n) => n.endsWith(".query.ts")],
    [".view.ts", (n) => n.endsWith(".view.ts")],
    [".port-query.ts", (n) => n.endsWith(".port-query.ts")],
    [".repository-query.ts", (n) => n.endsWith(".repository-query.ts")],
    [".constant-sort-keys.ts", (n) => n.endsWith(".constant-sort-keys.ts")],
    [".constant-sort-columns.ts", (n) => n.endsWith(".constant-sort-columns.ts")],
    ["get-*.dto-request.ts", (n) => /^get-.*\.dto-request\.ts$/.test(n)],
    ["list-*.dto-request.ts", (n) => /^list-.*\.dto-request\.ts$/.test(n)],
  ];
  for (const [label, test] of suffixes) {
    const book = bookFiles.filter((rel) => test(path.posix.basename(rel))).length;
    const loan = loanFiles.filter((rel) => test(path.posix.basename(rel))).length;
    console.log("KIND " + label + " book=" + book + " loan=" + loan);
    if (book === 0 || loan === 0) fault("C2", label + " book=" + book + " loan=" + loan);
  }
}

// C3 form of the 18 pairs.
const PAIRS = [
  "application/queries/book.view.ts",
  "application/queries/get-book.criteria.ts",
  "application/queries/get-book.query.ts",
  "application/queries/list-books.criteria.ts",
  "application/queries/list-books.query.ts",
  "application/constants/book.constant-sort-keys.ts",
  "application/constants/list-books.constant-tuning.ts",
  "application/ports/book.port-query.ts",
  "infrastructure/persistence/repositories/memory-book.repository-query.ts",
  "infrastructure/persistence/constants/memory-book.constant-sort-columns.ts",
  "infrastructure/persistence/mappers/memory-book.mapper-persistence.ts",
  "infrastructure/http/dto/get-book.dto-request.ts",
  "infrastructure/http/dto/list-books.dto-request.ts",
  "infrastructure/http/dto/book.dto-response.ts",
  "infrastructure/http/mappers/book.mapper-request.ts",
  "infrastructure/http/mappers/book.mapper-response.ts",
  "infrastructure/http/book.controller.ts",
  "book.module.ts",
];

// The only allowed differences (fact 5). Keys are book-side paths.
const ALLOWED = {
  "application/queries/list-books.query.ts": { bookImports: ["../../../../shared/kernel/text-normalization"] },
  "application/ports/book.port-query.ts": { loanNames: ["existsByBookId"] },
  "infrastructure/persistence/repositories/memory-book.repository-query.ts": { loanNames: ["existsByBookId"] },
  "book.module.ts": {
    loanImports: [
      "./application/ports/loan-book.port-query",
      "./infrastructure/persistence/repositories/memory-loan-book.repository-query",
    ],
  },
};

const MEMBER_SKIP = new Set(["if", "for", "while", "switch", "catch", "return", "function"]);

function facets(text) {
  const imports = new Set();
  for (const match of text.matchAll(/^import\s[^;]*?from\s+["']([^"']+)["'];?$/gm)) imports.add(match[1]);
  const names = new Set();
  for (const match of text.matchAll(/^export\s+(?:abstract\s+)?(?:const|class|interface|type|function)\s+([A-Za-z_]\w*)/gm)) names.add(match[1]);
  for (const match of text.matchAll(/^type\s+([A-Za-z_]\w*)\s*=/gm)) names.add(match[1]);
  for (const match of text.matchAll(/^[ \t]+(?:(?:private|public|protected|readonly|async|static)\s+)*([A-Za-z_]\w*)\s*\(/gm)) {
    if (!MEMBER_SKIP.has(match[1])) names.add(match[1]);
  }
  const decorators = [...text.matchAll(/@([A-Za-z_]\w*)\(/g)].map((match) => match[1]);
  const roles = [...text.matchAll(/\.(normalize|validate|step|map|run)\(/g)].map((match) => match[1]);
  return { imports, names, decorators, roles };
}

function c3() {
  let matched = 0;
  for (const pair of PAIRS) {
    const bookRel = BOOK_DIR + pair;
    const loanRel = LOAN_DIR + subject(pair);
    if (!exists(bookRel) || !exists(loanRel)) {
      fault("C3", "pair missing " + pair);
      continue;
    }
    const a = facets(subject(read(bookRel)));
    const b = facets(read(loanRel));
    const allowed = ALLOWED[pair] || {};
    let pairFaults = 0;
    const report = (facet, kind, value) => {
      pairFaults += 1;
      fault("C3", pair + " " + facet + " " + kind + " " + value);
    };
    // F1 imports
    for (const value of a.imports) {
      if (!b.imports.has(value) && !(allowed.bookImports || []).includes(value)) report("F1", "loan lacks", value);
    }
    for (const value of b.imports) {
      if (!a.imports.has(value) && !(allowed.loanImports || []).includes(value)) report("F1", "loan has extra", value);
    }
    // F2 declared names
    for (const value of a.names) {
      if (!b.names.has(value) && !(allowed.bookNames || []).includes(value)) report("F2", "loan lacks", value);
    }
    for (const value of b.names) {
      if (!a.names.has(value) && !(allowed.loanNames || []).includes(value)) report("F2", "loan has extra", value);
    }
    // F3 decorators, F4 roles
    if (a.decorators.join(",") !== b.decorators.join(",")) {
      report("F3", "differs", "book=" + a.decorators.join(",") + " loan=" + b.decorators.join(","));
    }
    if (a.roles.join(",") !== b.roles.join(",")) {
      report("F4", "differs", "book=" + a.roles.join(",") + " loan=" + b.roles.join(","));
    }
    if (pairFaults === 0) matched += 1;
  }
  console.log("MIRROR " + matched + "/" + PAIRS.length);
}

// C4 count.
function c4() {
  const files = walkFiles("nest-library/src", (rel) => rel.endsWith(".ts"));
  const kinds = new Set();
  let kindFiles = 0;
  for (const rel of files) {
    const kind = kindOf(path.posix.basename(rel));
    if (kind) {
      kindFiles += 1;
      kinds.add(kind);
    }
  }
  if (files.length !== 86) fault("C4", "src files " + files.length + ", expected 86");
  if (kindFiles !== 61) fault("C4", "kind files " + kindFiles + ", expected 61");
  if (kinds.size !== 26) fault("C4", "kinds " + kinds.size + ", expected 26");
}

// C5 shared canonical integer.
function c5() {
  const shared = "nest-library/src/shared/infrastructure/http/canonical-integer.ts";
  if (!exists(shared)) {
    fault("C5", "missing " + shared);
  } else if (!/export\s+function\s+toCanonicalInteger\b/.test(read(shared))) {
    fault("C5", shared + " does not export toCanonicalInteger");
  }
  const srcFiles = walkFiles("nest-library/src", (rel) => rel.endsWith(".ts"));
  for (const rel of srcFiles) {
    if (rel === shared) continue;
    const text = read(rel);
    if (/const\s+CANONICAL_INTEGER\b/.test(text)) fault("C5", "CANONICAL_INTEGER declared in " + rel);
    if (/function\s+toCanonicalInteger\b/.test(text)) fault("C5", "toCanonicalInteger declared in " + rel);
  }
  for (const rel of [
    BOOK_DIR + "infrastructure/http/dto/list-books.dto-request.ts",
    LOAN_DIR + "infrastructure/http/dto/list-loans.dto-request.ts",
  ]) {
    if (!read(rel).includes("../../../../../shared/infrastructure/http/canonical-integer")) {
      fault("C5", rel + " does not import the shared file");
    }
  }
}

// C6 constants.
function c6() {
  const sortKeys = read(LOAN_DIR + "application/constants/loan.constant-sort-keys.ts");
  const keysLine = 'export const LOAN_SORT_KEYS = ["issuedAt", "memberId"] as const satisfies readonly (keyof LoanView)[];';
  if (!sortKeys.split("\n").includes(keysLine)) fault("C6", "LOAN_SORT_KEYS line differs");
  if (!sortKeys.includes("export type LoanSortKey = (typeof LOAN_SORT_KEYS)[number];")) fault("C6", "LoanSortKey missing");
  const tuning = read(LOAN_DIR + "application/constants/list-loans.constant-tuning.ts");
  for (const needle of ["export const LIST_LOANS = {", "maxPageSize: 50,", "maxTextLength: 100,", "} as const;"]) {
    if (!tuning.includes(needle)) fault("C6", "LIST_LOANS lacks " + needle);
  }
  const codes = read(LOAN_DIR + "application/constants/loan.constant-error-codes.ts");
  if (!codes.includes('LOAN_INVALID: "LOAN_INVALID",\n  LOAN_NOT_FOUND: "LOAN_NOT_FOUND",')) {
    fault("C6", 'LOAN_NOT_FOUND: "LOAN_NOT_FOUND" does not follow LOAN_INVALID');
  }
  const columns = read(LOAN_DIR + "infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts");
  for (const needle of [
    "export const MEMORY_LOAN_SORT_COLUMNS = {",
    'issuedAt: "issuedAt",',
    'memberId: "memberId",',
    "as const satisfies Record<LoanSortKey, keyof MemoryLoanRecord>",
  ]) {
    if (!columns.includes(needle)) fault("C6", "MEMORY_LOAN_SORT_COLUMNS lacks " + needle);
  }
}

// C7 smoke.
function c7() {
  const text = read("nest-library/test/smoke.ts");
  if (countOf(text, "const TOTAL_CASES = 83;") !== 1) fault("C7", "const TOTAL_CASES = 83; not found exactly once");
  for (const name of ['"GET /books/:id padded id 200"', '"GET /loans/:id padded id 200"']) {
    if (countOf(text, name) !== 1) fault("C7", name + " found " + countOf(text, name) + " times");
  }
}

// C8 scope.
const CODE_PATHS = [
  "nest-library/src/shared/infrastructure/http/canonical-integer.ts",
  "nest-library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts",
  "nest-library/src/modules/loan/domain/loan.normalizer.ts",
  "nest-library/src/modules/loan/application/queries/loan.view.ts",
  "nest-library/src/modules/loan/application/queries/get-loan.criteria.ts",
  "nest-library/src/modules/loan/application/queries/get-loan.query.ts",
  "nest-library/src/modules/loan/application/queries/list-loans.criteria.ts",
  "nest-library/src/modules/loan/application/queries/list-loans.query.ts",
  "nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts",
  "nest-library/src/modules/loan/application/constants/loan.constant-sort-keys.ts",
  "nest-library/src/modules/loan/application/constants/list-loans.constant-tuning.ts",
  "nest-library/src/modules/loan/application/ports/loan.port-query.ts",
  "nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts",
  "nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts",
  "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts",
  "nest-library/src/modules/loan/infrastructure/http/dto/get-loan.dto-request.ts",
  "nest-library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts",
  "nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts",
  "nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts",
  "nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts",
  "nest-library/src/modules/loan/infrastructure/http/loan.controller.ts",
  "nest-library/src/modules/loan/loan.module.ts",
  "nest-library/test/smoke.ts",
];
const DOC_PATHS = [
  "nest-library/README.md",
  "docs/architecture.md",
  "docs/wire-contract.md",
  ".claude/skills/symmetry/examples.md",
];

function c8() {
  const scope = ["nest-library", "docs", ".claude/skills", ".claude/CLAUDE.md", "CLAUDE.md"];
  const changed = new Set([
    ...lines(git(["diff", "--name-only", BASE, "--", ...scope]).stdout),
    ...lines(git(["ls-files", "--others", "--exclude-standard", "--", ...scope]).stdout),
  ]);
  const all = new Set([...CODE_PATHS, ...DOC_PATHS]);
  if (STAGE === "code") {
    for (const rel of CODE_PATHS) if (!changed.has(rel)) fault("C8", "not changed " + rel);
    for (const rel of changed) if (!all.has(rel)) fault("C8", "outside scope " + rel);
  } else {
    const diff = sameSet([...changed], [...all]);
    for (const rel of diff.missing) fault("C8", "not changed " + rel);
    for (const rel of diff.extra) fault("C8", "outside scope " + rel);
  }
}

// ---- docs stage ----

const ARCH_LINE =
  "Первый слой назван `kernel` — общее ядро, как в боевом: домену и приложению его импортировать можно, слово `application` это запрещало бы по смыслу. Имена папок — строчные, через дефис, в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`), кроме папок семейств видов — те во множественном числе (`ports`, `mutations`, `queries`, `constants`, `dto`, `mappers`, `repositories`, `records`). Имена и пути файлов — `docs/wire-contract.md` §12.";

const WIRE_LINE =
  "Имена папок — строчные, через дефис, в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`), кроме папок семейств видов — те во множественном числе (`ports`, `mutations`, `queries`, `constants`, `dto`, `mappers`, `repositories`, `records`). `*.module.ts` — единственное исключение из правила «общий файл без составной части имени».";

const FORBIDDEN = {
  "docs/architecture.md": ["75 файлов в `src/`", "прогон 52/52", "у `loan` сегодня нет"],
  "nest-library/README.md": [
    "## Четыре маршрута",
    "52/52",
    "пятьдесят два",
    "Пятьдесят два",
    "у выдач нет `application/queries/`",
    "один член, у выдач",
    "у выдач читающего сценария нет",
    "у выдачи один",
    "Итого 51 файл",
    "Двадцать четыре файла",
    "девятнадцать файлов общей машинерии",
    "77 файлов",
  ],
  "docs/wire-contract.md": ["девятнадцати файлов", "Правило имён папок: строчные"],
  ".claude/skills/symmetry/examples.md": [
    "## 3. Не нарушение: у выдач нет сценария чтения",
    "Код описан на состоянии после квика `261014-k5o`",
  ],
};

const REQUIRED = {
  "nest-library/README.md": [
    "## Шесть маршрутов",
    "| `GET /loans/:id` |",
    "| `GET /loans` |",
    "восемьдесят три случая подряд по шести маршрутам",
    "`SMOKE PASSED 83/83`",
    "`SMOKE FAILED <прошло>/83`",
    "Восемьдесят три случая `npm run smoke`",
    "идентификатор с пробелами по краям в пути — случаи 81 и 82",
    "Оба списка — `GET /books` и `GET /loans` — принимают одну форму запроса.",
    "Итого 61 файл видов.",
    "Итог: 61 файл видов + 25 вне каталога = 86 в `src/`",
    "88 файлов `.ts` в проекте",
    "Двадцать пять файлов `src` не принадлежат ни одному виду: пять модулей и точек входа и двадцать файлов общей машинерии.",
    "`nest-library/src/shared/infrastructure/http/canonical-integer.ts`",
    "`LOAN_NOT_FOUND`",
  ],
  "docs/architecture.md": [
    "86 файлов в `src/` (88 с прогоном и проверкой импортов)",
    "прогон 83/83",
    "validation-exception-factory.ts  canonical-integer.ts",
    "фабрика отказа края, перевод числа запроса в целое, машинерия страницы",
  ],
  "docs/wire-contract.md": [
    "Полные пути всех двадцати файлов:",
    "| `infrastructure/http` | `shared/infrastructure/http/canonical-integer.ts` |",
    "`list-loans.constant-tuning.ts`",
    "GET /loans?pageSize=20&pageToken=&skip=0&sortKey=issuedAt&sortDir=desc",
    "| фильтр `bookId` (список выдач) |",
    "| фильтр `memberId` (список выдач) |",
  ],
  ".claude/skills/symmetry/examples.md": [
    "## 3. Не нарушение: сторона чтения у выдач — та же форма, другой предмет",
    "Вопросы: записать, дать одну, дать список.",
    "Код описан на состоянии после квика `261015-j00` (2026-10-15).",
    "`nest-library/src/modules/loan/application/queries/get-loan.query.ts`",
  ],
};

function d1() {
  const arch = read("docs/architecture.md").split("\n");
  const wire = read("docs/wire-contract.md").split("\n");
  if (arch.filter((row) => row === ARCH_LINE).length !== 1) fault("D1", "architecture.md: line equal to j00-folder-arch-line found " + arch.filter((row) => row === ARCH_LINE).length + " times");
  if (wire.filter((row) => row === WIRE_LINE).length !== 1) fault("D1", "wire-contract.md: line equal to j00-folder-wire-line found " + wire.filter((row) => row === WIRE_LINE).length + " times");
  for (const rel of ["docs/architecture.md", "docs/wire-contract.md"]) {
    const n = countOf(read(rel), "кроме папок семейств видов");
    if (n !== 1) fault("D1", rel + ": 'кроме папок семейств видов' found " + n + " times");
  }
  for (const rel of walkFiles("docs")) {
    if (read(rel).includes("Папка семейства видов — во множественном числе")) fault("D1", "former second phrase in " + rel);
  }
}

function d2() {
  for (const [rel, list] of Object.entries(FORBIDDEN)) {
    const text = read(rel);
    for (const needle of list) if (text.includes(needle)) fault("D2", rel + " still has '" + needle + "'");
  }
}

function d3() {
  for (const [rel, list] of Object.entries(REQUIRED)) {
    const text = read(rel);
    for (const needle of list) if (!text.includes(needle)) fault("D3", rel + " lacks '" + needle + "'");
  }
}

function d4() {
  const smoke = path.join(ROOT, "nest-library/dist/test/smoke.js");
  if (!fs.existsSync(smoke)) {
    fault("D4", "build first: " + smoke + " is missing");
    return;
  }
  const run = spawnSync(process.execPath, [smoke], {
    cwd: path.join(ROOT, "nest-library"),
    env: { ...process.env, PORT: "0" },
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const ran = [];
  for (const row of lines(run.stdout)) {
    const match = /^SMOKE (\d+) (.+) OK$/.exec(row);
    if (match) ran.push({ n: Number(match[1]), name: match[2] });
  }
  const readme = read("nest-library/README.md").split("\n");
  const start = readme.indexOf("## Случаи прогона");
  const listed = [];
  if (start < 0) {
    fault("D4", "README lacks the section '## Случаи прогона'");
  } else {
    for (let i = start + 1; i < readme.length && !readme[i].startsWith("## "); i += 1) {
      const match = /^(\d+)\. `(.+)`$/.exec(readme[i]);
      if (match) listed.push({ n: Number(match[1]), name: match[2] });
    }
  }
  if (ran.length !== 83) fault("D4", "smoke printed " + ran.length + " passed cases, expected 83");
  if (listed.length !== 83) fault("D4", "README lists " + listed.length + " cases, expected 83");
  const total = Math.max(ran.length, listed.length);
  for (let i = 0; i < total; i += 1) {
    const a = ran[i];
    const b = listed[i];
    if (!a || !b || a.n !== b.n || a.name !== b.name) {
      fault("D4", "position " + (i + 1) + ": smoke=" + (a ? a.n + " " + a.name : "none") + " README=" + (b ? b.n + " " + b.name : "none"));
    }
  }
}

function d5() {
  const files = walkFiles("nest-library/src", (rel) => rel.endsWith(".ts"));
  const counts = {};
  for (const rel of files) {
    const kind = kindOf(path.posix.basename(rel));
    if (kind) counts[kind] = (counts[kind] || 0) + 1;
  }
  const row = read("nest-library/README.md")
    .split("\n")
    .find((line) => line.startsWith("Счёт по видам:"));
  if (!row) {
    fault("D5", "README lacks the line 'Счёт по видам:'");
    return;
  }
  const listed = {};
  for (const match of row.matchAll(/`([a-z-]+)` (\d+)/g)) listed[match[1]] = Number(match[2]);
  if (Object.keys(listed).length !== 26) fault("D5", "README lists " + Object.keys(listed).length + " kinds, expected 26");
  for (const kind of new Set([...Object.keys(counts), ...Object.keys(listed)])) {
    if (counts[kind] !== listed[kind]) fault("D5", kind + " README=" + listed[kind] + " live=" + counts[kind]);
  }
}

function d6() {
  for (const rel of ["nest-library/README.md", ".claude/skills/symmetry/examples.md"]) {
    const matches = read(rel).match(/nest-library\/src\/[^\s`"')<>]*\.ts/g) || [];
    for (const match of matches) if (!exists(match)) fault("D6", "dead path " + match + " in " + rel);
  }
}

c1();
c2();
c3();
c4();
c5();
c6();
c7();
c8();
if (STAGE === "docs") {
  d1();
  d2();
  d3();
  d4();
  d5();
  d6();
}

if (faults.length === 0) {
  console.log("CHECK OK " + STAGE);
  process.exit(0);
}
console.log("CHECK FAILED " + STAGE + " " + faults.length);
process.exit(1);
