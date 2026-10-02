// spike/run.ts — one file, one pass: pick the spec that matches a probe file's own
// suffix (spike/<kind>.md), substitute the entity name from the file's own name,
// assemble one Noul question per rule, send one systemOne() request per file to
// jev-1.13.0, print probabilities plus total cost and time.
//
// Usage:
//   node spike/run.ts [--files a.controller.ts,b.controller.ts] [--dry-run] [--variant raw|object|numbered|all] [--kind <kind>]
//   node spike/run.ts --example <kind>|all
//   --variant defaults to "all": every file runs in all three state variants.
//
// No loader, no path binding, no cache, no config, no CLI framework — just this script.

import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { APIConnectionError, APIError, TypeSafeClient, TypeSafeError, noul, type EntryType, type NoulQuestion } from "@typesafe-ai/sdk";

const SPIKE_DIR = dirname(fileURLToPath(import.meta.url));
const FILES_DIR = join(SPIKE_DIR, "files");
const EXPECTED_PATH = join(SPIKE_DIR, "expected.json");
const RESULTS_DIR = join(SPIKE_DIR, "results");
const COST_PER_MILLION_INPUT_TOKENS = 0.042;

// ---------------------------------------------------------------------------
// Spec parsing — the one place that reads spike/<kind>.md. Rule text lives
// only in the markdown; nothing here duplicates a rule's wording (invariant 8).
// ---------------------------------------------------------------------------

interface Rule {
  id: string;
  quantifier: string;
  statement: string;
  doExample?: string;
  dontPhrase?: string;
  dontExample?: string;
  // true: dontPhrase is a clause written by a human in "## Rules" after
  // "DON'T —" (parseRuleBody) and is sent to Jev as-is. false: dontPhrase is a
  // noun phrase synthesized by code (Members, comments rule, Decisions rows)
  // and still needs "The file contains " in front of it to read as a sentence
  // (CR-01, 01-REVIEW.md).
  dontIsClause: boolean;
}

interface SpecFrontmatter {
  kind: string;
  code: string;
  paths: string[];
  status: string;
  version: number;
  maxLines: number;
  comments: boolean;
}

interface LoadedSpec {
  frontmatter: SpecFrontmatter;
  heading: string;
  baseRules: Rule[];
}

function extractSection(text: string, startMarker: string, endMarkers: string[], specPath: string): string {
  const startIdx = text.indexOf(startMarker);
  if (startIdx === -1) {
    throw new Error(`${specPath} is missing section: ${startMarker}`);
  }
  const bodyStart = startIdx + startMarker.length;
  let bodyEnd = text.length;
  for (const marker of endMarkers) {
    const idx = text.indexOf(marker, bodyStart);
    if (idx !== -1 && idx < bodyEnd) bodyEnd = idx;
  }
  return text.slice(bodyStart, bodyEnd);
}

// Frontmatter is a flat `key: value` block between the first two `---` lines.
// No YAML library — the shape is fixed to the seven keys of docs/spec-template.md.
function parseFrontmatter(specText: string, specPath: string): SpecFrontmatter {
  const match = specText.match(/^---\n([\s\S]*?)\n---/);
  if (!match) {
    throw new Error(`${specPath} is missing a frontmatter block`);
  }
  const raw: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    if (!line.trim()) continue;
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    raw[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  const required = ["kind", "code", "paths", "status", "version", "max-lines", "comments"];
  for (const key of required) {
    if (!(key in raw)) {
      throw new Error(`${specPath}: frontmatter is missing key "${key}"`);
    }
  }
  const pathsMatch = raw["paths"].match(/\[(.*)\]/);
  const paths = pathsMatch
    ? pathsMatch[1]
        .split(",")
        .map((s) => s.trim().replace(/^"(.*)"$/, "$1"))
        .filter(Boolean)
    : [];
  return {
    kind: raw["kind"],
    code: raw["code"],
    paths,
    status: raw["status"],
    version: Number(raw["version"]),
    maxLines: Number(raw["max-lines"]),
    comments: raw["comments"] === "true",
  };
}

// <CODE>-FM is not a `### <CODE>-<n>` rule — it is the Members closed list. Its
// statement is the list text, collapsed into one line (D-03 of phase 1).
function parseMembersRule(section: string, code: string, specPath: string): Rule {
  const items = section
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2).trim());
  if (items.length === 0) {
    throw new Error(`${specPath}: ## Members has no bullet items`);
  }
  const statement = `Every top-level declaration in the file is one of: ${items.join("; ")}.`;
  const dontPhrase = `something other than: ${items.join("; ")}`;
  return { id: `${code}-FM`, quantifier: "file", statement, dontPhrase, dontIsClause: false };
}

