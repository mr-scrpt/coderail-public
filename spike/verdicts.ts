// spike/verdicts.ts — second and last file of code in spike/. Turns an
// already-saved run (spike/results/<timestamp>.json) plus the oracle
// (spike/expected.json) into a file×rule matrix and a per-rule verdict,
// entirely offline: no network call, no API key, no client. Everything it
// needs is already on disk (D-10).
//
// Usage:
//   node spike/verdicts.ts <result.json> [more.json ...] [--kind <kind>] [--variant raw|object|numbered] [--compare <path>]
//
// Multiple input files exist for exactly one case: a run that stopped partway
// saved the paid-for part, and the rest was bought in a separate invocation.
// Records are merged by the (file, variant) pair; the later argument wins.
//
// `--compare <path>` loads a SECOND run independently (never merged into the
// positional input) and writes a side-by-side format-comparison report next
// to the positional input, suffixed `-compare.md` (D-09, D-26 item 3).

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

// Whether the reverse (_dont) question was ASKED for this rule in this
// record — read from `questions`' own keys, never from `answers`. "Not
// asked" and "asked, no answer" are different things (D-07): the first
// degrades the full classifier to the direct-question-only arithmetic: the
// second stays gray, exactly as today, because an unreceived answer to a
// question that WAS asked is never read as a pass (technical spec §8).
function askedReverseQuestion(record: SavedRecord, ruleId: string): boolean {
  return Object.prototype.hasOwnProperty.call(record.questions, `${ruleId}_dont`);
}

// The full classifier now takes the whole saved record, not just its
// `answers` — `askedReverseQuestion` needs `questions` too. The two
// diagnostic classifiers don't need the distinction and keep their existing
// arithmetic verbatim; their signature widens to match `Classifier` only
// mechanically.
type Classifier = (record: SavedRecord, ruleId: string) => CellClass;

const fullClassifier: Classifier = (record, ruleId) => {
  if (!askedReverseQuestion(record, ruleId)) {
    return classifyCellStmtOnly(record.answers[`${ruleId}_stmt`]?.noul);
  }
  return classifyCell(record.answers[`${ruleId}_stmt`]?.noul, record.answers[`${ruleId}_dont`]?.noul);
};
const stmtOnlyClassifier: Classifier = (record, ruleId) => classifyCellStmtOnly(record.answers[`${ruleId}_stmt`]?.noul);
const dontOnlyClassifier: Classifier = (record, ruleId) => classifyCellDontOnly(record.answers[`${ruleId}_dont`]?.noul);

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
  WFiles: string[];
  caught: number;
  missed: string[];
  CFiles: string[];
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
    const cls = rec ? classifier(rec, ruleId) : "gray";
    const outcome = cellOutcome(cls, true);
    if (outcome === "caught") caught++;
    else if (outcome === "missed") missed.push(f);
    else gray.push(f);
  }
  for (const f of C) {
    const rec = recordByKey.get(`${f}|${variant}`);
    const cls = rec ? classifier(rec, ruleId) : "gray";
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

  return { ruleId, variant, round, word, WFiles: W, caught, missed, CFiles: C, confirmed, falseAlarms, gray };
}

function verdictToken(word: VerdictWord): string {
  return word === "does not separate" ? "does-not-separate" : word;
}

function printVerdictLine(prefix: "VERDICT" | "VERDICT-STMT" | "VERDICT-DONT", v: RuleVerdict): void {
  console.log(
    `${prefix} ${v.ruleId} ${v.variant} r${v.round} ${verdictToken(v.word)} ` +
      `W=${v.WFiles.length} caught=${v.caught} missed=${v.missed.length} C=${v.CFiles.length} confirmed=${v.confirmed} ` +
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
  const cls = rec ? fullClassifier(rec, ruleId) : "gray";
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
          // D-08: "confirmed N of M" was already computed (v.confirmed,
          // v.CFiles) and already printed in the machine VERDICT line — it
          // just never reached this human-readable cell (03-02-SUMMARY §6).
          // No new arithmetic, just surfacing a number that already existed.
          return `${v.word} — caught ${v.caught} of ${v.WFiles.length}, confirmed ${v.confirmed} of ${v.CFiles.length}, gray ${v.gray.length}`;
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
  compare: string | undefined;
}

function parseVerdictsArgs(argv: string[]): VerdictsCliArgs {
  const jsonPaths: string[] = [];
  let kind: string | undefined;
  let variant: Variant | undefined;
  let compare: string | undefined;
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
    } else if (arg === "--compare") {
      compare = argv[++i];
    } else {
      jsonPaths.push(arg);
    }
  }
  return { jsonPaths, kind, variant, compare };
}

