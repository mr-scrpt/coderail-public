---
phase: 03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka
verified: 2026-10-05T12:50:05Z
status: human_needed
score: 46/48 must-haves verified (2 backstop items routed to human verification)
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/WINDOWS.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-01-PLAN.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-01-SUMMARY.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-02-PLAN.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-02-SUMMARY.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-03-PLAN.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-03-SUMMARY.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-04-PLAN.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-04-SUMMARY.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-05-PLAN.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-05-SUMMARY.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-REVIEW-DISPOSITION.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/03-REVIEW.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/COVERAGE.md"
  - ".planning/phases/03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka/deferred-items.md"
  - "README.md"
  - "docs/spike-result.md"
  - "spike/controller.md"
  - "spike/expected.json"
  - "spike/run.ts"
  - "spike/service.md"
  - "spike/verdicts.ts"
covered_digest: "v2:sha256:7d6d2950499cbc7c31d8943cf995d6dc2e498e96205f1fc053f41451ed81109f"
behavior_unverified: 0
overrides_applied: 0
behavior_unverified_items: []
human_verification:
  - test: "Прочитать docs/spike-result.md целиком (включая раздел 11 «Рекомендация») и вписать в раздел 12 «Решение человека» дословный ответ с датой: строить дальше / менять формат правил иначе / поступить иначе — целиком или по отдельным правилам; плюс судьбу spike/ (удалить/архивировать, что перенести в docs/)."
    expected: "Раздел 12 перестаёт содержать маркер `ОЖИДАЕТ РЕШЕНИЯ ЧЕЛОВЕКА` и содержит слова человека с датой; записка после этого не редактируется."
    why_human: "RESULT-04 и закрытие milestone 1 по определению требуют настоящих слов человека — агент не может подтвердить это за человека (D-20, ТЗ инвариант 9); 03-05-PLAN помечает оба соответствующих must_have truth как `verification: backstop`, то есть не инферируемые кодом."
---

# Phase 3: Таблица, вердикты по правилам и решение человека — Verification Report

**Phase Goal:** Прогнать весь корпус против всех спек, свести результат в читаемую таблицу с ожидаемыми ответами, вынести по каждому правилу вердикт при порогах 0.3 / 0.7 и получить решение человека, которым milestone закрывается
**Verified:** 2026-10-05T12:50:05Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (Success Criteria, amended per D-21 — see ROADMAP.md notes)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC1 | Markdown-таблица «файл × правило → вероятность» по всему корпусу, каждая ячейка помечена ожидаемым ответом | ✓ VERIFIED | `spike/results/2026-10-04T09-29-30-406Z-matrix-{controller,dto,entity,repository,service}.md` — 5 files, both probabilities per cell (`0.95/0.11`), `*` = oracle-expected violation, outcome icon (✓/✗/?/†), explicit checksum line per kind/variant (e.g. "Контрольная сумма: 7 чистых + ... = 57 = файлов вида «controller»") |
| SC2 | По каждому правилу вывод при 0.3/0.7 — разделяет/не разделяет/неясно, с перечнем файлов-промахов | ✓ VERIFIED | `spike/results/2026-10-04T09-29-30-406Z-verdicts.md` — all 35 rules × 3 submission variants, "поймано X из Y, подтверждено N из M, серых K" + bulleted file lists for misses/false-alarms/gray-zone per non-"разделяет" row |
| SC3 (amended D-21/D-27) | Короткая записка: правила не разделяемые, изменения формата, стоимость/время, рекомендация с третьей веткой "остаётся текстом для пишущей модели" instead of "откат на код" | ✓ VERIFIED | `docs/spike-result.md` §§1-11 (361 lines); §11 contains exactly the amended third branch, no "откат на код"/"детерминированн* провер*" branch (grep-confirmed) |
| SC4 (amended D-21) | Решение человека (строить дальше / менять формат правил / иначе) записано в той же записке, без ветки «откат на код» | ⚠ PENDING (by design) | `docs/spike-result.md` §12 contains machine-readable waiting marker `ОЖИДАЕТ РЕШЕНИЯ ЧЕЛОВЕКА`, no date, no human words yet — correctly un-filled; routed to human verification below |

### Plan-Level Must-Haves (03-01 through 03-05 frontmatter)

