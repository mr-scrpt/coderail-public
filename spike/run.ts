// spike/run.ts — one file, one pass: pick the spec that matches a probe file's own
// suffix (spike/<kind>.md), substitute the entity name from the file's own name,
// assemble one Noul question per rule, send one systemOne() request per file to
// jev-1.13.0, print probabilities plus total cost and time.
//
// Usage:
//   node spike/run.ts [--files a.controller.ts,b.controller.ts] [--dry-run] [--variant raw|object|numbered|all] [--kind <kind>]
//   node spike/run.ts --example <kind>|all
//   node spike/run.ts --check-specs
//   --variant defaults to "all": every file runs in all three state variants.
//
// No loader, no path binding, no cache, no config, no CLI framework — just this script.

import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { APIConnectionError, APIError, TypeSafeClient, TypeSafeError, noul, type EntryType, type NoulQuestion } from "@typesafe-ai/sdk";
import { THRESHOLD_CLEAN, THRESHOLD_VIOLATED, readExpected, type NormalizedExpected } from "./verdicts.ts";

const SPIKE_DIR = dirname(fileURLToPath(import.meta.url));
const FILES_DIR = join(SPIKE_DIR, "files");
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

// A `## Decisions` data row (D-11) is a choice between language constructs for
// one situation inside the file — never the file's overall shape. Each row
// becomes a rule `<code>-D<n>`, same two-question shape as every other rule:
// the direct question is built straight from the row's own text ("every place
// where <situation> uses <construct>", spec-format §6); the reverse question
// has no DON'T block to read from (a table row, not a "## Rules" entry), so
// its noun phrase is synthesized by code the same way <CODE>-FM's is —
// dontIsClause: false, same as parseMembersRule/parseCommentsRule.
function parseDecisionsRules(section: string, code: string, specPath: string): Rule[] {
  const pipeRows = section
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("|"));
  // checkSpecStructure has already validated this spec (validateSpecOrExit
  // runs before parseSpec for every kind an invocation touches) — header row,
  // then separator row, then at most three data rows.
  const dataRows = pipeRows.slice(2);
  const rules: Rule[] = [];
  for (const row of dataRows) {
    const cols = row
      .split("|")
      .map((c) => c.trim())
      .filter((c, i, arr) => !((i === 0 || i === arr.length - 1) && c === ""));
    if (cols.length < 3) {
      throw new Error(`${specPath}: ## Decisions row "${row}" does not have three columns`);
    }
    const [situation, construct, id] = cols;
    if (!id.startsWith(`${code}-D`)) {
      throw new Error(`${specPath}: ## Decisions row rule id "${id}" does not start with "${code}-D"`);
    }
    const statement = `every place where ${situation} uses ${construct}`;
    const dontPhrase = `a value other than ${construct} where ${situation}`;
    rules.push({ id, quantifier: "decision", statement, dontPhrase, dontIsClause: false });
  }
  return rules;
}