// <CODE>-CM (D-08): synthesized the same way as <CODE>-FM, from the frontmatter
// flag rather than from prose in the spec body — the flag's value is read and
// checked, not assumed to always be false.
function parseCommentsRule(code: string): Rule {
  return {
    id: `${code}-CM`,
    quantifier: "file",
    statement: "The file contains no comments.",
    dontPhrase: "an inline or block comment, anywhere in the file",
    dontIsClause: false,
  };
}

function parseRuleBody(body: string): Pick<Rule, "doExample" | "dontPhrase" | "dontExample" | "dontIsClause"> {
  const doMatch = body.match(/^DO\n```ts\n([\s\S]*?)```/m);
  const dontMatch = body.match(/^DON'T — (.+)\n```ts\n([\s\S]*?)```/m);
  return {
    doExample: doMatch ? doMatch[1].trimEnd() : undefined,
    dontPhrase: dontMatch ? dontMatch[1].trim() : undefined,
    dontExample: dontMatch ? dontMatch[2].trimEnd() : undefined,
    // A DON'T block written by a human in "## Rules" is, by format contract, a
    // complete clause (subject + predicate) — never a noun phrase (CR-01).
    dontIsClause: dontMatch !== null,
  };
}

function parseRules(section: string, code: string, specPath: string): Rule[] {
  const headerRe = new RegExp(`^### (${code}-\\d+) · ([^:]+):\\s*(.+)$`, "gm");
  const headers = [...section.matchAll(headerRe)];
  if (headers.length === 0) {
    throw new Error(`${specPath}: ## Rules has no \`### ${code}-<n> · ...\` headers`);
  }
  const rules: Rule[] = [];
  for (let i = 0; i < headers.length; i++) {
    const header = headers[i];
    const id = header[1];
    const quantifier = header[2].trim();
    const statement = header[3].trim();
    const bodyStart = (header.index ?? 0) + header[0].length;
    const bodyEnd = i + 1 < headers.length ? (headers[i + 1].index ?? section.length) : section.length;
    const body = section.slice(bodyStart, bodyEnd);
    rules.push({ id, quantifier, statement, ...parseRuleBody(body) });
  }
  return rules;
}

function parseSpec(specText: string, code: string, comments: boolean, specPath: string): Rule[] {
  const membersSection = extractSection(specText, "## Members", ["## Decisions", "## Rules", "## Example"], specPath);
  const rulesSection = extractSection(specText, "## Rules", ["## Example"], specPath);
  const rules = [parseMembersRule(membersSection, code, specPath), ...parseRules(rulesSection, code, specPath)];
  if (!comments) rules.push(parseCommentsRule(code));
  return rules;
}

// ---------------------------------------------------------------------------
// Kind resolution — suffix of the file name selects the spec (D-17). Not a
// loader: one function, file name in, spec path out; parsed specs are kept in
// a plain Map for the lifetime of one process so the same markdown isn't
// re-read fifty times — a memo, not a cache on disk.
// ---------------------------------------------------------------------------

function kindFromFileName(fileName: string): string {
  const parts = fileName.split(".");
  if (parts.length < 3) {
    throw new Error(`Cannot determine kind from file name "${fileName}": expected "<name>.<kind>.ts"`);
  }
  return parts[parts.length - 2];
}

function specPathForKind(kind: string): string {
  return join(SPIKE_DIR, `${kind}.md`);
}

function parseSpecHeading(specText: string, specPath: string): string {
  const line = specText.split("\n").find((l) => l.startsWith("# "));
  if (!line) {
    throw new Error(`${specPath} is missing a top-level heading line (\`# ...\`)`);
  }
  return line.slice(2).trim();
}

function loadSpec(kind: string, cache: Map<string, LoadedSpec>): LoadedSpec {
  const cached = cache.get(kind);
  if (cached) return cached;

  const specPath = specPathForKind(kind);
  let specText: string;
  try {
    specText = readFileSync(specPath, "utf8");
  } catch {
    throw new Error(`No spec found for kind "${kind}" at ${specPath}.`);
  }
  const frontmatter = parseFrontmatter(specText, specPath);
  const heading = parseSpecHeading(specText, specPath);
  const baseRules = parseSpec(specText, frontmatter.code, frontmatter.comments, specPath);
  const entry: LoadedSpec = { frontmatter, heading, baseRules };
  cache.set(kind, entry);
  return entry;
}

function discoverKinds(): string[] {
  return readdirSync(SPIKE_DIR)
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.slice(0, -3))
    .sort();
}

