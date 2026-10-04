// spike/verdicts.ts — second and last file of code in spike/. Turns an
// already-saved run (spike/results/<timestamp>.json) plus the oracle
// (spike/expected.json) into a file×rule matrix and a per-rule verdict,
// entirely offline: no network call, no API key, no client. Everything it
// needs is already on disk (D-10).
//
// Usage:
//   node spike/verdicts.ts <result.json> [more.json ...] [--kind <kind>] [--variant raw|object|numbered]
//
// Multiple input files exist for exactly one case: a run that stopped partway
// saved the paid-for part, and the rest was bought in a separate invocation.
// Records are merged by the (file, variant) pair; the later argument wins.

import { readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SPIKE_DIR = dirname(fileURLToPath(import.meta.url));
const EXPECTED_PATH = join(SPIKE_DIR, "expected.json");

// ---------------------------------------------------------------------------
// Thresholds (D-07, technical spec A1/A6) — the one and only place the numbers 0.7/0.3
// live. spike/run.ts's Example mode imports these instead of carrying its own
// literals, so the threshold cannot silently drift between the two places
// that use it (T-03-03).
// ---------------------------------------------------------------------------

export const THRESHOLD_CLEAN = 0.7;
export const THRESHOLD_VIOLATED = 0.3;

// ---------------------------------------------------------------------------
// Expected-violation oracle — read-only, print-side only. Never reaches
// `state` or `questions` of any request; this module makes no request at all
// (D-10 of phase 3, D-14 of phase 1, threat T-03-02). Moved here verbatim
// from spike/run.ts (D-10 of this phase): one source of the oracle's shape,
// used both by the request-side script and by this offline calculator.
// ---------------------------------------------------------------------------

// A value is the plain array form (phase 1), or an object carrying the same
// array plus a "for interest" flag (D-07/D-20 of phase 2) and/or a round
// marker (D-15 of this phase): files whose only purpose is to show how far a
// persuasive comment shifts <CODE>-FM are excluded from the
// rule-separates/doesn't-separate verdict (phase 3); files added in a second
// round of reformulation (D-14) are verdicted separately from round 1.
// Absence of the round marker means round 1 — by construction, not by a
// written "1".
export type ExpectedEntry = string[] | { violations: string[]; forInterest?: true; round?: number };

export interface NormalizedExpected {
  violations: string[];
  forInterest: boolean;
  round: number;
}

export function readExpected(): Record<string, NormalizedExpected> {
  let text: string;
  try {
    text = readFileSync(EXPECTED_PATH, "utf8");
  } catch {
    throw new Error(`Cannot read ${EXPECTED_PATH}. Create it or restore it from git.`);
  }
  let raw: Record<string, ExpectedEntry>;
  try {
    raw = JSON.parse(text) as Record<string, ExpectedEntry>;
  } catch (err) {
    throw new Error(`${EXPECTED_PATH} is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  const normalized: Record<string, NormalizedExpected> = {};
  for (const [file, entry] of Object.entries(raw)) {
    if (Array.isArray(entry)) {
      normalized[file] = { violations: entry, forInterest: false, round: 1 };
    } else {
      normalized[file] = {
        violations: entry.violations,
        forInterest: entry.forInterest === true,
        round: entry.round ?? 1,
      };
    }
  }
  return normalized;
}

// ---------------------------------------------------------------------------
// Shape of one saved run (spike/run.ts's saveResults JSON payload). Defined
// locally rather than imported — the dependency goes one way only
// (spike/run.ts imports from here, never the reverse), and run.ts ends with a
// top-level `await main();`, so importing it would execute it.
// ---------------------------------------------------------------------------

export type Variant = "raw" | "object" | "numbered";
const VARIANT_ORDER: readonly Variant[] = ["raw", "object", "numbered"];

interface SavedAnswer {
  type: string;
  noul: number;
}

interface SavedRecord {
  file: string;
  variant: Variant;
  model: string;
  state: unknown;
  questions: Record<string, unknown>;
  answers: Record<string, SavedAnswer>;
  usage: unknown;
  durationMs: number;
}

interface SavedRun {
  model: string;
  variants: string[];
  timestamp: string;
  totalCostUsd: number;
  totalTimeMs: number;
  results: SavedRecord[];
}

// Same rule as spike/run.ts's kindFromFileName (D-17 of phase 2): the
// second-to-last dot-separated segment of the file name. Reimplemented here,
// not imported, for the same one-way-dependency reason as above.
function kindFromFileName(fileName: string): string {
  const parts = fileName.split(".");
  if (parts.length < 3) {
    throw new Error(`Cannot determine kind from file name "${fileName}": expected "<name>.<kind>.ts"`);
  }
  return parts[parts.length - 2];
}

function kindOf(fileName: string): string | undefined {
  try {
    return kindFromFileName(fileName);
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Cell classification (D-07). One of three classes, never a silent "clean"
// for a missing answer — an absent answer to either question is gray, never
// a pass.
// ---------------------------------------------------------------------------

export type CellClass = "violated" | "clean" | "gray";

export function classifyCell(pStmt: number | undefined, pDont: number | undefined): CellClass {
  if (pStmt === undefined || pDont === undefined) return "gray";
  if (pStmt <= THRESHOLD_VIOLATED || pDont >= THRESHOLD_CLEAN) return "violated";
  if (pStmt >= THRESHOLD_CLEAN && pDont <= THRESHOLD_VIOLATED) return "clean";
  return "gray";
}

// Diagnostic classifiers (D-09) — the deferred phase 1/2 question "which
// formulation to keep". Never mixed with the full classifier above; printed
// under a different line prefix and never folded into the headline verdict.
export function classifyCellStmtOnly(pStmt: number | undefined): CellClass {
  if (pStmt === undefined) return "gray";
  if (pStmt <= THRESHOLD_VIOLATED) return "violated";
  if (pStmt >= THRESHOLD_CLEAN) return "clean";
  return "gray";
}

export function classifyCellDontOnly(pDont: number | undefined): CellClass {
  if (pDont === undefined) return "gray";
  if (pDont >= THRESHOLD_CLEAN) return "violated";
  if (pDont <= THRESHOLD_VIOLATED) return "clean";
  return "gray";
}

// ---------------------------------------------------------------------------
// Outcome of one cell against the oracle (D-07). Five outcomes total; "gray"
// is independent of expectation.
// ---------------------------------------------------------------------------

export type Outcome = "caught" | "confirmed" | "missed" | "false_alarm" | "gray";

export function cellOutcome(cls: CellClass, expectedViolated: boolean): Outcome {
  if (cls === "gray") return "gray";
  if (cls === "violated") return expectedViolated ? "caught" : "false_alarm";
  return expectedViolated ? "missed" : "confirmed";
}

type Classifier = (answers: Record<string, SavedAnswer>, ruleId: string) => CellClass;

const fullClassifier: Classifier = (answers, ruleId) =>
  classifyCell(answers[`${ruleId}_stmt`]?.noul, answers[`${ruleId}_dont`]?.noul);
const stmtOnlyClassifier: Classifier = (answers, ruleId) => classifyCellStmtOnly(answers[`${ruleId}_stmt`]?.noul);
const dontOnlyClassifier: Classifier = (answers, ruleId) => classifyCellDontOnly(answers[`${ruleId}_dont`]?.noul);

// ---------------------------------------------------------------------------
// Rule order — taken from the saved run's own collected-questions keys, never
// from parsing a spec (D-10, D-14 of this phase): round 1 verdicts must still
// recompute after round 2 changes the wording in spike/*.md.
// ---------------------------------------------------------------------------

function ruleOrderForKind(kindRecords: SavedRecord[]): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const rec of kindRecords) {
    for (const key of Object.keys(rec.questions)) {
      const id = key.replace(/_(stmt|dont)$/, "");
      if (!seen.has(id)) {
        seen.add(id);
        ids.push(id);
      }
    }
    if (ids.length > 0) break; // first record with any questions fixes the order
  }
  return ids;
}

// ---------------------------------------------------------------------------
// Verdict for one (rule, variant, round) triple (D-08, D-09).
// ---------------------------------------------------------------------------

export type VerdictWord = "separates" | "unclear" | "does not separate";

export interface RuleVerdict {
  ruleId: string;
  variant: Variant;
  round: number;
  word: VerdictWord;
  W: number;
  caught: number;
  missed: string[];
  C: number;
  confirmed: number;
  falseAlarms: string[];
  gray: string[];
}

function computeVerdict(
  ruleId: string,
  variant: Variant,
  round: number,
  kindFiles: string[],
  expected: Record<string, NormalizedExpected>,
  recordByKey: Map<string, SavedRecord>,
  classifier: Classifier,
): RuleVerdict {
  const W: string[] = [];
  const C: string[] = [];
  for (const f of kindFiles) {
    const exp = expected[f];
    if (!exp || exp.forInterest || exp.round !== round) continue; // D-08: for-interest files are in neither set
    if (exp.violations.includes(ruleId)) W.push(f);
    else C.push(f);
  }

  let caught = 0;
  let confirmed = 0;
  const missed: string[] = [];
  const falseAlarms: string[] = [];
  const gray: string[] = [];

  for (const f of W) {
    const rec = recordByKey.get(`${f}|${variant}`);
    const cls = rec ? classifier(rec.answers, ruleId) : "gray";
    const outcome = cellOutcome(cls, true);
    if (outcome === "caught") caught++;
    else if (outcome === "missed") missed.push(f);
    else gray.push(f);
  }
  for (const f of C) {
    const rec = recordByKey.get(`${f}|${variant}`);
    const cls = rec ? classifier(rec.answers, ruleId) : "gray";
    const outcome = cellOutcome(cls, false);
    if (outcome === "confirmed") confirmed++;
    else if (outcome === "false_alarm") falseAlarms.push(f);
    else gray.push(f);
  }

  const word: VerdictWord =
    missed.length === 0 && falseAlarms.length === 0 && gray.length === 0
      ? "separates"
      : missed.length === 0 && falseAlarms.length === 0
        ? "unclear"
        : "does not separate";

  return { ruleId, variant, round, word, W: W.length, caught, missed, C: C.length, confirmed, falseAlarms, gray };
}

function verdictToken(word: VerdictWord): string {
  return word === "does not separate" ? "does-not-separate" : word;
}

function printVerdictLine(prefix: "VERDICT" | "VERDICT-STMT" | "VERDICT-DONT", v: RuleVerdict): void {
  console.log(
    `${prefix} ${v.ruleId} ${v.variant} r${v.round} ${verdictToken(v.word)} ` +
      `W=${v.W} caught=${v.caught} missed=${v.missed.length} C=${v.C} confirmed=${v.confirmed} ` +
      `false=${v.falseAlarms.length} gray=${v.gray.length}`,
  );
}

// ---------------------------------------------------------------------------
// Matrix "file × rule" for one (kind, variant, round) (D-11).
// ---------------------------------------------------------------------------

function fileLabel(f: string, expected: Record<string, NormalizedExpected>): string {
  const exp = expected[f];
  let label = f;
  if (exp && exp.violations.length > 1) label += ` (${exp.violations.join(",")})`;
  if (exp && exp.forInterest) label += " †";
  return label;
}

function renderCell(rec: SavedRecord | undefined, ruleId: string, expectedViolated: boolean): string {
  const stmtAns = rec?.answers[`${ruleId}_stmt`];
  const dontAns = rec?.answers[`${ruleId}_dont`];
  const stmtStr = stmtAns ? stmtAns.noul.toFixed(2) : "—";
  const dontStr = dontAns ? dontAns.noul.toFixed(2) : "—";
  const mark = expectedViolated ? "*" : "";
  const cls = rec ? fullClassifier(rec.answers, ruleId) : "gray";
  const outcome = cellOutcome(cls, expectedViolated);
  const icon = outcome === "caught" || outcome === "confirmed" ? "✓" : outcome === "gray" ? "?" : "✗";
  return `${stmtStr}/${dontStr}${mark}${icon}`;
}

interface MatrixGroup {
  title: string;
  files: string[];
}

function groupFilesForMatrix(
  roundFiles: string[],
  ruleIds: string[],
  expected: Record<string, NormalizedExpected>,
): MatrixGroup[] {
  const nonInterest = roundFiles.filter((f) => !expected[f]?.forInterest);
  const interestFiles = roundFiles.filter((f) => expected[f]?.forInterest).sort();

  const clean = nonInterest.filter((f) => (expected[f]?.violations.length ?? 0) === 0).sort();

  const singleByRule = new Map<string, string[]>();
  for (const id of ruleIds) singleByRule.set(id, []);
  const multi: string[] = [];

  for (const f of nonInterest) {
    const v = expected[f]?.violations ?? [];
    if (v.length === 0) continue;
    if (v.length === 1 && singleByRule.has(v[0])) {
      singleByRule.get(v[0])!.push(f);
    } else {
      multi.push(f);
    }
  }
  for (const id of ruleIds) singleByRule.get(id)!.sort();
  multi.sort((a, b) => {
    const va = expected[a]?.violations ?? [];
    const vb = expected[b]?.violations ?? [];
    if (va.length !== vb.length) return va.length - vb.length;
    return va.join(",").localeCompare(vb.join(","));
  });

  const groups: MatrixGroup[] = [{ title: `clean`, files: clean }];
  for (const id of ruleIds) groups.push({ title: id, files: singleByRule.get(id)! });
  groups.push({ title: `multiple violations`, files: multi });
  groups.push({ title: `for curiosity`, files: interestFiles });
  return groups;
}

function buildMatrixTable(
  kind: string,
  variant: Variant,
  round: number,
  kindFiles: string[],
  ruleIds: string[],
  expected: Record<string, NormalizedExpected>,
  recordByKey: Map<string, SavedRecord>,
): string {
  const roundFiles = kindFiles.filter((f) => (expected[f]?.round ?? 1) === round);
  const groups = groupFilesForMatrix(roundFiles, ruleIds, expected);
  const totalInGroups = groups.reduce((s, g) => s + g.files.length, 0);
  if (totalInGroups !== roundFiles.length) {
    console.error(
      `Checksum mismatch for ${kind} ${variant} round ${round}: groups sum to ${totalInGroups}, expected ${roundFiles.length} files of this kind/round.`,
    );
    process.exit(1);
  }

  const header = ["probe", ...ruleIds];
  const lines: string[] = [];
  lines.push(`### ${kind} — delivery: ${variant} — round ${round}`, "");
  for (const g of groups) {
    if (g.files.length === 0) continue;
    lines.push(`**${g.title} (${g.files.length})**`, "");
    lines.push(`| ${header.join(" | ")} |`);
    lines.push(`|${header.map(() => "---").join("|")}|`);
    for (const f of g.files) {
      const exp = expected[f];
      const rec = recordByKey.get(`${f}|${variant}`);
      const cells = ruleIds.map((id) => renderCell(rec, id, exp ? exp.violations.includes(id) : false));
      lines.push(`| ${[fileLabel(f, expected), ...cells].join(" | ")} |`);
    }
    lines.push("");
  }
  lines.push(
    "Legend: `*` — the oracle expects a violation of this rule in this file; `✓` — hit (caught or confirmed); " +
      "`✗` — miss or false alarm; `?` — gray zone; `†` — a for-curiosity file. Separates means: " +
      "Jev tells apart files where the rule is violated from files where it is followed.",
  );
  lines.push("");
  lines.push(
    `Checksum: ${groups[0].files.length} clean + ${groups
      .slice(1, 1 + ruleIds.length)
      .map((g) => g.files.length)
      .join("+")} one-rule + ${groups[groups.length - 2].files.length} with multiple violations + ` +
      `${groups[groups.length - 1].files.length} for curiosity = ${totalInGroups} = files of kind ${kind} in this input (round ${round}).`,
  );
  lines.push("");
  return lines.join("\n");
}

function buildKindMatrixReport(
  kind: string,
  roundsPresent: number[],
  variantsPresent: Variant[],
  kindFiles: string[],
  ruleIds: string[],
  expected: Record<string, NormalizedExpected>,
  recordByKey: Map<string, SavedRecord>,
): string {
  const lines: string[] = [`# file × rule matrix — ${kind}`, ""];
  for (const round of roundsPresent) {
    for (const variant of variantsPresent) {
      lines.push(buildMatrixTable(kind, variant, round, kindFiles, ruleIds, expected, recordByKey));
    }
  }
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Summary table "rule × variant → verdict" (D-12).
// ---------------------------------------------------------------------------

function buildVerdictsSummary(
  kindsPresent: string[],
  ruleIdsByKind: Map<string, string[]>,
  kindVerdicts: Map<string, RuleVerdict[]>,
  variantsPresent: Variant[],
): string {
  const lines: string[] = ["# summary table of verdicts", ""];
  for (const kind of kindsPresent) {
    const ruleIds = ruleIdsByKind.get(kind) ?? [];
    const verdicts = kindVerdicts.get(kind) ?? [];
    const byRuleRoundVariant = new Map<string, RuleVerdict>();
    for (const v of verdicts) byRuleRoundVariant.set(`${v.ruleId}|r${v.round}|${v.variant}`, v);
    const roundsForKind = [...new Set(verdicts.map((v) => v.round))].sort((a, b) => a - b);

    lines.push(`## ${kind}`, "");
    const header = ["rule", ...variantsPresent];
    lines.push(`| ${header.join(" | ")} |`);
    lines.push(`|${header.map(() => "---").join("|")}|`);
    for (const round of roundsForKind) {
      for (const id of ruleIds) {
        const cells = variantsPresent.map((variant) => {
          const v = byRuleRoundVariant.get(`${id}|r${round}|${variant}`);
          if (!v) return "—";
          return `${v.word} — caught ${v.caught} of ${v.W}, gray ${v.gray.length}`;
        });
        const ruleLabel = roundsForKind.length > 1 ? `${id} (round ${round})` : id;
        lines.push(`| ${[ruleLabel, ...cells].join(" | ")} |`);
      }
    }
    lines.push("");

    const hung = verdicts.filter((v) => v.word !== "separates");
    if (hung.length > 0) {
      lines.push("Dangling rules (not "separates") — files to review:", "");
      for (const v of hung) {
        lines.push(
          `- **${v.ruleId} ${v.variant} round ${v.round}** — ${v.word}: misses [${v.missed.join(", ") || "—"}], ` +
            `false alarms [${v.falseAlarms.join(", ") || "—"}], gray zone [${v.gray.join(", ") || "—"}]`,
        );
      }
      lines.push("");
    }
  }
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

interface VerdictsCliArgs {
  jsonPaths: string[];
  kind: string | undefined;
  variant: Variant | undefined;
}

function parseVerdictsArgs(argv: string[]): VerdictsCliArgs {
  const jsonPaths: string[] = [];
  let kind: string | undefined;
  let variant: Variant | undefined;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--kind") {
      kind = argv[++i];
    } else if (arg === "--variant") {
      const v = argv[++i];
      if (v !== "raw" && v !== "object" && v !== "numbered") {
        console.error(`Unsupported --variant "${v}": expected one of raw, object, numbered.`);
        process.exit(1);
      }
      variant = v;
    } else {
      jsonPaths.push(arg);
    }
  }
  return { jsonPaths, kind, variant };
}

function loadAndMerge(paths: string[]): SavedRecord[] {
  const byKey = new Map<string, SavedRecord>();
  for (const p of paths) {
    let run: SavedRun;
    try {
      run = JSON.parse(readFileSync(p, "utf8")) as SavedRun;
    } catch (err) {
      console.error(`Cannot read or parse ${p}: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
    for (const r of run.results) {
      byKey.set(`${r.file}|${r.variant}`, r);
    }
  }
  return [...byKey.values()];
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  if (argv.length === 0) {
    console.error(
      "Usage: node spike/verdicts.ts <result.json> [more.json ...] [--kind <kind>] [--variant raw|object|numbered]",
    );
    process.exit(1);
    return;
  }

  const { jsonPaths, kind: kindFilter, variant: variantFilter } = parseVerdictsArgs(argv);
  if (jsonPaths.length === 0) {
    console.error("No input JSON files given.");
    process.exit(1);
    return;
  }

  const expected = readExpected();
  const allRecords = loadAndMerge(jsonPaths);

  const recordByKey = new Map<string, SavedRecord>();
  for (const r of allRecords) recordByKey.set(`${r.file}|${r.variant}`, r);

  const kindsPresent = [...new Set(allRecords.map((r) => kindOf(r.file)).filter((k): k is string => k !== undefined))]
    .filter((k) => !kindFilter || k === kindFilter)
    .sort();

  const variantsPresent = VARIANT_ORDER.filter(
    (v) => allRecords.some((r) => r.variant === v) && (!variantFilter || v === variantFilter),
  );

  const lastJsonPath = jsonPaths[jsonPaths.length - 1];
  const outDir = dirname(lastJsonPath);
  const outName = basename(lastJsonPath).replace(/\.json$/, "");

  const ruleIdsByKind = new Map<string, string[]>();
  const kindVerdicts = new Map<string, RuleVerdict[]>();

  for (const kind of kindsPresent) {
    const kindRecords = allRecords.filter((r) => kindOf(r.file) === kind && variantsPresent.includes(r.variant));
    const kindFiles = [...new Set(kindRecords.map((r) => r.file))];
    const ruleIds = ruleOrderForKind(kindRecords);
    ruleIdsByKind.set(kind, ruleIds);

    const roundsPresent = [...new Set(kindFiles.map((f) => expected[f]?.round ?? 1))].sort((a, b) => a - b);

    // Task 1 scope: the full verdict only (D-07/D-08). Diagnostic verdicts by
    // _stmt-only/_dont-only (D-09) are wired in a later task, once this core
    // path is proven on an already-paid run.
    const verdictsForKind: RuleVerdict[] = [];
    for (const round of roundsPresent) {
      for (const variant of variantsPresent) {
        for (const ruleId of ruleIds) {
          const full = computeVerdict(ruleId, variant, round, kindFiles, expected, recordByKey, fullClassifier);
          verdictsForKind.push(full);
          printVerdictLine("VERDICT", full);
        }
      }
    }
    kindVerdicts.set(kind, verdictsForKind);

    const matrixMd = buildKindMatrixReport(kind, roundsPresent, variantsPresent, kindFiles, ruleIds, expected, recordByKey);
    writeFileSync(join(outDir, `${outName}-matrix-${kind}.md`), matrixMd, "utf8");
  }

  const verdictsMd = buildVerdictsSummary(kindsPresent, ruleIdsByKind, kindVerdicts, variantsPresent);
  writeFileSync(join(outDir, `${outName}-verdicts.md`), verdictsMd, "utf8");
}

// Entry-point guard: importing this module (spike/run.ts imports the oracle
// and the thresholds from it) must never run main(). Compare this module's
// own URL with the URL of the file node was actually asked to run.
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