function parseSpec(specText: string, code: string, comments: boolean, specPath: string): Rule[] {
  const membersSection = extractSection(specText, "## Members", ["## Decisions", "## Rules", "## Example"], specPath);
  const decisionsSection = extractSection(specText, "## Decisions", ["## Rules"], specPath);
  const rulesSection = extractSection(specText, "## Rules", ["## Example"], specPath);
  const rules = [
    parseMembersRule(membersSection, code, specPath),
    ...parseDecisionsRules(decisionsSection, code, specPath),
    ...parseRules(rulesSection, code, specPath),
  ];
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
// Structural validation (D-10) — a sloppy spec never reaches Jev. This runs
// deterministically, with no model and no network, as the first operation for
// any kind this invocation will use — before resolveApiKey() (Pitfall 5,
// 02-RESEARCH.md). Checks exactly five things: frontmatter has the seven keys
// and no others; sections are present, in order, with nothing extra; Decisions
// has at most three data rows; every rule id starts with this spec's own code
// and ids are unique; every rule has a DON'T block.
// ---------------------------------------------------------------------------

const REQUIRED_FRONTMATTER_KEYS = ["kind", "code", "paths", "status", "version", "max-lines", "comments"];
const REQUIRED_SECTIONS = ["Members", "Decisions", "Rules", "Example"];

function checkSpecStructure(specText: string, specPath: string): string[] {
  const violations: string[] = [];

  const fmMatch = specText.match(/^---\n([\s\S]*?)\n---/);
  let code = "";
  if (!fmMatch) {
    violations.push("is missing a frontmatter block");
  } else {
    const keys: string[] = [];
    const raw: Record<string, string> = {};
    for (const line of fmMatch[1].split("\n")) {
      if (!line.trim()) continue;
      const idx = line.indexOf(":");
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      keys.push(key);
      raw[key] = line.slice(idx + 1).trim();
    }
    const extraKeys = keys.filter((k) => !REQUIRED_FRONTMATTER_KEYS.includes(k));
    const missingKeys = REQUIRED_FRONTMATTER_KEYS.filter((k) => !keys.includes(k));
    if (extraKeys.length > 0) violations.push(`frontmatter has key(s) not in the template: ${extraKeys.join(", ")}`);
    if (missingKeys.length > 0) violations.push(`frontmatter is missing key(s): ${missingKeys.join(", ")}`);
    code = raw["code"] ?? "";
  }

  if (!/^# /m.test(specText)) {
    violations.push("is missing a top-level heading line (`# ...`)");
  }

  const sectionHeaders = [...specText.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  const extraSections = sectionHeaders.filter((s) => !REQUIRED_SECTIONS.includes(s));
  const missingSections = REQUIRED_SECTIONS.filter((s) => !sectionHeaders.includes(s));
  if (extraSections.length > 0) {
    violations.push(`has section(s) not in the template: ${extraSections.map((s) => `## ${s}`).join(", ")}`);
  }
  if (missingSections.length > 0) {
    violations.push(`is missing section(s): ${missingSections.map((s) => `## ${s}`).join(", ")}`);
  }
  if (extraSections.length === 0 && missingSections.length === 0 && sectionHeaders.join("|") !== REQUIRED_SECTIONS.join("|")) {
    violations.push(`sections are out of order: found [${sectionHeaders.join(", ")}], expected [${REQUIRED_SECTIONS.join(", ")}]`);
  }

  if (sectionHeaders.includes("Decisions") && sectionHeaders.includes("Rules")) {
    const decisionsSection = extractSection(specText, "## Decisions", ["## Rules"], specPath);
    const pipeRows = decisionsSection
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.startsWith("|"));
    const separatorRe = /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?$/;
    const nonSeparatorRows = pipeRows.filter((l) => !separatorRe.test(l));
    const dataRowCount = Math.max(0, nonSeparatorRows.length - 1); // minus the header row
    if (dataRowCount > 3) {
      violations.push(`## Decisions has ${dataRowCount} data row(s), more than the limit of 3`);
    }
  }

  if (code) {
    const ruleHeaderRe = /^### ([A-Za-z0-9]+-\d+) · ([^:]+):\s*(.+)$/gm;
    const ruleIds = [...specText.matchAll(ruleHeaderRe)].map((m) => m[1]);
    const decisionIds =
      sectionHeaders.includes("Decisions") && sectionHeaders.includes("Rules")
        ? [...extractSection(specText, "## Decisions", ["## Rules"], specPath).matchAll(/\b([A-Za-z0-9]+-D\d+)\b/g)].map((m) => m[1])
        : [];
    const allIds = [...ruleIds, ...decisionIds];
    const badPrefix = allIds.filter((id) => !id.startsWith(`${code}-`));
    if (badPrefix.length > 0) {
      violations.push(`rule id(s) do not start with this spec's code "${code}": ${badPrefix.join(", ")}`);
    }
    const seen = new Set<string>();
    const dupes = new Set<string>();
    for (const id of allIds) {
      if (seen.has(id)) dupes.add(id);
      seen.add(id);
    }
    if (dupes.size > 0) {
      violations.push(`duplicate rule id(s): ${[...dupes].join(", ")}`);
    }

    if (sectionHeaders.includes("Rules")) {
      const rulesSection = extractSection(specText, "## Rules", ["## Example"], specPath);
      const headers = [...rulesSection.matchAll(new RegExp(`^### (${code}-\\d+) · ([^:]+):\\s*(.+)$`, "gm"))];
      for (let i = 0; i < headers.length; i++) {
        const id = headers[i][1];
        const bodyStart = (headers[i].index ?? 0) + headers[i][0].length;
        const bodyEnd = i + 1 < headers.length ? (headers[i + 1].index ?? rulesSection.length) : rulesSection.length;
        const body = rulesSection.slice(bodyStart, bodyEnd);
        if (!/^DON'T — /m.test(body)) {
          violations.push(`rule ${id} has no DON'T block`);
        }
      }
    }
  }

  return violations;
}

// Validates one kind's spec and exits the process (no network, no key) if it
// doesn't match the template. Called before resolveApiKey() for every kind an
// invocation needs — a broken spec must never reach the point of requiring a
// key, let alone a request (D-10, Pitfall 5).
function validateSpecOrExit(kind: string): void {
  const specPath = specPathForKind(kind);
  let specText: string;
  try {
    specText = readFileSync(specPath, "utf8");
  } catch {
    console.error(`No spec found for kind "${kind}" at ${specPath}.`);
    process.exit(1);
  }
  const violations = checkSpecStructure(specText, specPath);
  if (violations.length > 0) {
    for (const v of violations) {
      console.error(`${specPath} ${v}`);
    }
    process.exit(1);
  }
}

// `--check-specs` (D-15): validates every spec found in spike/ and prints an
// approximate token count (chars / 4, no tokenizer, no new dependency) with
// the 1500 limit. No key, no network. Exits non-zero on any violation or any
// spec at or over the limit.
function runCheckSpecs(): void {
  let anyFailed = false;
  for (const kind of discoverKinds()) {
    const specPath = specPathForKind(kind);
    const specText = readFileSync(specPath, "utf8");
    const violations = checkSpecStructure(specText, specPath);
    if (violations.length > 0) {
      anyFailed = true;
      for (const v of violations) {
        console.error(`${specPath} ${v}`);
      }
      continue;
    }
    const approxTokens = Math.round(specText.length / 4);
    console.log(`spec ${kind}: OK — ${approxTokens} tokens (limit 1500)`);
    if (approxTokens >= 1500) {
      console.error(`${specPath} approx ${approxTokens} tokens meets or exceeds the 1500 limit`);
      anyFailed = true;
    }
  }
  if (anyFailed) process.exitCode = 1;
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
    // D-12: the file name is the only source of {Action}. A dto file name
    // with no hyphen is an authoring error, not a one-word guess — fail
    // loudly rather than silently folding the whole stem into {Entity} with
    // an empty {Action} (technical spec §5).
    const hyphenIdx = stem.indexOf("-");
    if (hyphenIdx === -1) {
      throw new Error(
        `Cannot determine {Action} for dto file "${fileName}": expected "<action>-<entity>.dto.ts" (a hyphen splitting action from entity).`,
      );
    }
    const actionRaw = stem.slice(0, hyphenIdx);
    const entityRaw = stem.slice(hyphenIdx + 1);
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    const entity = entityRaw.charAt(0).toLowerCase() + entityRaw.slice(1);
    return { Action: cap(actionRaw), Entity: cap(entityRaw), entity, entityCamel: entity };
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

// `noDont` (D-26 item 3 of phase 3): the no-reverse-question format. It
// changes exactly one thing — the _stmt question's "false" criterion
// collapses to the same generic form the code already uses as a fallback for
// a rule with no DON'T phrase — and skips the _dont question entirely, not
// as an empty or placeholder key but as an absent one: the saved run record's
// own `questions` keys are the machine-readable mark of which format produced
// it (no new field is added to the saved schema).
function buildQuestions(rules: Rule[], noDont: boolean = false): Record<string, NoulQuestion> {
  const questions: Record<string, NoulQuestion> = {};
  for (const rule of rules) {
    const trueText = rule.doExample ? `${rule.statement}\n${rule.doExample}` : rule.statement;
    const falseText = noDont
      ? `not: ${rule.statement}`
      : (() => {
          const falseBase = rule.dontPhrase ?? `not: ${rule.statement}`;
          return rule.dontExample ? `${falseBase}\n${rule.dontExample}` : falseBase;
        })();
    questions[`${rule.id}_stmt`] = noul(rule.statement, { true: trueText, false: falseText });

    if (noDont) continue;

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

// WR-02 (01-REVIEW.md): redacts the key's value out of an error's text before
// it's ever printed. Used for every error branch except APIConnectionError,
// whose raw message is never printed at all (issue #14) — that branch stays
// as it was. `apiKey` is threaded in as a parameter rather than closed over,
// since this function is defined above main() and apiKey is local to it.
function safeErrorText(err: unknown, apiKey: string): string {
  const text = err instanceof Error ? `${err.constructor.name}: ${err.message}` : String(err);
  return apiKey ? text.split(apiKey).join("[REDACTED]") : text;
}

// ---------------------------------------------------------------------------
// Expected-violation oracle — read-only, print-side only. Never reaches
// `state` or `questions`; letting it influence the request would turn the
// measurement into a self-fulfilling one (D-14 of phase 1, threat T-01-10).
// Moved to ./verdicts.ts (D-10 of phase 3): one definition of the oracle's
// shape, shared by the request-side script and the offline verdict
// calculator. Imported above; not redeclared here.
// ---------------------------------------------------------------------------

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
function buildResultsTable(records: RunRecord[], ruleIds: string[], expected: Record<string, NormalizedExpected>): string {
  const multiVariant = new Set(records.map((r) => r.variant)).size > 1;
  const header = ["probe", ...ruleIds.flatMap((id) => [`${id}_stmt`, `${id}_dont`])];
  const lines: string[] = [];
  lines.push(`| ${header.join(" | ")} |`);
  lines.push(`|${header.map(() => "---").join("|")}|`);
  for (const r of records) {
    const exp = expected[r.file];
    const forInterestMark = exp?.forInterest ? " †" : "";
    const rowLabel = (multiVariant ? `${r.file} [${r.variant}]` : r.file) + forInterestMark;
    const expectedRules = new Set(exp?.violations ?? []);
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
  lines.push(
    "Legend: `†` next to a probe name marks a file flagged \"for interest\" in `spike/expected.json` — excluded from the rule-separates/doesn't-separate verdict in phase 3 (D-07).",
  );
  return lines.join("\n");
}

function saveResults(
  records: RunRecord[],
  ruleIds: string[],
  expected: Record<string, NormalizedExpected>,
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
// rule's _stmt is above THRESHOLD_CLEAN and _dont is below THRESHOLD_VIOLATED
// (imported from ./verdicts.ts — the one named source of both numbers, D-07),
// in every variant.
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

// Return shape for one kind's Example run: whether it failed (either a
// request error or a threshold miss) and its own cost, so the caller in
// main() can sum cost across kinds even when some of them fail (D-04, WR-03).
interface ExampleOutcome {
  failed: boolean;
  costUsd: number;
}

async function runExample(
  client: TypeSafeClient,
  kind: string,
  specCache: Map<string, LoadedSpec>,
  variants: Variant[],
  apiKey: string,
): Promise<ExampleOutcome> {
  const specPath = specPathForKind(kind);
  const specText = readFileSync(specPath, "utf8");
  const spec = loadSpec(kind, specCache);
  const exampleCode = extractExampleCode(specText, specPath);
  const names = exampleEntityNames(kind);
  const rules = spec.baseRules.map((rule) => substituteRule(rule, names));
  const questions = buildQuestions(rules);

  const failures: ExampleFailure[] = [];
  let costUsd = 0;
  let hadRequestError = false;

  // CR-02 (02-REVIEW.md): each variant's request is its own try/catch, same
  // principle WR-01 already gives the main loop — one bad variant doesn't
  // abort the rest. The three-branch classifier mirrors the main loop's
  // (WR-02): the key is redacted in every branch except APIConnectionError,
  // whose raw message is never printed at all.
  for (const v of variants) {
    try {
      const state = buildState(v, `example.${kind}.ts`, substituteText(exampleCode, names), spec.heading);
      const response = await client.systemOne({ state, questions, model: "jev-1.13.0" });
      costUsd += (response.usage.input_tokens * COST_PER_MILLION_INPUT_TOKENS) / 1_000_000;
      for (const rule of rules) {
        const stmtAns = response.answers[`${rule.id}_stmt`] as { noul: number } | undefined;
        const dontAns = response.answers[`${rule.id}_dont`] as { noul: number } | undefined;
        if (!stmtAns || stmtAns.noul <= THRESHOLD_CLEAN) {
          failures.push({ ruleId: rule.id, variant: v, which: "_stmt", probability: stmtAns?.noul ?? NaN });
        }
        if (!dontAns || dontAns.noul >= THRESHOLD_VIOLATED) {
          failures.push({ ruleId: rule.id, variant: v, which: "_dont", probability: dontAns?.noul ?? NaN });
        }
      }
    } catch (err) {
      if (err instanceof APIError) {
        console.error(`example ${kind} [${v}]: ${err.constructor.name}: status ${err.status}`);
      } else if (err instanceof APIConnectionError) {
        console.error(`example ${kind} [${v}]: ${err.constructor.name}`);
      } else if (err instanceof TypeSafeError) {
        console.error(`example ${kind} [${v}]: ${safeErrorText(err, apiKey)}`);
      } else {
        console.error(`example ${kind} [${v}]: ${safeErrorText(err, apiKey)}`);
      }
      hadRequestError = true;
    }
  }

  if (hadRequestError) {
    console.log(`example ${kind}: FAILED (request error)`);
    return { failed: true, costUsd };
  }

  if (failures.length === 0) {
    console.log(`example ${kind}: PASSED`);
    return { failed: false, costUsd };
  }

  console.log(`example ${kind}: FAILED`);
  for (const f of failures) {
    console.log(`  ${f.ruleId}${f.which} [${f.variant}]: ${f.probability.toFixed(2)}`);
  }
  return { failed: true, costUsd };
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
  checkSpecs: boolean;
  noDont: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const dryRun = argv.includes("--dry-run");
  const checkSpecs = argv.includes("--check-specs");
  const noDont = argv.includes("--no-dont");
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
  return { dryRun, explicitFiles, variant, kind, example, checkSpecs, noDont };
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
  const { dryRun, explicitFiles, variant, kind: kindFilter, example, checkSpecs, noDont } = parseArgs(process.argv.slice(2));

  // D-10/Pitfall 5: `--check-specs` is purely deterministic — no key, no
  // network — and returns before anything else in main() touches either.
  if (checkSpecs) {
    runCheckSpecs();
    return;
  }

  if (!VALID_VARIANT_FLAGS.has(variant)) {
    console.error(`Unsupported --variant "${variant}": expected one of raw, object, numbered, all.`);
    process.exit(1);
  }

  // D-26 item 3: `--no-dont` with `--example` is rejected before key
  // resolution and before any request. The drift test always needs the full
  // two-question format — a half format would starve the threshold check
  // (_stmt above 0.7 and _dont below 0.3) of half its input and report
  // FAILED where nothing actually broke.
  if (noDont && example !== undefined) {
    console.error("--no-dont cannot be combined with --example: the drift test needs both questions in full.");
    process.exit(1);
  }

  const variants: Variant[] = variant === "all" ? [...ALL_VARIANTS] : [variant as Variant];

  const specCache = new Map<string, LoadedSpec>();

  if (example !== undefined) {
    const kinds = example === "all" ? discoverKinds() : [example];
    for (const k of kinds) validateSpecOrExit(k);

    const apiKey = resolveApiKey();
    const client = new TypeSafeClient({ apiKey });
    let anyFailed = false;
    let totalCost = 0;
    for (const k of kinds) {
      const { failed, costUsd } = await runExample(client, k, specCache, variants, apiKey);
      if (failed) anyFailed = true;
      totalCost += costUsd;
    }
    // WR-03 (02-REVIEW.md): Example mode's own spend is now visible, in the
    // same format the main loop already prints — the second circle will run
    // this mode many times over, and the cost must not be invisible.
    console.log(`total cost: $${totalCost.toFixed(6)}`);
    if (anyFailed) process.exitCode = 1;
    return;
  }

  const files = listFiles(explicitFiles, kindFilter);

  // D-10: structural validation for every kind this run will touch, before any
  // key resolution or network call — including under --dry-run.
  const neededKinds = [
    ...new Set(
      files
        .map((f) => {
          try {
            return kindFromFileName(f);
          } catch {
            return undefined;
          }
        })
        .filter((k): k is string => k !== undefined),
    ),
  ];
  for (const kind of neededKinds) validateSpecOrExit(kind);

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
      const questions = buildQuestions(rules, noDont);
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
  let hadError = false;

  // WR-01 (01-REVIEW.md): on any error partway through, whatever is already
  // paid for and answered must still reach spike/results/. The whole per-file
  // unit (file read, all its variants) is one try/catch so a later failure
  // never discards an earlier success; the catch records the failure and
  // `break`s instead of calling process.exit() — exiting immediately would
  // skip the save below, since Node doesn't unwind to a later statement after
  // process.exit(). The exit code is set via process.exitCode once control
  // reaches the end of main() the normal way.
  for (const file of files) {
    try {
      const kind = kindFromFileName(file);
      const spec = loadSpec(kind, specCache);
      const names = entityNamesFromFile(file, kind);
      const rules = spec.baseRules.map((rule) => substituteRule(rule, names));
      const questions = buildQuestions(rules, noDont);
      const fileText = readFileSync(join(FILES_DIR, file), "utf8");

      for (const v of variants) {
        const state = buildState(v, file, fileText, spec.heading);
        console.log(`== ${file} [${v}] ==`);
        const requestStartedAt = Date.now();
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
      }
    } catch (err) {
      // WR-02 (01-REVIEW.md): the key is redacted in every branch except
      // APIConnectionError, whose raw message can embed it (issue #14) — that
      // branch still never prints `.message`, only the class name. APIError
      // carries a safe status code instead of its message.
      if (err instanceof APIError) {
        console.error(`${err.constructor.name}: status ${err.status}`);
      } else if (err instanceof APIConnectionError) {
        console.error(err.constructor.name);
      } else if (err instanceof TypeSafeError) {
        console.error(safeErrorText(err, apiKey));
      } else {
        console.error(safeErrorText(err, apiKey));
      }
      hadError = true;
      break;
    }
  }

  const elapsedMs = Date.now() - startedAt;
  const ruleIds = [...specCache.values()].flatMap((s) => s.baseRules.map((r) => r.id));

  if (hadError) {
    process.exitCode = 1;
    if (records.length > 0) {
      const { mdPath, jsonPath } = saveResults(records, ruleIds, expected, variants, totalCost, elapsedMs);
      console.log(`partial results saved: ${mdPath}, ${jsonPath}`);
    }
    return;
  }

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