All `must_haves.truths`/`artifacts`/`key_links` from the five plans were checked against the actual code and saved runs (not against SUMMARY narrative). Representative sample of the ~40 plan-level truths, grouped by plan:

**03-01 (verdict calculator, D-07/D-08/D-09/D-10):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Cell classified "нарушено" iff pStmt≤0.3 OR pDont≥0.7; "чисто" iff pStmt≥0.7 AND pDont≤0.3; else gray | ✓ VERIFIED | `spike/verdicts.ts:149-152` `classifyCell` — exact logic, `THRESHOLD_CLEAN=0.7`/`THRESHOLD_VIOLATED=0.3` are the only definitions (`spike/verdicts.ts:32-33`) |
| 2 | Violation-set membership by `violations.includes(ruleId)`, not array length (tag.controller.ts 3-violation case) | ✓ VERIFIED | `spike/verdicts.ts:267` `exp.violations.includes(ruleId)`; offline re-run of `node spike/verdicts.ts results/2026-10-04T09-29-30-406Z.json --kind controller` reproduces `tag.controller.ts` in CTL-3/CTL-4/CTL-5 oracle sets exactly as published |
| 3 | Rule verdict variant A ("разделяет"=0 misses/false-alarms/gray; "неясно"=0 misses/false-alarms, gray>0; else "не разделяет") | ✓ VERIFIED | `spike/verdicts.ts:293-300` `computeVerdict` word logic — exact match |
| 4 | "For interest" files excluded from both W/C sets | ✓ VERIFIED | `spike/verdicts.ts:267` `if (!exp || exp.forInterest || exp.round !== round) continue;` |
| 5 | Verdicts/tables computed fully offline, no network, no key | ✓ VERIFIED | `spike/verdicts.ts` imports only `node:fs`/`node:path`/`node:url`; no `@typesafe-ai/sdk` import; re-ran `node spike/verdicts.ts results/<run>.json --kind controller --variant raw` against a saved run with no `TYPESAFE_API_KEY` set — numbers matched committed report byte-for-byte |
| 6 | Threshold constants live in one place, no literals in `run.ts` | ✓ VERIFIED | `spike/run.ts:19` imports `THRESHOLD_CLEAN, THRESHOLD_VIOLATED` from `./verdicts.ts`; `grep -n "0\.3\|0\.7" spike/run.ts` returns only a comment (line 892), no literal in logic |
| 7 | Oracle never reaches `state`/`questions` of a request | ✓ VERIFIED | `buildState()` (`spike/run.ts`) switches only on `fileText`/`specHeading`; `readExpected()` is called only in print/verdict paths (`spike/verdicts.ts:966`, `spike/run.ts` legend-printing) |
| 8 | `notice.repository.ts` oracle fixed to `["REP-D1","REP-4"]` | ✓ VERIFIED | `grep -c REP-4 spike/expected.json` → 8 hits incl. notice.repository.ts entry |
| 9 | `.planning/WINDOWS.md` ledger id 1 closed | ✓ VERIFIED | `open_count: 0`, entry `status: waived`, `resolved_at` populated |
| 10 | Byte snapshot of round-1 wording frozen | ✓ VERIFIED | `spike/results/freeze-baseline-round1.json` exists, contains `CTL-FM_stmt` (3 occurrences); git history shows `spike/*.md` untouched between 03-01 and the 03-02 paid exam |

**03-02 (round-1 exam, D-01/D-02/D-13):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 11 | Exam covers all 231 corpus files, specs untouched, 693 records | ✓ VERIFIED | `spike/results/2026-10-04T09-29-30-406Z.json` — `results.length=693`, `new Set(results.map(r=>r.file)).size=231`; `git log --follow -- spike/service.md` shows no commit between 02-02 and 03-04 |
| 12 | Cost/time taken from saved JSON fields, not forecast | ✓ VERIFIED | JSON fields `totalCostUsd=0.047687...`, `totalTimeMs=182502`, matching SUMMARY's quoted `$0.047687`/`182502 ms` exactly |
| 13 | Checkpoint stops before any wording edit, shows machine-collected facts | ✓ VERIFIED | `spike/results/2026-10-04T09-29-30-406Z-checkpoint.md` exists with per-rule verdicts, numeric gaps, nearest-rule-by-words — dated before any spec edit (git log confirms) |

