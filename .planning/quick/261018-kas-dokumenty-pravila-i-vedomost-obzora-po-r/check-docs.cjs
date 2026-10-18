"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "4cc0b0b";
const QUICK = ".planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r";

if (process.argv.length > 2) {
  console.error("CHECK FAULT usage: node check-docs.cjs (no arguments)");
  process.exit(1);
}

const faults = [];

function fault(item, message) {
  faults.push(item);
  console.log("CHECK FAULT (" + item + ") " + message);
}

function note(item, message) {
  console.log("CHECK NOTE (" + item + ") " + message);
}

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function gitOk(args) {
  try {
    execFileSync("git", args, { cwd: ROOT, stdio: "ignore" });
    return true;
  } catch (error) {
    return false;
  }
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function read(rel) {
  return exists(rel) ? fs.readFileSync(path.join(ROOT, rel), "utf8") : null;
}

// Base text of a file; null when git cannot show it (that is a fault of the item that asked).
function baseText(item, rel) {
  try {
    return git(["show", BASE + ":" + rel]);
  } catch (error) {
    fault(item, "cannot read base text of " + rel);
    return null;
  }
}

function count(text, part) {
  return text.split(part).length - 1;
}

// Apply [line, was, now] replacements to base lines; each "was" must be found exactly once in the
// whole base text and on the named line, otherwise the table of this program is wrong (fault).
function applyReplacements(item, rel, text, table) {
  const lines = text.split("\n");
  let ok = true;
  for (const [lineNo, was, now] of table) {
    const occurrences = count(lines.join("\n"), was);
    if (occurrences !== 1) {
      fault(item, rel + " base text has " + occurrences + " occurrences of «" + was + "», expected 1");
      ok = false;
      continue;
    }
    if (!(lines[lineNo - 1] || "").includes(was)) {
      fault(item, rel + ":" + lineNo + " base line does not contain «" + was + "»");
      ok = false;
      continue;
    }
    lines[lineNo - 1] = lines[lineNo - 1].replace(was, () => now);
  }
  return ok ? lines.join("\n") : null;
}

function expectEqual(item, rel, expected) {
  const actual = read(rel);
  if (actual === null) {
    fault(item, rel + " is missing");
    return;
  }
  if (expected === null) return;
  if (actual !== expected) {
    const a = actual.split("\n");
    const e = expected.split("\n");
    let first = 0;
    while (first < a.length && first < e.length && a[first] === e[first]) first++;
    fault(item, rel + " differs from base plus the planned edits; first difference at line " + (first + 1));
  }
}

function walkFiles(relDir) {
  const out = [];
  const abs = path.join(ROOT, relDir);
  if (!fs.existsSync(abs)) return out;
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else out.push(path.relative(ROOT, full).split(path.sep).join("/"));
    }
  };
  walk(abs);
  return out.sort();
}

function section(text, heading) {
  const lines = text.split("\n");
  const start = lines.indexOf(heading);
  if (start === -1) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].startsWith("## ")) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end);
}

// ---------------------------------------------------------------- (а) CLAUDE.md

const ROOT_EDIT_1 = ["Файл ведётся вручную:", "Файл не генерируется GSD и правится только через `/gsd-quick`:"];
const ROOT_EDIT_2 = " Порядок проверки: `.claude/skills/strict-gsd/SKILL.md`.";

const baseClaude = baseText("а", "CLAUDE.md");
if (baseClaude !== null) {
  const lines = baseClaude.split("\n");
  const occurrences = count(baseClaude, ROOT_EDIT_1[0]);
  if (occurrences !== 1 || !lines[2].includes(ROOT_EDIT_1[0])) {
    fault("а", "base CLAUDE.md line 3 does not contain «" + ROOT_EDIT_1[0] + "» exactly once");
  } else if (!lines[10].endsWith("в файл продолжения.")) {
    fault("а", "base CLAUDE.md line 11 does not end with «в файл продолжения.»");
  } else {
    lines[2] = lines[2].replace(ROOT_EDIT_1[0], () => ROOT_EDIT_1[1]);
    lines[10] += ROOT_EDIT_2;
    expectEqual("а", "CLAUDE.md", lines.join("\n"));
  }
}
{
  const current = read("CLAUDE.md");
  if (current !== null) {
    const lines = current.split("\n");
    if (!lines[2].includes(ROOT_EDIT_1[1])) fault("а", "CLAUDE.md line 3 does not say «" + ROOT_EDIT_1[1] + "»");
    if (lines[2].includes("ведётся вручную")) fault("а", "CLAUDE.md line 3 still says «ведётся вручную»");
    if (!lines[10].endsWith("Порядок проверки: `.claude/skills/strict-gsd/SKILL.md`.")) {
      fault("а", "CLAUDE.md line 11 does not end with the link to the skill strict-gsd");
    }
  }
}

