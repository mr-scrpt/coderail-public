"use strict";
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..", "..", "..");
const faults = [];
const fault = (msg) => faults.push(msg);
const read = (rel) => {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) {
    fault(`missing file ${rel}`);
    return null;
  }
  return fs.readFileSync(abs, "utf8");
};
const exists = (rel) => fs.existsSync(path.join(ROOT, rel.replace(/\/$/, "")));
const newlineCount = (text) => (text.match(/\n/g) || []).length;

const RULE =
  "Один и тот же вопрос (есть ли запись, дать одну, дать список, записать, отказать) во всех модулях решается одной формой и теми же видами файлов. " +
  "Перед новым решением найди, как тот же вопрос уже решён в соседнем модуле и в `docs/architecture.md`: повтори форму или измени её везде одним записанным решением. " +
  "Похожее, но не одинаковое, считается нарушением. " +
  "Расхождение допустимо только с записанной причиной.";
const SKILL_PATH = ".claude/skills/symmetry/SKILL.md";
const EXAMPLES_PATH = ".claude/skills/symmetry/examples.md";
const SHELL_WORDS = ["git", "npm", "npx", "node", "rm", "curl", "wget", "bash", "sh", "sudo", "grep", "find", "sed", "fish", "chmod", "mv", "cp"];

function inlineCode(text) {
  return Array.from(text.matchAll(/`([^`\n]+)`/g), (m) => m[1]);
}

function commonTextChecks(rel, text) {
  if (text.includes("```")) fault(`${rel}: fenced code block found; instruction files carry no runnable blocks`);
  if (text.includes("<!-- GSD:")) fault(`${rel}: GSD section marker found`);
  for (const code of inlineCode(text)) {
    const first = code.trim().split(/\s+/)[0];
    if (code.includes(" ") && SHELL_WORDS.includes(first)) fault(`${rel}: inline shell command \`${code}\``);
    const looksLikePath = code.includes("/") && !code.includes(" ") && !code.includes("*") && !code.includes("(");
    if (looksLikePath && !exists(code)) fault(`${rel}: referenced path does not exist: ${code}`);
  }
}

function sections(text) {
  const out = [];
  let current = null;
  for (const line of text.split("\n")) {
    if (line.startsWith("## ")) {
      current = { heading: line.slice(3), body: [] };
      out.push(current);
    } else if (current && line.trim() !== "") {
      current.body.push(line);
    }
  }
  return out;
}

const root = read("CLAUDE.md");
if (root !== null) {
  if (!root.endsWith("\n")) fault("CLAUDE.md: no trailing newline");
  if (newlineCount(root) > 40) fault(`CLAUDE.md: ${newlineCount(root)} lines, limit 40`);
  const lines = root.split("\n");
  if (!lines[0].startsWith("# ")) fault("CLAUDE.md: first line is not a level-1 heading");
  const firstSection = root.indexOf("\n## ");
  const intro = lines.slice(1, firstSection === -1 ? lines.length : root.slice(0, firstSection).split("\n").length).filter((l) => l.trim() !== "");
  if (intro.length !== 1) fault(`CLAUDE.md: intro must be one paragraph, found ${intro.length} lines`);
  const secs = sections(root);
  if (secs.length < 1) fault("CLAUDE.md: no rule sections");
  if (secs.length >= 1 && secs[0].heading !== "Симметрия решений") fault(`CLAUDE.md: first rule is "${secs[0].heading}", expected "Симметрия решений"`);
  for (const s of secs) {
    if (s.body.length !== 1) fault(`CLAUDE.md: rule "${s.heading}" must be exactly one paragraph line, found ${s.body.length}`);
  }
  const sym = secs.find((s) => s.heading === "Симметрия решений");
  const expected = `${RULE} Порядок проверки: \`${SKILL_PATH}\`.`;
  if (!sym || sym.body[0] !== expected) fault("CLAUDE.md: symmetry paragraph differs from the owner's rule text plus the skill pointer");
  commonTextChecks("CLAUDE.md", root);
}

