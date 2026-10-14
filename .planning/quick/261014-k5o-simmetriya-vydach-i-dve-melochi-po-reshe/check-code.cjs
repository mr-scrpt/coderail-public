"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "5635f3e";
const SRC = path.join(ROOT, "nest-library/src");
const TEST = path.join(ROOT, "nest-library/test");
const MODULES = path.join(SRC, "modules");

let faults = 0;
function fault(message) {
  faults += 1;
  console.log("CODE FAULT " + message);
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

function rel(file) {
  return path.relative(ROOT, file);
}

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function baseFile(file) {
  const result = spawnSync("git", ["show", BASE + ":" + file], { cwd: ROOT, encoding: "utf8" });
  return result.status === 0 ? result.stdout : undefined;
}

function upperSnake(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase();
}

function count(text, regex) {
  const flags = regex.flags.includes("g") ? regex.flags : regex.flags + "g";
  return (text.match(new RegExp(regex.source, flags)) || []).length;
}

const srcFiles = walk(SRC).filter((file) => file.endsWith(".ts"));
const testFiles = walk(TEST).filter((file) => file.endsWith(".ts"));
const moduleFiles = walk(MODULES).filter((file) => file.endsWith(".ts"));

const portFiles = moduleFiles.filter((file) => /\.port-(query|mutation)\.ts$/.test(file));
const ports = [];

for (const file of portFiles) {
  const text = read(file);
  const interfaces = [...text.matchAll(/export interface (\w+)/g)].map((m) => m[1]);
  const tokens = [...text.matchAll(/export const (\w+) = Symbol\("(\w+)"\)/g)];
  if (interfaces.length !== 1) {
    fault("K1 " + rel(file) + " declares " + interfaces.length + " interfaces, expected 1");
    continue;
  }
  if (tokens.length !== 1) {
    fault("K1 " + rel(file) + " declares " + tokens.length + " tokens, expected 1");
    continue;
  }
  const iface = interfaces[0];
  const [, token, symbolName] = tokens[0];
  if (symbolName !== iface) fault("K1 " + rel(file) + " token Symbol argument " + symbolName + " differs from interface " + iface);
  if (token !== upperSnake(iface)) fault("K1 " + rel(file) + " token " + token + " is not " + upperSnake(iface));
  ports.push({ file, iface, token, text });
}

function interfaceBody(text, iface) {
  const start = text.indexOf("export interface " + iface);
  if (start < 0) return "";
  const open = text.indexOf("{", start);
  const close = text.indexOf("\n}", open);
  return text.slice(open + 1, close);
}

function methodsOf(port) {
  const body = interfaceBody(port.text, port.iface);
  return [...body.matchAll(/^ {2}(\w+)\(([^)]*)\): ([^;]+);$/gm)].map((m) => ({ name: m[1], params: m[2], ret: m[3] }));
}