// ---------------------------------------------------------------- (б) skill

const SKILL = ".claude/skills/strict-gsd/SKILL.md";
const EXAMPLES = ".claude/skills/strict-gsd/examples.md";
const WORKFLOWS = ".claude/gsd-core/workflows";

let skillDescription = null;
{
  const skill = read(SKILL);
  if (skill === null) {
    fault("б", SKILL + " is missing");
  } else {
    const lines = skill.split("\n");
    const match = /^description: (.+)$/.exec(lines[2] || "");
    if (lines[0] !== "---" || lines[1] !== "name: strict-gsd" || !match || lines[3] !== "---") {
      fault("б", SKILL + " lines 1-4 are not ---, name: strict-gsd, description: ..., ---");
    } else {
      skillDescription = match[1];
      if (skillDescription.length > 1024) fault("б", "description is longer than 1024 characters");
      if (skillDescription.includes(": ")) fault("б", "description contains «: »");
      if (skillDescription.includes(" #")) fault("б", "description contains « #»");
      if (skillDescription.includes("|")) fault("б", "description contains «|»");
    }
    if (!lines.includes("# Строго по GSD")) fault("б", SKILL + " has no line «# Строго по GSD»");
    const expectedHeadings = [
      "## Правило",
      "## Порядок перед каждым шагом",
      "## Что считать нарушением",
      "## Что не нарушение",
      "## Примеры",
    ];
    const headings = lines.filter((line) => line.startsWith("## "));
    if (JSON.stringify(headings) !== JSON.stringify(expectedHeadings)) {
      fault("б", SKILL + " level-2 headings are not the five planned ones in order: " + JSON.stringify(headings));
    }
    const rule = section(skill, "## Правило");
    if (rule === null) {
      fault("б", SKILL + " has no section «Правило»");
    } else {
      if (baseClaude !== null && !rule.includes(baseClaude.split("\n")[10])) {
        fault("б", SKILL + " section «Правило» has no line equal to line 11 of base CLAUDE.md");
      }
      if (!rule.includes("Тот же текст стоит в корневом `CLAUDE.md`. Меняется правило — меняются оба места одним решением.")) {
        fault("б", SKILL + " section «Правило» lacks the sentence about the two places");
      }
    }
    const order = section(skill, "## Порядок перед каждым шагом");
    if (order === null) {
      fault("б", SKILL + " has no section «Порядок перед каждым шагом»");
    } else {
      for (let n = 1; n <= 5; n++) {
        if (!order.some((line) => line.startsWith(n + ". "))) fault("б", SKILL + " section «Порядок» has no item " + n + ".");
      }
    }
    const examples = section(skill, "## Примеры");
    if (examples === null || !examples.join("\n").includes("[examples.md](examples.md)")) {
      fault("б", SKILL + " section «Примеры» lacks [examples.md](examples.md)");
    }
    for (const part of ["quick.md:508-509", "execute-plan.md:432-446", ":489-494"]) {
      if (!skill.includes(part)) fault("б", SKILL + " lacks «" + part + "»");
    }
    if (lines.length > 101) fault("б", SKILL + " is longer than 100 lines");
  }
}
{
  const examples = read(EXAMPLES);
  if (examples === null) {
    fault("б", EXAMPLES + " is missing");
  } else {
    const lines = examples.split("\n");
    if (lines[0] !== "# Строго по GSD: примеры из истории проекта") fault("б", EXAMPLES + " line 1 is not the planned title");
    const headings = lines.filter((line) => line.startsWith("## "));
    if (headings.length !== 3 || !headings[0].startsWith("## 1.") || !headings[1].startsWith("## 2.") || !headings[2].startsWith("## 3.")) {
      fault("б", EXAMPLES + " level-2 headings are not exactly ## 1., ## 2., ## 3.");
    }
    for (const part of [
      "quick.md:300-343",
      "quick/steps/plan-checker-loop.md:12-21",
      "quick/steps/worktree-pre-dispatch-commit.md:16-55",
      "quick/steps/quick-verification.md:36",
      ".continue-here.md:57",
      "261016-lba-PLAN.md:296",
      "261016-lba-SUMMARY.md:83-85",
      "d354860",
      "e22f9d5",
      "4cc0b0b",
    ]) {
      if (!examples.includes(part)) fault("б", EXAMPLES + " lacks «" + part + "»");
    }
  }
}
for (const hash of ["d354860", "e22f9d5", "4cc0b0b"]) {
  if (!gitOk(["merge-base", "--is-ancestor", hash, "HEAD"])) fault("б", "commit " + hash + " is not an ancestor of HEAD");
}
{
  const anchors = [
    [".planning/phases/06-privesti-etalon-k-kontraktu-provoda/.continue-here.md", 57, "отклонения по слову человека"],
    [".planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-PLAN.md", 296, "Проверка плана (круг 1) подняла объём как предупреждение"],
    [".planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-SUMMARY.md", 83, "## Обоснование объёма (факт 11)"],
    [".planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-SUMMARY.md", 85, "16 путей при пороге проверки объёма 15"],
  ];
  const workflowAnchors = [
    ["quick.md", 340, 'subagent_type="gsd-planner"'],
    ["quick.md", 508, "Do NOT commit docs artifacts"],
    ["quick.md", 509, "Do NOT update ROADMAP.md"],
    ["quick/steps/plan-checker-loop.md", 12, "Verify-command path probe"],
    ["quick/steps/plan-checker-loop.md", 20, "check verify-command-paths"],
    ["quick/steps/quick-verification.md", 36, "query verification.status"],
    ["quick/steps/worktree-pre-dispatch-commit.md", 16, "QUICK_PLAN_PARENT"],
    ["quick/steps/worktree-pre-dispatch-commit.md", 46, "pre-dispatch artifacts"],
    ["execute-plan.md", 433, "Skip this step if running in parallel mode"],
    ["execute-plan.md", 490, "Run this step only when NOT executing inside a git worktree"],
  ];
  const check = (rel, lineNo, part) => {
    const text = read(rel);
    if (text === null) {
      fault("б", "anchor file " + rel + " is missing");
      return;
    }
    if (!(text.split("\n")[lineNo - 1] || "").includes(part)) fault("б", rel + ":" + lineNo + " does not contain «" + part + "»");
  };
  for (const [rel, lineNo, part] of anchors) check(rel, lineNo, part);
  if (exists(WORKFLOWS)) {
    for (const [rel, lineNo, part] of workflowAnchors) check(WORKFLOWS + "/" + rel, lineNo, part);
  } else {
    note("б", ".claude/gsd-core is not in this checkout, workflow anchors not checked");
  }
}
{
  const baseProject = baseText("б", ".claude/CLAUDE.md");
  if (baseProject !== null && skillDescription !== null) {
    const lines = baseProject.split("\n");
    const at = lines.map((line, i) => (line.startsWith("| symmetry |") ? i : -1)).filter((i) => i !== -1);
    if (at.length !== 1) {
      fault("б", "base .claude/CLAUDE.md has " + at.length + " lines starting with «| symmetry |», expected 1");
    } else {
      lines.splice(at[0] + 1, 0, "| strict-gsd | " + skillDescription + " | `.claude/skills/strict-gsd/SKILL.md` |");
      expectEqual("б", ".claude/CLAUDE.md", lines.join("\n"));
    }
  }
  const current = read(".claude/CLAUDE.md");
  if (current !== null && current.split("\n").filter((line) => line.startsWith("| strict-gsd |")).length !== 1) {
    fault("б", ".claude/CLAUDE.md must have exactly one line starting with «| strict-gsd |»");
  }
}

