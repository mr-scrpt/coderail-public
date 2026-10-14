"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..", "..", "..");
const BASE = "23f990e";
const FILE = "CLAUDE.md";
const HEADINGS = ["Симметрия решений", "Строго по GSD"];
const RULE =
  "Любое изменение файлов проекта идёт только через команду GSD (`/gsd-quick`, `/gsd-debug`, `/gsd-execute-phase` и остальные), даже на одну строку; правка «вручную» запрещена. " +
  "Перед каждым шагом агент сверяет, что именно этот шаг предписан GSD: открывает воркфлоу в `.claude/gsd-core/workflows/` и спрашивает маршрут у `gsd-tools` (`query verification.status`, `query init.*`), а не действует по памяти, и называет файл и строку, откуда взят шаг. " +
  "Служебные записи оркестратора (STATE.md, ведомость обзора, файл продолжения) делаются только там, где это предписывает шаг воркфлоу. " +
  "Отклонение от воркфлоу допустимо только по прямому слову человека и записывается в SUMMARY или в файл продолжения.";
const UNTOUCHED = [".claude/CLAUDE.md", ".claude/skills", "nest-library", "docs"];
const SHELL_WORDS = ["git", "npm", "npx", "node", "rm", "curl", "wget", "bash", "sh", "sudo", "grep", "find", "sed", "fish", "chmod", "mv", "cp", "gsd-tools"];

const faults = [];
const fault = (kind, msg) => faults.push(`${kind}: ${msg}`);
const git = (...args) => {
  const r = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  return { code: r.status, out: r.stdout || "" };
};
const lines = (s) => s.split("\n").filter((l) => l !== "");
const outsidePlanning = (p) => !p.startsWith(".planning/");

const abs = path.join(ROOT, FILE);
const live = fs.existsSync(abs) ? fs.readFileSync(abs, "utf8") : null;
if (live === null) {
  fault("content", `missing file ${FILE}`);
} else {
  if (!live.endsWith("\n")) fault("content", "no trailing newline");
  const count = (live.match(/\n/g) || []).length;
  if (count > 40) fault("content", `${count} lines, limit 40`);

  const all = live.split("\n");
  const headings = all.filter((l) => l.startsWith("## ")).map((l) => l.slice(3));
  if (JSON.stringify(headings) !== JSON.stringify(HEADINGS)) fault("content", `level-2 headings are ${JSON.stringify(headings)}, expected ${JSON.stringify(HEADINGS)}`);
  const at = all.indexOf("## Строго по GSD");
  const body = at === -1 ? [] : all.slice(at + 1).filter((l) => l.trim() !== "");
  if (at === -1) fault("content", "no heading «Строго по GSD»");
  else if (body.length !== 1 || body[0] !== RULE) fault("content", "paragraph under «Строго по GSD» is not exactly the owner's text");

  const base = git("show", `${BASE}:${FILE}`);
  if (base.code !== 0) fault("content", `cannot read ${BASE}:${FILE}`);
  else if (live !== `${base.out}\n## Строго по GSD\n\n${RULE}\n`) fault("content", `${FILE} is not ${BASE} plus blank line, heading, blank line, paragraph`);
  const numstat = git("diff", "--numstat", BASE, "--", FILE).out.trim();
  if (numstat !== `4\t0\t${FILE}`) fault("content", `diff against ${BASE} is ${JSON.stringify(numstat)}, expected 4 added and 0 removed`);

  if (live.includes("```") || live.includes("~~~")) fault("content", "fenced code block found; the file carries no runnable blocks");
  for (const l of all) {
    if (/^( {4}|\t)/.test(l)) fault("content", `indented code line: ${l}`);
    if (/^\s*\$ /.test(l) || SHELL_WORDS.includes(l.trim().split(/\s+/)[0])) fault("content", `shell command line: ${l}`);
  }
  for (const m of live.matchAll(/`([^`\n]+)`/g)) {
    const words = m[1].trim().split(/\s+/);
    if (words.length > 1 && SHELL_WORDS.includes(words[0])) fault("content", `inline shell command \`${m[1]}\``);
  }
}

if (git("merge-base", "--is-ancestor", BASE, "HEAD").code !== 0) fault("scope", `${BASE} is not an ancestor of HEAD`);
const committed = lines(git("diff", "--name-only", BASE, "HEAD").out).filter(outsidePlanning);
if (JSON.stringify(committed) !== JSON.stringify([FILE])) fault("scope", `committed change outside .planning/ since ${BASE} is ${JSON.stringify(committed)}, expected ["${FILE}"]`);
const dirty = lines(git("diff", "--name-only", "HEAD").out).filter(outsidePlanning);
if (dirty.length > 0) fault("scope", `uncommitted tracked changes outside .planning/: ${JSON.stringify(dirty)}`);
if (git("diff", "--quiet", BASE, "--", ...UNTOUCHED).code !== 0) fault("scope", `${UNTOUCHED.join(", ")} changed since ${BASE}`);

if (faults.length > 0) {
  for (const f of faults) console.log(`GSD RULE FAULT ${f}`);
  process.exitCode = 1;
} else {
  console.log("GSD RULE OK");
}
