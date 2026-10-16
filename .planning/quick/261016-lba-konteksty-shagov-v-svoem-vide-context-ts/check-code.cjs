"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "b0c1670";

const STAGE = process.argv[2];
if (STAGE !== "book" && STAGE !== "code" && STAGE !== "docs") {
  console.error("CHECK FAULT usage: node check-code.cjs book|code|docs");
  process.exit(1);
}

const MODULES = STAGE === "book" ? ["book"] : ["book", "loan"];
const FULL = STAGE !== "book";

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

function baseText(rel) {
  const result = git(["show", BASE + ":" + rel]);
  return result.status === 0 ? result.stdout : "";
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

// Subject replacement: Book -> Loan, book -> loan.
function subject(text) {
  return text.replace(/Book/g, "Loan").replace(/book/g, "loan");
}

function wordIn(text, word) {
  return new RegExp("\\b" + word + "\\b").test(text);
}

// Names listed inside the braces of an import line, without the `type` modifier.
function importNames(line) {
  const match = /^import (?:type )?\{([^}]*)\} from "([^"]+)";$/.exec(line);
  if (!match) return { names: [], from: null };
  const names = match[1]
    .split(",")
    .map((part) => part.trim().replace(/^type\s+/, ""))
    .filter((part) => part !== "");
  return { names, from: match[2] };
}

// ---- the file sets ----

function handlersOf() {
  const out = [];
  for (const m of MODULES) {
    out.push(
      ...walkFiles("nest-library/src/modules/" + m + "/application", (rel) => {
        const name = path.posix.basename(rel);
        return name.endsWith(".command-handler.ts") || name.endsWith(".query-handler.ts");
      }),
    );
  }
  return out;
}

function contextPathOf(handler) {
  return handler.replace(/\.(command|query)-handler\.ts$/, ".context.ts");
}

function scenarioOf(handler) {
  return path.posix.basename(handler).replace(/\.(command|query)-handler\.ts$/, "");
}

const HANDLERS = handlersOf();

const SIX_PATHS = [
  "nest-library/src/modules/book/application/commands/create-book.context.ts",
  "nest-library/src/modules/book/application/queries/get-book.context.ts",
  "nest-library/src/modules/book/application/queries/list-books.context.ts",
  "nest-library/src/modules/loan/application/commands/create-loan.context.ts",
  "nest-library/src/modules/loan/application/queries/get-loan.context.ts",
  "nest-library/src/modules/loan/application/queries/list-loans.context.ts",
];

// What the base handler said in its header: the two `type ...Ctx = ...;` lines.
function baseHeader(handler) {
  return baseText(handler)
    .split("\n")
    .filter((line) => /^type \w*Ctx = .*;$/.test(line));
}

function exportedNames(contextText) {
  return [...contextText.matchAll(/^export type (\w+) =/gm)].map((match) => match[1]);
}

// K1 place.
function k1() {
  const found = walkFiles("nest-library/src", (rel) => rel.endsWith(".context.ts"));
  for (const rel of found) console.log("CONTEXT " + rel);
  const expected = HANDLERS.map(contextPathOf);
  const diff = sameSet(found, expected);
  for (const rel of diff.missing) fault("K1", "no context file " + rel);
  for (const rel of diff.extra) fault("K1", "context file without a handler " + rel);
  if (FULL) {
    const six = sameSet(found, SIX_PATHS);
    for (const rel of six.missing) fault("K1", "expected path missing " + rel);
    for (const rel of six.extra) fault("K1", "unexpected path " + rel);
  }
}