// ---------------------------------------------------------------------------
// Name substitution — {Entity}/{entity}/{entityCamel} from the probe file's own
// name; {Action} additionally for dto (D-12). Single-word library entities
// (assumption A3, 01-RESEARCH.md); dto names split on the first hyphen.
// ---------------------------------------------------------------------------

interface EntityNames {
  Entity: string;
  entity: string;
  entityCamel: string;
  Action?: string;
}

function entityNamesFromFile(fileName: string, kind: string): EntityNames {
  const stem = fileName.split(".")[0] ?? fileName;
  if (kind === "dto") {
    const hyphenIdx = stem.indexOf("-");
    if (hyphenIdx !== -1) {
      const actionRaw = stem.slice(0, hyphenIdx);
      const entityRaw = stem.slice(hyphenIdx + 1);
      const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
      const entity = entityRaw.charAt(0).toLowerCase() + entityRaw.slice(1);
      return { Action: cap(actionRaw), Entity: cap(entityRaw), entity, entityCamel: entity };
    }
  }
  const entity = stem.charAt(0).toLowerCase() + stem.slice(1);
  const Entity = stem.charAt(0).toUpperCase() + stem.slice(1);
  return { Entity, entity, entityCamel: entity };
}

// Names for the Example self-check (D-18): every kind uses Book; dto also
// needs an Action, fixed to "Create".
function exampleEntityNames(kind: string): EntityNames {
  if (kind === "dto") {
    return { Action: "Create", Entity: "Book", entity: "book", entityCamel: "book" };
  }
  return { Entity: "Book", entity: "book", entityCamel: "book" };
}

function substituteText(text: string, names: EntityNames): string {
  let result = text.replaceAll("{Entity}", names.Entity).replaceAll("{entity}", names.entity).replaceAll("{entityCamel}", names.entityCamel);
  if (names.Action !== undefined) {
    result = result.replaceAll("{Action}", names.Action);
  }
  return result;
}

function substituteRule(rule: Rule, names: EntityNames): Rule {
  return {
    id: rule.id,
    quantifier: rule.quantifier,
    statement: substituteText(rule.statement, names),
    doExample: rule.doExample !== undefined ? substituteText(rule.doExample, names) : undefined,
    dontPhrase: rule.dontPhrase !== undefined ? substituteText(rule.dontPhrase, names) : undefined,
    dontExample: rule.dontExample !== undefined ? substituteText(rule.dontExample, names) : undefined,
    dontIsClause: rule.dontIsClause,
  };
}

// ---------------------------------------------------------------------------
// Question assembly — one Noul question per rule, text taken as-is from the
// spec after substitution; no added preamble, frame, or judge role (D-12 of
// phase 1).
// ---------------------------------------------------------------------------

