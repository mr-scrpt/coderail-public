"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const BASE = "5635f3e";
const LIBRARY = path.join(ROOT, "nest-library");
const SRC = path.join(LIBRARY, "src");
const DIST_SRC = path.join(LIBRARY, "dist/src");
const MODULES = path.join(SRC, "modules");

let faults = 0;
function fault(message) {
  faults += 1;
  console.log("INPUT FAULT " + message);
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

const rel = (file) => path.relative(ROOT, file);
const read = (file) => fs.readFileSync(file, "utf8");

function baseFile(file) {
  const result = spawnSync("git", ["show", BASE + ":" + file], { cwd: ROOT, encoding: "utf8" });
  return result.status === 0 ? result.stdout : undefined;
}

const distNeeded = [
  "shared/kernel/pipeline.js",
  "shared/kernel/text-normalization.js",
  "shared/infrastructure/pagination/page-token.js",
  "modules/book/application/create-book.mutation.js",
  "modules/book/application/get-book.query.js",
  "modules/book/application/list-books.query.js",
  "modules/loan/application/create-loan.mutation.js",
  "modules/book/domain/book.normalizer.js",
  "modules/loan/domain/loan.normalizer.js",
];
for (const name of distNeeded) {
  if (!fs.existsSync(path.join(DIST_SRC, name))) {
    console.log("INPUT FAULT build first (missing dist/src/" + name + ")");
    process.exit(1);
  }
}

require(path.join(LIBRARY, "node_modules/reflect-metadata"));

const srcFiles = walk(SRC).filter((file) => file.endsWith(".ts"));
const moduleFiles = walk(MODULES).filter((file) => file.endsWith(".ts"));

function classBody(text, className) {
  const start = text.search(new RegExp("export class " + className + "(<[^>]*>)? \\{"));
  if (start < 0) return undefined;
  const open = text.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === "{") depth += 1;
    if (text[i] === "}") {
      depth -= 1;
      if (depth === 0) return text.slice(open + 1, i);
    }
  }
  return undefined;
}