// K2 content.
function k2() {
  for (const handler of HANDLERS) {
    const rel = contextPathOf(handler);
    if (!exists(rel)) continue;
    const text = read(rel);
    const header = baseHeader(handler);
    if (header.length !== 2) {
      fault("K2", "base handler " + handler + " has " + header.length + " Ctx type lines, expected 2");
      continue;
    }
    const expectedExports = header.map((line) => "export " + line.replace(/Ctx/g, "Context"));
    const fileLines = text.split("\n");
    if (fileLines[fileLines.length - 1] !== "") fault("K2", rel + " has no line feed at the end");
    const body = fileLines.slice(0, -1);
    const exportLines = [];
    const importLines = [];
    for (const line of body) {
      if (line === "") continue;
      if (/^export type /.test(line)) exportLines.push(line);
      else if (/^import type \{ [A-Za-z_]\w* \} from "[^"]+";$/.test(line)) importLines.push(line);
      else fault("K2", rel + " has a foreign line: " + line);
    }
    if (exportLines.length !== 2) fault("K2", rel + " has " + exportLines.length + " export type lines, expected 2");
    else if (exportLines[0] !== expectedExports[0] || exportLines[1] !== expectedExports[1]) {
      fault("K2", rel + " export lines differ from the base header (Ctx -> Context)");
    }
    // The two export lines go one right after another.
    const firstExport = body.indexOf(exportLines[0]);
    if (exportLines.length === 2 && body[firstExport + 1] !== exportLines[1]) {
      fault("K2", rel + " export lines are not adjacent");
    }
    // Import names versus export lines, and paths versus the base handler.
    const baseImports = new Map();
    for (const line of baseText(handler).split("\n")) {
      const { names, from } = importNames(line);
      for (const name of names) baseImports.set(name, from);
    }
    const imported = new Map();
    const importDepths = [];
    for (const line of importLines) {
      const { names, from } = importNames(line);
      imported.set(names[0], from);
      importDepths.push(countOf(from, "../"));
    }
    const declared = new Set(exportedNames(text));
    const exportBlob = exportLines.join("\n");
    for (const [name, from] of imported) {
      if (!wordIn(exportBlob, name)) fault("K2", rel + " imports " + name + " which no export line uses");
      if (baseImports.get(name) !== from) {
        fault("K2", rel + " imports " + name + " from " + from + ", the base handler has " + baseImports.get(name));
      }
    }
    for (const line of exportLines) {
      const right = line.slice(line.indexOf(" = ") + 3);
      for (const name of new Set(right.match(/\b[A-Z][A-Za-z0-9_]*\b/g) || [])) {
        if (!declared.has(name) && !imported.has(name)) fault("K2", rel + " uses " + name + " without declaring or importing it");
      }
    }
    for (let i = 1; i < importDepths.length; i += 1) {
      if (importDepths[i] > importDepths[i - 1]) fault("K2", rel + " import lines are not ordered by descending ../ count");
    }
  }
}

// K3 mirror.
function k3() {
  if (!FULL) return;
  for (const rel of SIX_PATHS.filter((p) => p.includes("/book/"))) {
    const twin = subject(rel);
    if (!exists(rel) || !exists(twin)) {
      fault("K3", "pair missing " + rel + " / " + twin);
      continue;
    }
    if (subject(read(rel)) !== read(twin)) fault("K3", twin + " is not the mirror of " + rel);
  }
}

// K4 empty header.
function k4() {
  for (const handler of HANDLERS) {
    const all = read(handler).split("\n");
    for (let i = 0; i < all.length; i += 1) {
      if (/^(export )?(type|interface|const|function|enum) /.test(all[i])) {
        fault("K4", handler + ":" + (i + 1) + " top-level declaration: " + all[i]);
      }
    }
    let lastImport = -1;
    for (let i = 0; i < all.length; i += 1) if (all[i].startsWith("import ")) lastImport = i;
    const injectable = all.indexOf("@Injectable()");
    if (lastImport < 0 || injectable < 0) {
      fault("K4", handler + " has no import or no @Injectable()");
    } else if (injectable - lastImport !== 2 || all[lastImport + 1] !== "") {
      fault("K4", handler + " is not exactly one empty line between the last import and @Injectable()");
    }
  }
}

// K5 connection.
function k5() {
  for (const handler of HANDLERS) {
    const scenario = scenarioOf(handler);
    const ctxRel = contextPathOf(handler);
    const all = read(handler).split("\n");
    const hits = all.filter((line) => line.endsWith(' from "./' + scenario + '.context";'));
    if (hits.length !== 1) {
      fault("K5", handler + " has " + hits.length + " imports from ./" + scenario + ".context, expected 1");
    } else {
      if (!hits[0].startsWith("import type ")) fault("K5", handler + " context import is not `import type`");
      const { names } = importNames(hits[0]);
      const exported = exportedNames(read(ctxRel));
      if (names.join(",") !== exported.join(",")) {
        fault("K5", handler + " imports [" + names.join(", ") + "], context file exports [" + exported.join(", ") + "]");
      }
      if (exported.length > 0 && !read(handler).includes("Pipeline.start<" + exported[0] + ">()")) {
        fault("K5", handler + " does not open the chain with Pipeline.start<" + exported[0] + ">()");
      }
    }
    const outside = all.filter((line) => !line.startsWith("import ")).join("\n");
    for (const line of all.filter((l) => l.startsWith("import "))) {
      for (const name of importNames(line).names) {
        if (!wordIn(outside, name)) fault("K5", handler + " dead import " + name);
      }
    }
  }
}

