---
phase: 06
review: 06-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "`normalize` role can throw, contradicting the contract \"отказать не может\""
  - id: WR-02
    severity: warning
    disposition: open
    title: "Page fields are only half-guarded by the criteria schema, and one refusal gets two different answers"
  - id: WR-03
    severity: warning
    disposition: open
    title: "UUID lookups are case-sensitive; the new normalizer does not canonicalize ids"
  - id: WR-04
    severity: warning
    disposition: open
    title: "Smoke run does not exercise three of the new normalization paths"
  - id: WR-05
    severity: warning
    disposition: open
    title: "Root `CLAUDE.md` contradicts itself on manual edits"
  - id: IN-01
    severity: info
    disposition: open
    title: "Table name `\"books\"` is a duplicated literal across two adapters"
  - id: IN-02
    severity: info
    disposition: open
    title: "Type-state of `Pipeline` can be bypassed through public constructors"
  - id: IN-03
    severity: info
    disposition: open
    title: "Check-then-act in the loan scenario has no guard in the write"
  - id: IN-04
    severity: info
    disposition: open
    title: "The new root rule has no skill, unlike the rule it follows"
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "Client errors outside \"400 / 404\" are reported as 500 INTERNAL"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "The smoke runner can hang, prints PASSED on failures, and under-tests the contract"
open: 9
total: 11
recorded: 2026-10-14T15:28:50.683Z
---

# Phase 06: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| CR-01 | critical | fixed | quick 261014-cdk: 8b4d794, 4409d24, e1a59a8 (merge 3ed63fa); verified 9/9; smoke 39/39 (not in the current review) |
| WR-06 | warning | fixed | quick 261013-fx1: 0820f8b, a659e07, 9dd1782 (merge 54a5914); smoke 36/36 (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
