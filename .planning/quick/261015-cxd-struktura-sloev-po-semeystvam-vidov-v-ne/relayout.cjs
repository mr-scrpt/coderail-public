"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "b1a1088";

const FAMILIES = {
  application: {
    "port-mutation": "ports",
    "port-query": "ports",
    command: "mutations",
    mutation: "mutations",
    outcome: "mutations",
    criteria: "queries",
    query: "queries",
    view: "queries",
    "constant-error-codes": "constants",
    "constant-sort-keys": "constants",
    "constant-tuning": "constants",
  },
  http: {
    "dto-request": "dto",
    "dto-response": "dto",
    "mapper-request": "mappers",
    "mapper-response": "mappers",
  },
  persistence: {
    "repository-mutation": "repositories",
    "repository-query": "repositories",
    "mapper-persistence": "mappers",
    record: "records",
    "constant-sort-columns": "constants",
  },
};

const RENAMES = {
  "book-sort-key.constant-sort-keys.ts": "book.constant-sort-keys.ts",
  "memory-book-sort.constant-sort-columns.ts": "memory-book.constant-sort-columns.ts",
};

function fault(message) {
  console.error("RELAYOUT FAULT " + message);
  process.exit(1);
}

function git(args) {
  return spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
}

function listTs(dir) {
  const out = [];
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return out;
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".ts")) out.push(path.relative(ROOT, full).split(path.sep).join("/"));
    }
  };
  walk(abs);
  return out.sort();
}

function layerOf(rel, moduleName) {
  const prefix = "nest-library/src/modules/" + moduleName + "/";
  if (!rel.startsWith(prefix)) return null;
  const rest = rel.slice(prefix.length).split("/");
  if (rest.length === 2 && rest[0] === "application") return { layer: "application", dir: prefix + "application", name: rest[1] };
  if (rest.length === 3 && rest[0] === "infrastructure" && rest[1] === "http") {
    return { layer: "http", dir: prefix + "infrastructure/http", name: rest[2] };
  }
  if (rest.length === 3 && rest[0] === "infrastructure" && rest[1] === "persistence") {
    return { layer: "persistence", dir: prefix + "infrastructure/persistence", name: rest[2] };
  }
  return null;
}

function buildMap(moduleName) {
  const map = new Map();
  for (const rel of listTs("nest-library/src/modules/" + moduleName)) {
    const info = layerOf(rel, moduleName);
    if (!info) continue;
    const parts = info.name.split(".");
    const kind = parts[parts.length - 2];
    if (info.layer === "http" && kind === "controller") continue;
    const folder = FAMILIES[info.layer][kind];
    if (!folder) fault("no family " + rel);
    const newName = RENAMES[info.name] || info.name;
    map.set(rel, info.dir + "/" + folder + "/" + newName);
  }
  return map;
}

function relayoutModule(moduleName) {
  const status = git(["status", "--porcelain", "--", "nest-library"]);
  if (status.stdout.trim() !== "") fault("dirty nest-library");

  const map = buildMap(moduleName);
  const files = [...listTs("nest-library/src"), ...listTs("nest-library/test")];
  const rewrites = new Map();
  const specRe = /from "(\.[^"]*)"/g;

  for (const rel of files) {
    const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
    if (/\b(?:import|require)\("\./.test(text) || /\b(?:import|require)\("\.\./.test(text)) fault("dynamic import " + rel);
    const newRel = map.get(rel) || rel;
    const oldDir = path.posix.dirname(rel);
    const newDir = path.posix.dirname(newRel);
    const next = text.replace(specRe, (whole, spec) => {
      const target = path.posix.normalize(path.posix.join(oldDir, spec)) + ".ts";
      if (!fs.existsSync(path.join(ROOT, target))) fault("unresolved " + rel + " " + spec);
      const newTarget = map.get(target) || target;
      let relative = path.posix.relative(newDir, newTarget.slice(0, -3));
      if (!relative.startsWith(".")) relative = "./" + relative;
      return 'from "' + relative + '"';
    });
    if (next !== text) rewrites.set(rel, { newRel, next });
  }

  for (const [from, to] of map) {
    fs.mkdirSync(path.join(ROOT, path.posix.dirname(to)), { recursive: true });
    const result = git(["mv", from, to]);
    if (result.status !== 0) fault("git mv " + from + "\n" + result.stderr);
  }

  for (const [, { newRel, next }] of rewrites) {
    fs.writeFileSync(path.join(ROOT, newRel), next);
  }

  console.log("RELAYOUT " + moduleName + " moved " + map.size + " edited " + rewrites.size);
}

function relayoutDocs() {
  const diff = git(["diff", "--name-status", "-M30%", BASE, "HEAD", "--", "nest-library/src"]);
  const pairs = diff.stdout
    .split("\n")
    .filter((line) => /^R/.test(line))
    .map((line) => line.split("\t").slice(1));
  if (pairs.length !== 41) fault("pairs " + pairs.length);

  const counts = {};
  for (const doc of ["nest-library/README.md", ".claude/skills/symmetry/examples.md"]) {
    const abs = path.join(ROOT, doc);
    let text = fs.readFileSync(abs, "utf8");
    let replaced = 0;
    for (const [from, to] of pairs) {
      const parts = text.split(from);
      replaced += parts.length - 1;
      text = parts.join(to);
    }
    fs.writeFileSync(abs, text);
    counts[doc] = replaced;
  }
  console.log(
    "RELAYOUT docs README " + counts["nest-library/README.md"] + " examples " + counts[".claude/skills/symmetry/examples.md"],
  );
}

const mode = process.argv[2];
if (mode === "book" || mode === "loan") relayoutModule(mode);
else if (mode === "docs") relayoutDocs();
else fault("usage");