const skill = read(SKILL_PATH);
if (skill !== null) {
  if (!skill.endsWith("\n")) fault("SKILL.md: no trailing newline");
  if (newlineCount(skill) > 100) fault(`SKILL.md: ${newlineCount(skill)} lines, limit 100`);
  const lines = skill.split("\n");
  const close = lines.indexOf("---", 1);
  if (lines[0] !== "---" || close === -1) {
    fault("SKILL.md: frontmatter must open on line 1 with --- and close with ---");
  } else {
    const fm = lines.slice(1, close);
    const keys = fm.map((l) => (l.match(/^([a-z_-]+):/) || [])[1]);
    if (fm.length !== 2 || keys[0] !== "name" || keys[1] !== "description") fault(`SKILL.md: frontmatter must be exactly two one-line keys name and description, found ${JSON.stringify(keys)}`);
    const name = (fm[0] || "").replace(/^name:\s*/, "");
    const desc = (fm[1] || "").replace(/^description:\s*/, "");
    if (name !== "symmetry" || !/^[a-z0-9-]{1,64}$/.test(name)) fault(`SKILL.md: name must be "symmetry" (directory name), got "${name}"`);
    const len = Array.from(desc).length;
    if (len < 1 || len > 1500) fault(`SKILL.md: description length ${len}, allowed 1..1500`);
    if (/^[-?:,\[\]{}#&*!|>'"%@`]/.test(desc)) fault("SKILL.md: description starts with a YAML indicator character");
    if (desc.includes(": ") || desc.includes(" #") || desc.endsWith(":") || desc.includes("\t")) fault("SKILL.md: description is not a safe plain YAML scalar (contains ': ', ' #', tab or ends with ':')");
  }
  const body = lines.slice(close + 1);
  if (body.filter((l) => l === RULE).length !== 1) fault("SKILL.md: rule paragraph must appear exactly once, word for word as in CLAUDE.md");
  if (!skill.includes("[examples.md](examples.md)")) fault("SKILL.md: no link [examples.md](examples.md)");
  commonTextChecks("SKILL.md", skill);
}

const examples = read(EXAMPLES_PATH);
if (examples !== null) {
  const secs = sections(examples);
  if (secs.length < 2 || secs.length > 3) fault(`examples.md: ${secs.length} examples, expected 2..3`);
  commonTextChecks("examples.md", examples);
  const kindOf = (p) => {
    const parts = path.basename(p).split(".");
    return parts.length >= 3 ? parts[parts.length - 2] : null;
  };
  let pairRows = 0;
  for (const line of examples.split("\n").filter((l) => l.startsWith("|"))) {
    const paths = inlineCode(line).filter((c) => c.startsWith("nest-library/"));
    if (paths.length === 0) continue;
    if (paths.length !== 2) {
      fault(`examples.md: table row must cite one book file and one loan file: ${line}`);
      continue;
    }
    pairRows += 1;
    const [b, l] = paths;
    if (!b.startsWith("nest-library/src/modules/book/") || !l.startsWith("nest-library/src/modules/loan/")) fault(`examples.md: row order must be book then loan: ${line}`);
    if (kindOf(b) === null || kindOf(b) !== kindOf(l)) fault(`examples.md: row pairs different kinds ${kindOf(b)} / ${kindOf(l)}`);
    const label = (inlineCode(line)[0] || "");
    if (label !== kindOf(b)) fault(`examples.md: row label \`${label}\` is not the kind of its files (${kindOf(b)})`);
  }
  if (pairRows < 10) fault(`examples.md: only ${pairRows} book/loan rows, expected at least 10`);

  const CLAIMS = [
    ["nest-library/src/modules/loan/application/loan-book.port-query.ts", "exists(bookId: string): Promise<boolean>;"],
    ["nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts", "return this.table.has(bookId);"],
    ["nest-library/src/modules/loan/application/create-loan.mutation.ts", "this.ensureBookExists(ctx)"],
    ["nest-library/src/modules/loan/application/create-loan.mutation.ts", "await this.books.exists(ctx.command.bookId)"],
    ["nest-library/src/modules/loan/application/create-loan.mutation.ts", "this.ensureBookFree(ctx)"],
    ["nest-library/src/modules/loan/application/create-loan.mutation.ts", "await this.loans.findActiveByBookId(ctx.command.bookId)"],
    ["nest-library/src/modules/loan/application/loan.port-mutation.ts", "findActiveByBookId(bookId: string): Promise<Loan | undefined>;"],
    ["nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts", "memoryLoanMapperPersistence.toLoan(record)"],
    ["nest-library/src/modules/loan/infrastructure/http/loan.controller.ts", "@Post()"],
    ["docs/architecture.md", "Третья форма метода читающего порта"],
    ["docs/architecture.md", "намеренно поименованный искатель"],
    ["docs/architecture.md", "решение по бизнес-правилу принимается на сущности"],
  ];
  for (const [rel, needle] of CLAIMS) {
    const text = read(rel);
    if (text !== null && !text.includes(needle)) fault(`live tree: ${rel} no longer contains ${needle}`);
  }
  const free = read("nest-library/src/modules/loan/application/create-loan.mutation.ts");
  if (free !== null) {
    const start = free.indexOf("private async ensureBookFree(");
    const end = free.indexOf("private async", start + 1);
    const bodyText = start === -1 ? "" : free.slice(start, end === -1 ? free.length : end);
    if (!/return activeLoan\s*\?/.test(bodyText) || /activeLoan\./.test(bodyText)) fault("live tree: ensureBookFree no longer just tests the found loan for presence");
  }
  const controller = read("nest-library/src/modules/loan/infrastructure/http/loan.controller.ts");
  if (controller !== null && controller.includes("@Get(")) fault("live tree: loan.controller.ts now has a read route, example 3 is stale");
  const kindsIn = (mod) => {
    const out = new Set();
    const walk = (dir) => {
      for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
        const rel = `${dir}/${e.name}`;
        if (e.isDirectory()) walk(rel);
        else if (kindOf(rel)) out.add(kindOf(rel));
      }
    };
    walk(`nest-library/src/modules/${mod}`);
    return out;
  };
  const bookKinds = kindsIn("book");
  const loanKinds = kindsIn("loan");
  for (const k of ["criteria", "query", "view", "constant-sort-keys", "constant-sort-columns"]) {
    if (!bookKinds.has(k)) fault(`live tree: book has no ${k} file, example 3 is stale`);
    if (loanKinds.has(k)) fault(`live tree: loan has a ${k} file, example 3 is stale`);
    if (!examples.includes(`\`${k}\``)) fault(`examples.md: example 3 does not name the kind ${k}`);
  }
  for (const id of ["exists(bookId: string): Promise<boolean>", "ensureBookExists", "ensureBookFree", "findActiveByBookId", "@Post()"]) {
    if (!examples.includes(id)) fault(`examples.md: does not name ${id}`);
  }
}

if (faults.length > 0) {
  for (const f of faults) console.log(`SYMMETRY FAULT ${f}`);
  process.exitCode = 1;
} else {
  console.log("SYMMETRY OK");
}
