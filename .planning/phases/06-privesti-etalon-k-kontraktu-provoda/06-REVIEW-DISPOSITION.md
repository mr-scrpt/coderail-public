---
phase: 06
review: 06-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "Client errors outside \"400 / 404\" are reported as 500 INTERNAL"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Every INTERNAL failure is swallowed without a trace"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "Empty or whitespace numeric query values are silently coerced to 0 (`skip=`, `pageSize=`)"
  - id: WR-03
    severity: warning
    disposition: skipped
    title: "Negative `skip` reaches `slice()` through the use-case boundary (wraps from the end of the set)"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "Reason sets are not enforced by type; `AppError.reason` is a plain `string`"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "Loan application layer imports another module's domain and port, against the written import rule"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "The smoke runner can hang, prints PASSED on failures, and under-tests the contract"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Whitespace-only text passes every check"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "`findActiveByBookId` returns any loan for the book"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "Malformed percent-encoding in the path is described as a malformed \"body\""
  - id: IN-04
    severity: info
    disposition: fixed
    title: "Page-token decoding accepts non-canonical input"
open: 0
total: 11
recorded: 2026-10-12T19:29:49.517Z
---

# Phase 06: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | quick 261014-cdk: 8b4d794, 4409d24, e1a59a8 (merge 3ed63fa); verified 9/9; smoke 39/39 |
| WR-01 | warning | fixed | quick 261014-cdk: 8b4d794, 4409d24, e1a59a8 (merge 3ed63fa); verified 9/9; smoke 39/39 |
| WR-02 | warning | fixed | quick 261014-o13, commits c593be6+a6e7dd8+8b789d7, merge ef8fa8b |
| WR-03 | warning | skipped | human 2026-10-13: not a defect, non-negativity is a form rule and lives at the edge (wire-contract §5); see 06-REVIEW.md decision |
| WR-04 | warning | fixed | quick 261013-gbn: 65e2ba9, 7589e16, 45eb55a, 0ed1463 (merge 7be2a1b); factories only, reason stays string |
| WR-05 | warning | fixed | quick 261014-cz3: ea66fdb, 369369c, 90a4aa9, b764e69 (merge 23499d1); verified 8/8; check:imports 70 files, smoke 39/39; §4 architecture: presence check as third read-port form (owner 2026-10-14) |
| WR-06 | warning | fixed | quick 261013-fx1: 0820f8b, a659e07, 9dd1782 (merge 54a5914); smoke 36/36 |
| IN-01 | info | fixed | quick 261014-k5o (Addendum 2026-10-14: normalization level), commits bc00928+1d87e47, merge 158540b |
| IN-02 | info | fixed | quick 261014-k5o (Addendum 2026-10-14: existsByBookId on LoanPortQuery), commit d9eb6b9, merge 158540b |
| IN-03 | info | fixed | quick 261014-cdk: 8b4d794, 4409d24, e1a59a8 (merge 3ed63fa); verified 9/9; smoke 39/39 |
| IN-04 | info | fixed | quick 261014-k5o, commit 1d87e47, merge 158540b |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
