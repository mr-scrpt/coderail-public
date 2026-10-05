---
phase: 03
review: 03-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: open
    title: "`docs/spike-result.md` claims SVC-6 is retired from the classifier, but `spike/service.md`/`spike/run.ts` still ask it on every run"
  - id: WR-01
    severity: warning
    disposition: open
    title: "`parseArgs` in `spike/run.ts` lets a value-less flag swallow the next flag as its value"
  - id: WR-02
    severity: warning
    disposition: open
    title: "`--files` accepts path-traversal file names into `spike/files/`"
  - id: WR-03
    severity: warning
    disposition: open
    title: "`discoverKinds()` assumes every top-level `.md` file in `spike/` is a kind spec"
  - id: WR-04
    severity: warning
    disposition: open
    title: "Frontmatter parsing is implemented twice and must be hand-kept in sync"
  - id: IN-01
    severity: info
    disposition: open
    title: "Pricing constant is a bare magic number with no source/date"
open: 6
total: 6
recorded: 2026-10-05T12:43:43.122Z
---

# Phase 03: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | open | - |
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| IN-01 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