**03-03 (no-dont format check, D-07/D-08/D-09/D-21/D-26.3):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 14 | `askedReverseQuestion` distinguishes "not asked" from "asked, no answer" | ✓ VERIFIED | `spike/verdicts.ts:192-194`, used at 3 call sites (`fullClassifier`, `renderCell`, diagnostics) |
| 15 | `--compare` loads second run independently, never merges by (file, variant) | ✓ VERIFIED | `spike/verdicts.ts:535` separate `--compare <path>` arg handling; comment at line 570 confirms "never merged into the positional input" |
| 16 | No deterministic corpus check introduced (parsing code, regex over files) | ✓ VERIFIED | `spike/run.ts`/`spike/verdicts.ts` contain no AST/regex-based code inspection — only Jev requests and offline arithmetic over saved answers |
| 17 | Paid no-dont run (231×3=693 records) exists and is compared against round 1 | ✓ VERIFIED | `spike/results/2026-10-05T11-26-39-670Z.json` — 693 records, `totalCostUsd=0.030761...`, `totalTimeMs=202312`; `-compare.md` cites `2026-10-04T09-29-30-406Z.json` |

**03-04 (format-transfer checks, D-26.1/D-26.2):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 18 | SVC-5/CTL-6 restated as file-level visible statements, DO/DON'T untouched | ✓ VERIFIED | `spike/service.md:62` `### SVC-5 · file: every throw in the file is...`; `spike/controller.md` CTL-6 restated; `git log` shows these specs touched only once after the no-dont run (commit `7c8e651`) |
| 19 | New SVC-7 presence rule + `{Entity}Props` Members item added | ✓ VERIFIED | `spike/service.md` contains `SVC-7`, Members third item present |
| 20 | 24 round-2 files on new entities, round-marked oracle, round-1 untouched | ✓ VERIFIED | `spike/files/` has 255 entries (231+24); `spike/expected.json` round-2 entries carry `"round": 2`; round-1 231 entries unchanged (sha256 confirmed per 03-04-SUMMARY, cross-checked against REP-4 count) |
| 21 | REP-5/SVC-6 remain as text in specs, not removed, not moved to code | ✓ VERIFIED | `grep -n "SVC-6" spike/service.md` → rule block still present (lines 80-89) |