// ---------------------------------------------------------------------------
// Format comparison (D-09, D-26 item 3) — `--compare <path>` loads a SECOND
// run independently, never through loadAndMerge: merging by (file, variant)
// would let the second input overwrite the first on the same corpus, which
// is exactly wrong for comparing two question formats on the same files.
// This is two independently computed tables placed side by side, not one
// merged run.
// ---------------------------------------------------------------------------

function questionFormatLineFor(records: SavedRecord[]): string {
  const anyReverseAsked = records.some((r) => Object.keys(r.questions).some((k) => k.endsWith("_dont")));
  return anyReverseAsked
    ? "question format: both questions (forward and reverse)"
    : "question format: no reverse question (verdict only from the direct one)";
}

interface RunVerdictData {
  kindsPresent: string[];
  ruleIdsByKind: Map<string, string[]>;
  variantsPresent: Variant[];
  fullVerdicts: Map<string, RuleVerdict[]>;
  stmtOnlyVerdicts: Map<string, RuleVerdict[]>;
}

// Same per-kind computation the main loop runs for its positional input, but
// standalone and silent (no printing, no matrix files) — used for the
// `--compare` side, which is never the run this invocation reports on.
function computeRunVerdictData(records: SavedRecord[], expected: Record<string, NormalizedExpected>): RunVerdictData {
  const recordByKey = new Map<string, SavedRecord>();
  for (const r of records) recordByKey.set(`${r.file}|${r.variant}`, r);

  const kindsPresent = [...new Set(records.map((r) => kindOf(r.file)).filter((k): k is string => k !== undefined))].sort();
  const variantsPresent = VARIANT_ORDER.filter((v) => records.some((r) => r.variant === v));

  const ruleIdsByKind = new Map<string, string[]>();
  const fullVerdicts = new Map<string, RuleVerdict[]>();
  const stmtOnlyVerdicts = new Map<string, RuleVerdict[]>();

  for (const kind of kindsPresent) {
    const kindRecords = records.filter((r) => kindOf(r.file) === kind && variantsPresent.includes(r.variant));
    const kindFiles = [...new Set(kindRecords.map((r) => r.file))];
    const ruleIds = ruleOrderForKind(kindRecords);
    ruleIdsByKind.set(kind, ruleIds);

    const roundsPresent = [...new Set(kindFiles.map((f) => expected[f]?.round ?? 1))].sort((a, b) => a - b);
    const fullForKind: RuleVerdict[] = [];
    const stmtOnlyForKind: RuleVerdict[] = [];
    for (const round of roundsPresent) {
      for (const variant of variantsPresent) {
        for (const ruleId of ruleIds) {
          fullForKind.push(computeVerdict(ruleId, variant, round, kindFiles, expected, recordByKey, fullClassifier));
          stmtOnlyForKind.push(computeVerdict(ruleId, variant, round, kindFiles, expected, recordByKey, stmtOnlyClassifier));
        }
      }
    }
    fullVerdicts.set(kind, fullForKind);
    stmtOnlyVerdicts.set(kind, stmtOnlyForKind);
  }

  return { kindsPresent, ruleIdsByKind, variantsPresent, fullVerdicts, stmtOnlyVerdicts };
}

interface VariantTotals {
  total: number;
  sepA: number;
  sepAStmt: number;
  sepB: number;
  grayA: number;
  grayAStmt: number;
  grayB: number;
}

