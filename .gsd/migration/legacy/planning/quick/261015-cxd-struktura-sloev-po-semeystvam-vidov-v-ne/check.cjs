"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "b1a1088";
const PLAN = path.join(__dirname, "261015-cxd-PLAN.md");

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

const OLD_NAMES = ["book-sort-key", "memory-book-sort"];

const COUNTS = {
  book: {
    "": 1,
    domain: 2,
    "application/ports": 2,
    "application/mutations": 3,
    "application/queries": 5,
    "application/constants": 3,
    "infrastructure/http": 1,
    "infrastructure/http/dto": 4,
    "infrastructure/http/mappers": 2,
    "infrastructure/persistence/repositories": 2,
    "infrastructure/persistence/mappers": 1,
    "infrastructure/persistence/records": 1,
    "infrastructure/persistence/constants": 1,
  },
  loan: {
    "": 1,
    domain: 2,
    "application/ports": 3,
    "application/mutations": 3,
    "application/constants": 1,
    "infrastructure/http": 1,
    "infrastructure/http/dto": 2,
    "infrastructure/http/mappers": 2,
    "infrastructure/persistence/repositories": 3,
    "infrastructure/persistence/mappers": 1,
    "infrastructure/persistence/records": 2,
  },
};

const STAGE = process.argv[2];
if (STAGE !== "book" && STAGE !== "code" && STAGE !== "docs") {
  console.error("CHECK FAULT usage");
  process.exit(1);
}

const MOVED = STAGE === "book" ? ["book"] : ["book", "loan"];
const ALL = ["book", "loan"];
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

function walkDirs(relDir) {
  const out = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const full = path.join(current, entry.name);
      out.push(path.relative(ROOT, full).split(path.sep).join("/"));
      walk(full);
    }
  };
  walk(path.join(ROOT, relDir));
  return out;
}