// ---------------------------------------------------------------- (в) port words

const PORT_REPLACEMENTS = {
  "docs/architecture.md": [
    [105, "привязан фабрикой к своему читающему порту", "привязан фабрикой к своему порту чтения"],
    [105, "та же третья форма читающего порта, `existsById`", "та же третья форма порта чтения, `existsById`"],
    [152, "**Пишущий порт узкий**", "**Порт записи узкий**"],
    [152, "третья форма метода читающего порта, ниже.", "третья форма метода порта чтения, ниже."],
    [154, "**Читающий порт** имеет", "**Порт чтения** имеет"],
    [154, "идут мимо пишущего порта:", "идут мимо порта записи:"],
    [156, "Третья форма метода читающего порта — проверка наличия", "Третья форма метода порта чтения — проверка наличия"],
    [156, "всегда на читающем порте:", "всегда на порте чтения:"],
    [156, "проверку наличия пишущий порт не несёт", "проверку наличия порт записи не несёт"],
  ],
  "nest-library/README.md": [
    [45, "через узкий пишущий порт", "через узкий порт записи"],
    [46, "читает одну книгу через читающий порт,", "читает одну книгу через порт чтения,"],
    [48, "два своих читающих порта выдач отвечают", "два своих порта чтения выдач отвечают"],
    [48, "пишущий порт выдач только добавляет выдачу", "порт записи выдач только добавляет выдачу"],
    [49, "читает одну выдачу через читающий порт,", "читает одну выдачу через порт чтения,"],
    [52, "на своём читающем порте модуля `loan`", "на своём порте чтения модуля `loan`"],
    [52, "(третья форма метода читающего порта, раздел 4", "(третья форма метода порта чтения, раздел 4"],
    [52, "Пишущие порты обоих модулей держат только `add`.", "Порты записи обоих модулей держат только `add`."],
    [52, "за ним — читающий порт книг)", "за ним — порт чтения книг)"],
    [54, "тот же срез страницы `readOffsetPage` со своим пределом;", "тот же срез страницы `readOffsetPage` с общим пределом;"],
    [311, "к читающему порту книг и его экспорт", "к порту чтения книг и его экспорт"],
  ],
  ".claude/skills/symmetry/examples.md": [
    [7, "Записанная форма — третья форма метода читающего порта:", "Записанная форма — третья форма метода порта чтения:"],
    [7, "абзац «Третья форма метода читающего порта»", "абзац «Третья форма метода порта чтения»"],
    [9, "метод `existsById` читающего порта книг", "метод `existsById` порта чтения книг"],
    [9, "Оба порта читающие, оба отвечают да или нет", "Оба — порты чтения, оба отвечают да или нет"],
    [9, "Пишущие порты `book` и `loan` держат только `add`.", "Порты записи `book` и `loan` держат только `add`."],
    [11, "спрашивал пишущий порт выдач, сегодня `LoanRepository`", "спрашивал порт записи выдач, сегодня `LoanRepository`"],
    [11, "искателе на пишущем порте и абзац", "искателе на порте записи и абзац"],
    [13, "с пишущего порта книг ушло", "с порта записи книг ушло"],
    [60, "у выдач на один читающий порт больше", "у выдач на один порт чтения больше"],
  ],
};

