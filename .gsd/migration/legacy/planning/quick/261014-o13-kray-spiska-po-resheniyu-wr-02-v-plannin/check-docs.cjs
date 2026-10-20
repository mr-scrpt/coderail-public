"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "26e0d79";
const NEW_NAMES = [
  "GET /books?pageSize=empty 400",
  "GET /books without pageToken 400",
  "GET /books without skip 400",
  "GET /books?skip=empty 400",
  "GET /books without sortKey 400",
  "GET /books without sortDir 400",
  "GET /books?pageSize=1e1 400",
  "GET /books?skip=-1 400",
];
const ANCHOR = "GET /books without pageSize 400";
const WORDS = { 52: ["пятьдесят два случая", "Пятьдесят два случая"] };

const W1 =
  "| тип поля: строка; целое число не меньше нуля; да/нет | `@IsString()`; `@Transform(…)` + `@Min(0)` + `@IsInt()`: `@Transform` делает число только из канонической записи целого — `0` или цифры без ведущего нуля, с минусом или без, — а любую другую строку оставляет строкой; `@Type(() => Number)` не годится: из пустой строки он делает `0`, из `1e1` — `10`, из `0x10` — `16`; `@IsBoolean()` | `WRONG_TYPE`, в том числе у неканонической записи числа (`1e1`, `0x10`, `007`, `-0`, число с пробелом); `@Min` даёт `VALUE_NOT_ALLOWED` |";
const W2 =
  "| наличие обязательного поля | `@IsNotEmpty()` у строк и у чисел; `@IsDefined()` только у `pageToken`: его пустая строка — первая страница; у остальных обязательных полей пустая строка — то же, что пропущенное поле (§7) | `FIELD_REQUIRED` |";
const R1 =
  "Пустое значение обязательного поля — то же, что пропущенное поле: отказ `FIELD_REQUIRED`; исключение — `pageToken`, у которого пустая строка означает первую страницу. Числа `pageSize` и `skip` принимаются только в канонической записи целого — `0` или цифры без ведущего нуля: `1e1`, `0x10`, `007`, `-0` и число с пробелом дают отказ `WRONG_TYPE`, отрицательное число — `VALUE_NOT_ALLOWED`.";

let faults = 0;
function fault(message) {
  faults += 1;
  console.log("DOCS FAULT " + message);
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8");

function git(args) {
  return spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
}

function base(relative) {
  const result = git(["show", BASE + ":" + relative]);
  if (result.status !== 0) {
    console.log("DOCS FAULT cannot read " + relative + " at " + BASE);
    process.exit(1);
  }
  return result.stdout;
}

function differing(a, b) {
  const out = [];
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i += 1) if (a[i] !== b[i]) out.push(i);
  return out;
}