function buildQuestions(rules: Rule[]): Record<string, NoulQuestion> {
  const questions: Record<string, NoulQuestion> = {};
  for (const rule of rules) {
    const trueText = rule.doExample ? `${rule.statement}\n${rule.doExample}` : rule.statement;
    const falseBase = rule.dontPhrase ?? `not: ${rule.statement}`;
    const falseText = rule.dontExample ? `${falseBase}\n${rule.dontExample}` : falseBase;
    questions[`${rule.id}_stmt`] = noul(rule.statement, { true: trueText, false: falseText });

    // Second formulation per rule (D-11 of phase 1, technical spec A1): the DON'T line
    // becomes a standalone question. A "yes" answer here means a violation,
    // the opposite direction of _stmt. criteria.true is the DON'T code
    // example; when a rule has no code example (<CODE>-FM/<CODE>-CM), the
    // phrase itself stands in (Pitfall 3 of phase 1: criteria must be filled,
    // never left empty).
    //
    // CR-01 (01-REVIEW.md): a clause written by a human after "DON'T —" is a
    // complete sentence and is sent as-is; a noun phrase synthesized by code
    // (Members, comments rule, Decisions rows) still needs the "The file
    // contains " subject glued on to read as a sentence. The distinction is
    // `dontIsClause`, not "does dontPhrase exist" — <CODE>-FM's dontPhrase is
    // truthy but is a noun phrase, so a literal `rule.dontPhrase ? … : …`
    // would regress the one rule phase 1 already got right.
    const dontPhrase = rule.dontPhrase ?? `not: ${rule.statement}`;
    const dontInstructions = rule.dontIsClause ? dontPhrase : `The file contains ${dontPhrase}`;
    const dontTrue = rule.dontExample ?? dontPhrase;
    questions[`${rule.id}_dont`] = noul(dontInstructions, { true: dontTrue });
  }
  return questions;
}

// ---------------------------------------------------------------------------
// State variants — three ways to hand the same probe file to Jev, none of
// them parsing code (D-10 of phase 1; parsing is a human decision after this
// spike).
// ---------------------------------------------------------------------------

type Variant = "raw" | "object" | "numbered";
const ALL_VARIANTS: readonly Variant[] = ["raw", "object", "numbered"];
const VALID_VARIANT_FLAGS = new Set<string>([...ALL_VARIANTS, "all"]);

// `semantic_find` line-id format from the vendor cookbook: `L` + three
// zero-padded digits, `|`, a space, then the line — zero-indexed.
function buildNumberedState(fileText: string): string {
  return fileText
    .split("\n")
    .map((line, i) => `L${String(i).padStart(3, "0")}| ${line}`)
    .join("\n");
}

function buildState(variant: Variant, file: string, fileText: string, specHeading: string): EntryType {
  switch (variant) {
    case "raw":
      return fileText;
    case "object":
      return { file, kind: specHeading, code: fileText };
    case "numbered":
      return buildNumberedState(fileText);
  }
}

// ---------------------------------------------------------------------------
// Key resolution — process.env first, `fish -c` fallback, explicit non-empty
// check before the client is ever constructed (RUN-03, Pitfall 1 of phase 1).
// ---------------------------------------------------------------------------

