"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "5635f3e";

let faults = 0;
function fault(message) {
  faults += 1;
  console.log("DOCS FAULT " + message);
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8");

function base(relative) {
  const result = spawnSync("git", ["show", BASE + ":" + relative], { cwd: ROOT, encoding: "utf8" });
  if (result.status !== 0) {
    fault("cannot read " + relative + " at " + BASE);
    return "";
  }
  return result.stdout;
}

const srcFiles = walk(path.join(ROOT, "nest-library/src")).filter((file) => file.endsWith(".ts"));
const testFiles = walk(path.join(ROOT, "nest-library/test")).filter((file) => file.endsWith(".ts"));
const N = srcFiles.length;
const M = testFiles.length;
const kindCounts = {};
const kindFiles = [];
for (const file of srcFiles) {
  const parts = path.basename(file).split(".");
  if (parts.length >= 3 && parts[parts.length - 2] !== "module") {
    const kind = parts[parts.length - 2];
    kindCounts[kind] = (kindCounts[kind] || 0) + 1;
    kindFiles.push(file);
  }
}
const K = kindFiles.length;
const V = Object.keys(kindCounts).length;

const smokeText = read("nest-library/test/smoke.ts");
const totalMatch = /const TOTAL_CASES = (\d+);/.exec(smokeText);
const T = totalMatch ? Number(totalMatch[1]) : -1;
const caseNames = [...smokeText.matchAll(/\bcheck(?:Problem)?\(\s*"([^"]+)"/g)].map((m) => m[1]);
if (T !== caseNames.length) fault("smoke TOTAL_CASES " + T + " differs from " + caseNames.length + " case names");

const wordNumber = (value) => ({ 24: "Двадцать четыре", 26: "Двадцать шесть" })[value];

const arch = read("docs/architecture.md");
const archBase = base("docs/architecture.md");
const archLines = arch.split("\n");
const baseLines = archBase.split("\n");
const startsWith = (line, prefix) => line.startsWith(prefix);

{
  const reducedBase = [...baseLines];
  const narrowIndex = reducedBase.findIndex((line) => startsWith(line, "Узкий не значит"));
  if (narrowIndex < 0) fault("D1 base lacks the Узкий не значит paragraph");
  else reducedBase.splice(narrowIndex, 2);
  const reducedNew = [...archLines];
  const entityIndex = reducedNew.findIndex((line) => startsWith(line, "| `*.entity.ts` |"));
  if (entityIndex < 0 || !startsWith(reducedNew[entityIndex + 1] || "", "| `*.normalizer.ts` |")) fault("D1 the *.normalizer.ts row does not follow the *.entity.ts row");
  else reducedNew.splice(entityIndex + 1, 1);
  const stagesIndex = reducedNew.findIndex((line) => startsWith(line, "- **Проверки разнесены по ступеням.**"));
  if (stagesIndex < 0 || !startsWith(reducedNew[stagesIndex + 1] || "", "- **Нормализация")) fault("D1 the Нормализация item does not follow the Проверки разнесены по ступеням item");
  else reducedNew.splice(stagesIndex + 1, 1);
  if (reducedBase.length !== reducedNew.length) fault("D1 line counts differ after removing the allowed edits: " + reducedBase.length + " vs " + reducedNew.length);
  else {
    const expectedPrefixes = [
      "Проект `nest-library/` **разделам 1–8",
      "| `domain` |",
      "    pipeline.ts  schema-check.ts",
      "**Пишущий порт узкий**",
      "Двадцать пять видов.",
      "| `*.mutation.ts` |",
      "| `*.query.ts` |",
      "Третья форма метода читающего порта",
      "| `*.mapper-persistence.ts` |",
      "- **Роли шагов сценария названы",
    ];
    const changed = [];
    reducedBase.forEach((line, index) => {
      if (line !== reducedNew[index]) changed.push(line);
    });
    if (changed.length !== expectedPrefixes.length) fault("D1 " + changed.length + " lines differ, expected " + expectedPrefixes.length);
    for (const prefix of expectedPrefixes) {
      const count = changed.filter((line) => startsWith(line, prefix)).length;
      if (count !== 1) fault("D1 changed base lines starting with [" + prefix + "]: " + count + ", expected 1");
    }
  }
}

{
  if (archLines.some((line) => line.includes("поименованн"))) fault("D2 architecture still contains поименованн");
  const third = archLines.find((line) => startsWith(line, "Третья форма метода читающего порта")) || "";
  for (const needle of ["existsById(id: string): Promise<boolean>", "existsByBookId", "existsBy", "IN-02"]) {
    if (!third.includes(needle)) fault("D2 third form paragraph lacks " + needle);
  }
  if (third.includes("exists(")) fault("D2 third form paragraph still contains exists(");
  if (V !== 26) fault("D2 live kind count is " + V + ", expected 26");
  const status = archLines.find((line) => startsWith(line, "Проект `nest-library/` **разделам 1–8")) || "";
  for (const needle of ["двадцать шесть видов", N + " файл", "(" + (N + M) + " с прогоном", "прогон " + T + "/" + T]) {
    if (!status.includes(needle)) fault("D2 status line lacks [" + needle + "]");
  }
  if (!archLines.some((line) => startsWith(line, "Двадцать шесть видов."))) fault("D2 catalog line does not start with Двадцать шесть видов.");
  for (const prefix of ["| `*.mutation.ts` |", "| `*.query.ts` |"]) {
    const row = archLines.find((line) => startsWith(line, prefix)) || "";
    if (!row.includes("`normalize` / `validate` / `step` / `map`")) fault("D2 row " + prefix + " lacks the four roles");
  }
  const roles = archLines.find((line) => startsWith(line, "- **Роли шагов сценария названы")) || "";
  if (!roles.includes("Четыре роли") || !roles.includes("`normalize`") || roles.includes("Три роли")) fault("D2 roles item is not the four-role text");
  const normalization = archLines.find((line) => startsWith(line, "- **Нормализация")) || "";
  for (const needle of ["`*.dto-request.ts`", "`normalize`", "`*.normalizer.ts`", "`normalizeText`", "`validate`", "IN-01", "нормализуется примитивом ядра прямо в сценарии"]) {
    if (!normalization.includes(needle)) fault("D2 normalization item lacks " + needle);
  }
  const normalizerRow = archLines.find((line) => startsWith(line, "| `*.normalizer.ts` |")) || "";
  if (!normalizerRow.includes("поле → примитив ядра") || !normalizerRow.includes("сегодня только обрезка") || normalizerRow.includes("регистр")) fault("D2 normalizer row is not as specified");
  const sectionStart = archLines.findIndex((line) => startsWith(line, "## 4."));
  const sectionEnd = archLines.findIndex((line) => startsWith(line, "## 5."));
  const section4 = archLines.slice(sectionStart, sectionEnd).join("\n");
  if (sectionStart < 0 || sectionEnd < 0) fault("D2 section 4 bounds not found");
  if (section4.includes("взять по идентификатору") || section4.includes("удалить")) fault("D2 section 4 still mentions taking by id or deleting");
  const narrow = archLines.find((line) => startsWith(line, "**Пишущий порт узкий**")) || "";
  if (!narrow.includes("`add`")) fault("D2 the narrow writing port paragraph does not name add");
  const domainRow = archLines.find((line) => startsWith(line, "| `domain` |")) || "";
  if (!domainRow.includes("нормализаторы")) fault("D2 domain row does not name normalizers");
  const sharedBlockStart = archLines.findIndex((line) => line.includes("src/shared/"));
  const sharedBlock = archLines.slice(sharedBlockStart, sharedBlockStart + 12).join("\n");
  if (!sharedBlock.includes("text-normalization.ts")) fault("D2 the shared block of section 1 lacks text-normalization.ts");
  const mapperRow = archLines.find((line) => startsWith(line, "| `*.mapper-persistence.ts` |")) || "";
  if (mapperRow.includes("в обе стороны")) fault("D2 mapper-persistence row still says в обе стороны");
}

const readme = read("nest-library/README.md");
const readmeLines = readme.split("\n");

{
  for (const needle of ["тридцать девять", "Тридцать девять", "39/39"]) {
    if (readme.includes(needle)) fault("D3 README still contains " + needle);
  }
  if (!readme.includes("SMOKE PASSED " + T + "/" + T)) fault("D3 README lacks SMOKE PASSED " + T + "/" + T);
  if (!readme.includes("SMOKE FAILED <прошло>/" + T)) fault("D3 README lacks SMOKE FAILED <прошло>/" + T);
  const from = readmeLines.findIndex((line) => line === "## Случаи прогона");
  let to = readmeLines.findIndex((line, index) => index > from && startsWith(line, "## "));
  if (to < 0) to = readmeLines.length;
  const numbered = readmeLines.slice(from + 1, to).map((line) => /^(\d+)\. `(.+)`$/.exec(line)).filter(Boolean);
  if (numbered.length !== T) fault("D3 README lists " + numbered.length + " numbered cases, expected " + T);
  numbered.forEach((match, index) => {
    if (Number(match[1]) !== index + 1) fault("D3 README case number " + match[1] + " at position " + (index + 1));
    if (match[2] !== caseNames[index]) fault("D3 README case " + (index + 1) + " is [" + match[2] + "], source has [" + caseNames[index] + "]");
  });
}

{
  if (!readmeLines.some((line) => startsWith(line, "## Каталог двадцати шести видов файлов"))) fault("D4 README heading is not Каталог двадцати шести видов файлов");
  for (const file of kindFiles) {
    const full = "`" + path.relative(ROOT, file) + "`";
    if (!readme.includes(full)) fault("D4 README does not mention " + full);
  }
  for (const match of readme.matchAll(/`(nest-library\/[^`\s]*)`/g)) {
    if (match[1].includes("<")) continue;
    if (!fs.existsSync(path.join(ROOT, match[1]))) fault("D4 README path does not exist: " + match[1]);
  }
  const countLine = readmeLines.find((line) => startsWith(line, "Счёт по видам:")) || "";
  const pairs = [...countLine.matchAll(/`([\w-]+)` (\d+)/g)].map((m) => [m[1], Number(m[2])]);
  if (pairs.length !== V) fault("D4 count line has " + pairs.length + " pairs, expected " + V);
  for (const [kind, count] of pairs) {
    if (kindCounts[kind] !== count) fault("D4 count line says " + kind + " " + count + ", live " + kindCounts[kind]);
  }
  if (!new RegExp("Итого " + K + " файл").test(countLine)) fault("D4 count line does not say Итого " + K + " файл");
  const totalLine = readmeLines.find((line) => startsWith(line, "Итог:")) || "";
  for (const needle of [K + " файл", (N - K) + " вне каталога = " + N + " в `src/`", (N + M) + " файл"]) {
    if (!totalLine.includes(needle)) fault("D4 total line lacks [" + needle + "]");
  }
}

{
  for (const line of readmeLines) {
    for (const needle of ["findActiveByBookId", "takeById", "exists(", "искател"]) {
      if (line.includes(needle)) fault("D5 README line contains " + needle + ": " + line.slice(0, 80));
    }
  }
  const route = readmeLines.find((line) => startsWith(line, "| `POST /loans` |")) || "";
  const paragraph = readmeLines.find((line) => startsWith(line, "Оба вопроса сценария выдачи")) || "";
  for (const [label, text] of [["route row", route], ["paragraph", paragraph]]) {
    if (!text.includes("existsById") || !text.includes("existsByBookId")) fault("D5 README " + label + " does not name existsById and existsByBookId");
  }
  const mapperRow = readmeLines.find((line) => startsWith(line, "| `*.mapper-persistence.ts` |")) || "";
  if (mapperRow.includes("в обе стороны")) fault("D5 README mapper-persistence row still says в обе стороны");
}

{
  for (const file of srcFiles.filter((f) => f.includes(path.join("nest-library", "src", "shared")))) {
    const full = "`" + path.relative(ROOT, file) + "`";
    if (!readme.includes(full)) fault("D6 README does not mention " + full);
  }
  if (N - K !== 24) fault("D6 live count of files outside kinds is " + (N - K) + ", expected 24");
  if (!readme.includes("Двадцать четыре файла `src` не принадлежат ни одному виду")) fault("D6 README lacks Двадцать четыре файла `src` не принадлежат ни одному виду");
  if (!readme.includes("девятнадцать файлов общей машинерии")) fault("D6 README lacks девятнадцать файлов общей машинерии");
  const layout = readmeLines.find((line) => line.includes("Модули лежат в `nest-library/src/modules/<module>/`")) || "";
  if (!layout.includes("`domain/` (сущность и её нормализатор)")) fault("D6 module layout line does not name the normalizer at domain/");
  const kernelRow = readmeLines.find((line) => startsWith(line, "| `shared/kernel/` |")) || "";
  if (!kernelRow.includes("нормализация текста")) fault("D6 shared/kernel/ row does not name text normalization");
  const cell = (line) => (line.split("|")[3] || "").trim();
  const readmeNormalizer = readmeLines.find((line) => startsWith(line, "| `*.normalizer.ts` |")) || "";
  const archNormalizer = archLines.find((line) => startsWith(line, "| `*.normalizer.ts` |")) || "";
  if (readmeNormalizer === "" || cell(readmeNormalizer) !== cell(archNormalizer)) fault("D6 normalizer row third cell differs between README and architecture");
  for (const prefix of ["| `*.mutation.ts` |", "| `*.query.ts` |"]) {
    const row = readmeLines.find((line) => startsWith(line, prefix)) || "";
    if (!row.includes("`normalize`, `validate`")) fault("D6 README row " + prefix + " lacks `normalize`, `validate`");
  }
  const pipelineLine = readmeLines.find((line) => line.includes("`nest-library/src/shared/kernel/pipeline.ts` —")) || "";
  if (!pipelineLine.includes("`normalize` → `validate`")) fault("D6 README pipeline.ts line lacks `normalize` → `validate`");
  const edge = readmeLines.findIndex((line) => startsWith(line, "| край: класс"));
  const schema = readmeLines.findIndex((line) => startsWith(line, "| схема на шаге"));
  if (edge < 0 || schema < 0 || schema - edge !== 2) fault("D6 README stage table does not have exactly one row between the edge and the schema rows");
  else {
    const middle = readmeLines[edge + 1];
    if (!middle.includes("`normalize`") || !middle.includes("`*.normalizer.ts`")) fault("D6 README stage table middle row does not name normalize and *.normalizer.ts");
  }
}

{
  const examples = read(".claude/skills/symmetry/examples.md");
  const baseExamples = base(".claude/skills/symmetry/examples.md");
  const lines = examples.split("\n");
  const effective = examples.endsWith("\n") ? lines.length - 1 : lines.length;
  if (effective > 100) fault("D7 examples.md has " + effective + " lines, over 100");
  if (examples.includes("```")) fault("D7 examples.md contains a code fence");
  if (lines.some((line) => startsWith(line, "$ "))) fault("D7 examples.md contains a shell line");
  for (const needle of ["261014-k5o", "existsById", "existsByBookId", "findActiveByBookId"]) {
    if (!examples.includes(needle)) fault("D7 examples.md lacks " + needle);
  }
  for (const needle of ["48c9bea", "не исправлено"]) {
    if (examples.includes(needle)) fault("D7 examples.md still contains " + needle);
  }
  for (const match of examples.matchAll(/`([^`\s]+\/[^`\s]*\.\w+)`/g)) {
    if (!fs.existsSync(path.join(ROOT, match[1]))) fault("D7 examples.md path does not exist: " + match[1]);
  }
  const tailOf = (text) => text.slice(text.indexOf("\n## 2."));
  if (examples.indexOf("\n## 2.") < 0 || tailOf(examples) !== tailOf(baseExamples)) fault("D7 examples.md from ## 2. on differs from the base");
}

{
  const wire = read("docs/wire-contract.md");
  const wireBase = base("docs/wire-contract.md");
  const lines = wire.split("\n");
  const edgeIndex = lines.findIndex((line) => startsWith(line, "| край |"));
  const inserted = lines[edgeIndex + 1] || "";
  if (edgeIndex < 0 || !inserted.includes("`normalize`") || !inserted.includes("`*.normalizer.ts`") || !inserted.includes("`normalizeText`")) fault("D8 wire-contract section 5 row after the edge row is not the normalization row");
  else lines.splice(edgeIndex + 1, 1);
  const sortIndex = lines.findIndex((line) => line.includes("`shared/kernel/sort-direction.ts`"));
  if (sortIndex < 0 || lines[sortIndex + 1] !== "| `kernel` | `shared/kernel/text-normalization.ts` |") fault("D8 wire-contract section 12 lacks the text-normalization.ts row after sort-direction.ts");
  else lines.splice(sortIndex + 1, 1);
  const pathsIndex = lines.findIndex((line) => line.includes("Полные пути всех девятнадцати файлов:"));
  if (pathsIndex < 0) fault("D8 wire-contract lacks the line about nineteen files");
  else lines[pathsIndex] = lines[pathsIndex].replace("девятнадцати", "восемнадцати");
  if (lines.join("\n") !== wireBase) fault("D8 wire-contract differs from the base beyond the three allowed edits");
  for (const file of [".claude/skills/symmetry/SKILL.md", "CLAUDE.md", ".claude/CLAUDE.md"]) {
    if (read(file) !== base(file)) fault("D8 " + file + " differs from the base");
  }
  const allowed = new Set([
    "nest-library/src/modules/loan/application/loan.port-query.ts",
    "nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-query.ts",
    "nest-library/src/modules/loan/loan.module.ts",
    "nest-library/src/modules/loan/application/create-loan.mutation.ts",
    "nest-library/src/modules/loan/application/loan.port-mutation.ts",
    "nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts",
    "nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts",
    "nest-library/src/modules/loan/application/loan-book.port-query.ts",
    "nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts",
    "nest-library/src/modules/book/application/book.port-mutation.ts",
    "nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts",
    "nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts",
    "nest-library/src/shared/kernel/pipeline.ts",
    "nest-library/src/shared/kernel/text-normalization.ts",
    "nest-library/src/modules/book/domain/book.normalizer.ts",
    "nest-library/src/modules/loan/domain/loan.normalizer.ts",
    "nest-library/src/modules/book/application/create-book.mutation.ts",
    "nest-library/src/modules/book/application/get-book.query.ts",
    "nest-library/src/modules/book/application/list-books.query.ts",
    "nest-library/src/shared/infrastructure/pagination/page-token.ts",
    "nest-library/test/smoke.ts",
    "nest-library/README.md",
    "docs/architecture.md",
    "docs/wire-contract.md",
    ".claude/skills/symmetry/examples.md",
  ]);
  const diff = spawnSync("git", ["diff", "--name-only", BASE, "--", "nest-library", "docs", ".claude/skills", "CLAUDE.md", ".claude/CLAUDE.md"], { cwd: ROOT, encoding: "utf8" });
  for (const name of diff.stdout.split("\n").filter(Boolean)) {
    if (!allowed.has(name)) fault("D8 changed path outside files_modified: " + name);
  }
}

if (faults === 0) {
  console.log("DOCS OK");
} else {
  process.exit(1);
}
