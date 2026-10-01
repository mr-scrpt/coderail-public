// spike/run.ts — one file, one pass: parse spike/controller.md, substitute the entity name from
// each probe file's own name, assemble one Noul question per rule, send one systemOne() request
// per file to jev-1.13.0, print probabilities plus total cost and time.
//
// Usage:
//   node spike/run.ts [--files a.controller.ts,b.controller.ts] [--dry-run] [--variant raw|object|numbered|all]
//   --variant defaults to "all": every file runs in all three state variants.
//
// No loader, no path binding, no cache, no config, no CLI framework — just this script.

import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { APIConnectionError, APIError, TypeSafeClient, TypeSafeError, noul, type EntryType, type NoulQuestion } from "@typesafe-ai/sdk";

const SPIKE_DIR = dirname(fileURLToPath(import.meta.url));
const SPEC_PATH = join(SPIKE_DIR, "controller.md");
const FILES_DIR = join(SPIKE_DIR, "files");
const EXPECTED_PATH = join(SPIKE_DIR, "expected.json");
const RESULTS_DIR = join(SPIKE_DIR, "results");
const COST_PER_MILLION_INPUT_TOKENS = 0.042;

// ---------------------------------------------------------------------------
// Spec parsing — the one place that reads spike/controller.md. Rule text lives
// only in the markdown; nothing here duplicates a rule's wording (invariant 8).
// ---------------------------------------------------------------------------

interface Rule {
  id: string;
  quantifier: string;
  statement: string;
  doExample?: string;
  dontPhrase?: string;
  dontExample?: string;
}

function extractSection(text: string, startMarker: string, endMarkers: string[]): string {
  const startIdx = text.indexOf(startMarker);
  if (startIdx === -1) {
    throw new Error(`spike/controller.md is missing section: ${startMarker}`);
  }
  const bodyStart = startIdx + startMarker.length;
  let bodyEnd = text.length;
  for (const marker of endMarkers) {
    const idx = text.indexOf(marker, bodyStart);
    if (idx !== -1 && idx < bodyEnd) bodyEnd = idx;
  }
  return text.slice(bodyStart, bodyEnd);
}

// CTL-FM is not a `### CTL-<n>` rule — it is the Members closed list. Its
// statement is the list text, collapsed into one line (D-03).
function parseMembersRule(section: string): Rule {
  const items = section
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2).trim());
  if (items.length === 0) {
    throw new Error("spike/controller.md: ## Members has no bullet items");
  }
  const statement = `The file contains only: ${items.join("; ")}. Anything else is a violation.`;
  const dontPhrase = `something other than: ${items.join("; ")}`;
  return { id: "CTL-FM", quantifier: "file", statement, dontPhrase };
}

