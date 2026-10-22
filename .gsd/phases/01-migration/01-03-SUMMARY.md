---
id: S03
parent: M001
milestone: M001
provides:
  - Offline verdict table and per-rule verdicts from saved runs
  - Single source of 0.7/0.3 thresholds
requires:
  - slice: S02
    provides: Five specs, file corpus, expected answers
affects:
  - S04
key_files:
  - spike/verdicts.ts
  - spike/expected.json
  - spike/run.ts
key_decisions: []
patterns_established:
  - (none)
observability_surfaces:
  - none
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-20T07:48:51.817Z
blocker_discovered: false
---

# S03: Tablitsa Verdikty Po Pravilam I Reshenie Cheloveka

**Offline spike/verdicts.ts turns a saved run plus expected.json into a file×rule matrix and per-rule verdicts (разделяет / неясно) with no network calls, proven on already-paid-for data.**

## What Happened

Five tasks delivered the path from a saved run (spike/results/<ts>.json) and the oracle spike/expected.json to a readable matrix and a rule verdict, entirely offline (D-10). spike/verdicts.ts holds the only copy of the 0.7/0.3 thresholds, which run.ts imports for Example mode. It merges several result files by (file, variant) with the later one winning, supports --kind, --variant and --compare (side-by-side format report), and writes matrix-<kind>.md, verdicts.md and checkpoint.md next to the input. Verified on stored runs, including the 2026-10-05T11-59-40 run: verdict lines such as CTL-6 (W=2 caught=2) come out as «разделяет», CTL-5 as «неясно», with VERDICT, VERDICT-STMT and VERDICT-DONT variants. The human-decision step is represented by the checkpoint report. No new API requests were made.

## Verification

Via gsd_exec: `node verdicts.ts results/2026-10-05T11-59-40-352Z.json --kind controller` exited 0 and printed verdict lines for all controller rules offline; `node run.ts --check-specs` returned OK for all five specs (controller 784, dto 349, entity 307, repository 735, service 1010 tokens, limit 1500). All 5 tasks done. Verification regenerated two tracked report files; they were restored from a backup copy. Not run: tsc (not installed in spike/).

## Requirements Advanced

None.

## Requirements Validated

None.

## New Requirements Surfaced

None.

## Requirements Invalidated or Re-scoped

None.

## Operational Readiness

None.

## Deviations

none

## Known Limitations

verdicts.ts overwrites the report files next to its input on every run, including tracked ones. tsc is not installed in spike/, so there is no type check.

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=149:1 -->
