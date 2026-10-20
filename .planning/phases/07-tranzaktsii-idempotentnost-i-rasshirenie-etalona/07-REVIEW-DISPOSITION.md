---
phase: 07
review: 07-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "A transaction scope stays \"open\" after its block ends, so a later `run` skips the queue and the snapshot, and another block's rollback can erase it"
  - id: WR-02
    severity: warning
    disposition: open
    title: "A rejected `after` effect turns a committed write into a 500 and skips the remaining effects"
  - id: WR-03
    severity: warning
    disposition: open
    title: "`MemoryTable` does not enforce primary-key uniqueness itself; `insert` silently overwrites when no `_pkey` constraint is passed"
  - id: WR-04
    severity: warning
    disposition: open
    title: "The `:withdraw` and `:return` actions accept a JSON array as the body"
  - id: WR-05
    severity: warning
    disposition: open
    title: "Journal order is not reversed for events in the same millisecond; `sortDir=desc` returns them oldest first"
  - id: IN-01
    severity: info
    disposition: open
    title: "The samples in `docs/architecture.md` do not match the code"
  - id: IN-02
    severity: info
    disposition: open
    title: "`currentDueAt` is the only command string field not passed through `normalize`"
  - id: IN-03
    severity: info
    disposition: open
    title: "The race paths are not covered end-to-end, and the queue test does not check data"
  - id: IN-04
    severity: info
    disposition: open
    title: "Which error a client gets on a combined violation depends silently on key order in the declared constraints"
  - id: IN-05
    severity: info
    disposition: open
    title: "`book.module.ts` imports are not in the same order as `loan.module.ts`"
open: 10
total: 10
recorded: 2026-10-20T06:50:44.957Z
---

# Phase 07: Code Review Disposition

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
| IN-05 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