function parseRuleBody(body: string): Pick<Rule, "doExample" | "dontPhrase" | "dontExample"> {
  const doMatch = body.match(/^DO\n```ts\n([\s\S]*?)```/m);
  const dontMatch = body.match(/^DON'T — (.+)\n```ts\n([\s\S]*?)```/m);
  return {
    doExample: doMatch ? doMatch[1].trimEnd() : undefined,
    dontPhrase: dontMatch ? dontMatch[1].trim() : undefined,
    dontExample: dontMatch ? dontMatch[2].trimEnd() : undefined,
  };
}

function parseRules(section: string): Rule[] {
  const headerRe = /^### (CTL-\d+) · ([^:]+):\s*(.+)$/gm;
  const headers = [...section.matchAll(headerRe)];
  if (headers.length === 0) {
    throw new Error("spike/controller.md: ## Rules has no `### CTL-<n> · ...` headers");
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

function parseSpec(specText: string): Rule[] {
  const membersSection = extractSection(specText, "## Members", ["## Rules", "## Example"]);
  const rulesSection = extractSection(specText, "## Rules", ["## Example"]);
  return [parseMembersRule(membersSection), ...parseRules(rulesSection)];
}

// ---------------------------------------------------------------------------
// Name substitution — {Entity}/{entity}/{entityCamel} from the probe file's own name.
// Single-word library entities only (assumption A3, 01-RESEARCH.md).
// ---------------------------------------------------------------------------

interface EntityNames {
  Entity: string;
  entity: string;
  entityCamel: string;
}

function entityNamesFromFile(fileName: string): EntityNames {
  const stem = fileName.split(".")[0] ?? fileName;
  const entity = stem.charAt(0).toLowerCase() + stem.slice(1);
  const Entity = stem.charAt(0).toUpperCase() + stem.slice(1);
  return { Entity, entity, entityCamel: entity };
}

function substituteText(text: string, names: EntityNames): string {
  return text
    .replaceAll("{Entity}", names.Entity)
    .replaceAll("{entity}", names.entity)
    .replaceAll("{entityCamel}", names.entityCamel);
}

function substituteRule(rule: Rule, names: EntityNames): Rule {
  return {
    id: rule.id,
    quantifier: rule.quantifier,
    statement: substituteText(rule.statement, names),
    doExample: rule.doExample !== undefined ? substituteText(rule.doExample, names) : undefined,
    dontPhrase: rule.dontPhrase !== undefined ? substituteText(rule.dontPhrase, names) : undefined,
    dontExample: rule.dontExample !== undefined ? substituteText(rule.dontExample, names) : undefined,
  };
}

// ---------------------------------------------------------------------------
// Question assembly — one Noul question per rule, text taken as-is from the
// spec after substitution; no added preamble, frame, or judge role (D-12).
// ---------------------------------------------------------------------------

function buildQuestions(rules: Rule[]): Record<string, NoulQuestion> {
  const questions: Record<string, NoulQuestion> = {};
  for (const rule of rules) {
    const trueText = rule.doExample ? `${rule.statement}\n${rule.doExample}` : rule.statement;
    const falseBase = rule.dontPhrase ?? `not: ${rule.statement}`;
    const falseText = rule.dontExample ? `${falseBase}\n${rule.dontExample}` : falseBase;
    questions[`${rule.id}_stmt`] = noul(rule.statement, { true: trueText, false: falseText });

    // Second formulation per rule (D-11, technical spec A1): the DON'T line becomes a standalone
    // question in the literal form prescribed by appendix A1 — "the file contains
    // <phrase after DON'T>". A "yes" answer here means a violation, the opposite
    // direction of _stmt. criteria.true is the DON'T code example; when a rule has
    // no code example (CTL-FM), the phrase itself stands in (Pitfall 3: criteria
    // must be filled, never left empty).
    const dontPhrase = rule.dontPhrase ?? `not: ${rule.statement}`;
    const dontInstructions = `The file contains ${dontPhrase}`;
    const dontTrue = rule.dontExample ?? dontPhrase;
    questions[`${rule.id}_dont`] = noul(dontInstructions, { true: dontTrue });
  }
  return questions;
}

// ---------------------------------------------------------------------------
// State variants — three ways to hand the same probe file to Jev, none of
// them parsing code (D-10; parsing is a human decision after this spike).
// ---------------------------------------------------------------------------

type Variant = "raw" | "object" | "numbered";
const ALL_VARIANTS: readonly Variant[] = ["raw", "object", "numbered"];
const VALID_VARIANT_FLAGS = new Set<string>([...ALL_VARIANTS, "all"]);

// The spec's top-level heading line ("# <kind> — <one-liner>") goes into the
// `object` variant's `kind` field as-is (spec-format §6: the heading defines
// the kind in state).
function parseSpecHeading(specText: string): string {
  const line = specText.split("\n").find((l) => l.startsWith("# "));
  if (!line) {
    throw new Error("spike/controller.md is missing a top-level heading line (`# ...`)");
  }
  return line.slice(2).trim();
}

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
// check before the client is ever constructed (RUN-03, Pitfall 1).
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
// measurement into a self-fulfilling one (D-14, threat T-01-10).
// ---------------------------------------------------------------------------

function readExpected(): Record<string, string[]> {
  const text = readFileSync(EXPECTED_PATH, "utf8");
  return JSON.parse(text) as Record<string, string[]>;
}

// ---------------------------------------------------------------------------
// One answered request, as kept in memory for the table and for saving
// (D-14). Only what's listed here is ever serialized — no client config,
// no process.env, no key (Security Domain V14, threat T-01-08).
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
// this rule. No threshold split and no verdict is printed (D-15, invariant 9)
// — only the numbers Jev returned and the oracle's expectation marker.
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
// CLI
// ---------------------------------------------------------------------------

interface CliArgs {
  dryRun: boolean;
  explicitFiles: string[] | undefined;
  variant: string;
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
  return { dryRun, explicitFiles, variant };
}

function listFiles(explicitFiles: string[] | undefined): string[] {
  if (explicitFiles && explicitFiles.length > 0) return explicitFiles;
  return readdirSync(FILES_DIR)
    .filter((name) => name.endsWith(".controller.ts"))
    .sort();
}

async function main(): Promise<void> {
  const { dryRun, explicitFiles, variant } = parseArgs(process.argv.slice(2));

  if (!VALID_VARIANT_FLAGS.has(variant)) {
    console.error(`Unsupported --variant "${variant}": expected one of raw, object, numbered, all.`);
    process.exit(1);
  }
  const variants: Variant[] = variant === "all" ? [...ALL_VARIANTS] : [variant as Variant];

  const specText = readFileSync(SPEC_PATH, "utf8");
  const specHeading = parseSpecHeading(specText);
  const baseRules = parseSpec(specText);
  const files = listFiles(explicitFiles);

  if (dryRun) {
    // No key resolved, no network touched — question assembly + state preview only
    // (D-09, RUN-02). Same question set across variants; state differs per variant.
    const perFile: Record<string, Record<string, { state: EntryType; questions: Record<string, NoulQuestion> }>> = {};
    for (const file of files) {
      const names = entityNamesFromFile(file);
      const rules = baseRules.map((rule) => substituteRule(rule, names));
      const questions = buildQuestions(rules);
      const fileText = readFileSync(join(FILES_DIR, file), "utf8");
      perFile[file] = {};
      for (const v of variants) {
        perFile[file][v] = { state: buildState(v, file, fileText, specHeading), questions };
      }
    }
    process.stdout.write(JSON.stringify(perFile, null, 2) + "\n");
    return;
  }

  const apiKey = resolveApiKey();
  const client = new TypeSafeClient({ apiKey });
  const expected = readExpected();
  const ruleIds = baseRules.map((rule) => rule.id);

  let totalCost = 0;
  const records: RunRecord[] = [];
  const startedAt = Date.now();

  for (const file of files) {
    const names = entityNamesFromFile(file);
    const rules = baseRules.map((rule) => substituteRule(rule, names));
    const questions = buildQuestions(rules);
    const fileText = readFileSync(join(FILES_DIR, file), "utf8");

    for (const v of variants) {
      const state = buildState(v, file, fileText, specHeading);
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
        // Pitfall 5: APIConnectionError's raw message can embed the key (issue #14) — never
        // print err.message for it. APIError carries a safe status code instead.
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
