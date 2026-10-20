---
phase: 03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka
reviewed: 2026-10-05T00:00:00Z
depth: standard
files_reviewed: 30
files_reviewed_list:
  - docs/spike-result.md
  - README.md
  - spike/controller.md
  - spike/expected.json
  - spike/files/almanac.service.ts
  - spike/files/anthology.controller.ts
  - spike/files/atlas.service.ts
  - spike/files/bookmark.controller.ts
  - spike/files/bundle.service.ts
  - spike/files/catalog.controller.ts
  - spike/files/codex.controller.ts
  - spike/files/digest.service.ts
  - spike/files/folio.service.ts
  - spike/files/gazette.service.ts
  - spike/files/glossary.service.ts
  - spike/files/handout.service.ts
  - spike/files/journal.service.ts
  - spike/files/lexicon.service.ts
  - spike/files/manifest.service.ts
  - spike/files/notebook.service.ts
  - spike/files/periodical.service.ts
  - spike/files/quota.service.ts
  - spike/files/roster.service.ts
  - spike/files/syllabus.service.ts
  - spike/files/transcript.service.ts
  - spike/files/volume.service.ts
  - spike/files/warrant.service.ts
  - spike/files/yearbook.service.ts
  - spike/run.ts
  - spike/service.md
  - spike/verdicts.ts
findings:
  critical: 1
  warning: 4
  info: 1
  total: 6
status: issues_found
---

# Phase 03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka: Code Review Report

**Reviewed:** 2026-10-05T00:00:00Z
**Depth:** standard
**Files Reviewed:** 30
**Status:** issues_found

## Summary

Reviewed the runner (`spike/run.ts`), the offline verdict calculator (`spike/verdicts.ts`), the two edited specs (`spike/controller.md`, `spike/service.md`), the 24 round-2 probe files under `spike/files/`, `spike/expected.json`, and the two narrative documents `docs/spike-result.md` and `README.md`.

The round-2 probe corpus is internally consistent: every file's actual content (type names, throw statements, try/catch presence, member composition) matches its `expected.json` entry, including the deliberately-misnamed `NotebookProperties`/`PeriodicalItemProps` traps and the "no throw at all" vacuous-truth probes (`syllabus.service.ts`, `transcript.service.ts`). No seeded-corpus problem was found.

The one blocker is in the result note itself: `docs/spike-result.md` tells the human that the classifier "no longer checks" `SVC-6` (§10–11, decision D-25), but `spike/service.md` still carries the full `### SVC-6` rule block in `## Rules`, and nothing in `spike/run.ts`/`spike/verdicts.ts` skips it — every future run against `service.md` will keep asking (and paying for) `SVC-6_stmt`/`SVC-6_dont` and keep reporting it as "не разделяет", contradicting the written decision the human is about to act on in §12.

The remaining findings are robustness/maintainability gaps in the CLI and spec-discovery code of `spike/run.ts` — none affect the numbers already reported in `docs/spike-result.md`.

## Critical Issues

### CR-01: `docs/spike-result.md` claims SVC-6 is retired from the classifier, but `spike/service.md`/`spike/run.ts` still ask it on every run

**File:** `docs/spike-result.md:324-331` (claim) vs. `spike/service.md:80-89` (rule still present) and `spike/run.ts:156-174,516-550` (no mechanism to skip a rule)
**Issue:** Section 10 of the result note states, as a decision already acted on: *"Человек решил (D-25, чекпоинт 03-02) не проверять классификатором два правила: ... SVC-6 ... classify его больше не проверяет"*. This is false for the code actually shipped in this phase. `spike/service.md` still contains the complete `### SVC-6 · class: every helper used by more than one statement is a private method of this class` rule, with a `DON'T` block. `parseSpec`/`parseRules` (`spike/run.ts:156-174,213-224`) parse every `### <CODE>-<n>` header in `## Rules` unconditionally, and `buildQuestions` (`spike/run.ts:516-550`) turns every parsed rule into a `_stmt`/`_dont` question pair with no opt-out. There is no `EXCLUDE`/`skip`/`deprecated` marker anywhere in either script (confirmed by grep — none exists). Concretely: any future invocation of `node spike/run.ts --kind service ...` will still spend money asking `SVC-6_stmt`/`SVC-6_dont` for every service file and will still produce a `SVC-6` row in `spike/verdicts.ts`'s verdict tables (worded "не разделяет", since that was its round-1 outcome) — the exact thing the note just told the human had already stopped happening. The human's decision in §12 is being made on a factually wrong premise about what the shipped tool does.
**Fix:** Pick one and make the two artifacts agree:
```md
<!-- option A: fix the claim in docs/spike-result.md §10 -->
Человек решил не доверять вердикту классификатора по этим двум правилам (D-25) —
но ни один из скриптов фазы 3 не содержит механизма отключения отдельного правила:
SVC-6 (и REP-5) по факту ещё спрашиваются и ещё стоят денег на каждом будущем прогоне;
решение человека распространяется только на то, как эти вердикты читаются, не на то,
что отправляется Jev.
```
```ts
// option B: actually implement the decision — spike/run.ts, parseRules
// skip any rule id a short, explicit deny-list names, e.g.:
const RETIRED_RULE_IDS = new Set(["SVC-6", "REP-5"]);
...
rules.push({ id, quantifier, statement, ...parseRuleBody(body) });
// -> filter before returning:
return rules.filter((r) => !RETIRED_RULE_IDS.has(r.id));
```