function kindOf(name) {
  const parts = name.split(".");
  if (parts.length < 3) return null;
  const kind = parts[parts.length - 2];
  return kind === "module" ? null : kind;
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

function baseFiles(moduleName) {
  const result = git(["ls-tree", "-r", "--name-only", BASE, "--", "nest-library/src/modules/" + moduleName]);
  return lines(result.stdout);
}

function expectedMap(moduleName) {
  const map = new Map();
  for (const rel of baseFiles(moduleName)) {
    const info = layerOf(rel, moduleName);
    if (!info) continue;
    const kind = info.name.split(".").slice(-2)[0];
    if (info.layer === "http" && kind === "controller") continue;
    const folder = FAMILIES[info.layer][kind];
    if (!folder) {
      fault("K1", "no family " + rel);
      continue;
    }
    map.set(rel, info.dir + "/" + folder + "/" + (RENAMES[info.name] || info.name));
  }
  return map;
}

const pairs = new Map();
for (const moduleName of MOVED) {
  for (const [from, to] of expectedMap(moduleName)) pairs.set(from, to);
}

function sameSet(a, b) {
  const sa = new Set(a);
  const sb = new Set(b);
  return {
    missing: [...sb].filter((x) => !sa.has(x)),
    extra: [...sa].filter((x) => !sb.has(x)),
  };
}

function k1() {
  for (const moduleName of ALL) {
    const diskFiles = walkFiles("nest-library/src/modules/" + moduleName);
    const base = baseFiles(moduleName);
    let expected;
    if (MOVED.includes(moduleName)) {
      expected = base.map((rel) => pairs.get(rel) || rel);
    } else {
      expected = base;
    }
    const diff = sameSet(diskFiles, expected);
    for (const item of diff.missing) fault("K1", "missing " + item);
    for (const item of diff.extra) fault("K1", "unexpected " + item);
    if (MOVED.includes(moduleName)) {
      const prefix = "nest-library/src/modules/" + moduleName + "/";
      const perFolder = {};
      for (const rel of diskFiles) {
        const folder = path.posix.dirname(rel.slice(prefix.length));
        const key = folder === "." ? "" : folder;
        perFolder[key] = (perFolder[key] || 0) + 1;
      }
      const wanted = COUNTS[moduleName];
      for (const key of new Set([...Object.keys(wanted), ...Object.keys(perFolder)])) {
        if ((perFolder[key] || 0) !== (wanted[key] || 0)) {
          fault("K1", moduleName + " folder '" + key + "' has " + (perFolder[key] || 0) + ", expected " + (wanted[key] || 0));
        }
      }
    }
  }
}

function k2() {
  for (const moduleName of MOVED) {
    const prefix = "nest-library/src/modules/" + moduleName + "/";
    for (const rel of walkFiles("nest-library/src/modules/" + moduleName)) {
      const info = layerOf(rel, moduleName);
      if (!info) continue;
      if (info.layer === "http" && info.name.endsWith(".controller.ts")) continue;
      fault("K2", "file in layer root " + rel);
    }
    if (moduleName === "loan") {
      for (const dir of ["application/queries", "infrastructure/persistence/constants"]) {
        if (fs.existsSync(path.join(ROOT, prefix + dir))) fault("K2", "loan has " + dir);
      }
    }
  }
  for (const dir of walkDirs("nest-library/src/modules")) {
    const content = fs.readdirSync(path.join(ROOT, dir));
    if (content.length === 0) fault("K2", "empty folder " + dir);
  }
}

function k3() {
  for (const moduleName of MOVED) {
    const prefix = "nest-library/src/modules/" + moduleName + "/";
    for (const rel of walkFiles("nest-library/src/modules/" + moduleName)) {
      const rest = rel.slice(prefix.length).split("/");
      let layer = null;
      let folder = null;
      let name = null;
      if (rest[0] === "application" && rest.length === 3) {
        layer = "application";
        folder = rest[1];
        name = rest[2];
      } else if (rest[0] === "infrastructure" && rest.length === 4 && (rest[1] === "http" || rest[1] === "persistence")) {
        layer = rest[1];
        folder = rest[2];
        name = rest[3];
      } else {
        continue;
      }
      const kind = name.split(".").slice(-2)[0];
      if (FAMILIES[layer][kind] !== folder) fault("K3", "kind " + kind + " in folder " + folder + ": " + rel);
    }
  }
}

function k4() {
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
  if (files.length !== 75) fault("K4", "src files " + files.length + ", expected 75");
  if (kindFiles !== 51) fault("K4", "kind files " + kindFiles + ", expected 51");
  if (kinds.size !== 26) fault("K4", "kinds " + kinds.size + ", expected 26");
}

function k5() {
  const result = git(["diff", "-M30%", "-U0", BASE, "--", "nest-library/src", "nest-library/test"]);
  let changed = 0;
  for (const line of result.stdout.split("\n")) {
    if (line.startsWith("+++ ") || line.startsWith("--- ")) continue;
    if (line.startsWith("+") || line.startsWith("-")) {
      changed += 1;
      if (!line.startsWith("+import ") && !line.startsWith("-import ")) fault("K5", "non-import line " + line);
    }
  }
  if (changed === 0) fault("K5", "no changed lines");
}

function k6() {
  const result = git(["diff", "--name-status", "-M30%", BASE, "--", "nest-library/src", "nest-library/test"]);
  const renames = [];
  const modified = [];
  const other = [];
  for (const line of lines(result.stdout)) {
    const cols = line.split("\t");
    if (/^R/.test(cols[0])) renames.push(cols[1] + " -> " + cols[2]);
    else if (cols[0] === "M") modified.push(cols[1]);
    else other.push(line);
  }
  const wantedRenames = [...pairs].map(([from, to]) => from + " -> " + to);
  const dr = sameSet(renames, wantedRenames);
  for (const item of dr.missing) fault("K6", "missing rename " + item);
  for (const item of dr.extra) fault("K6", "unexpected rename " + item);
  const wantedModified = [
    "nest-library/src/modules/book/book.module.ts",
    "nest-library/src/modules/book/infrastructure/http/book.controller.ts",
    "nest-library/test/smoke.ts",
  ];
  if (STAGE !== "book") {
    wantedModified.push("nest-library/src/modules/loan/loan.module.ts");
    wantedModified.push("nest-library/src/modules/loan/infrastructure/http/loan.controller.ts");
  }
  const dm = sameSet(modified, wantedModified);
  for (const item of dm.missing) fault("K6", "missing M " + item);
  for (const item of dm.extra) fault("K6", "unexpected M " + item);
  for (const line of other) fault("K6", "other change " + line);
}

function k7() {
  const paths = [
    "nest-library/package.json",
    "nest-library/package-lock.json",
    "nest-library/tsconfig.json",
    "nest-library/test/check-imports.ts",
  ];
  if (STAGE === "book") paths.push("nest-library/src/modules/loan");
  const result = git(["diff", "--quiet", BASE, "--", ...paths]);
  if (result.status !== 0) fault("K7", "immovable files changed: " + paths.join(" "));
}

function k8() {
  const files = [...walkFiles("nest-library/src"), ...walkFiles("nest-library/test")];
  for (const rel of files) {
    for (const old of OLD_NAMES) {
      if (rel.includes(old)) fault("K8", "old name in path " + rel);
      if (fs.readFileSync(path.join(ROOT, rel), "utf8").includes(old)) fault("K8", "old name in text " + rel);
    }
  }
  const sortKeys = "nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts";
  const sortColumns = "nest-library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts";
  const read = (rel) => (fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), "utf8") : "");
  if (!read(sortKeys).includes("BOOK_SORT_KEYS")) fault("K8", "BOOK_SORT_KEYS missing");
  if (!read(sortKeys).includes("BookSortKey")) fault("K8", "BookSortKey missing");
  if (!read(sortColumns).includes("MEMORY_BOOK_SORT_COLUMNS")) fault("K8", "MEMORY_BOOK_SORT_COLUMNS missing");
}