function resolveApiKey(): string {
  const fromEnv = process.env.TYPESAFE_API_KEY?.trim();
  if (fromEnv) return fromEnv;

  let fromFish = "";
  try {
    fromFish = execSync(`fish -c 'echo $TYPESAFE_API_KEY'`, { encoding: "utf8" }).trim();
  } catch {
    fromFish = "";
  }
  if (fromFish) return fromFish;

  console.error(
    "TYPESAFE_API_KEY is not set. Checked process.env.TYPESAFE_API_KEY and " +
      "`fish -c 'echo $TYPESAFE_API_KEY'` — both are empty. Export TYPESAFE_API_KEY, or run this " +
      "from a shell started after it was added to fish's universal variables (console.typesafe.ai -> keys).",
  );
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Expected-violation oracle — read-only, print-side only. Never reaches
// `state` or `questions`; letting it influence the request would turn the
// measurement into a self-fulfilling one (D-14 of phase 1, threat T-01-10).
// ---------------------------------------------------------------------------

function readExpected(): Record<string, string[]> {
  const text = readFileSync(EXPECTED_PATH, "utf8");
  return JSON.parse(text) as Record<string, string[]>;
}

// ---------------------------------------------------------------------------
// One answered request, as kept in memory for the table and for saving
// (D-14 of phase 1). Only what's listed here is ever serialized — no client
// config, no process.env, no key (Security Domain V14, threat T-01-08).
// ---------------------------------------------------------------------------

interface RunRecord {
  file: string;
  variant: Variant;
  model: string;
  state: EntryType;
  questions: Record<string, NoulQuestion>;
  answers: Record<string, { type: "noul"; noul: number }>;
  usage: { input_tokens: number; output_tokens: number };
  durationMs: number;
}

// Terminal + markdown table: one row per (file, variant) when more than one
// variant ran, two columns per rule (_stmt then _dont), each cell probability
// plus a `*` marker when spike/expected.json expects this file to violate
// this rule. No threshold split and no verdict is printed (D-15 of phase 1,
// invariant 9) — only the numbers Jev returned and the oracle's expectation
// marker. `ruleIds` is the union of every kind's rule ids encountered in this
// run; a file whose own kind doesn't have a given rule simply shows "—".
function buildResultsTable(records: RunRecord[], ruleIds: string[], expected: Record<string, string[]>): string {
  const multiVariant = new Set(records.map((r) => r.variant)).size > 1;
  const header = ["probe", ...ruleIds.flatMap((id) => [`${id}_stmt`, `${id}_dont`])];
  const lines: string[] = [];
  lines.push(`| ${header.join(" | ")} |`);
  lines.push(`|${header.map(() => "---").join("|")}|`);
  for (const r of records) {
    const rowLabel = multiVariant ? `${r.file} [${r.variant}]` : r.file;
    const expectedRules = new Set(expected[r.file] ?? []);
    const cells = ruleIds.flatMap((id) => {
      const mark = expectedRules.has(id) ? "*" : "";
      const stmtAns = r.answers[`${id}_stmt`];
      const dontAns = r.answers[`${id}_dont`];
      const stmtCell = stmtAns ? `${stmtAns.noul.toFixed(2)}${mark}` : "—";
      const dontCell = dontAns ? `${dontAns.noul.toFixed(2)}${mark}` : "—";
      return [stmtCell, dontCell];
    });
    lines.push(`| ${[rowLabel, ...cells].join(" | ")} |`);
  }
  lines.push("");
  lines.push("Legend: `*` next to a probability marks a rule `spike/expected.json` expects this probe to violate.");
  return lines.join("\n");
}

function saveResults(
  records: RunRecord[],
  ruleIds: string[],
  expected: Record<string, string[]>,
  variants: Variant[],
  totalCost: number,
  elapsedMs: number,
): { mdPath: string; jsonPath: string } {
  mkdirSync(RESULTS_DIR, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const table = buildResultsTable(records, ruleIds, expected);

  const mdLines = [
    `# spike run — ${timestamp}`,
    "",
    "model: jev-1.13.0",
    `variant: ${variants.join(", ")}`,
    "",
    table,
    "",
    `total cost: $${totalCost.toFixed(6)}`,
    `total time: ${elapsedMs} ms`,
    "",
  ];
  const mdPath = join(RESULTS_DIR, `${timestamp}.md`);
  writeFileSync(mdPath, mdLines.join("\n"), "utf8");

  const jsonPayload = {
    model: "jev-1.13.0",
    variants,
    timestamp,
    totalCostUsd: totalCost,
    totalTimeMs: elapsedMs,
    results: records,
  };
  const jsonPath = join(RESULTS_DIR, `${timestamp}.json`);
  writeFileSync(jsonPath, JSON.stringify(jsonPayload, null, 2) + "\n", "utf8");

  return { mdPath, jsonPath };
}

// ---------------------------------------------------------------------------
// Example mode (D-18, D-19) — the one place in this phase where a threshold is
// ever computed. Reads spike/<kind>.md, cuts the code out of its own
// "## Example" section, substitutes Book (plus Create for dto), and runs it
// like an ordinary probe file in all three variants. "Passed" means every
// rule's _stmt is above 0.7 and _dont is below 0.3, in every variant.
// ---------------------------------------------------------------------------

function extractExampleCode(specText: string, specPath: string): string {
  const section = extractSection(specText, "## Example", [], specPath);
  const match = section.match(/```ts\n([\s\S]*?)```/);
  if (!match) {
    throw new Error(`${specPath}: ## Example is missing a \`\`\`ts code block`);
  }
  return match[1].trimEnd();
}

interface ExampleFailure {
  ruleId: string;
  variant: Variant;
  which: "_stmt" | "_dont";
  probability: number;
}

async function runExample(
  client: TypeSafeClient,
  kind: string,
  specCache: Map<string, LoadedSpec>,
  variants: Variant[],
): Promise<boolean> {
  const specPath = specPathForKind(kind);
  const specText = readFileSync(specPath, "utf8");
  const spec = loadSpec(kind, specCache);
  const exampleCode = extractExampleCode(specText, specPath);
  const names = exampleEntityNames(kind);
  const rules = spec.baseRules.map((rule) => substituteRule(rule, names));
  const questions = buildQuestions(rules);

  const failures: ExampleFailure[] = [];

  for (const v of variants) {
    const state = buildState(v, `example.${kind}.ts`, substituteText(exampleCode, names), spec.heading);
    const response = await client.systemOne({ state, questions, model: "jev-1.13.0" });
    for (const rule of rules) {
      const stmtAns = response.answers[`${rule.id}_stmt`] as { noul: number } | undefined;
      const dontAns = response.answers[`${rule.id}_dont`] as { noul: number } | undefined;
      if (!stmtAns || stmtAns.noul <= 0.7) {
        failures.push({ ruleId: rule.id, variant: v, which: "_stmt", probability: stmtAns?.noul ?? NaN });
      }
      if (!dontAns || dontAns.noul >= 0.3) {
        failures.push({ ruleId: rule.id, variant: v, which: "_dont", probability: dontAns?.noul ?? NaN });
      }
    }
  }

  if (failures.length === 0) {
    console.log(`example ${kind}: PASSED`);
    return false;
  }

  console.log(`example ${kind}: FAILED`);
  for (const f of failures) {
    console.log(`  ${f.ruleId}${f.which} [${f.variant}]: ${f.probability.toFixed(2)}`);
  }
  return true;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

interface CliArgs {
  dryRun: boolean;
  explicitFiles: string[] | undefined;
  variant: string;
  kind: string | undefined;
  example: string | undefined;
}

function parseArgs(argv: string[]): CliArgs {
  const dryRun = argv.includes("--dry-run");
  const filesIdx = argv.indexOf("--files");
  const explicitFiles =
    filesIdx !== -1 && argv[filesIdx + 1]
      ? argv[filesIdx + 1]
          .split(",")
          .map((name) => name.trim())
          .filter(Boolean)
      : undefined;
  const variantIdx = argv.indexOf("--variant");
  const variant = variantIdx !== -1 && argv[variantIdx + 1] ? argv[variantIdx + 1] : "all";
  const kindIdx = argv.indexOf("--kind");
  const kind = kindIdx !== -1 && argv[kindIdx + 1] ? argv[kindIdx + 1] : undefined;
  const exampleIdx = argv.indexOf("--example");
  const example = exampleIdx !== -1 && argv[exampleIdx + 1] ? argv[exampleIdx + 1] : undefined;
  return { dryRun, explicitFiles, variant, kind, example };
}

function listFiles(explicitFiles: string[] | undefined, kindFilter: string | undefined): string[] {
  if (explicitFiles && explicitFiles.length > 0) return explicitFiles;
  const all = readdirSync(FILES_DIR)
    .filter((name) => name.endsWith(".ts"))
    .sort();
  if (!kindFilter) return all;
  return all.filter((name) => {
    try {
      return kindFromFileName(name) === kindFilter;
    } catch {
      return false;
    }
  });
}

async function main(): Promise<void> {
  const { dryRun, explicitFiles, variant, kind: kindFilter, example } = parseArgs(process.argv.slice(2));

  if (!VALID_VARIANT_FLAGS.has(variant)) {
    console.error(`Unsupported --variant "${variant}": expected one of raw, object, numbered, all.`);
    process.exit(1);
  }
  const variants: Variant[] = variant === "all" ? [...ALL_VARIANTS] : [variant as Variant];

  const specCache = new Map<string, LoadedSpec>();

  if (example !== undefined) {
    const apiKey = resolveApiKey();
    const client = new TypeSafeClient({ apiKey });
    const kinds = example === "all" ? discoverKinds() : [example];
    let anyFailed = false;
    for (const k of kinds) {
      const failed = await runExample(client, k, specCache, variants);
      if (failed) anyFailed = true;
    }
    if (anyFailed) process.exitCode = 1;
    return;
  }

  const files = listFiles(explicitFiles, kindFilter);

  if (dryRun) {
    // No key resolved, no network touched — question assembly + state preview only
    // (D-09, RUN-02 of phase 1). Same question set across variants; state differs
    // per variant.
    const perFile: Record<string, Record<string, { state: EntryType; questions: Record<string, NoulQuestion> }>> = {};
    for (const file of files) {
      const kind = kindFromFileName(file);
      const spec = loadSpec(kind, specCache);
      const names = entityNamesFromFile(file, kind);
      const rules = spec.baseRules.map((rule) => substituteRule(rule, names));
      const questions = buildQuestions(rules);
      const fileText = readFileSync(join(FILES_DIR, file), "utf8");
      perFile[file] = {};
      for (const v of variants) {
        perFile[file][v] = { state: buildState(v, file, fileText, spec.heading), questions };
      }
    }
    process.stdout.write(JSON.stringify(perFile, null, 2) + "\n");
    return;
  }

  const apiKey = resolveApiKey();
  const client = new TypeSafeClient({ apiKey });
  const expected = readExpected();

  let totalCost = 0;
  const records: RunRecord[] = [];
  const startedAt = Date.now();

  for (const file of files) {
    const kind = kindFromFileName(file);
    const spec = loadSpec(kind, specCache);
    const names = entityNamesFromFile(file, kind);
    const rules = spec.baseRules.map((rule) => substituteRule(rule, names));
    const questions = buildQuestions(rules);
    const fileText = readFileSync(join(FILES_DIR, file), "utf8");

    for (const v of variants) {
      const state = buildState(v, file, fileText, spec.heading);
      console.log(`== ${file} [${v}] ==`);
      const requestStartedAt = Date.now();
      try {
        const response = await client.systemOne({ state, questions, model: "jev-1.13.0" });
        const durationMs = Date.now() - requestStartedAt;
        console.log(`model: ${response.model}`);
        for (const [id, answer] of Object.entries(response.answers)) {
          console.log(`${id}  ${(answer as { noul: number }).noul.toFixed(2)}`);
        }
        totalCost += (response.usage.input_tokens * COST_PER_MILLION_INPUT_TOKENS) / 1_000_000;
        records.push({
          file,
          variant: v,
          model: response.model,
          state,
          questions,
          answers: response.answers as Record<string, { type: "noul"; noul: number }>,
          usage: response.usage,
          durationMs,
        });
      } catch (err) {
        // Pitfall 5 of phase 1: APIConnectionError's raw message can embed the key
        // (issue #14) — never print err.message for it. APIError carries a safe
        // status code instead.
        if (err instanceof APIError) {
          console.error(`${err.constructor.name}: status ${err.status}`);
        } else if (err instanceof APIConnectionError) {
          console.error(err.constructor.name);
        } else if (err instanceof TypeSafeError) {
          console.error(`${err.constructor.name}: ${err.message}`);
        } else {
          console.error(String(err));
        }
        process.exit(1);
      }
    }
  }

  const elapsedMs = Date.now() - startedAt;
  const ruleIds = [...specCache.values()].flatMap((s) => s.baseRules.map((r) => r.id));

  console.log("");
  console.log(buildResultsTable(records, ruleIds, expected));
  console.log("");
  console.log(`total cost: $${totalCost.toFixed(6)}`);
  console.log(`total time: ${elapsedMs} ms`);

  const { mdPath, jsonPath } = saveResults(records, ruleIds, expected, variants, totalCost, elapsedMs);
  console.log(`saved: ${mdPath}`);
  console.log(`saved: ${jsonPath}`);
}

await main();