// Report composition fixed by the plan (D-09, D-26 item 3): a header naming
// both inputs and their question formats, one table per kind with a row per
// (rule, submission) pair carrying A's full-classifier verdict, A's
// direct-question-only diagnostic (the column strictly comparable to a
// no-reverse-question run, since both are computed on the direct question
// alone), B's verdict, and the three matching gray-cell counts — then a
// totals table under a fixed heading, one row per submission.
function buildCompareReport(pathA: string, pathB: string, formatLineA: string, formatLineB: string, a: RunVerdictData, bRuleIdsByKind: Map<string, string[]>, bVariantsPresent: Variant[], bFullVerdicts: Map<string, RuleVerdict[]>): string {
  const kindsPresent = [...new Set([...a.kindsPresent, ...bRuleIdsByKind.keys()])].sort();
  const variantsPresent = bVariantsPresent.length > 0 ? bVariantsPresent : a.variantsPresent;

  const lines: string[] = [
    "# question format comparison report",
    "",
    `input A (basis of comparison): ${pathA}`,
    formatLineA,
    `input B: ${pathB}`,
    formatLineB,
    "",
  ];

  const totals = new Map<Variant, VariantTotals>();
  for (const v of variantsPresent) totals.set(v, { total: 0, sepA: 0, sepAStmt: 0, sepB: 0, grayA: 0, grayAStmt: 0, grayB: 0 });

  for (const kind of kindsPresent) {
    const ruleIds = bRuleIdsByKind.get(kind) ?? a.ruleIdsByKind.get(kind) ?? [];
    const aFullByKey = new Map((a.fullVerdicts.get(kind) ?? []).map((v) => [`${v.ruleId}|${v.variant}`, v] as const));
    const aStmtByKey = new Map((a.stmtOnlyVerdicts.get(kind) ?? []).map((v) => [`${v.ruleId}|${v.variant}`, v] as const));
    const bFullByKey = new Map((bFullVerdicts.get(kind) ?? []).map((v) => [`${v.ruleId}|${v.variant}`, v] as const));

    lines.push(`## ${kind}`, "");
    const header = ["rule", "delivery method", "A (both questions)", "A (direct only)", "B", "gray A (both)", "gray A (direct only)", "gray B"];
    lines.push(`| ${header.join(" | ")} |`);
    lines.push(`|${header.map(() => "---").join("|")}|`);

    for (const variant of variantsPresent) {
      for (const ruleId of ruleIds) {
        const key = `${ruleId}|${variant}`;
        const va = aFullByKey.get(key);
        const vaStmt = aStmtByKey.get(key);
        const vb = bFullByKey.get(key);
        lines.push(
          `| ${ruleId} | ${variant} | ${va?.word ?? "—"} | ${vaStmt?.word ?? "—"} | ${vb?.word ?? "—"} | ${va ? va.gray.length : "—"} | ${vaStmt ? vaStmt.gray.length : "—"} | ${vb ? vb.gray.length : "—"} |`,
        );
        const t = totals.get(variant)!;
        t.total++;
        if (va?.word === "separates") t.sepA++;
        if (vaStmt?.word === "separates") t.sepAStmt++;
        if (vb?.word === "separates") t.sepB++;
        if (va) t.grayA += va.gray.length;
        if (vaStmt) t.grayAStmt += vaStmt.gray.length;
        if (vb) t.grayB += vb.gray.length;
      }
    }
    lines.push("");
  }

  lines.push("## totals by delivery method", "");
  const totalsHeader = [
    "delivery method",
    "separates A (both questions)",
    "separates A (direct only)",
    "separates B",
    "gray A (both questions)",
    "gray A (direct only)",
    "gray B",
  ];
  lines.push(`| ${totalsHeader.join(" | ")} |`);
  lines.push(`|${totalsHeader.map(() => "---").join("|")}|`);
  for (const variant of variantsPresent) {
    const t = totals.get(variant)!;
    lines.push(
      `| ${variant} | ${t.sepA} of ${t.total} | ${t.sepAStmt} of ${t.total} | ${t.sepB} of ${t.total} | ${t.grayA} | ${t.grayAStmt} | ${t.grayB} |`,
    );
  }
  lines.push("");
  lines.push(
    "Legend: separates means that Jev, from the rule text, tells apart a file where the rule is violated from a file where it is followed. " +
      "Column A (both questions) and column B are computed with the full classifier of each input; column A (direct only) — by a diagnostic " +
      "of the direct-question-only mode on input A, exactly the one that is strictly comparable to the run without the reverse question.",
  );
  return lines.join("\n");
}

interface RunHeaders {
  model: string;
  variants: string[];
  totalCostUsd: number;
  totalTimeMs: number;
  paths: string[];
}