function k9() {
  const status = git(["status", "--porcelain", "--", "nest-library/src", "nest-library/test"]);
  if (status.stdout.trim() !== "") {
    fault("K9", "commit first");
    return;
  }
  let passed = 0;
  let total = 0;
  const lastCommit = (rel) => git(["log", "-1", "--format=%H", BASE, "--", rel]).stdout.trim();
  for (const [from, to] of pairs) {
    total += 1;
    const last = lastCommit(from);
    const history = lines(git(["log", "--follow", "-M30%", "--format=%H", "--", to]).stdout);
    if (last !== "" && history.includes(last)) passed += 1;
    else fault("K9", "history lost " + to);
  }
  const listFrom = "nest-library/src/modules/book/application/list-books.query.ts";
  const listTo = pairs.get(listFrom);
  total += 1;
  if (listTo) {
    const last = lastCommit(listFrom);
    const history = lines(git(["log", "--follow", "--format=%H", "--", listTo]).stdout);
    if (last !== "" && history.includes(last)) passed += 1;
    else fault("K9", "history lost at default threshold " + listTo);
  } else {
    fault("K9", "list-books.query.ts not in pairs");
  }
  console.log("HISTORY " + passed + "/" + total);
}

function k10() {
  const result = git(["diff", "--name-only", BASE, "--", "docs", "nest-library/README.md", ".claude/skills", "CLAUDE.md", ".claude/CLAUDE.md"]);
  for (const line of lines(result.stdout)) fault("K10", "document changed early " + line);
}

function baseText(rel) {
  return git(["show", BASE + ":" + rel]).stdout;
}

function readBlocks() {
  let text;
  try {
    text = fs.readFileSync(PLAN, "utf8");
  } catch (error) {
    fault("plan", "missing " + PLAN);
    return null;
  }
  const rows = text.split("\n");
  const found = {};
  for (let i = 0; i < rows.length; i += 1) {
    const open = /^(`{3,})text (cxd-[a-z-]+)\s*$/.exec(rows[i]);
    if (!open) continue;
    const fence = open[1];
    const body = [];
    let j = i + 1;
    while (j < rows.length && rows[j] !== fence) {
      body.push(rows[j]);
      j += 1;
    }
    (found[open[2]] = found[open[2]] || []).push(body.join("\n"));
    i = j;
  }
  const result = {};
  for (const name of ["cxd-arch-module", "cxd-folder-phrase", "cxd-readme-modules", "cxd-examples-paths"]) {
    const list = found[name] || [];
    if (list.length !== 1) {
      fault("blocks", name + " found " + list.length);
      continue;
    }
    result[name] = list[0];
  }
  return result;
}

function replacePaths(text) {
  const docPairs = [...pairs];
  let out = text;
  for (const [from, to] of docPairs) out = out.split(from).join(to);
  return out;
}

function replaceSingleLine(text, startsWith, replacement, item) {
  const rows = text.split("\n");
  const hits = rows.map((row, index) => (row.startsWith(startsWith) ? index : -1)).filter((index) => index >= 0);
  if (hits.length !== 1) {
    fault(item, "line starting with '" + startsWith + "' found " + hits.length);
    return null;
  }
  rows[hits[0]] = replacement;
  return rows.join("\n");
}

const ANCHOR = "в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`).";

function insertPhrase(text, phrase, item) {
  const rows = text.split("\n");
  const hits = rows.map((row, index) => (row.includes(ANCHOR) ? index : -1)).filter((index) => index >= 0);
  if (hits.length !== 1) {
    fault(item, "anchor lines " + hits.length);
    return null;
  }
  rows[hits[0]] = rows[hits[0]].replace(ANCHOR, ANCHOR + " " + phrase);
  return rows.join("\n");
}

function compare(item, rel, expected) {
  if (expected === null) return;
  const actual = fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), "utf8") : "";
  if (actual !== expected) fault(item, rel + " differs from expected");
}