## Warnings

### WR-01: `parseArgs` in `spike/run.ts` lets a value-less flag swallow the next flag as its value

**File:** `spike/run.ts:838-857`
**Issue:** `--files`, `--variant`, `--kind`, `--example` are all parsed the same way: `argv[idx + 1] ? argv[idx + 1] : undefined` with no check that the following token isn't itself another `--flag`. `node spike/run.ts --kind --dry-run` silently sets `kind = "--dry-run"` instead of erroring, then fails later with a confusing "Cannot determine kind" / "No spec found for kind \"--dry-run\"" error instead of a clear usage message at the point of the mistake.
**Fix:** Reject a following token that starts with `--`:
```ts
const kindIdx = argv.indexOf("--kind");
const kindRaw = kindIdx !== -1 ? argv[kindIdx + 1] : undefined;
const kind = kindRaw && !kindRaw.startsWith("--") ? kindRaw : undefined;
```
Apply the same guard to `--files`, `--variant`, `--example`.

### WR-02: `--files` accepts path-traversal file names into `spike/files/`

**File:** `spike/run.ts:859-872` (`listFiles`), used at `spike/run.ts:954,988` (`readFileSync(join(FILES_DIR, file), ...)`)
**Issue:** `explicitFiles` from `--files` is used as-is in `join(FILES_DIR, file)` with no check that the resolved path stays inside `FILES_DIR`. A name like `--files ../../../some/other.service.ts` resolves outside `spike/files/`; if a matching `<kind>.md` spec and a real file exist at that resolved path, its content gets read, embedded in `state`, and then written verbatim into `spike/results/<timestamp>.json`/`.md` — files that get committed to the repo. Low practical risk today (single local developer, `--files` is never fed from untrusted input), but there's no guard stopping a typo or an automated caller from exfiltrating an arbitrary local file's contents into a committed result.
**Fix:**
```ts
function listFiles(explicitFiles: string[] | undefined, kindFilter: string | undefined): string[] {
  if (explicitFiles && explicitFiles.length > 0) {
    for (const f of explicitFiles) {
      if (f.includes("/") || f.includes("\\")) {
        throw new Error(`--files entry "${f}" must be a bare file name inside spike/files/, not a path.`);
      }
    }
    return explicitFiles;
  }
  ...
}
```

### WR-03: `discoverKinds()` assumes every top-level `.md` file in `spike/` is a kind spec

**File:** `spike/run.ts:272-277`
**Issue:** `discoverKinds()` (used by `--check-specs` and `--example all`) lists every file in `SPIKE_DIR` ending in `.md` and treats its name (minus `.md`) as a spec "kind" to load and validate. Today that's safe only because `spike/`'s top level happens to contain exactly five kind specs and nothing else `.md`-shaped. The moment anyone drops an unrelated note (`spike/NOTES.md`, a scratch doc, etc.) next to the specs, `--check-specs`/`--example all` will try to parse it as a spec and exit non-zero with a confusing "is missing a frontmatter block" error instead of just skipping it.
**Fix:** Either require specs to live under a `spike/specs/` subdirectory, or filter by validating frontmatter presence before treating a name as a kind:
```ts
function discoverKinds(): string[] {
  return readdirSync(SPIKE_DIR)
    .filter((name) => name.endsWith(".md") && /^---\n/.test(readFileSync(join(SPIKE_DIR, name), "utf8")))
    .map((name) => name.slice(0, -3))
    .sort();
}
```

### WR-04: Frontmatter parsing is implemented twice and must be hand-kept in sync

**File:** `spike/run.ts:78-112` (`parseFrontmatter`) vs. `spike/run.ts:292-316` (inline frontmatter parsing inside `checkSpecStructure`)
**Issue:** Both functions independently re-implement "split the block between the first two `---` lines on `\n`, split each line on the first `:`" with the same `required` key list duplicated as a separate literal array in each place (`REQUIRED_FRONTMATTER_KEYS` vs. the inline `required` array in `parseFrontmatter`). A future change to the frontmatter shape (e.g., a new required key) that's applied to one function and not the other would make `--check-specs` pass specs that `loadSpec` then fails on, or vice versa — exactly the kind of drift `spike/run.ts`'s own header comment says this codebase avoids ("one place of truth").
**Fix:** Extract one `parseFrontmatterRaw(specText): Record<string, string>` helper that both `parseFrontmatter` and `checkSpecStructure` call, and have both read `REQUIRED_FRONTMATTER_KEYS` from the single existing constant instead of `parseFrontmatter` re-declaring its own `required` array.

## Info

### IN-01: Pricing constant is a bare magic number with no source/date

**File:** `spike/run.ts:24`
**Issue:** `const COST_PER_MILLION_INPUT_TOKENS = 0.042;` has no comment recording where this number came from or when it was last confirmed against the vendor's price list. Every cost figure in `docs/spike-result.md` depends on it; if the vendor changes pricing, nothing here would catch the drift.
**Fix:**
```ts
// jev-1.13.0 input-token price, $/1M tokens — confirmed at console.typesafe.ai/pricing on 2026-10-01.
const COST_PER_MILLION_INPUT_TOKENS = 0.042;
```

---

_Reviewed: 2026-10-05T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