// K6 no abbreviation.
function k6() {
  const roots = FULL ? ["nest-library/src", "nest-library/test"] : MODULES.map((m) => "nest-library/src/modules/" + m);
  for (const root of roots) {
    for (const rel of walkFiles(root, (r) => r.endsWith(".ts"))) {
      if (read(rel).includes("Ctx")) fault("K6", "Ctx in " + rel);
    }
  }
}

// K7 the rest untouched.
function k7() {
  for (const handler of HANDLERS) {
    const base = baseText(handler);
    if (base === "") {
      fault("K7", "no base text for " + handler);
      continue;
    }
    const ctxRel = contextPathOf(handler);
    const header = baseHeader(handler);
    const exported = exportedNames(read(ctxRel));
    if (header.length !== 2 || exported.length !== 2) {
      fault("K7", handler + " cannot build the expected text (base Ctx lines " + header.length + ", exported names " + exported.length + ")");
      continue;
    }
    // (1)
    let work = base.split("\n").filter((line) => !/^type \w*Ctx = .*;$/.test(line));
    // (2)
    const outside = work.filter((line) => !line.startsWith("import ")).join("\n");
    let dropped = 0;
    work = work.filter((line) => {
      if (!line.startsWith("import ")) return true;
      const { names } = importNames(line);
      if (names.length > 0 && names.every((name) => !wordIn(outside, name))) {
        dropped += 1;
        return false;
      }
      return true;
    });
    const wantDropped = handler.endsWith(".command-handler.ts") ? 1 : 0;
    if (dropped !== wantDropped) fault("K7", handler + " step (2) drops " + dropped + " import lines, expected " + wantDropped);
    // (3)
    const entry = /\{ \w+: (\w+) \}/.exec(header[0]);
    const contextImport = "import type { " + exported.join(", ") + ' } from "./' + scenarioOf(handler) + '.context";';
    let placed = false;
    const withImport = [];
    for (const line of work) {
      withImport.push(line);
      if (entry && !placed && /^import type \{ /.test(line)) {
        const { names, from } = importNames(line);
        if (names.length === 1 && names[0] === entry[1] && from && from.startsWith("./")) {
          withImport.push(contextImport);
          placed = true;
        }
      }
    }
    if (!placed) fault("K7", handler + " has no import line of the entry type to put the context import after");
    // (4) and (5)
    const expected = withImport.join("\n").replace(/Ctx/g, "Context").replace(/\n{3,}/g, "\n\n");
    if (read(handler) !== expected) fault("K7", handler + " differs from the text built from the base");
  }
}

// K8 count and run.
function k8() {
  const src = walkFiles("nest-library/src", (rel) => rel.endsWith(".ts"));
  const want = STAGE === "book" ? 87 : 90;
  if (src.length !== want) fault("K8", "src files " + src.length + ", expected " + want);
  const all = [...src, ...walkFiles("nest-library/test", (rel) => rel.endsWith(".ts"))];
  let fresh = true;
  for (const rel of all) {
    const js = path.join(ROOT, "nest-library/dist", rel.slice("nest-library/".length).replace(/\.ts$/, ".js"));
    if (!fs.existsSync(js) || fs.statSync(js).mtimeMs < fs.statSync(path.join(ROOT, rel)).mtimeMs) {
      fault("K8", "build first: " + path.relative(ROOT, js) + " is missing or older than " + rel);
      fresh = false;
      break;
    }
  }
  if (!fresh) return;
  const nestDir = path.join(ROOT, "nest-library");
  const imports = spawnSync(process.execPath, [path.join(nestDir, "dist/test/check-imports.js")], {
    cwd: nestDir,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const importsLast = lines(imports.stdout).pop() || "";
  if (imports.status !== 0 || importsLast !== "IMPORTS PASSED " + src.length + " files") {
    fault("K8", "check-imports: code " + imports.status + ", last line '" + importsLast + "'");
  }
  const smoke = spawnSync(process.execPath, [path.join(nestDir, "dist/test/smoke.js")], {
    cwd: nestDir,
    env: { ...process.env, PORT: "0" },
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const smokeLast = lines(smoke.stdout).pop() || "";
  if (smoke.status !== 0 || smokeLast !== "SMOKE PASSED 83/83") {
    fault("K8", "smoke: code " + smoke.status + ", last line '" + smokeLast + "'");
  }
  console.log("RUN " + importsLast + " | " + smokeLast);
}

// K9 scope.
const FILES_MODIFIED = [
  "nest-library/src/modules/book/application/commands/create-book.context.ts",
  "nest-library/src/modules/book/application/queries/get-book.context.ts",
  "nest-library/src/modules/book/application/queries/list-books.context.ts",
  "nest-library/src/modules/book/application/commands/create-book.command-handler.ts",
  "nest-library/src/modules/book/application/queries/get-book.query-handler.ts",
  "nest-library/src/modules/book/application/queries/list-books.query-handler.ts",
  "nest-library/src/modules/loan/application/commands/create-loan.context.ts",
  "nest-library/src/modules/loan/application/queries/get-loan.context.ts",
  "nest-library/src/modules/loan/application/queries/list-loans.context.ts",
  "nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts",
  "nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts",
  "nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts",
  "docs/architecture.md",
  "nest-library/README.md",
  ".claude/skills/symmetry/examples.md",
];

const UNTOUCHED = [
  "nest-library/test/smoke.ts",
  "nest-library/test/check-imports.ts",
  "nest-library/package.json",
  "nest-library/package-lock.json",
  "nest-library/tsconfig.json",
  "docs/wire-contract.md",
  ".claude/skills/symmetry/SKILL.md",
  "CLAUDE.md",
  ".claude/CLAUDE.md",
  ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md",
];

function k9() {
  const scope = ["nest-library", "docs", ".claude/skills", "CLAUDE.md", ".claude/CLAUDE.md"];
  const skip = (rel) => rel.split("/").some((seg) => seg === "node_modules" || seg === "dist");
  const changed = [
    ...lines(git(["diff", "--name-only", BASE, "--", ...scope]).stdout),
    ...lines(git(["ls-files", "--others", "--exclude-standard", "--", ...scope]).stdout),
  ].filter((rel) => !skip(rel));
  const changedSet = new Set(changed);
  if (STAGE === "docs") {
    const diff = sameSet(changed, FILES_MODIFIED);
    for (const rel of diff.missing) fault("K9", "not changed " + rel);
    for (const rel of diff.extra) fault("K9", "outside scope " + rel);
  } else {
    const required = STAGE === "book" ? FILES_MODIFIED.filter((p) => p.includes("/book/")) : FILES_MODIFIED.slice(0, 12);
    for (const rel of required) if (!changedSet.has(rel)) fault("K9", "not changed " + rel);
    for (const rel of changed) if (!FILES_MODIFIED.includes(rel)) fault("K9", "outside scope " + rel);
  }
  for (const rel of UNTOUCHED) {
    if (git(["diff", "--quiet", BASE, "--", rel]).status !== 0) fault("K9", "touched against the base: " + rel);
  }
}

// ---- docs stage ----

const DOC_FILES = ["docs/architecture.md", "docs/wire-contract.md", "nest-library/README.md"];

function d1() {
  const files = [...DOC_FILES, ...walkFiles(".claude/skills")];
  const forbidden = ["в шапке только", "Типы не копятся", "двадцать пять", "двадцати пяти", "84 файл", "86 файл", "58 файл"];
  for (const rel of files) {
    const text = read(rel);
    for (const needle of forbidden) if (text.includes(needle)) fault("D1", rel + " still has '" + needle + "'");
    for (const needle of ["двадцать пять", "двадцати пяти"]) {
      if (text.toLowerCase().includes(needle)) fault("D1", rel + " still has '" + needle + "' (any case)");
    }
    if (text.includes("Ctx")) fault("D1", rel + " has Ctx");
  }
  const head = "- **Роли шагов сценария названы в самом пайплайне**";
  const arch = read("docs/architecture.md").split("\n").filter((row) => row.startsWith(head));
  const baseRows = baseText("docs/architecture.md").split("\n").filter((row) => row.startsWith(head));
  if (arch.length !== 1 || baseRows.length !== 1) {
    fault("D1", "roles-of-steps rule found " + arch.length + " times (base " + baseRows.length + "), expected 1");
  } else {
    const want = baseRows[0].split("Pipeline.start<Ctx>()").join("Pipeline.start<CreateLoanContext>()");
    if (arch[0] !== want) fault("D1", "roles-of-steps rule differs from the base with Pipeline.start<CreateLoanContext>()");
  }
}

function d2() {
  for (const rel of ["docs/architecture.md", "nest-library/README.md", ".claude/skills/symmetry/examples.md"]) {
    if (!read(rel).split("\n").some((row) => row.includes("context.ts"))) fault("D2", rel + " has no context.ts line");
  }
  const rows = read("docs/architecture.md").split("\n").filter((row) => row.includes("В шапке сценария ничего"));
  if (rows.length !== 1) {
    fault("D2", "'В шапке сценария ничего' found " + rows.length + " times, expected 1");
  } else {
    if (!rows[0].startsWith("- **В шапке сценария ничего**")) fault("D2", "rule line does not start with the bold head");
    for (const needle of ["*.context.ts", "пересечение", "без оговорок", "решение 2026-10-16", "`docs/wire-contract.md` §12"]) {
      if (!rows[0].includes(needle)) fault("D2", "rule line lacks '" + needle + "'");
    }
  }
}

// The block between a heading and the next heading of any level.
function sectionOf(all, heading) {
  const start = all.indexOf(heading);
  if (start < 0) return null;
  let end = all.length;
  for (let i = start + 1; i < all.length; i += 1) {
    if (/^#{1,6} /.test(all[i])) {
      end = i;
      break;
    }
  }
  return { start, end, rows: all.slice(start + 1, end) };
}

function d3() {
  const six = new Set(SIX_PATHS);
  for (const rel of ["docs/architecture.md", "nest-library/README.md"]) {
    const all = read(rel).split("\n");
    const count = all.filter((row) => row === "### Обе стороны").length;
    if (count !== 1) {
      fault("D3", rel + ": '### Обе стороны' found " + count + " times, expected 1");
      continue;
    }
    const reading = all.indexOf("### Сторона чтения");
    const both = all.indexOf("### Обе стороны");
    const domain = all.indexOf("### Домен, хранение, словари");
    if (!(reading >= 0 && reading < both && both < domain)) {
      fault("D3", rel + ": '### Обе стороны' is not between 'Сторона чтения' and 'Домен, хранение, словари'");
    }
    const section = sectionOf(all, "### Обе стороны");
    const table = section.rows.filter((row) => row.startsWith("|"));
    const neighbor = (sectionOf(all, "### Сторона чтения") || { rows: [] }).rows.filter((row) => row.startsWith("|"));
    if (table.length !== 3) {
      fault("D3", rel + ": the table has " + table.length + " lines, expected header, separator and one row");
      continue;
    }
    if (neighbor.length >= 2 && (table[0] !== neighbor[0] && table[0].split("|").length !== neighbor[0].split("|").length)) {
      fault("D3", rel + ": table header is not of the neighbor's form");
    }
    if (neighbor.length >= 2 && table[1] !== neighbor[1]) fault("D3", rel + ": table separator differs from the neighbor's");
    if (!table[2].startsWith("| `*.context.ts` |")) fault("D3", rel + ": the data row is not for `*.context.ts`");
    if (rel === "nest-library/README.md") {
      const cells = table[2].split("|").map((cell) => cell.trim());
      if (cells[2] !== "`application`") fault("D3", "README row layer is '" + cells[2] + "', expected `application`");
      const members = [...cells[4].matchAll(/`([^`]+)`/g)].map((match) => match[1]);
      const diff = sameSet(members, [...six]);
      for (const p of diff.missing) fault("D3", "README row lacks " + p);
      for (const p of diff.extra) fault("D3", "README row has extra " + p);
    } else {
      const mentions = section.rows.join("\n").match(/\b(?:commands|queries)\/[a-z-]+\.context\.ts/g) || [];
      if (mentions.length === 0) fault("D3", rel + ": no <folder>/<name>.context.ts mention");
      for (const mention of new Set(mentions)) {
        if (!exists("nest-library/src/modules/loan/application/" + mention)) fault("D3", rel + ": " + mention + " does not exist under loan/application");
      }
    }
  }
}

function d4() {
  const phrase = "в шапке ничего, контексты шагов — в `*.context.ts` рядом";
  for (const rel of ["docs/architecture.md", "nest-library/README.md"]) {
    const all = read(rel).split("\n");
    for (const head of ["| `*.command-handler.ts` |", "| `*.query-handler.ts` |"]) {
      const rows = all.filter((row) => row.startsWith(head));
      if (rows.length === 0) fault("D4", rel + " has no row " + head);
      for (const row of rows) if (!row.includes(phrase)) fault("D4", rel + " row " + head + " lacks the phrase");
    }
  }
  const arch = read("docs/architecture.md").split("\n");
  const commands = arch.filter((row) => /^\s+commands\/\s/.test(row) && row.includes("*.command-handler.ts"));
  const queries = arch.filter((row) => /^\s+queries\/\s/.test(row) && row.includes("*.query-handler.ts"));
  if (commands.length !== 1 || !/\*\.command-handler\.ts\s+\*\.context\.ts/.test(commands[0] || "")) {
    fault("D4", "tree line of commands/ does not have *.context.ts right after *.command-handler.ts");
  }
  if (queries.length !== 1 || !/\*\.query-handler\.ts\s+\*\.context\.ts/.test(queries[0] || "")) {
    fault("D4", "tree line of queries/ does not have *.context.ts right after *.query-handler.ts");
  }
  const modules = read("nest-library/README.md").split("\n").filter((row) => row.startsWith("Модули лежат в"));
  if (modules.length !== 1 || countOf(modules[0], "контексты его шагов") !== 2) {
    fault("D4", "README line 'Модули лежат в' must have 'контексты его шагов' twice");
  }
}

function d5() {
  const src = walkFiles("nest-library/src", (rel) => rel.endsWith(".ts"));
  const test = walkFiles("nest-library/test", (rel) => rel.endsWith(".ts"));
  const counts = {};
  let kindFiles = 0;
  for (const rel of src) {
    const kind = kindOf(path.posix.basename(rel));
    if (kind) {
      counts[kind] = (counts[kind] || 0) + 1;
      kindFiles += 1;
    }
  }
  const outside = src.length - kindFiles;
  const expectedTree = [26, 64, 26, 90, 2];
  const live = [Object.keys(counts).length, kindFiles, outside, src.length, test.length];
  if (live.join(",") !== expectedTree.join(",")) {
    fault("D5", "tree gives kinds/kind files/outside/src/test " + live.join("/") + ", expected " + expectedTree.join("/"));
  }
  const arch = read("docs/architecture.md");
  const status = "двадцать шесть видов, " + src.length + " файлов в `src/` (" + (src.length + test.length) + " с прогоном и проверкой импортов)";
  if (!arch.includes(status)) fault("D5", "architecture.md lacks the status '" + status + "'");
  if (!arch.split("\n").some((row) => row.startsWith("Двадцать шесть видов."))) fault("D5", "architecture.md has no line starting 'Двадцать шесть видов.'");
  const readme = read("nest-library/README.md").split("\n");
  if (!readme.includes("## Каталог двадцати шести видов файлов")) fault("D5", "README lacks the heading of twenty six kinds");
  const row = readme.find((line) => line.startsWith("Счёт по видам:"));
  if (!row) {
    fault("D5", "README lacks the line 'Счёт по видам:'");
  } else {
    const pairs = [...row.matchAll(/`([a-z-]+)` (\d+)/g)].map((match) => [match[1], Number(match[2])]);
    if (pairs.length !== 26) fault("D5", "README lists " + pairs.length + " kinds, expected 26");
    const listed = Object.fromEntries(pairs);
    for (const kind of new Set([...Object.keys(counts), ...Object.keys(listed)])) {
      if (counts[kind] !== listed[kind]) fault("D5", kind + " README=" + listed[kind] + " live=" + counts[kind]);
    }
    const names = pairs.map((pair) => pair[0]);
    if (names.indexOf("context") < 0 || names.indexOf("context") !== names.indexOf("query-handler") + 1) {
      fault("D5", "README: `context` does not stand right after `query-handler`");
    }
  }
  const total = readme.join("\n").match(/Итого (\d+) файла видов\./);
  if (!total || Number(total[1]) !== kindFiles) fault("D5", "README 'Итого' is " + (total ? total[1] : "missing") + ", expected " + kindFiles);
  const finalLine =
    "Итог: " + kindFiles + " файла видов + " + outside + " вне каталога = " + src.length +
    " в `src/`, плюс прогон `nest-library/test/smoke.ts` и проверка импортов `nest-library/test/check-imports.ts` — " +
    (src.length + test.length) + " файла `.ts` в проекте.";
  if (!readme.includes(finalLine)) fault("D5", "README lacks the final line '" + finalLine + "'");
}

function d6() {
  const lines0 = read(".claude/skills/symmetry/examples.md").split("\n");
  if (!(lines0[2] || "").includes("261016-lba") || !(lines0[2] || "").includes("*.context.ts")) {
    fault("D6", "examples.md line 3 lacks 261016-lba or *.context.ts");
  }
  const idx = [];
  lines0.forEach((row, i) => {
    if (row.startsWith("| `context` |")) idx.push(i);
  });
  if (idx.length !== 3) {
    fault("D6", "examples.md has " + idx.length + " `context` rows, expected 3");
  } else {
    for (const i of idx) {
      const paths = [...lines0[i].matchAll(/`(nest-library\/src\/[^`]+)`/g)].map((match) => match[1]);
      if (paths.length !== 2) {
        fault("D6", "examples.md row " + (i + 1) + " has " + paths.length + " paths, expected 2");
        continue;
      }
      for (const p of paths) if (!exists(p)) fault("D6", "examples.md row " + (i + 1) + ": no file " + p);
      if (subject(paths[0]) !== paths[1]) fault("D6", "examples.md row " + (i + 1) + ": loan path is not the book path with the subject replaced");
    }
    const handlerRow = (i) => (lines0[i] || "").startsWith("| `command-handler` |");
    const queryRow = (i) => (lines0[i] || "").startsWith("| `query-handler` |");
    if (!lines0[idx[0]].includes("create-book.context.ts") || !handlerRow(idx[0] - 1)) fault("D6", "create-book.context.ts row does not follow the command-handler row");
    if (!lines0[idx[1]].includes("get-book.context.ts") || !queryRow(idx[1] - 1)) fault("D6", "get-book.context.ts row does not follow the last query-handler row");
    if (!lines0[idx[2]].includes("list-books.context.ts") || idx[2] !== idx[1] + 1) fault("D6", "list-books.context.ts row does not follow get-book.context.ts");
    if (queryRow(idx[2] + 1)) fault("D6", "a query-handler row follows the context rows");
  }
  const violation = lines0.filter((row) => row.startsWith("Нарушением была бы"));
  if (violation.length === 0 || !violation.some((row) => row.includes("контексты шагов в шапке сценария вместо `*.context.ts`"))) {
    fault("D6", "examples.md violation paragraph lacks 'контексты шагов в шапке сценария вместо `*.context.ts`'");
  }
}

function d7() {
  for (const rel of ["nest-library/README.md", ".claude/skills/symmetry/examples.md"]) {
    const matches = read(rel).match(/nest-library\/src\/[^\s`"')<>]*\.ts/g) || [];
    for (const match of matches) if (!exists(match)) fault("D7", "dead path " + match + " in " + rel);
  }
}

function d8() {
  const changed = lines(git(["diff", "--name-only", BASE, "--", "docs"]).stdout);
  if (changed.join(",") !== "docs/architecture.md") fault("D8", "docs changed: [" + changed.join(", ") + "], expected only docs/architecture.md");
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
if (STAGE === "docs") {
  d1();
  d2();
  d3();
  d4();
  d5();
  d6();
  d7();
  d8();
}

if (faults.length === 0) {
  console.log("CHECK OK " + STAGE);
  process.exit(0);
}
console.log("CHECK FAILED " + STAGE + " " + faults.length);
process.exit(1);
