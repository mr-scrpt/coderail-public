"use strict";

const fs = require("node:fs");
const path = require("node:path");
const module_ = require("node:module");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../../..");
const LIBRARY = path.join(ROOT, "nest-library");
const BASE = "26e0d79";
const DTO = "nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts";
const SMOKE = "nest-library/test/smoke.ts";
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

let faults = 0;
function fault(message) {
  faults += 1;
  console.log("EDGE FAULT " + message);
}
function stop(message) {
  console.log("EDGE FAULT " + message);
  process.exit(1);
}

const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8");

function git(args) {
  return spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
}

function base(relative) {
  const result = git(["show", BASE + ":" + relative]);
  if (result.status !== 0) stop("base cannot read " + relative + " at " + BASE);
  return result.stdout;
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

function parseFields(text) {
  const lines = text.split("\n");
  const fields = [];
  for (let i = 0; i < lines.length; i += 1) {
    const match = /^  (\w+)[!?]: [^;]+;$/.exec(lines[i]);
    if (!match) continue;
    const decorators = [];
    for (let j = i - 1; j >= 0; j -= 1) {
      const dec = /^  @(\w+)\((.*)\)$/.exec(lines[j]);
      if (!dec) break;
      decorators.unshift({ name: dec[1], arg: dec[2], line: lines[j] });
    }
    fields.push({ name: match[1], decorators });
  }
  return fields;
}

function buildCheck(relativeTs) {
  const dist = relativeTs.replace(/^nest-library\//, "nest-library/dist/").replace(/\.ts$/, ".js");
  const distPath = path.join(ROOT, dist);
  const tsPath = path.join(ROOT, relativeTs);
  if (!fs.existsSync(distPath) || fs.statSync(distPath).mtimeMs < fs.statSync(tsPath).mtimeMs) stop("build first");
  return distPath;
}

const nameList = (text) => [...text.matchAll(/\bcheck(?:Problem)?\(\s*"([^"]+)"/g)].map((m) => m[1]);

const dtoText = read(DTO);
const baseDtoText = base(DTO);
const fields = parseFields(dtoText);
const baseFields = parseFields(baseDtoText);

const sig = (field) => field.decorators.map((d) => d.name + "(" + d.arg + ")").join(" ");

// E1
if (fields.map((f) => f.name).join(",") !== baseFields.map((f) => f.name).join(",")) {
  fault("E1 field order is " + fields.map((f) => f.name).join(",") + ", base " + baseFields.map((f) => f.name).join(","));
}
const NUMERIC = ["pageSize", "skip"];
const transformLines = [];
for (const name of NUMERIC) {
  const field = fields.find((f) => f.name === name);
  if (!field) {
    fault("E1 field " + name + " missing");
    continue;
  }
  const names = field.decorators.map((d) => d.name).join(",");
  if (names !== "Transform,Min,IsInt,IsNotEmpty") fault("E1 " + name + " decorators are " + names + ", want Transform,Min,IsInt,IsNotEmpty");
  const min = field.decorators.find((d) => d.name === "Min");
  if (!min || min.arg !== "0") fault("E1 " + name + " Min argument is " + (min ? min.arg : "none") + ", want 0");
  const transform = field.decorators.find((d) => d.name === "Transform");
  if (transform) transformLines.push(transform);
}
if (transformLines.length === 2) {
  if (transformLines[0].line !== transformLines[1].line) fault("E1 the two @Transform lines differ");
  const id = transformLines[0].arg;
  if (!/^[A-Za-z_]\w*$/.test(id)) fault("E1 @Transform argument is not an identifier: " + id);
  else {
    const count = dtoText.split("\n").filter((l) => l.startsWith("function " + id + "(")).length;
    if (count !== 1) fault("E1 lines starting with function " + id + "( : " + count + ", want 1");
  }
}
for (const name of ["pageToken", "sortKey", "sortDir", "author", "search"]) {
  const field = fields.find((f) => f.name === name);
  const baseField = baseFields.find((f) => f.name === name);
  if (!field || !baseField) fault("E1 field " + name + " missing in tree or base");
  else if (sig(field) !== sig(baseField)) fault("E1 " + name + " decorators are [" + sig(field) + "], base [" + sig(baseField) + "]");
}
if (dtoText.split("\n").some((l) => l.includes("@Type("))) fault("E1 file contains @Type(");
for (const match of dtoText.matchAll(/^import \{([^}]*)\} from "class-transformer";$/gm)) {
  const names = match[1].split(",").map((s) => s.trim()).filter(Boolean);
  if (names.join(",") !== "Transform") fault("E1 class-transformer value import is [" + names.join(",") + "], want Transform only");
}
if (!/^import \{[^}]*\} from "class-transformer";$/m.test(dtoText)) fault("E1 no class-transformer value import");
for (const [index, line] of dtoText.split("\n").entries()) {
  const t = line.trim();
  if (t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) fault("E1 comment line " + (index + 1));
}

// E2
const dtoFiles = walk(path.join(LIBRARY, "src")).filter((f) => f.endsWith(".dto-request.ts"));
for (const file of dtoFiles) {
  for (const field of parseFields(fs.readFileSync(file, "utf8"))) {
    const names = field.decorators.map((d) => d.name);
    if (names.includes("IsOptional")) continue;
    const bottom = names[names.length - 1];
    const rel = path.relative(ROOT, file);
    if (bottom !== "IsNotEmpty" && bottom !== "IsDefined") fault("E2 " + rel + " " + field.name + " bottom decorator is " + bottom);
    if (bottom === "IsDefined" && field.name !== "pageToken") fault("E2 " + rel + " " + field.name + " has IsDefined at the bottom");
  }
}

// E3, E4
const classPath = buildCheck(DTO);
const factoryPath = buildCheck("nest-library/src/shared/infrastructure/http/validation-exception-factory.ts");
const requireFromLibrary = module_.createRequire(path.join(LIBRARY, "package.json"));
requireFromLibrary("reflect-metadata");
const { plainToInstance } = requireFromLibrary("class-transformer");
const { validate } = requireFromLibrary("class-validator");
const { ListBooksDtoRequest } = require(classPath);
const { validationExceptionFactory } = require(factoryPath);

const VALID = { pageSize: "20", pageToken: "", skip: "0", sortKey: "title", sortDir: "asc" };

async function run(overrides, stopAtFirstError) {
  const input = { ...VALID };
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) delete input[key];
    else input[key] = value;
  }
  const instance = plainToInstance(ListBooksDtoRequest, input);
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true, stopAtFirstError });
  return { instance, errors };
}