function docsStage() {
  const blocks = readBlocks();
  if (blocks && Object.keys(blocks).length === 4) {
    const readme = replaceSingleLine(
      replacePaths(baseText("nest-library/README.md")),
      "Модули лежат в `nest-library/src/modules/<module>/`:",
      blocks["cxd-readme-modules"],
      "D1",
    );
    compare("D1", "nest-library/README.md", readme);

    const examples = replaceSingleLine(
      replacePaths(baseText(".claude/skills/symmetry/examples.md")),
      "Пути — от корня репозитория.",
      blocks["cxd-examples-paths"],
      "D2",
    );
    compare("D2", ".claude/skills/symmetry/examples.md", examples);

    let architecture = insertPhrase(baseText("docs/architecture.md"), blocks["cxd-folder-phrase"], "D3");
    if (architecture !== null) {
      const heading = "### Общий слой `shared/` и правило импортов";
      const rows = architecture.split("\n");
      const hits = rows.map((row, index) => (row === heading ? index : -1)).filter((index) => index >= 0);
      if (hits.length !== 1) {
        fault("D3", "heading lines " + hits.length);
        architecture = null;
      } else {
        rows.splice(hits[0], 0, ...blocks["cxd-arch-module"].split("\n"), "");
        architecture = rows.join("\n");
      }
    }
    compare("D3", "docs/architecture.md", architecture);

    compare("D4", "docs/wire-contract.md", insertPhrase(baseText("docs/wire-contract.md"), blocks["cxd-folder-phrase"], "D4"));
  }

  const border = git(["diff", "--name-only", BASE, "--", ".", ":(exclude).planning", ":(exclude)nest-library/src", ":(exclude)nest-library/test"]);
  const wantedBorder = [".claude/skills/symmetry/examples.md", "docs/architecture.md", "docs/wire-contract.md", "nest-library/README.md"];
  const db = sameSet(lines(border.stdout), wantedBorder);
  for (const item of db.missing) fault("D5", "missing " + item);
  for (const item of db.extra) fault("D5", "unexpected " + item);

  const docFiles = [
    "nest-library/README.md",
    "CLAUDE.md",
    ...walkFiles("docs"),
    ...walkFiles(".claude/skills"),
  ];
  for (const rel of docFiles) {
    if (!fs.existsSync(path.join(ROOT, rel))) continue;
    const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
    for (const old of OLD_NAMES) if (text.includes(old)) fault("D6", "old name " + old + " in " + rel);
  }

  for (const rel of ["nest-library/README.md", ".claude/skills/symmetry/examples.md"]) {
    const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
    const matches = text.match(/nest-library\/src\/[^\s`"')<>]*\.ts/g) || [];
    for (const match of matches) {
      if (!fs.existsSync(path.join(ROOT, match))) fault("D7", "dead path " + match + " in " + rel);
    }
  }
}

k1();
k2();
k3();
k4();
k5();
k6();
k7();
k8();
k9();
if (STAGE === "docs") docsStage();
else k10();

if (faults.length === 0) {
  console.log("CHECK OK " + STAGE);
  process.exit(0);
}
console.log("CHECK FAILED " + STAGE + " " + faults.length);
process.exit(1);
