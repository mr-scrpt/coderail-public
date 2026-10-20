"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..", "..", "..");
const BASE = "48c9bea";
const FALLBACK_LINE = "No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.";
const START = "<!-- GSD:skills-start source:skills/ -->";
const END = "<!-- GSD:skills-end -->";
const NEW_PATHS = ["CLAUDE.md", ".claude/CLAUDE.md", ".claude/skills/symmetry/SKILL.md", ".claude/skills/symmetry/examples.md"];
const TRACKED_CLAUDE = [".claude/CLAUDE.md", ".claude/skills/symmetry/SKILL.md", ".claude/skills/symmetry/examples.md"];

const faults = [];
const fault = (msg) => faults.push(msg);
const git = (...args) => {
  const r = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  return { code: r.status, out: r.stdout || "", err: r.stderr || "" };
};
const lines = (s) => s.split("\n").filter((l) => l !== "");
const sameSet = (a, b) => a.length === b.length && [...a].sort().join("\n") === [...b].sort().join("\n");

function skillRow() {
  const text = fs.readFileSync(path.join(ROOT, ".claude/skills/symmetry/SKILL.md"), "utf8");
  const fm = text.split("\n");
  const close = fm.indexOf("---", 1);
  const pick = (key) => {
    const line = fm.slice(1, close).find((l) => l.startsWith(`${key}:`));
    return line ? line.slice(key.length + 1).trim() : "";
  };
  const name = pick("name") || "symmetry";
  const desc = pick("description").replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\n/g, " ").trim();
  const safeName = name.replace(/\\/g, "\\\\").replace(/\|/g, "\\|");
  return `| ${safeName} | ${desc} | \`.claude/skills/symmetry/SKILL.md\` |`;
}

const ancestor = git("merge-base", "--is-ancestor", BASE, "HEAD");
if (ancestor.code !== 0) fault(`${BASE} is not an ancestor of HEAD`);

const base = git("show", `${BASE}:.claude/CLAUDE.md`);
if (base.code !== 0) {
  fault(`cannot read ${BASE}:.claude/CLAUDE.md`);
} else {
  const baseLines = base.out.split("\n");
  if (baseLines.filter((l) => l === FALLBACK_LINE).length !== 1) fault("base .claude/CLAUDE.md does not hold the fallback line exactly once");
  const table = ["| Skill | Description | Path |", "|-------|-------------|------|", skillRow()];
  const expected = baseLines.flatMap((l) => (l === FALLBACK_LINE ? table : [l])).join("\n");
  const live = fs.readFileSync(path.join(ROOT, ".claude/CLAUDE.md"), "utf8");
  if (live !== expected) {
    const a = live.split("\n");
    const b = expected.split("\n");
    const at = a.findIndex((l, i) => l !== b[i]);
    fault(`.claude/CLAUDE.md differs from base-with-table at line ${at + 1}: got ${JSON.stringify(a[at])}, expected ${JSON.stringify(b[at])}`);
  }
  const s = live.indexOf(START);
  const e = live.indexOf(END);
  if (s === -1 || e === -1 || e < s) {
    fault(".claude/CLAUDE.md: skills section markers missing");
  } else {
    const norm = (t) => t.trim().replace(/\n{3,}/g, "\n\n");
    const body = live.slice(s + START.length, e);
    if (norm(body) !== norm(`## Project Skills\n\n${table.join("\n")}`)) fault(".claude/CLAUDE.md: skills section is not what generate-claude-md would write (detectManualEdit would flag it)");
  }
}

const changed = lines(git("diff", "--name-only", BASE, "HEAD").out).filter((p) => !p.startsWith(".planning/"));
if (!sameSet(changed, NEW_PATHS)) fault(`committed change outside .planning/ since ${BASE} is ${JSON.stringify(changed)}, expected ${JSON.stringify(NEW_PATHS)}`);

const trackedClaude = lines(git("ls-files", "--", ".claude").out);
if (!sameSet(trackedClaude, TRACKED_CLAUDE)) fault(`tracked under .claude/ is ${JSON.stringify(trackedClaude)}, expected ${JSON.stringify(TRACKED_CLAUDE)}`);
if (lines(git("ls-files", "--", "CLAUDE.md").out).join() !== "CLAUDE.md") fault("root CLAUDE.md is not tracked");

const dirty = lines(git("diff", "--name-only", "HEAD").out).filter((p) => !p.startsWith(".planning/"));
if (dirty.length > 0) fault(`uncommitted tracked changes outside .planning/: ${JSON.stringify(dirty)}`);

if (git("diff", "--quiet", BASE, "--", ".planning/config.json").code !== 0) fault(".planning/config.json changed since base (agent_skills must stay as it was)");
if (git("diff", "--quiet", BASE, "--", "nest-library", "docs").code !== 0) fault("nest-library/ or docs/ changed since base");

if (faults.length > 0) {
  for (const f of faults) console.log(`SKILLS TABLE FAULT ${f}`);
  process.exitCode = 1;
} else {
  console.log("SKILLS TABLE OK");
}