for (const [rel, table] of Object.entries(PORT_REPLACEMENTS)) {
  const base = baseText("в", rel);
  if (base !== null) expectEqual("в", rel, applyReplacements("в", rel, base, table));
}
{
  const files = [...walkFiles("docs"), "nest-library/README.md", "CLAUDE.md", ...walkFiles(".claude/skills")];
  const forbidden = /(пишущ|читающ)[а-яё]*\s+порт|порт[а-яё]*\s+(пишущ|читающ)/gi;
  const allowed = /порт(а|у|е|ом)? (записи|чтения)/g;
  let positive = 0;
  for (const rel of files) {
    const text = read(rel);
    if (text === null) continue;
    positive += (text.match(allowed) || []).length;
    const lines = text.split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (/(пишущ|читающ)[а-яё]*\s+порт|порт[а-яё]*\s+(пишущ|читающ)/i.test(lines[i])) {
        fault("в", rel + ":" + (i + 1) + " still uses the old port word");
      }
    }
    // A match that spans a line break is not caught line by line.
    const whole = text.match(forbidden) || [];
    const perLine = lines.filter((line) => /(пишущ|читающ)[а-яё]*\s+порт|порт[а-яё]*\s+(пишущ|читающ)/i.test(line)).length;
    if (whole.length > 0 && perLine === 0) fault("в", rel + " still uses the old port word across a line break");
  }
  if (positive < 35) fault("в", "«порт записи/чтения» occurs " + positive + " times, expected at least 35");
}

// ---------------------------------------------------------------- (г) wire-contract