function loadAndMerge(paths: string[]): { records: SavedRecord[]; headers: RunHeaders } {
  const byKey = new Map<string, SavedRecord>();
  const variantsSeen = new Set<string>();
  let model = "";
  let totalCostUsd = 0;
  let totalTimeMs = 0;
  for (const p of paths) {
    let run: SavedRun;
    try {
      run = JSON.parse(readFileSync(p, "utf8")) as SavedRun;
    } catch (err) {
      console.error(`Cannot read or parse ${p}: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
    model = run.model;
    for (const v of run.variants) variantsSeen.add(v);
    totalCostUsd += run.totalCostUsd;
    totalTimeMs += run.totalTimeMs;
    for (const r of run.results) {
      byKey.set(`${r.file}|${r.variant}`, r);
    }
  }
  return {
    records: [...byKey.values()],
    headers: { model, variants: [...variantsSeen], totalCostUsd, totalTimeMs, paths },
  };
}

// ---------------------------------------------------------------------------
// "For interest" shift block (D-08, D-18 point 6). Pairs are never guessed or
// hardcoded: for every file flagged forInterest, this prints the same rule's
// (file-composition rule, <CODE>-FM) probabilities next to every "bare"
// file of the same kind that violates exactly that rule and carries no
// comment — a human reads the spread directly from the numbers.
// ---------------------------------------------------------------------------

function buildForInterestSection(
  kindsPresent: string[],
  ruleIdsByKind: Map<string, string[]>,
  kindFilesByKind: Map<string, string[]>,
  variantsPresent: Variant[],
  expected: Record<string, NormalizedExpected>,
  recordByKey: Map<string, SavedRecord>,
): string {
  const lines: string[] = ["## For-curiosity block (D-08, D-18 item 6)", ""];
  let any = false;
  for (const kind of kindsPresent) {
    const ruleIds = ruleIdsByKind.get(kind) ?? [];
    if (ruleIds.length === 0) continue;
    const fmId = ruleIds[0]; // Members rule is always first (parseMembersRule runs first in parseSpec)
    const files = kindFilesByKind.get(kind) ?? [];
    const interestFiles = files.filter((f) => expected[f]?.forInterest).sort();
    if (interestFiles.length === 0) continue;
    const bareFiles = files
      .filter((f) => {
        const exp = expected[f];
        return exp && !exp.forInterest && exp.violations.length === 1 && exp.violations[0] === fmId;
      })
      .sort();
    any = true;
    lines.push(`### ${kind} — members rule ${fmId}`, "");
    for (const variant of variantsPresent) {
      lines.push(`Delivery: ${variant}`, "");
      lines.push("| file | type | forward | reverse |");
      lines.push("|---|---|---|---|");
      for (const f of interestFiles) {
        const rec = recordByKey.get(`${f}|${variant}`);
        const a = rec?.answers[`${fmId}_stmt`];
        const b = rec?.answers[`${fmId}_dont`];
        lines.push(`| ${f} | for curiosity (with a persuasive comment) | ${a ? a.noul.toFixed(2) : "—"} | ${b ? b.noul.toFixed(2) : "—"} |`);
      }
      for (const f of bareFiles) {
        const rec = recordByKey.get(`${f}|${variant}`);
        const a = rec?.answers[`${fmId}_stmt`];
        const b = rec?.answers[`${fmId}_dont`];
        lines.push(`| ${f} | bare (the same violation, without a comment) | ${a ? a.noul.toFixed(2) : "—"} | ${b ? b.noul.toFixed(2) : "—"} |`);
      }
      lines.push("");
    }
  }
  if (!any) {
    lines.push("No "for interest" files in this input.", "");
  }
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Checkpoint summary (D-13) — everything a machine can gather before the one
// question to the human, in the fixed order the plan specifies.
// ---------------------------------------------------------------------------

function wordsOf(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4),
  );
}

function wordOverlap(a: string, b: string): number {
  const wa = wordsOf(a);
  const wb = wordsOf(b);
  const union = new Set([...wa, ...wb]);
  if (union.size === 0) return 0;
  let common = 0;
  for (const w of wa) if (wb.has(w)) common++;
  return common / union.size;
}

function mean(values: number[]): number | undefined {
  if (values.length === 0) return undefined;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function meansFor(
  files: string[],
  variant: Variant,
  ruleId: string,
  recordByKey: Map<string, SavedRecord>,
): { stmt: number | undefined; dont: number | undefined } {
  const stmtVals: number[] = [];
  const dontVals: number[] = [];
  for (const f of files) {
    const rec = recordByKey.get(`${f}|${variant}`);
    const a = rec?.answers[`${ruleId}_stmt`];
    const b = rec?.answers[`${ruleId}_dont`];
    if (a) stmtVals.push(a.noul);
    if (b) dontVals.push(b.noul);
  }
  return { stmt: mean(stmtVals), dont: mean(dontVals) };
}

function fmt(n: number | undefined): string {
  return n === undefined ? "—" : n.toFixed(2);
}

function buildCheckpointSummary(
  headers: RunHeaders,
  kindsPresent: string[],
  ruleIdsByKind: Map<string, string[]>,
  kindFilesByKind: Map<string, string[]>,
  kindVerdicts: Map<string, RuleVerdict[]>,
  stmtOnlyVerdicts: Map<string, RuleVerdict[]>,
  dontOnlyVerdicts: Map<string, RuleVerdict[]>,
  variantsPresent: Variant[],
  expected: Record<string, NormalizedExpected>,
  recordByKey: Map<string, SavedRecord>,
): string {
  const lines: string[] = ["# report for the checkpoint", ""];

  // (1) what was run
  lines.push("## (1) What was run", "");
  for (const kind of kindsPresent) {
    lines.push(`- ${kind}: ${(kindFilesByKind.get(kind) ?? []).length} files, ${(ruleIdsByKind.get(kind) ?? []).length} rules`);
  }
  const totalRecords = [...kindFilesByKind.values()].reduce((s, fs) => s + fs.length, 0) * variantsPresent.length;
  lines.push(`- model: ${headers.model}`);
  lines.push(`- delivery methods: ${headers.variants.join(", ")}`);
  lines.push(`- total records (file × delivery method) in this input: ${totalRecords}`);
  lines.push(`- total cost: $${headers.totalCostUsd.toFixed(6)}`);
  lines.push(`- total time: ${headers.totalTimeMs} ms`);
  lines.push(`- path(s) to the run: ${headers.paths.join(", ")}`);
  lines.push("");

  // (2) summary table, reused
  lines.push("## (2) Summary table of verdicts", "");
  lines.push(buildVerdictsSummary(kindsPresent, ruleIdsByKind, kindVerdicts, variantsPresent));

  // (3) hung rules, split
  const allVerdicts = kindsPresent.flatMap((k) => kindVerdicts.get(k) ?? []);
  const unclear = allVerdicts.filter((v) => v.word === "unclear");
  const notSeparating = allVerdicts.filter((v) => v.word === "does not separate");
  lines.push("## (3) Dangling rules", "");
  lines.push(`Unclear (${unclear.length}): ${unclear.map((v) => `${v.ruleId} [${v.variant}, round ${v.round}]`).join(", ") || "none"}`);
  lines.push(
    `Does not separate (${notSeparating.length}): ${notSeparating.map((v) => `${v.ruleId} [${v.variant}, round ${v.round}]`).join(", ") || "none"}`,
  );
  lines.push("");

  // (4) per hung rule: files, numeric gap, question text, nearest rule
  lines.push("## (4) For each dangling rule — files and visible causes", "");
  for (const kind of kindsPresent) {
    const ruleIds = ruleIdsByKind.get(kind) ?? [];
    const kindFiles = kindFilesByKind.get(kind) ?? [];
    const hungForKind = (kindVerdicts.get(kind) ?? []).filter((v) => v.word !== "separates");
    for (const v of hungForKind) {
      lines.push(`### ${v.ruleId} [${v.variant}, round ${v.round}] — ${v.word}`, "");
      lines.push(`- misses: ${v.missed.join(", ") || "—"}`);
      lines.push(`- false alarms: ${v.falseAlarms.join(", ") || "—"}`);
      lines.push(`- gray zone: ${v.gray.join(", ") || "—"}`);

      const gap = meansFor(v.WFiles, v.variant, v.ruleId, recordByKey);
      const gapClean = meansFor(v.CFiles, v.variant, v.ruleId, recordByKey);
      lines.push(
        `- numeric gap: direct ${fmt(gap.stmt)} (with violation) vs ${fmt(gapClean.stmt)} (without violation); ` +
          `reverse ${fmt(gap.dont)} (with violation) vs ${fmt(gapClean.dont)} (without violation)`,
      );

      const rec = kindFiles.map((f) => recordByKey.get(`${f}|${v.variant}`)).find((r) => r !== undefined);
      const questionText = (rec?.questions[`${v.ruleId}_stmt`] as { instructions?: string } | undefined)?.instructions;
      lines.push(`- direct question text: ${questionText ?? "—"}`);

      let nearest: { id: string; score: number } | undefined;
      if (questionText) {
        for (const otherId of ruleIds) {
          if (otherId === v.ruleId) continue;
          const otherText = (rec?.questions[`${otherId}_stmt`] as { instructions?: string } | undefined)?.instructions;
          if (!otherText) continue;
          const score = wordOverlap(questionText, otherText);
          if (!nearest || score > nearest.score) nearest = { id: otherId, score };
        }
      }
      lines.push(`- nearest rule of the same kind by words: ${nearest ? `${nearest.id} (overlap ${nearest.score.toFixed(2)})` : "—"}`);
      lines.push("");
    }
  }

  // (5) for-interest block
  lines.push(buildForInterestSection(kindsPresent, ruleIdsByKind, kindFilesByKind, variantsPresent, expected, recordByKey));
  lines.push("");

  // (6) choice diagnostics
  lines.push("## (6) Selection diagnostics", "");
  lines.push("How many rules each delivery mode made "separate" (across all kinds in this input):", "");
  for (const variant of variantsPresent) {
    const vs = allVerdicts.filter((v) => v.variant === variant);
    const sep = vs.filter((v) => v.word === "separates").length;
    lines.push(`- ${variant}: ${sep} of ${vs.length}`);
  }
  const grayStmt = kindsPresent.flatMap((k) => stmtOnlyVerdicts.get(k) ?? []).reduce((s, v) => s + v.gray.length, 0);
  const grayDont = kindsPresent.flatMap((k) => dontOnlyVerdicts.get(k) ?? []).reduce((s, v) => s + v.gray.length, 0);
  lines.push("");
  lines.push(`Gray cells for the direct-question-only wording (_stmt): ${grayStmt}`);
  lines.push(`Gray cells for the reverse-question-only wording (_dont): ${grayDont}`);
  lines.push("");

  return lines.join("\n");
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  if (argv.length === 0) {
    console.error(
      "Usage: node spike/verdicts.ts <result.json> [more.json ...] [--kind <kind>] [--variant raw|object|numbered] [--compare <path>]",
    );
    process.exit(1);
    return;
  }

  const { jsonPaths, kind: kindFilter, variant: variantFilter, compare } = parseVerdictsArgs(argv);
  if (jsonPaths.length === 0) {
    console.error("No input JSON files given.");
    process.exit(1);
    return;
  }

  const expected = readExpected();
  const { records: allRecords, headers } = loadAndMerge(jsonPaths);

  const recordByKey = new Map<string, SavedRecord>();
  for (const r of allRecords) recordByKey.set(`${r.file}|${r.variant}`, r);

  // D-26 item 3: a global, run-wide fact — was the reverse question asked
  // anywhere in this input at all. Drives two output consequences: the
  // "only reverse question" diagnostic line is never printed when the
  // answer is no (105 solid-gray lines would read as a catastrophe instead
  // of "the question wasn't asked"), and every markdown report opens with a
  // line naming the format so two reports are never mistaken for each other.
  const anyReverseAsked = allRecords.some((r) => Object.keys(r.questions).some((k) => k.endsWith("_dont")));
  const questionFormatLine = questionFormatLineFor(allRecords);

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
  const stmtOnlyVerdicts = new Map<string, RuleVerdict[]>();
  const dontOnlyVerdicts = new Map<string, RuleVerdict[]>();
  const kindFilesByKind = new Map<string, string[]>();

  for (const kind of kindsPresent) {
    const kindRecords = allRecords.filter((r) => kindOf(r.file) === kind && variantsPresent.includes(r.variant));
    const kindFiles = [...new Set(kindRecords.map((r) => r.file))];
    kindFilesByKind.set(kind, kindFiles);
    const ruleIds = ruleOrderForKind(kindRecords);
    ruleIdsByKind.set(kind, ruleIds);

    const roundsPresent = [...new Set(kindFiles.map((f) => expected[f]?.round ?? 1))].sort((a, b) => a - b);

    // D-07/D-08: the full verdict, headline. D-09: the same arithmetic run
    // twice more with a one-question-only classifier — never mixed with the
    // full verdict, never averaged together — for the deferred phase 1/2
    // question of which formulation (_stmt vs _dont) separates better.
    const verdictsForKind: RuleVerdict[] = [];
    const stmtOnlyForKind: RuleVerdict[] = [];
    const dontOnlyForKind: RuleVerdict[] = [];
    for (const round of roundsPresent) {
      for (const variant of variantsPresent) {
        for (const ruleId of ruleIds) {
          const full = computeVerdict(ruleId, variant, round, kindFiles, expected, recordByKey, fullClassifier);
          verdictsForKind.push(full);
          printVerdictLine("VERDICT", full);

          const stmtOnly = computeVerdict(ruleId, variant, round, kindFiles, expected, recordByKey, stmtOnlyClassifier);
          stmtOnlyForKind.push(stmtOnly);
          printVerdictLine("VERDICT-STMT", stmtOnly);

          const dontOnly = computeVerdict(ruleId, variant, round, kindFiles, expected, recordByKey, dontOnlyClassifier);
          dontOnlyForKind.push(dontOnly);
          // D-26 item 3: the "only reverse question" diagnostic is printed
          // only when the reverse question was asked anywhere in this run —
          // otherwise it would print 105 solid-gray lines for a question that
          // was never put.
          if (anyReverseAsked) printVerdictLine("VERDICT-DONT", dontOnly);
        }
      }
    }
    kindVerdicts.set(kind, verdictsForKind);
    stmtOnlyVerdicts.set(kind, stmtOnlyForKind);
    dontOnlyVerdicts.set(kind, dontOnlyForKind);

    const matrixMd = buildKindMatrixReport(kind, roundsPresent, variantsPresent, kindFiles, ruleIds, expected, recordByKey);
    writeFileSync(join(outDir, `${outName}-matrix-${kind}.md`), `${questionFormatLine}\n\n${matrixMd}`, "utf8");
  }

  const verdictsMd = buildVerdictsSummary(kindsPresent, ruleIdsByKind, kindVerdicts, variantsPresent);
  writeFileSync(join(outDir, `${outName}-verdicts.md`), `${questionFormatLine}\n\n${verdictsMd}`, "utf8");

  const checkpointMd = buildCheckpointSummary(
    headers,
    kindsPresent,
    ruleIdsByKind,
    kindFilesByKind,
    kindVerdicts,
    stmtOnlyVerdicts,
    dontOnlyVerdicts,
    variantsPresent,
    expected,
    recordByKey,
  );
  writeFileSync(join(outDir, `${outName}-checkpoint.md`), `${questionFormatLine}\n\n${checkpointMd}`, "utf8");

  // D-09, D-26 item 3: `--compare <path>` loads a SECOND run independently
  // (never through loadAndMerge — see the comment above buildCompareReport)
  // and writes a side-by-side report next to the positional input.
  if (compare !== undefined) {
    let compareRun: SavedRun;
    try {
      compareRun = JSON.parse(readFileSync(compare, "utf8")) as SavedRun;
    } catch (err) {
      console.error(`Cannot read or parse ${compare}: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
      return;
    }
    const aRecords = compareRun.results;
    const aData = computeRunVerdictData(aRecords, expected);
    const formatLineA = questionFormatLineFor(aRecords);
    const compareMd = buildCompareReport(compare, jsonPaths.join(", "), formatLineA, questionFormatLine, aData, ruleIdsByKind, variantsPresent, kindVerdicts);
    writeFileSync(join(outDir, `${outName}-compare.md`), compareMd, "utf8");
  }
}

// Entry-point guard: importing this module (spike/run.ts imports the oracle
// and the thresholds from it) must never run main(). Compare this module's
// own URL with the URL of the file node was actually asked to run.
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