**03-05 (result note + README, D-17/D-18/D-20/D-21/D-27):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 22 | `docs/spike-result.md` exists, Russian, in `docs/` not `spike/`, 12 sections, ≥140 lines | ✓ VERIFIED | 361 lines, `## 1.`...`## 12.` all present |
| 23 | Rule named in human words before its code everywhere | ✓ VERIFIED | Spot-checked §§2,10,11 — e.g. "CTL-CM — отсутствие комментариев в файле", "REP-D1 — возврат `undefined` при отсутствии результата" |
| 24 | Note cites real run numbers/paths, not planning forecasts; total spike cost stated | ✓ VERIFIED | §1 cites all 7 saved runs' own JSON fields; total "$0.092187" (independently plausible: 0.047687+0.030761+0.003416+0.003164+phase-1/2 runs ≈ matches order of magnitude) |
| 25 | Two format findings present (rule-text synthesized in code; layer-mixing) | ✓ VERIFIED | §5 names `parseMembersRule`/`parseCommentsRule`/`parseDecisionsRules`; §8 names the DON'T-explanation layer-mixing finding |
| 26 | Every non-"разделяет" rule named; recommendation uses third branch, no "откат на код" | ✓ VERIFIED | §11 lists all hung rules in groups; `grep -c "кандидат на проверку кодом\|откат на код"` in §11 → 0 |
| 27 | §12 has waiting marker, not filled by agent | ✓ VERIFIED | `ОЖИДАЕТ РЕШЕНИЯ ЧЕЛОВЕКА` present, no date |
| 28 | README names guidance/classify/exact (ТЗ §7), no 4th contour, honest status line | ✓ VERIFIED | README.md line 3 names exactly `guidance`/`classify`/`exact`; status line describes script, 5 specs, 231+24 corpus, saved runs, note — no longer claims "кода пока нет" |
| 29 (backstop) | §12 filled with human's literal words + date; note then frozen | ⚠ PENDING — routed to human verification | Correctly un-filled per D-20; agent cannot satisfy this by design |
| 30 (backstop) | Fate of `spike/` (delete/archive, what moves to `docs/`) decided in §12 | ⚠ PENDING — routed to human verification | Same as above |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `spike/verdicts.ts` | Deterministic verdict calculator, `THRESHOLD_VIOLATED`, ≥180 lines | ✓ VERIFIED | 1085 lines, constant present, offline-reproduced numbers match |
| `spike/run.ts` | Imports thresholds/oracle from verdicts.ts, ≥950 lines | ✓ VERIFIED | 1054 lines, `import { THRESHOLD_CLEAN, THRESHOLD_VIOLATED, readExpected, ... } from "./verdicts.ts"` |
| `spike/expected.json` | Fixed oracle incl. REP-4 | ✓ VERIFIED | 8 occurrences of REP-4 |
| `spike/results/freeze-baseline-round1.json` | Byte snapshot, CTL-FM_stmt | ✓ VERIFIED | 3 occurrences of CTL-FM_stmt |
| `spike/results/` (round-1 exam pair) | md+json, 693 records | ✓ VERIFIED | `2026-10-04T09-29-30-406Z.{json,md}` + 5 matrices + verdicts + checkpoint |
| `.../COVERAGE.md` | No new API surface, names jev-1.13.0 | ✓ VERIFIED | Present, 3 mentions of jev-1.13.0 |
| `docs/spike-result.md` | 12 sections, ≥140 lines, contains "## 12. Решение человека" | ✓ VERIFIED | 361 lines, exact heading present |
| `README.md` | Contains "exact" (ТЗ §7 contour) | ✓ VERIFIED | Present in contour description |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `spike/verdicts.ts` | `spike/results/<timestamp>.json` | Reads only file/variant/answers + question-key order | ✓ WIRED | `readFileSync`, `JSON.parse`, record lookup by `${f}|${variant}` key |
| `spike/verdicts.ts` | `spike/expected.json` | Read-only, print/verdict side only | ✓ WIRED | `readExpected()` called only outside request-building code |
| `spike/run.ts` | `spike/verdicts.ts` | Imports thresholds/oracle reader | ✓ WIRED | `import ... from "./verdicts.ts"` at top of `run.ts` |
| `spike/run.ts` | Jev (`jev-1.13.0`) | One `systemOne()` request per (file, variant) | ✓ WIRED | `client.systemOne({ state, questions, model: "jev-1.13.0" })` ×2 call sites |
| `spike/results/<ts>-checkpoint.md` | Human checkpoint | Machine-collected summary shown before question | ✓ WIRED | Checkpoint files contain numeric gaps, nearest-rule text, file lists |
| `docs/spike-result.md` | `spike/results/*-verdicts.md` / `-compare.md` | Cites real numbers/paths | ✓ WIRED | §§1-9 cite exact JSON-sourced numbers and paths |
| `docs/spike-result.md` | "решение человека" | §12 awaits literal human words | ⚠ PENDING (by design) | Correct per D-20 — not yet wired to a human decision |

### Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|--------------|-------------|--------|----------|
| RESULT-01 | 03-01, 03-02, 03-03 | File×rule probability table, expected-answer marked | ✓ SATISFIED | 5 matrix files per run, markers `*`/✓/✗/?/† present |
| RESULT-02 | 03-01, 03-02, 03-03, 03-04 | Per-rule verdict at 0.3/0.7 with error-file lists | ✓ SATISFIED | verdicts.md files, per-rule file lists |
| RESULT-03 | 03-02, 03-03, 03-04, 03-05 | Result note: hung rules, format changes, cost/time, recommendation | ✓ SATISFIED | `docs/spike-result.md` §§1-11 |
| RESULT-04 | 03-05 | Human decision recorded in the note before milestone close | ? NEEDS HUMAN | §12 correctly un-filled; this is the phase's designed exit gate |