const HTTP_REPLIER_REASON =
  " Отдельной детали для этого в образцах нет: GitLab пишет if/else в каждом маршруте (`lib/api/bulk_imports.rb:117-121`: `present` при успехе, `render_api_error!` при отказе), eshop — `TypedResults.Ok()` / `TypedResults.Problem(...)` прямо в маршруте (`src/Ordering.API/Apis/OrdersApi.cs:45-48`); у нас это вынесено в одну деталь ради единственного `throw`, слово `HttpReplier` своё (решение 2026-10-18).";
{
  const base = baseText("г", "docs/wire-contract.md");
  if (base !== null) {
    const lines = base.split("\n");
    if (!(lines[255] || "").startsWith("В боевом в домене, сценариях и адаптерах `throw` нет вообще.")) {
      fault("г", "base docs/wire-contract.md line 256 is not the paragraph about the only throw");
    } else {
      lines[255] += HTTP_REPLIER_REASON;
      expectEqual("г", "docs/wire-contract.md", lines.join("\n"));
    }
  }
  const current = read("docs/wire-contract.md");
  if (current !== null && !current.includes("слово `HttpReplier` своё (решение 2026-10-18)")) {
    fault("г", "docs/wire-contract.md lacks «слово `HttpReplier` своё (решение 2026-10-18)»");
  }
}

// ---------------------------------------------------------------- (д) README page limit

{
  const readme = read("nest-library/README.md");
  if (readme !== null) {
    if (!readme.includes("`readOffsetPage` с общим пределом")) fault("д", "README lacks «`readOffsetPage` с общим пределом»");
    if (readme.includes("со своим пределом")) fault("д", "README still says «со своим пределом»");
  }
}

// ---------------------------------------------------------------- (е) review ledger

const LEDGER = ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md";
const DECISIONS = {
  "WR-01": "skipped",
  "WR-02": "fixed",
  "WR-03": "fixed",
  "WR-04": "fixed",
  "WR-05": "fixed",
  "IN-01": "fixed",
  "IN-02": "fixed",
  "IN-03": "deferred",
  "IN-04": "fixed",
};
const LEDGER_ROWS = [
  "| WR-01 | warning | skipped | решение человека 2026-10-18: тип и форму проверяет только край, внутри тип не перепроверяется (GitLab app/models/project.rb:684-690, Nomulus RequestParameters.java:70,92); код не менялся, фраза в docs/architecture.md §6 — quick 261018-j8t |",
  "| WR-02 | warning | fixed | quick 261018-j8t: b4fe262 (merge e22f9d5); readOffsetPage проверяет skip (VALUE_NOT_ALLOWED, поле skip); verified 6/6; smoke 85/85 |",
  "| WR-03 | warning | fixed | quick 261018-j8t: 580c4a5 (merge e22f9d5); normalizeUuid для id книги, id и bookId выдачи; smoke cases 83–84; verified 6/6 |",
  "| WR-04 | warning | fixed | quick 261015-j00: 9d37fcb; padded loan (case 49) и padded ids в пути (cases 81, 82) |",
  "| WR-05 | warning | fixed | quick 261018-kas: CLAUDE.md строка 3 «не генерируется GSD, правится только через /gsd-quick» |",
  "| IN-01 | info | fixed | quick 261015-pts: bb60550, a9ff33c, 4e91d26 (merge 1223882); имя таблицы \"books\" в одном месте |",
  "| IN-02 | info | fixed | quick 261018-j8t: 075261c (merge e22f9d5); в pipeline.ts экспортируется только Pipeline |",
  "| IN-03 | info | deferred | решение человека 2026-10-18: в фазу 7 вместе с транзакцией и идемпотентностью (уникальность при «проверил → записал»: ключ в записи или транзакция); фазы 7 в ROADMAP ещё нет и вопрос ещё не записан — впереди /gsd-phase и /gsd-capture по слову человека (261018-kas-SUMMARY.md, «Отложенные шаги») |",
  "| IN-04 | info | fixed | quick 261018-kas: скил .claude/skills/strict-gsd, ссылка в CLAUDE.md |",
];

