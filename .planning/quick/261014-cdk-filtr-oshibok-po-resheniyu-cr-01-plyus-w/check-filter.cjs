const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const BASE = "e6f7234";
const faults = [];

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
}

function git(args) {
  return spawnSync("git", args, { encoding: "utf8" });
}

function block(text, start) {
  const from = text.indexOf(start);
  if (from === -1) return null;
  const to = text.indexOf("\n};", from);
  return to === -1 ? null : text.slice(from, to + 3);
}

const run = spawnSync(process.execPath, [path.join("nest-library", "dist", "test", "smoke.js")], {
  env: { ...process.env, PORT: "0" },
  encoding: "utf8",
  timeout: 60000,
});
if (run.status !== 0) faults.push(`smoke exit status ${run.status}`);
const stdoutLines = (run.stdout ?? "").split("\n").filter((line) => line.trim() !== "");
if (stdoutLines[stdoutLines.length - 1] !== "SMOKE PASSED 39/39") {
  faults.push(`smoke last line '${stdoutLines[stdoutLines.length - 1]}'`);
}

const journal = `${run.stdout ?? ""}\n${run.stderr ?? ""}`.replace(/\u001b\[[0-9;]*m/g, "");
const filterMarks = journal.split("[AppErrorFilter]").length - 1;
if (filterMarks !== 1) faults.push(`journal has ${filterMarks} [AppErrorFilter] records, want 1`);
if (!journal.includes("Error: smoke storage failure marker")) faults.push("journal lacks the storage failure stack");
for (const needle of [
  "request entity too large",
  "unsupported charset",
  "Failed to decode param",
  "Unexpected end of JSON input",
]) {
  if (journal.includes(needle)) faults.push(`journal contains 4xx text '${needle}'`);
}

const src = path.join("nest-library", "src");
const files = walk(src);
const throwFiles = [];
let throwLines = 0;
for (const file of files) {
  const text = read(file);
  const posix = file.split(path.sep).join("/");
  const lines = text.split("\n");
  const thrown = lines.filter((line) => /\bthrow\b/.test(line)).length;
  if (thrown > 0) {
    throwFiles.push(posix);
    throwLines += thrown;
  }
  if (/new Map\b/.test(text) && posix !== "nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts") {
    faults.push(`new Map in ${posix}`);
  }
  if (/code: "/.test(text) && posix !== "nest-library/src/shared/kernel/app-error.ts") {
    faults.push(`error code literal in ${posix}`);
  }
  lines.forEach((line, i) => {
    if (/\b(reason|domain):\s*"/.test(line)) faults.push(`string literal after reason/domain at ${posix}:${i + 1}`);
  });
}
if (throwFiles.join(",") !== "nest-library/src/shared/infrastructure/http/http-replier.ts" || throwLines !== 1) {
  faults.push(`throw found in ${throwFiles.join(",")} (${throwLines} lines)`);
}
if (!files.some((f) => f.endsWith("memory-store.ts") && /new Map\b/.test(read(f)))) {
  faults.push("memory-store.ts lost its new Map");
}

const changed = [
  "nest-library/src/shared/kernel/error-reasons.ts",
  "nest-library/src/shared/infrastructure/http/problem-details.ts",
  "nest-library/src/shared/infrastructure/http/app-error-filter.ts",
];
for (const file of changed) {
  const text = read(file);
  if (text.includes("//") || text.includes("/*")) faults.push(`comment in ${file}`);
}

const reasons = read(changed[0]);
const reasonBody = /ERROR_REASONS = \{([\s\S]*?)\} as const/.exec(reasons);
const expectedKeys = [
  "REQUEST_VALIDATION_FAILED",
  "PAGE_REQUEST_INVALID",
  "MALFORMED_REQUEST",
  "ROUTE_NOT_FOUND",
  "PAYLOAD_TOO_LARGE",
  "UNSUPPORTED_MEDIA_TYPE",
  "INTERNAL_ERROR",
];
if (reasonBody === null) {
  faults.push("ERROR_REASONS not found");
} else {
  const pairs = [...reasonBody[1].matchAll(/^\s*(\w+): "(\w+)",$/gm)];
  if (pairs.map((m) => m[1]).join(",") !== expectedKeys.join(",")) {
    faults.push(`ERROR_REASONS keys ${pairs.map((m) => m[1]).join(",")}`);
  }
  for (const m of pairs) if (m[1] !== m[2]) faults.push(`ERROR_REASONS ${m[1]} = ${m[2]}`);
}

const details = read(changed[1]);
for (const needle of [
  'import { STATUS_CODES } from "node:http";',
  "export function toTransportProblemDetails(",
  "STATUS_CODES[rejection.status]",
]) {
  if (!details.includes(needle)) faults.push(`problem-details.ts lacks ${needle}`);
}
const oldDetails = git(["show", `${BASE}:nest-library/src/shared/infrastructure/http/problem-details.ts`]);
if (oldDetails.status !== 0) {
  faults.push(`cannot read old problem-details.ts at ${BASE}`);
} else {
  for (const start of ["export const HTTP_STATUS_BY_CODE", "export const TITLE_BY_CODE"]) {
    const before = block(oldDetails.stdout, start);
    const after = block(details, start);
    if (before === null || after === null || before !== after) faults.push(`${start} block changed`);
  }
}

const sources = files.map((file) => ({ file, text: read(file) }));
for (const phrase of ["Bad Request", "Not Found", "Payload Too Large", "Unsupported Media Type"]) {
  for (const { file, text } of sources) {
    if (text.includes(phrase)) faults.push(`hand-written status phrase '${phrase}' in ${file}`);
  }
}
const oldFilter = git(["show", `${BASE}:nest-library/src/shared/infrastructure/http/app-error-filter.ts`]);
const oldDetail = oldFilter.status === 0 ? /AppErrors\.validationFailed\("([^"]+)"/.exec(oldFilter.stdout) : null;
if (oldDetail === null) {
  faults.push("cannot read the old 400 detail");
} else {
  for (const { file, text } of sources) {
    if (text.includes(oldDetail[1])) faults.push(`old 400 detail '${oldDetail[1]}' in ${file}`);
  }
}

const filter = read(changed[2]);
for (const needle of [
  "new Logger(AppErrorFilter.name)",
  "toTransportProblemDetails(",
  "AppErrors.internal(",
  "HttpStatus.BAD_REQUEST",
  "HttpStatus.NOT_FOUND",
  "HttpStatus.PAYLOAD_TOO_LARGE",
  "HttpStatus.UNSUPPORTED_MEDIA_TYPE",
  "ERROR_REASONS.MALFORMED_REQUEST",
  "ERROR_REASONS.ROUTE_NOT_FOUND",
  "ERROR_REASONS.PAYLOAD_TOO_LARGE",
  "ERROR_REASONS.UNSUPPORTED_MEDIA_TYPE",
  '"Request is malformed"',
]) {
  if (!filter.includes(needle)) faults.push(`filter lacks ${needle}`);
}
const loggerCalls = filter.split("this.logger.error(").length - 1;
if (loggerCalls !== 1) faults.push(`filter has ${loggerCalls} this.logger.error( calls`);
for (const needle of ["HTTP_STATUS_BY_CODE", "TITLE_BY_CODE", "AppErrors.validationFailed", "AppErrors.notFound"]) {
  if (filter.includes(needle)) faults.push(`filter still uses ${needle}`);
}
const messageUses = filter.split(".message").length - 1;
if (messageUses !== 1) faults.push(`filter reads .message ${messageUses} times, want 1`);

const ancestor = git(["merge-base", "--is-ancestor", BASE, "HEAD"]);
if (ancestor.status !== 0) faults.push(`${BASE} is not an ancestor of HEAD`);
const allowed = new Set([
  "nest-library/src/shared/kernel/error-reasons.ts",
  "nest-library/src/shared/infrastructure/http/problem-details.ts",
  "nest-library/src/shared/infrastructure/http/app-error-filter.ts",
  "nest-library/test/smoke.ts",
  "nest-library/README.md",
  "docs/wire-contract.md",
  "docs/architecture.md",
]);
const diff = git(["diff", "--name-only", BASE, "--", "nest-library", "docs"]);
for (const name of diff.stdout.split("\n").filter((line) => line !== "")) {
  if (!allowed.has(name)) faults.push(`out of scope change ${name}`);
}

if (faults.length === 0) {
  console.log("FILTER OK");
} else {
  for (const fault of faults) console.log(`FILTER FAULT ${fault}`);
  process.exitCode = 1;
}