for (const port of ports.filter((p) => p.file.endsWith(".port-mutation.ts"))) {
  const body = interfaceBody(port.text, port.iface);
  const lines = [...body.matchAll(/^ {2}(\w+)\(/gm)].map((m) => m[1]);
  if (lines.length !== 1 || lines[0] !== "add") {
    fault("K2 " + rel(port.file) + " writing port methods are [" + lines.join(", ") + "], expected [add]");
  }
}

const loanApplication = path.join(MODULES, "loan/application");
const loanQueryFiles = walk(loanApplication)
  .filter((file) => file.endsWith(".port-query.ts"))
  .map((file) => path.basename(file))
  .sort();
const expectedLoanQueryFiles = ["loan-book.port-query.ts", "loan.port-query.ts"];
if (JSON.stringify(loanQueryFiles) !== JSON.stringify(expectedLoanQueryFiles)) {
  fault("K3 loan application port-query files are [" + loanQueryFiles.join(", ") + "], expected [" + expectedLoanQueryFiles.join(", ") + "]");
}
const presenceNames = [];
for (const port of ports.filter((p) => p.file.startsWith(loanApplication) && p.file.endsWith(".port-query.ts"))) {
  const methods = methodsOf(port);
  if (methods.length !== 1) {
    fault("K3 " + rel(port.file) + " has " + methods.length + " methods, expected 1");
    continue;
  }
  const method = methods[0];
  const match = /^existsBy([A-Z]\w*)$/.exec(method.name);
  if (!match) {
    fault("K3 " + rel(port.file) + " method " + method.name + " does not match existsBy<Field>");
    continue;
  }
  presenceNames.push(method.name);
  const field = match[1][0].toLowerCase() + match[1].slice(1);
  const param = /^(\w+): string$/.exec(method.params);
  if (!param || param[1] !== field) fault("K3 " + rel(port.file) + " parameter [" + method.params + "] is not " + field + ": string");
  if (method.ret !== "Promise<boolean>") fault("K3 " + rel(port.file) + " returns " + method.ret + ", expected Promise<boolean>");
}
if (JSON.stringify(presenceNames.sort()) !== JSON.stringify(["existsByBookId", "existsById"])) {
  fault("K3 presence method names are [" + presenceNames.sort().join(", ") + "], expected [existsByBookId, existsById]");
}

const deadForms = [
  { label: "exists(", regex: /\bexists\(/ },
  { label: "findActiveByBookId", regex: /\bfindActiveByBookId\b/ },
  { label: "takeById", regex: /\btakeById\b/ },
];
for (const file of [...srcFiles, ...testFiles]) {
  const lines = read(file).split("\n");
  lines.forEach((line, index) => {
    for (const form of deadForms) {
      if (form.regex.test(line)) fault("K4 " + rel(file) + ":" + (index + 1) + " contains dead form " + form.label);
    }
  });
}

for (const file of moduleFiles.filter((f) => f.endsWith(".mapper-persistence.ts"))) {
  const text = read(file);
  const names = [...text.matchAll(/^ {2}(to\w+)\(/gm)].map((m) => m[1]);
  for (const name of names) {
    const used = srcFiles.some((other) => other !== file && read(other).includes("." + name + "("));
    if (!used) fault("K5 " + rel(file) + " method " + name + " has no call in any other src file");
  }
}

const moduleDefinitions = moduleFiles.filter((file) => file.endsWith(".module.ts"));
for (const port of ports) {
  let bindings = [];
  for (const file of moduleDefinitions) {
    const text = read(file);
    for (const m of text.matchAll(new RegExp("\\{ provide: " + port.token + ", useClass: (\\w+) \\}", "g"))) {
      bindings.push({ file, className: m[1] });
    }
  }
  if (bindings.length !== 1) {
    fault("K6 " + port.token + " bound " + bindings.length + " times in modules, expected 1");
    continue;
  }
  const className = bindings[0].className;
  const classFile = srcFiles.find((file) => new RegExp("export class " + className + "\\b").test(read(file)));
  if (!classFile) {
    fault("K6 class " + className + " for " + port.token + " not found");
    continue;
  }
  if (!new RegExp("export class " + className + " implements " + port.iface + "\\b").test(read(classFile))) {
    fault("K6 " + className + " does not implement " + port.iface);
  }
}

const adapterFiles = moduleFiles.filter((file) => /memory-[\w-]+\.repository-(query|mutation)\.ts$/.test(file));
for (const file of adapterFiles) {
  const text = read(file);
  const tableCalls = [...text.matchAll(/store\.table<[^>]+>\(([^)]*)\)/g)];
  if (tableCalls.length !== 1) {
    fault("K7 " + rel(file) + " calls store.table " + tableCalls.length + " times, expected 1");
    continue;
  }
  const argument = tableCalls[0][1];
  if (!/^[A-Z_]+$/.test(argument)) {
    fault("K7 " + rel(file) + " table argument [" + argument + "] is not an identifier");
    continue;
  }
  const recordImport = new RegExp("import \\{ " + argument + " \\} from \"\\./memory-[\\w-]+\\.record\"");
  if (!recordImport.test(text)) fault("K7 " + rel(file) + " does not import " + argument + " from ./memory-*.record");
}
const loansLiterals = [];
for (const file of srcFiles) {
  read(file)
    .split("\n")
    .forEach((line, index) => {
      if (line.includes("\"loans\"")) loansLiterals.push(rel(file) + ":" + (index + 1));
    });
}
const expectedLiteralFiles = [
  "nest-library/src/modules/loan/infrastructure/http/loan.controller.ts",
  "nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts",
];
const literalFiles = loansLiterals.map((entry) => entry.split(":")[0]).sort();
if (loansLiterals.length !== 2 || JSON.stringify(literalFiles) !== JSON.stringify(expectedLiteralFiles)) {
  fault("K7 string literal loans lines are [" + loansLiterals.join(", ") + "], expected one in memory-loan.record.ts and one in loan.controller.ts");
}

const loanMutationFile = path.join(MODULES, "loan/application/create-loan.mutation.ts");
if (!fs.existsSync(loanMutationFile)) {
  fault("K8 create-loan.mutation.ts missing");
} else {
  const text = read(loanMutationFile);
  const injects = [...text.matchAll(/@Inject\((\w+)\)/g)].map((m) => m[1]).sort();
  const expectedInjects = ["LOAN_BOOK_PORT_QUERY", "LOAN_PORT_MUTATION", "LOAN_PORT_QUERY"];
  if (JSON.stringify(injects) !== JSON.stringify(expectedInjects)) {
    fault("K8 create-loan.mutation.ts injects [" + injects.join(", ") + "], expected [" + expectedInjects.join(", ") + "]");
  }
  const methodBody = (name) => {
    const start = text.indexOf("private async " + name + "(");
    if (start < 0) return "";
    const next = text.indexOf("\n  private ", start + 1);
    return text.slice(start, next < 0 ? text.length : next);
  };
  if (!methodBody("ensureBookExists").includes(".existsById(")) fault("K8 ensureBookExists does not call .existsById(");
  if (!methodBody("ensureBookFree").includes(".existsByBookId(")) fault("K8 ensureBookFree does not call .existsByBookId(");
  const mutationField = /@Inject\(LOAN_PORT_MUTATION\) private readonly (\w+):/.exec(text);
  if (!mutationField) {
    fault("K8 field bound to LOAN_PORT_MUTATION not found");
  } else {
    const field = mutationField[1];
    const uses = [...text.matchAll(new RegExp("\\b" + field + "\\b", "g"))].length;
    const addUses = count(text, new RegExp("this\\." + field + "\\.add\\("));
    if (uses !== 1 + addUses) fault("K8 field " + field + " is used outside this." + field + ".add( (" + uses + " mentions, " + addUses + " add calls)");
  }
}

const slash = String.fromCharCode(47);
const star = String.fromCharCode(42);
const lineComment = slash + slash;
const blockComment = slash + star;
const throwFiles = srcFiles.filter((file) => /\bthrow\b/.test(read(file))).map((file) => rel(file));
if (JSON.stringify(throwFiles) !== JSON.stringify(["nest-library/src/shared/infrastructure/http/http-replier.ts"])) {
  fault("K9 throw appears in [" + throwFiles.join(", ") + "], expected only http-replier.ts");
}
const mapFiles = srcFiles.filter((file) => read(file).includes("new Map")).map((file) => rel(file));
if (JSON.stringify(mapFiles) !== JSON.stringify(["nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts"])) {
  fault("K9 new Map appears in [" + mapFiles.join(", ") + "], expected only memory-store.ts");
}
for (const file of srcFiles) {
  const text = read(file);
  if (text.includes(lineComment) || text.includes(blockComment)) fault("K9 " + rel(file) + " contains a comment marker");
}
for (const name of ["nest-library/package.json", "nest-library/package-lock.json"]) {
  const baseText = baseFile(name);
  if (baseText === undefined) fault("K9 cannot read " + name + " at " + BASE);
  else if (baseText !== read(path.join(ROOT, name))) fault("K9 " + name + " differs from " + BASE);
}

if (faults === 0) {
  console.log("CODE OK");
} else {
  process.exit(1);
}