{
  const base = baseText("е", LEDGER);
  if (base !== null) {
    const lines = base.split("\n");
    let ok = true;
    for (const id of Object.keys(DECISIONS)) {
      const at = lines.indexOf("  - id: " + id);
      if (at === -1 || lines[at + 2] !== "    disposition: open") {
        fault("е", "base ledger has no «  - id: " + id + "» block with «    disposition: open» two lines below");
        ok = false;
      } else {
        lines[at + 2] = "    disposition: " + DECISIONS[id];
      }
    }
    const openAt = lines.indexOf("open: 9");
    if (openAt === -1) {
      fault("е", "base ledger has no line «open: 9»");
      ok = false;
    } else {
      lines[openAt] = "open: 0";
    }
    // Table rows 59-67 of the base are the nine open rows, in the order of DECISIONS.
    const ids = Object.keys(DECISIONS);
    for (let i = 0; i < ids.length; i++) {
      if (!(lines[58 + i] || "").startsWith("| " + ids[i] + " | ")) {
        fault("е", "base ledger line " + (59 + i) + " is not the row of " + ids[i]);
        ok = false;
      }
    }
    if (ok) {
      lines.splice(58, ids.length, ...LEDGER_ROWS);
      expectEqual("е", LEDGER, lines.join("\n"));
    }
  }
  const current = read(LEDGER);
  if (current === null) {
    fault("е", LEDGER + " is missing");
  } else {
    const lines = current.split("\n");
    if (lines.includes("    disposition: open")) fault("е", "ledger still has «    disposition: open»");
    if (current.includes("| open |")) fault("е", "ledger table still has «| open |»");
    for (const line of ["open: 0", "total: 11", "recorded: 2026-10-14T15:28:50.683Z"]) {
      if (!lines.includes(line)) fault("е", "ledger lacks the line «" + line + "»");
    }
    const expected = { ...DECISIONS, "CR-01": "fixed", "WR-06": "fixed" };
    for (const [id, value] of Object.entries(expected)) {
      const at = lines.indexOf("  - id: " + id);
      const front = at === -1 ? null : lines[at + 2];
      if (front !== "    disposition: " + value) fault("е", "frontmatter of " + id + " is not «disposition: " + value + "»");
      const rows = lines.filter((line) => line.startsWith("| " + id + " | "));
      if (rows.length !== 1) {
        fault("е", "ledger table has " + rows.length + " rows for " + id + ", expected 1");
      } else {
        const cells = rows[0].split(" | ");
        if (cells[2] !== value) fault("е", "table row of " + id + " has disposition «" + cells[2] + "», frontmatter says «" + value + "»");
      }
    }
    for (const row of LEDGER_ROWS) {
      for (const hash of row.match(/\b[0-9a-f]{7}\b/g) || []) {
        if (!gitOk(["merge-base", "--is-ancestor", hash, "HEAD"])) fault("е", "hash " + hash + " in the ledger is not an ancestor of HEAD");
      }
    }
  }
}

// ---------------------------------------------------------------- (ж) boundaries

{
  const FILES_MODIFIED = [
    "CLAUDE.md",
    ".claude/CLAUDE.md",
    ".claude/skills/strict-gsd/SKILL.md",
    ".claude/skills/strict-gsd/examples.md",
    "docs/architecture.md",
    "docs/wire-contract.md",
    "nest-library/README.md",
    ".claude/skills/symmetry/examples.md",
    LEDGER,
    QUICK + "/check-docs.cjs",
  ];
  const SERVICE = [
    QUICK + "/261018-kas-PLAN.md",
    QUICK + "/261018-kas-SUMMARY.md",
    QUICK + "/261018-kas-VERIFICATION.md",
    ".planning/STATE.md",
  ];
  if (!gitOk(["merge-base", "--is-ancestor", BASE, "HEAD"])) {
    fault("ж", BASE + " is not an ancestor of HEAD");
  } else {
    const changed = git(["diff", "--name-only", BASE, "HEAD"]).split("\n").filter((line) => line !== "");
    for (const rel of FILES_MODIFIED) {
      if (!changed.includes(rel)) fault("ж", rel + " is not in the diff " + BASE + "..HEAD");
    }
    for (const rel of changed) {
      if (!FILES_MODIFIED.includes(rel) && !SERVICE.includes(rel)) fault("ж", rel + " is changed but is not planned");
    }
    const status = git(["status", "--porcelain", "--", ...FILES_MODIFIED]).split("\n").filter((line) => line !== "");
    for (const line of status) fault("ж", "not committed: " + line);
  }
}

if (faults.length === 0) {
  console.log("CHECK PASSED");
  process.exit(0);
}
console.log("CHECK FAILED " + faults.length);
process.exit(1);