function methodNames(body) {
  return [...body.matchAll(/^ {2}(?:async |private |static )*(\w+)(?:<[^>]*>)?\(/gm)].map((m) => m[1]).filter((name) => name !== "constructor");
}

const pipelineText = read(path.join(SRC, "shared/kernel/pipeline.ts"));
const startBody = classBody(pipelineText, "PipelineStart");
if (startBody === undefined) fault("I1 class PipelineStart not found");
else {
  const names = methodNames(startBody);
  if (names.length !== 1 || names[0] !== "normalize") fault("I1 PipelineStart methods are [" + names.join(", ") + "], expected [normalize]");
}
const classNames = [...pipelineText.matchAll(/export class (\w+)/g)].map((m) => m[1]);
const validateClasses = classNames.filter((name) => {
  const body = classBody(pipelineText, name);
  const names = body === undefined ? [] : methodNames(body);
  return names.length === 1 && names[0] === "validate";
});
if (validateClasses.length === 0 || validateClasses.includes("PipelineStart")) {
  fault("I1 classes with exactly one validate method are [" + validateClasses.join(", ") + "], expected a class other than PipelineStart");
}
{
  const { Pipeline } = require(path.join(DIST_SRC, "shared/kernel/pipeline.js"));
  const start = Pipeline.start();
  if (typeof start.validate === "function") fault("I1 Pipeline.start() has validate at run time");
  if (typeof start.normalize !== "function") fault("I1 Pipeline.start() has no normalize at run time");
  const normalized = start.normalize((ctx) => ctx);
  for (const name of ["step", "map", "normalize"]) {
    if (typeof normalized[name] === "function") fault("I1 result of normalize has " + name + " at run time");
  }
  if (typeof normalized.validate !== "function") fault("I1 result of normalize has no validate at run time");
}

const scenarioFiles = moduleFiles.filter((file) => /\.(mutation|query)\.ts$/.test(file));
if (scenarioFiles.length !== 4) fault("I2 found " + scenarioFiles.length + " scenario files, expected 4");
for (const file of scenarioFiles) {
  const text = read(file);
  const normalizeCount = (text.match(/\.normalize\(/g) || []).length;
  const validateCount = (text.match(/\.validate\(/g) || []).length;
  if (normalizeCount !== 1) fault("I2 " + rel(file) + " has " + normalizeCount + " .normalize( calls, expected 1");
  if (validateCount !== 1) fault("I2 " + rel(file) + " has " + validateCount + " .validate( calls, expected 1");
  const startIndex = text.indexOf("Pipeline.start<");
  const normalizeIndex = text.indexOf(".normalize(");
  const validateIndex = text.indexOf(".validate(");
  const stepIndex = text.indexOf(".step(");
  if (!(startIndex >= 0 && startIndex < normalizeIndex && normalizeIndex < validateIndex)) fault("I2 " + rel(file) + " order is not start, normalize, validate");
  if (stepIndex >= 0 && stepIndex < validateIndex) fault("I2 " + rel(file) + " has a step before validate");
  const call = /\.normalize\(\(ctx\) => this\.(\w+)\(ctx\)\)/.exec(text);
  if (!call) {
    fault("I2 " + rel(file) + " normalize argument does not call a private method of the class");
    continue;
  }
  const declaration = new RegExp("^ {2}(private )?(async )?" + call[1] + "\\(", "m").exec(text);
  if (!declaration) fault("I2 " + rel(file) + " method " + call[1] + " is not declared in the class");
  else {
    if (!declaration[1]) fault("I2 " + rel(file) + " method " + call[1] + " is not private");
    if (declaration[2]) fault("I2 " + rel(file) + " method " + call[1] + " is async");
  }
}

const normalizerFiles = srcFiles.filter((file) => file.endsWith(".normalizer.ts")).map(rel).sort();
const expectedNormalizers = ["nest-library/src/modules/book/domain/book.normalizer.ts", "nest-library/src/modules/loan/domain/loan.normalizer.ts"];
if (JSON.stringify(normalizerFiles) !== JSON.stringify(expectedNormalizers)) {
  fault("I3 normalizer files are [" + normalizerFiles.join(", ") + "], expected [" + expectedNormalizers.join(", ") + "]");
}
const primitiveText = read(path.join(SRC, "shared/kernel/text-normalization.ts"));
const primitiveExports = [...primitiveText.matchAll(/export function (\w+)/g)].map((m) => m[1]);
const normalizerShapes = [];
const expectedKeys = { book: ["author", "id", "title"], loan: ["bookId", "memberId"] };
for (const subject of ["book", "loan"]) {
  const file = path.join(MODULES, subject, "domain", subject + ".normalizer.ts");
  if (!fs.existsSync(file)) continue;
  const lines = read(file).split("\n");
  const importLines = lines.filter((line) => line.startsWith("import "));
  if (importLines.length !== 1 || importLines[0] !== "import { normalizeText } from \"../../../shared/kernel/text-normalization\";") {
    fault("I3 " + rel(file) + " imports are [" + importLines.join(" | ") + "]");
  }
  const exportLines = lines.filter((line) => line.startsWith("export "));
  if (exportLines.length !== 1 || exportLines[0] !== "export const " + subject + "Normalizer = {") {
    fault("I3 " + rel(file) + " exports are [" + exportLines.join(" | ") + "]");
  }
  const start = lines.indexOf("export const " + subject + "Normalizer = {");
  const end = lines.indexOf("};");
  const entries = start >= 0 && end > start ? lines.slice(start + 1, end) : [];
  const keys = [];
  for (const entry of entries) {
    const match = /^ {2}(\w+): (\w+),$/.exec(entry);
    if (!match) {
      fault("I3 " + rel(file) + " entry [" + entry + "] is not <field>: <primitive>,");
      continue;
    }
    keys.push(match[1]);
    if (!primitiveExports.includes(match[2])) fault("I3 " + rel(file) + " entry " + match[1] + " points to " + match[2] + " which is not exported from text-normalization.ts");
  }
  if (JSON.stringify([...keys].sort()) !== JSON.stringify(expectedKeys[subject])) fault("I3 " + rel(file) + " keys are [" + keys.join(", ") + "], expected [" + expectedKeys[subject].join(", ") + "]");
  const entityKeys = [...read(path.join(MODULES, subject, "domain", subject + ".entity.ts")).matchAll(/^ {2}(\w+): z\./gm)].map((m) => m[1]);
  for (const key of keys) if (!entityKeys.includes(key)) fault("I3 " + rel(file) + " key " + key + " is not a field of the entity schema");
  const frame = lines.map((line) => (/^ {2}\w+: \w+,$/.test(line) ? "ENTRY" : line.replace(subject + "Normalizer", "SUBJECTNormalizer")));
  normalizerShapes.push(JSON.stringify(frame.filter((line, index) => !(line === "ENTRY" && frame[index - 1] === "ENTRY"))));
}
if (normalizerShapes.length === 2 && normalizerShapes[0] !== normalizerShapes[1]) fault("I3 the two normalizer files differ in form beyond the subject and entries");
{
  const text = require(path.join(DIST_SRC, "shared/kernel/text-normalization.js"));
  const book = require(path.join(DIST_SRC, "modules/book/domain/book.normalizer.js")).bookNormalizer;
  const loan = require(path.join(DIST_SRC, "modules/loan/domain/loan.normalizer.js")).loanNormalizer;
  const functions = [["normalizeText", text.normalizeText]];
  for (const [name, table] of [["bookNormalizer", book], ["loanNormalizer", loan]]) {
    for (const [key, fn] of Object.entries(table)) functions.push([name + "." + key, fn]);
  }
  for (const [name, fn] of functions) {
    try {
      if (fn("  a b  ") !== "a b") fault("I3 " + name + " does not trim to a b");
      if (fn("") !== "") fault("I3 " + name + " does not keep the empty string");
    } catch (error) {
      fault("I3 " + name + " threw: " + error);
    }
  }
}

const trimFiles = srcFiles.filter((file) => read(file).includes(".trim(")).map(rel);
if (JSON.stringify(trimFiles) !== JSON.stringify(["nest-library/src/shared/kernel/text-normalization.ts"])) {
  fault("I4 .trim( appears in [" + trimFiles.join(", ") + "], expected only text-normalization.ts");
} else if ((primitiveText.match(/\.trim\(/g) || []).length !== 1) fault("I4 .trim( appears more than once in text-normalization.ts");
if (!read(path.join(MODULES, "book/application/list-books.query.ts")).includes("normalizeText(")) fault("I4 list-books.query.ts does not call normalizeText(");
for (const file of srcFiles) {
  read(file)
    .split("\n")
    .forEach((line, index) => {
      if (/\bz\./.test(line) && line.includes(".trim(")) fault("I4 " + rel(file) + ":" + (index + 1) + " has trim in a zod chain");
    });
}
const untouched = [
  "book.entity.ts",
  "loan.entity.ts",
  "create-book.command.ts",
  "create-loan.command.ts",
  "get-book.criteria.ts",
  "list-books.criteria.ts",
  "schema-check.ts",
];
for (const name of untouched) {
  const matches = srcFiles.filter((file) => path.basename(file) === name);
  if (matches.length !== 1) {
    fault("I4 expected one file named " + name + ", found " + matches.length);
    continue;
  }
  const baseText = baseFile(rel(matches[0]));
  if (baseText === undefined) fault("I4 cannot read " + rel(matches[0]) + " at " + BASE);
  else if (baseText !== read(matches[0])) fault("I4 " + rel(matches[0]) + " differs from " + BASE);
}

function equal(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

async function behaviours() {
  const { CreateBookMutation } = require(path.join(DIST_SRC, "modules/book/application/create-book.mutation.js"));
  const { GetBookQuery } = require(path.join(DIST_SRC, "modules/book/application/get-book.query.js"));
  const { ListBooksQuery } = require(path.join(DIST_SRC, "modules/book/application/list-books.query.js"));
  const { CreateLoanMutation } = require(path.join(DIST_SRC, "modules/loan/application/create-loan.mutation.js"));

  function violation(result) {
    const list = !result.ok && result.error.fieldViolations;
    return list && list.length === 1 ? { field: list[0].field, reason: list[0].reason } : undefined;
  }

  {
    const added = [];
    const scenario = new CreateBookMutation({ add: async (book) => (added.push(book), book) });
    const result = await scenario.execute({ title: " Dune ", author: " Frank Herbert " });
    if (!result.ok || added.length !== 1 || added[0].title !== "Dune" || added[0].author !== "Frank Herbert") fault("I5 CreateBookMutation does not store the trimmed title and author");
    if (result.ok && (result.value.title !== "Dune" || result.value.author !== "Frank Herbert")) fault("I5 CreateBookMutation outcome is not trimmed");
    for (const blank of ["   ", "\t \n"]) {
      const before = added.length;
      const refused = await scenario.execute({ title: blank, author: "Someone" });
      if (refused.ok || !equal(violation(refused), { field: "title", reason: "LENGTH_OUT_OF_RANGE" })) fault("I5 CreateBookMutation does not refuse blank title " + JSON.stringify(blank) + " with title / LENGTH_OUT_OF_RANGE");
      if (added.length !== before) fault("I5 CreateBookMutation stored a blank title " + JSON.stringify(blank));
    }
  }

  {
    const id = randomUUID();
    const seen = [];
    const scenario = new GetBookQuery({ getBook: async (criteria) => (seen.push(criteria), { id, title: "t", author: "a" }) });
    const result = await scenario.execute({ id: " " + id + " " });
    if (!result.ok || seen.length !== 1 || seen[0].id !== id) fault("I5 GetBookQuery does not pass the trimmed id to the port");
  }

  {
    const seen = [];
    const scenario = new ListBooksQuery({
      listBooks: async (criteria) => (seen.push(criteria), { ok: true, value: { items: [], nextPageToken: "", totalSize: 0 } }),
    });
    const base = { sort: { key: "title", direction: "asc" }, page: { pageSize: 20, pageToken: "", skip: 0 } };
    const trimmed = await scenario.execute({ ...base, author: " Frank Herbert ", search: "  neuro " });
    if (!trimmed.ok || seen.length !== 1 || seen[0].author !== "Frank Herbert" || seen[0].search !== "neuro") fault("I5 ListBooksQuery does not pass trimmed author and search to the port");
    const bare = await scenario.execute({ ...base });
    if (!bare.ok || seen.length !== 2 || seen[1].author !== undefined || seen[1].search !== undefined) fault("I5 ListBooksQuery without filters does not pass undefined author and search");
    for (const field of ["search", "author"]) {
      const before = seen.length;
      const refused = await scenario.execute({ ...base, [field]: "   " });
      if (refused.ok || !equal(violation(refused), { field, reason: "LENGTH_OUT_OF_RANGE" })) fault("I5 ListBooksQuery does not refuse blank " + field + " with LENGTH_OUT_OF_RANGE");
      if (seen.length !== before) fault("I5 ListBooksQuery called the port for blank " + field);
    }
  }

  {
    const id = randomUUID();
    const existsSeen = [];
    const loanedSeen = [];
    const added = [];
    const scenario = new CreateLoanMutation(
      { existsById: async (value) => (existsSeen.push(value), true) },
      { existsByBookId: async (value) => (loanedSeen.push(value), false) },
      { add: async (loan) => (added.push(loan), loan) },
    );
    const result = await scenario.execute({ bookId: " " + id + " ", memberId: " member-1 " });
    if (!result.ok || !equal(existsSeen, [id]) || !equal(loanedSeen, [id]) || added.length !== 1 || added[0].memberId !== "member-1" || added[0].bookId !== id) fault("I5 CreateLoanMutation does not pass trimmed bookId and memberId to the ports");
    const refused = await scenario.execute({ bookId: id, memberId: "   " });
    if (refused.ok || !equal(violation(refused), { field: "memberId", reason: "LENGTH_OUT_OF_RANGE" })) fault("I5 CreateLoanMutation does not refuse blank memberId with memberId / LENGTH_OUT_OF_RANGE");
    if (added.length !== 1) fault("I5 CreateLoanMutation stored a loan with a blank memberId");
  }

  {
    const { encodeOffsetToken, decodeOffsetToken } = require(path.join(DIST_SRC, "shared/infrastructure/pagination/page-token.js"));
    for (const offset of [0, 1, 7, 1000]) {
      if (decodeOffsetToken(encodeOffsetToken(offset)) !== offset) fault("I6 token round trip fails for offset " + offset);
    }
    if (decodeOffsetToken("") !== 0) fault("I6 empty token does not decode to 0");
    if (encodeOffsetToken(1) !== "eyJ2IjoxLCJvZmZzZXQiOjF9") fault("I6 the issued token form changed: " + encodeOffsetToken(1));
    const canonical = encodeOffsetToken(1);
    const aliases = {
      "padded with =": canonical + "=",
      "padded with ==": canonical + "==",
      "leading space": " " + canonical,
      "inserted !": canonical.slice(0, -1) + "!" + canonical.slice(-1),
      "other key order": "eyJvZmZzZXQiOjEsInYiOjF9",
      "not a token": "not-a-token",
    };
    for (const [label, token] of Object.entries(aliases)) {
      if (decodeOffsetToken(token) !== undefined) fault("I6 non-canonical token is accepted: " + label);
    }
  }
}

function smokeChecks() {
  const text = read(path.join(LIBRARY, "test/smoke.ts"));
  const total = /const TOTAL_CASES = (\d+);/.exec(text);
  const names = [...text.matchAll(/\bcheck(?:Problem)?\(\s*"([^"]+)"/g)].map((m) => m[1]);
  if (!total) fault("I7 TOTAL_CASES not found");
  else if (Number(total[1]) !== names.length) fault("I7 TOTAL_CASES is " + total[1] + " but the source has " + names.length + " case names");
  const added = [
    "POST /books blank title 400",
    "GET /books?pageToken=padded 400",
    "POST /books padded title 201",
    "GET /books/:id padded title 200",
    "GET /books?author padded 200",
  ];
  for (const name of added) {
    const count = names.filter((n) => n === name).length;
    if (count !== 1) fault("I7 case " + name + " appears " + count + " times, expected 1");
  }
  const at = (name) => names.indexOf(name);
  if (at("POST /books blank title 400") !== at("POST /books long title 400") + 1) fault("I7 blank title case does not follow the long title case");
  if (at("GET /books?pageToken=padded 400") !== at("GET /books?pageToken=bad 400") + 1) fault("I7 padded token case does not follow the bad token case");
  const tail = ["POST /loans after refusals 201", "POST /books padded title 201", "GET /books/:id padded title 200", "GET /books?author padded 200", "GET /books/:id storage failure 500"];
  const first = at(tail[0]);
  if (first < 0 || !equal(names.slice(first, first + tail.length), tail)) fault("I7 normalization cases are not placed after POST /loans after refusals 201 and before the storage failure case");
}

smokeChecks();

behaviours()
  .then(() => {
    if (faults === 0) {
      console.log("INPUT OK");
    } else {
      process.exit(1);
    }
  })
  .catch((error) => {
    console.log("INPUT FAULT unexpected error: " + (error && error.stack ? error.stack : error));
    process.exit(1);
  });