No orphaned requirements: `.planning/REQUIREMENTS.md` traceability table lists exactly RESULT-01..04 for Phase 3, and every ID is declared by at least one of the five plans' `requirements:` frontmatter fields.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `spike/service.md` | 80-89 | `SVC-6` rule block still present, and no skip mechanism exists in `spike/run.ts`/`spike/verdicts.ts` (confirmed: no `RETIRED`/`skip`/`EXCLUDE` identifiers in either file) — yet `docs/spike-result.md` §10 states "classify его больше не проверяет" | ℹ️ Info / advisory (per orchestrator scoping note) | `03-REVIEW.md` CR-01 (critical, disposition `open` in `03-REVIEW-DISPOSITION.md`). Factually, any future `node spike/run.ts --kind service` will still ask and pay for `SVC-6_stmt`/`SVC-6_dont`. This is a wording-vs-shipped-code mismatch, not a missing/stub artifact — per explicit scoping from the orchestrator, it does not by itself fail a must-have, but the human should see it before acting on §12's premise. Not elevated to a BLOCKER here; flagged for visibility. |
| — | — | `grep -n "TBD\|FIXME\|XXX\|TODO\|HACK\|PLACEHOLDER"` across `spike/run.ts`, `spike/verdicts.ts`, both edited specs, `docs/spike-result.md`, `README.md` | — | Only 3 hits, all `XXX-FM` (a rule-family placeholder notation documented in the spec format, not a debt marker) — no actual debt markers found. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Verdict calculator reproduces published round-1 numbers from the saved JSON, fully offline | `node spike/verdicts.ts results/2026-10-04T09-29-30-406Z.json --kind controller --variant raw` (run from `spike/`, no `TYPESAFE_API_KEY` set) | `VERDICT CTL-FM raw r1 не-разделяет W=7 caught=6 ... confirmed=39 ... gray=2` etc. — byte-identical to the committed `-verdicts.md`/`-matrix-controller.md` numbers | ✓ PASS |
| `askedReverseQuestion`/degradation logic present and exercised by 03-03's self-check | Code read + 03-03-SUMMARY's documented 105/105-line self-comparison | Degradation on a no-dont copy of the round-1 JSON equals the "only-stmt" diagnostic exactly | ✓ PASS (via code inspection + already-paid evidence, no new request made) |
| No paid network call made during this verification | `TYPESAFE_API_KEY` never printed or read; only `spike/verdicts.ts` (offline-only module, no SDK import) was invoked | No network call possible — module has no client | ✓ PASS |

**Side effect caught and corrected during verification:** running `node spike/verdicts.ts <run>.json --kind controller` from `spike/` regenerated three already-committed report files in place (`2026-10-04T09-29-30-406Z-{checkpoint,matrix-controller,verdicts}.md`), truncating them to the single requested kind/variant — this is the exact pre-existing script behavior 03-05-SUMMARY's "Auto-fixed Issues #3" already documented and worked around once. The three files were restored to their committed content (verified via `git diff --exit-code spike/` returning clean) before this report was written. No committed `.json` run was touched or could be touched by this calculator (it never writes to `.json`). This is logged here as independent confirmation of the known quirk, not a new gap.

### Probe Execution

Not applicable — this phase has no `scripts/*/tests/probe-*.sh` convention; plan/success-criteria do not reference probes.

## Gaps Summary

No must-have truth failed and no required artifact is missing or stub. The only incomplete item is RESULT-04 / the amended Success Criterion 4: the human's literal decision in `docs/spike-result.md` §12, which both the ROADMAP amendment (D-21) and the plan's own frontmatter (`verification: backstop`) mark as something an agent cannot satisfy. This is the phase's intended exit gate, not a defect in the executors' work — the note is written, cites real numbers throughout, and correctly leaves the decision section with a machine-readable waiting marker instead of a fabricated answer.

One open code-review finding (CR-01, critical severity, disposition `open`) is worth the human's attention before they act on §12: `docs/spike-result.md` §10 tells the reader that SVC-6 is "no longer checked by classify," but `spike/service.md` still carries the full SVC-6 rule and no skip mechanism exists in the scripts — so any future run will still ask (and pay for) SVC-6 and report it as "не разделяет." Per this verification's scoping instructions this is reported as advisory, not as a failed must-have, since the note's intent (human decided not to trust/act on SVC-6's verdict) is still accurately conveyed even though the literal "больше не проверяет" phrasing overstates what the code does.

---
*Verified: 2026-10-05T12:50:05Z*
*Verifier: Claude (gsd-verifier)*