const smokeText = read("nest-library/test/smoke.ts");
const totalMatch = /const TOTAL_CASES = (\d+);/.exec(smokeText);
const T = totalMatch ? Number(totalMatch[1]) : -1;
const caseNames = [...smokeText.matchAll(/\bcheck(?:Problem)?\(\s*"([^"]+)"/g)].map((m) => m[1]);
if (T !== caseNames.length) fault("smoke TOTAL_CASES " + T + " differs from " + caseNames.length + " case names");
const words = WORDS[T];
if (!words) {
  console.log("DOCS FAULT no number words for T=" + T);
  process.exit(1);
}

// D1
{
  const baseLines = base("docs/wire-contract.md").split("\n");
  const lines = read("docs/wire-contract.md").split("\n");
  if (lines.length !== baseLines.length) fault("D1 line count " + lines.length + " differs from base " + baseLines.length);
  const expected = baseLines.map((l) => {
    if (l.startsWith("| тип поля:")) return W1;
    if (l.startsWith("| наличие обязательного поля |")) return W2;
    return l;
  });
  const diff = differing(expected, lines);
  if (diff.length > 0) fault("D1 first mismatch at line " + (diff[0] + 1) + ": got [" + lines[diff[0]] + "] want [" + expected[diff[0]] + "]");
  const changed = differing(baseLines, lines);
  if (changed.length !== 2) fault("D1 differing lines vs base: " + changed.length + ", want 2");
  const dto = read("nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts");
  if (!dto.includes("@Transform(") || dto.includes("@Type(")) fault("D1 list-books.dto-request.ts must have @Transform( and no @Type(");
  const definedFields = [];
  for (const file of walk(path.join(ROOT, "nest-library/src")).filter((f) => f.endsWith(".dto-request.ts"))) {
    const text = fs.readFileSync(file, "utf8").split("\n");
    for (let i = 0; i < text.length; i += 1) {
      const m = /^  (\w+)[!?]: [^;]+;$/.exec(text[i]);
      if (m && /^  @IsDefined\(\)$/.test(text[i - 1] || "")) definedFields.push(m[1]);
    }
  }
  if (definedFields.join(",") !== "pageToken") fault("D1 fields with bottom @IsDefined(): [" + definedFields.join(",") + "], want [pageToken]");
}

// D2
{
  const baseLines = base("docs/architecture.md").split("\n");
  const lines = read("docs/architecture.md").split("\n");
  if (lines.length !== baseLines.length) fault("D2 line count " + lines.length + " differs from base " + baseLines.length);
  const expected = baseLines.map((l) =>
    l.startsWith("Проект `nest-library/`") ? l.replace("прогон 44/44", "прогон " + T + "/" + T) : l,
  );
  const diff = differing(expected, lines);
  if (diff.length > 0) fault("D2 first mismatch at line " + (diff[0] + 1) + ": got [" + lines[diff[0]] + "] want [" + expected[diff[0]] + "]");
  const changed = differing(baseLines, lines);
  if (changed.length !== 1) fault("D2 differing lines vs base: " + changed.length + ", want 1");
}

// D3
{
  const baseLines = base("nest-library/README.md").split("\n");
  const lines = read("nest-library/README.md").split("\n");
  const itemRe = /^(\d+)\. `(.*)`$/;

  const items = lines.map((l) => itemRe.exec(l)).filter(Boolean);
  if (items.length !== T) fault("D3a item count " + items.length + ", want " + T);
  items.forEach((m, i) => {
    if (Number(m[1]) !== i + 1) fault("D3a item number " + m[1] + " at position " + (i + 1));
    if (m[2] !== caseNames[i]) fault("D3a item " + (i + 1) + " name [" + m[2] + "] want [" + caseNames[i] + "]");
  });

  function groups(allLines) {
    const start = allLines.findIndex((l) => l === "## Случаи прогона");
    if (start === -1) return null;
    let end = allLines.findIndex((l, i) => i > start && l.startsWith("## "));
    if (end === -1) end = allLines.length;
    const result = [];
    let intro = false;
    let current = null;
    for (const l of allLines.slice(start + 1, end)) {
      if (l.trim() === "") continue;
      if (!intro) {
        intro = true;
        continue;
      }
      const m = itemRe.exec(l);
      if (m) {
        if (!current) return null;
        current.names.push(m[2]);
      } else {
        current = { header: l, names: [] };
        result.push(current);
      }
    }
    return result;
  }
  const baseGroups = groups(baseLines);
  const treeGroups = groups(lines);
  if (!baseGroups || !treeGroups) fault("D3b cannot parse groups");
  else {
    if (treeGroups.map((g) => g.header).join("|") !== baseGroups.map((g) => g.header).join("|")) fault("D3b group headers differ from base");
    baseGroups.forEach((group, i) => {
      const want = group.names.slice();
      const at = want.indexOf(ANCHOR);
      if (at !== -1) want.splice(at + 1, 0, ...NEW_NAMES);
      const got = treeGroups[i] ? treeGroups[i].names : [];
      if (got.join("|") !== want.join("|")) fault("D3b group [" + group.header + "] names differ from expected");
    });
  }

  const baseRest = baseLines.filter((l) => !itemRe.test(l));
  const rest = lines.filter((l) => !itemRe.test(l));
  const expected = [];
  let touched = 0;
  for (let i = 0; i < baseRest.length; i += 1) {
    let l = baseRest[i];
    if (l.includes("проходит сорок четыре случая подряд")) {
      l = l
        .replace("сорок четыре случая", words[0])
        .replace("`SMOKE PASSED 44/44`", "`SMOKE PASSED " + T + "/" + T + "`")
        .replace("`SMOKE FAILED <прошло>/44`", "`SMOKE FAILED <прошло>/" + T + "`");
      touched += 1;
    } else if (l === "Сорок четыре случая `npm run smoke`, в порядке вывода, по маршрутам.") {
      l = l.replace("Сорок четыре случая", words[1]);
      touched += 1;
    }
    expected.push(l);
    if (l === "| `search` | подстрока по названию и автору | нет |" && baseRest[i + 1] === "") {
      expected.push("");
      expected.push(R1);
      expected.push("");
      i += 1;
      touched += 1;
    }
  }
  if (touched !== 3) fault("D3c touched " + touched + " base places, want 3");
  const diff = differing(expected, rest);
  if (diff.length > 0) fault("D3c first mismatch at rest-line " + (diff[0] + 1) + ": got [" + rest[diff[0]] + "] want [" + expected[diff[0]] + "]");
}

// D4
{
  const result = git(["diff", "--name-only", BASE, "--", "docs", "nest-library/README.md", "CLAUDE.md", ".claude/CLAUDE.md", ".claude/skills"]);
  const changed = result.stdout.split("\n").filter(Boolean).sort();
  const want = ["docs/architecture.md", "docs/wire-contract.md", "nest-library/README.md"];
  if (changed.join(",") !== want.join(",")) fault("D4 changed files [" + changed.join(",") + "], want [" + want.join(",") + "]");
}

if (faults > 0) process.exit(1);
console.log("DOCS OK");
