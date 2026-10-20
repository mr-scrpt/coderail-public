const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "../../..");
const lib = path.join(root, "nest-library");
const BASE = "521dfb6";
const faults = [];

function fault(message) {
  faults.push(`DOCS FAULT ${message}`);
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

function rel(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

const srcFiles = walk(path.join(lib, "src")).filter((file) => file.endsWith(".ts"));
const testFiles = walk(path.join(lib, "test")).filter((file) => file.endsWith(".ts"));

const liveKinds = {};
let kindFiles = 0;
for (const file of srcFiles) {
  const parts = path.basename(file).split(".");
  const kind = parts.length >= 3 ? parts[parts.length - 2] : null;
  if (kind !== null && kind !== "module") {
    liveKinds[kind] = (liveKinds[kind] || 0) + 1;
    kindFiles += 1;
  }
}
const outside = srcFiles.length - kindFiles;

function expectNumber(name, got, want) {
  if (got !== want) {
    fault(`${name} is ${got}, expected ${want}`);
  }
}

expectNumber("files in src", srcFiles.length, 70);
expectNumber("kind files", kindFiles, 47);
expectNumber("files outside kinds", outside, 23);
expectNumber(".ts files in src and test", srcFiles.length + testFiles.length, 72);

const readme = fs.readFileSync(path.join(lib, "README.md"), "utf8");
const countLine = readme.split("\n").find((line) => line.startsWith("Счёт по видам:"));
if (countLine === undefined) {
  fault("README has no 'Счёт по видам:' line");
} else {
  const stated = {};
  for (const match of countLine.matchAll(/`([a-z-]+)` (\d+)/g)) {
    stated[match[1]] = Number(match[2]);
  }
  const keys = Object.keys(liveKinds).sort();
  const statedKeys = Object.keys(stated).sort();
  if (JSON.stringify(keys) !== JSON.stringify(statedKeys)) {
    fault(`README kinds ${JSON.stringify(statedKeys)} differ from live ${JSON.stringify(keys)}`);
  }
  for (const key of keys) {
    if (stated[key] !== liveKinds[key]) {
      fault(`README count for ${key} is ${stated[key]}, live ${liveKinds[key]}`);
    }
  }
}
for (const phrase of [
  "Итого 47 файлов видов",
  "Итог: 47 файлов видов + 23 вне каталога = 70 в `src/`",
  "72 файла `.ts` в проекте",
]) {
  if (!readme.includes(phrase)) {
    fault(`README lacks: ${phrase}`);
  }
}

const mentioned = new Set([...readme.matchAll(/nest-library\/(?:src|test)\/[A-Za-z0-9_\-./]+\.ts/g)].map((match) => match[0]));
for (const file of mentioned) {
  if (!fs.existsSync(path.join(root, file))) {
    fault(`README mentions a missing file ${file}`);
  }
}
for (const file of [...srcFiles, ...testFiles]) {
  if (!mentioned.has(rel(file))) {
    fault(`README does not mention ${rel(file)}`);
  }
}

for (const phrase of [
  "у модуля `loan` читающего порта нет",
  "импорт модуля книги",
  "по всему `src` и `test`",
  "у выдач читающего порта нет",
  "у выдач читающего адаптера нет",
  "через два пишущих порта",
  "У выдач нет стороны чтения",
]) {
  if (readme.includes(phrase)) {
    fault(`README still has the stale phrase: ${phrase}`);
  }
}
const sectionStart = readme.indexOf("## Слои и направление импортов");
const sectionEnd = readme.indexOf("\n## ", sectionStart + 1);
const section = sectionStart >= 0 ? readme.slice(sectionStart, sectionEnd >= 0 ? sectionEnd : undefined) : "";
for (const needle of ["npm run check:imports", "nest-library/test/check-imports.ts", "npm run smoke"]) {
  if (!section.includes(needle)) {
    fault(`imports section lacks: ${needle}`);
  }
}

const PARAGRAPH =
  "Третья форма метода читающего порта — проверка наличия: когда сценарию нужен только факт «есть ли», а не сущность и не проекция, порт объявляет отдельный метод с ответом да или нет, например `exists(id: string): Promise<boolean>`; так устроены `existsById` в Spring Data и `.exists?` в Rails, а в прикладных портах метод появляется только там, где сущность сценарию не нужна (решение 2026-10-14 по WR-05).";
const baseArchitecture = git("show", `${BASE}:docs/architecture.md`).stdout;
let expected = baseArchitecture;
for (const [from, to] of [
  ["67 файлов в `src/` (68 с прогоном)", "70 файлов в `src/` (72 с прогоном и проверкой импортов)"],
  ["прогон 39/39", "прогон 39/39, перед которым `npm run check:imports` сверяет импорты с таблицей раздела 1"],
]) {
  if (expected.split(from).length !== 2) {
    fault(`status substring is not unique in the base text: ${from}`);
  }
  expected = expected.replace(from, () => to);
}
const expectedLines = expected.split("\n");
const anchors = expectedLines.map((line, index) => (line.startsWith("**Читающий порт** имеет по методу на сценарий") ? index : -1)).filter((index) => index >= 0);
if (anchors.length !== 1) {
  fault(`reading-port anchor lines: ${anchors.length}`);
} else {
  expectedLines.splice(anchors[0] + 1, 0, "", PARAGRAPH);
}
const architecture = fs.readFileSync(path.join(root, "docs/architecture.md"), "utf8");
if (architecture !== expectedLines.join("\n")) {
  fault("docs/architecture.md differs from the base plus the status line and the one paragraph");
}
const archLines = architecture.split("\n");
const thirdForm = archLines.map((line, index) => (line.startsWith("Третья форма метода читающего порта") ? index : -1)).filter((index) => index >= 0);
const section4 = archLines.findIndex((line) => line.startsWith("## 4. Чтение и запись"));
const anchor = archLines.findIndex((line) => line.startsWith("**Читающий порт** имеет по методу на сценарий"));
const table = archLines.findIndex((line) => line.startsWith("| Что | Где живёт |"));
if (thirdForm.length !== 1) {
  fault(`'Третья форма' lines: ${thirdForm.length}`);
} else if (!(section4 >= 0 && section4 < anchor && anchor < thirdForm[0] && thirdForm[0] < table)) {
  fault("third-form paragraph is not between the reading-port paragraph and the table inside section 4");
} else {
  for (const needle of ["Promise<boolean>", "existsById", "Spring Data", ".exists?", "Rails", "2026-10-14"]) {
    if (!archLines[thirdForm[0]].includes(needle)) {
      fault(`third-form paragraph lacks: ${needle}`);
    }
  }
}

if (git("merge-base", "--is-ancestor", BASE, "HEAD").status !== 0) {
  fault(`${BASE} is not an ancestor of HEAD`);
}
if (git("diff", "--quiet", BASE, "--", "docs/wire-contract.md").status !== 0) {
  fault("docs/wire-contract.md changed");
}

const changed = git("diff", "--name-only", BASE, "--", "nest-library", "docs").stdout.split("\n");
const untracked = git("ls-files", "--others", "--exclude-standard", "--", "nest-library", "docs").stdout.split("\n");
const scope = [...new Set([...changed, ...untracked].filter((line) => line !== ""))].sort();
const wantScope = [
  "nest-library/package.json",
  "nest-library/test/check-imports.ts",
  "nest-library/src/modules/loan/application/loan-book.port-query.ts",
  "nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.record.ts",
  "nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts",
  "nest-library/src/modules/loan/application/create-loan.mutation.ts",
  "nest-library/src/modules/loan/loan.module.ts",
  "nest-library/src/modules/book/book.module.ts",
  "nest-library/README.md",
  "docs/architecture.md",
].sort();
if (JSON.stringify(scope) !== JSON.stringify(wantScope)) {
  fault(`change scope differs: ${JSON.stringify(scope)}`);
}

if (faults.length > 0) {
  console.log(faults.join("\n"));
  process.exitCode = 1;
} else {
  console.log("DOCS OK");
}