async function main() {
  for (const name of NUMERIC) {
    const field = fields.find((f) => f.name === name);
    if (!field) continue;
    const want = field.decorators
      .map((d) => d.name)
      .filter((n) => n !== "Transform")
      .reverse()
      .map((n) => n.charAt(0).toLowerCase() + n.slice(1));
    const { errors } = await run({ [name]: "" }, false);
    const error = errors.find((e) => e.property === name);
    const got = error ? Object.keys(error.constraints || {}) : [];
    if (got.join(",") !== want.join(",")) fault("E3 " + name + " constraint keys are [" + got.join(",") + "], want [" + want.join(",") + "]");
  }

  const app = read("nest-library/src/app.ts");
  const start = app.indexOf("new ValidationPipe({");
  const end = start === -1 ? -1 : app.indexOf("})", start);
  if (start === -1 || end === -1) fault("E4 ValidationPipe block not found in app.ts");
  else {
    const block = app.slice(start, end);
    for (const need of ["whitelist: true", "forbidNonWhitelisted: true", "stopAtFirstError: true", "transform: true"]) {
      if (!block.includes(need)) fault("E4 ValidationPipe block lacks " + need);
    }
    if (block.includes("enableImplicitConversion")) fault("E4 ValidationPipe block contains enableImplicitConversion");
  }

  const rows = [];
  rows.push({ over: {}, ok: true, numbers: { pageSize: 20, skip: 0 } });
  for (const name of NUMERIC) {
    rows.push({ over: { [name]: "" }, field: name, reason: "FIELD_REQUIRED" });
    rows.push({ over: { [name]: undefined }, field: name, reason: "FIELD_REQUIRED" });
    for (const value of ["1e1", "0x10", "007", "-0", " 5", "5 ", " ", "abc", "1.5", "+5", ["1", "2"]]) {
      rows.push({ over: { [name]: value }, field: name, reason: "WRONG_TYPE" });
    }
    rows.push({ over: { [name]: "-1" }, field: name, reason: "VALUE_NOT_ALLOWED" });
    rows.push({ over: { [name]: "0" }, ok: true, numbers: { [name]: 0 } });
    rows.push({ over: { [name]: "5" }, ok: true, numbers: { [name]: 5 } });
  }
  rows.push({ over: { pageToken: undefined }, field: "pageToken", reason: "FIELD_REQUIRED" });
  rows.push({ over: { pageToken: "" }, ok: true });
  for (const name of ["sortKey", "sortDir"]) {
    rows.push({ over: { [name]: undefined }, field: name, reason: "FIELD_REQUIRED" });
    rows.push({ over: { [name]: "" }, field: name, reason: "FIELD_REQUIRED" });
    rows.push({ over: { [name]: "unknown" }, field: name, reason: "VALUE_NOT_ALLOWED" });
  }

  for (const row of rows) {
    const key = Object.keys(row.over)[0];
    const label = key === undefined ? "valid" : key + "=" + (row.over[key] === undefined ? "<absent>" : JSON.stringify(row.over[key]));
    const { instance, errors } = await run(row.over, true);
    let got = "ok";
    if (errors.length > 0) {
      const violation = validationExceptionFactory(errors).appError.fieldViolations[0];
      got = violation.field + "/" + violation.reason;
    }
    const want = row.ok ? "ok" : row.field + "/" + row.reason;
    if (got !== want) fault("E4 " + label + " got " + got + " want " + want);
    if (row.ok && row.numbers) {
      for (const [prop, value] of Object.entries(row.numbers)) {
        if (instance[prop] !== value) fault("E4 " + label + " " + prop + " is " + JSON.stringify(instance[prop]) + ", want number " + value);
      }
    }
  }

  // E5
  const smokeText = read(SMOKE);
  const total = /const TOTAL_CASES = (\d+);/.exec(smokeText);
  const names = nameList(smokeText);
  const baseNames = nameList(base(SMOKE));
  if (!total || Number(total[1]) !== names.length) fault("E5 TOTAL_CASES " + (total ? total[1] : "none") + " differs from " + names.length + " case names");
  const at = names.indexOf(ANCHOR);
  if (at === -1) fault("E5 anchor case missing");
  else if (names.slice(at + 1, at + 1 + NEW_NAMES.length).join("|") !== NEW_NAMES.join("|")) fault("E5 new names are not right after " + ANCHOR + " in order");
  for (const name of NEW_NAMES) {
    if (names.filter((n) => n === name).length !== 1) fault("E5 new name not exactly once: " + name);
  }
  const withoutNew = names.filter((n) => !NEW_NAMES.includes(n));
  if (withoutNew.join("|") !== baseNames.join("|")) fault("E5 names without the new eight differ from base");
  const diff = git(["diff", "-U0", BASE, "--", SMOKE]).stdout.split("\n");
  const removed = diff.filter((l) => l.startsWith("-") && !l.startsWith("---"));
  if (removed.length !== 1 || removed[0] !== "-const TOTAL_CASES = 44;") fault("E5 removed lines are " + JSON.stringify(removed));

  // E6
  const changed = git(["diff", "--name-only", BASE, "--", "nest-library/src", "nest-library/test", "nest-library/package.json", "nest-library/package-lock.json"])
    .stdout.split("\n").filter(Boolean).sort();
  const wantChanged = [DTO, SMOKE].sort();
  if (changed.join(",") !== wantChanged.join(",")) fault("E6 changed files are [" + changed.join(",") + "], want [" + wantChanged.join(",") + "]");
  const untracked = git(["ls-files", "--others", "--exclude-standard", "--", "nest-library/src", "nest-library/test"]).stdout.split("\n").filter(Boolean);
  if (untracked.length > 0) fault("E6 untracked files: " + untracked.join(","));
  for (const file of walk(path.join(LIBRARY, "src")).filter((f) => f.endsWith(".ts"))) {
    const rel = path.relative(ROOT, file);
    if (fs.readFileSync(file, "utf8").includes(".trim(") && rel !== "nest-library/src/shared/kernel/text-normalization.ts") fault("E6 .trim( in " + rel);
  }

  if (faults > 0) process.exit(1);
  console.log("EDGE OK");
}

main().catch((error) => {
  console.log("EDGE FAULT crash " + (error && error.stack ? error.stack : error));
  process.exit(1);
});
