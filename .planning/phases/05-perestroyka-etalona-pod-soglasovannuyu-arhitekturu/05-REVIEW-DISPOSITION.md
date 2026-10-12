---
phase: 05
review: 05-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: deferred
    title: "POST /books and POST /loans accept unvalidated bodies, which can later crash GET /books"
  - id: WR-01
    severity: warning
    disposition: open
    title: "SIGTERM handler has no error path if `app.close()` rejects"
  - id: WR-02
    severity: warning
    disposition: deferred
    title: "`STATUS_BY_KIND` has no type binding to `AppError[\"kind\"]`, so a missed status mapping fails silently at runtime"
  - id: IN-01
    severity: info
    disposition: open
    title: "`author` filter is case-sensitive exact match, `search` is case-insensitive substring — inconsistent matching semantics on the same endpoint"
  - id: IN-02
    severity: info
    disposition: open
    title: "Empty-string `sort` is rejected as invalid instead of falling back to the default, unlike empty `author`/`search`"
  - id: IN-03
    severity: info
    disposition: open
    title: "`add()` on both mutation adapters returns the input entity directly instead of round-tripping it through the persistence mapper"
open: 4
total: 6
recorded: 2026-10-12T11:40:20.503Z
---

# Phase 05: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | deferred | Владение решено 2026-10-12: форму проверяет край (dto-request классом), смысл — шаг проверки сценария. Записано в docs/wire-contract.md §5; работа по коду — раздел 13 там же |
| WR-01 | warning | open | - |
| WR-02 | warning | deferred | Решено 2026-10-12: таблица «код → статус» закрывается типом по набору кодов ошибки. Записано в docs/wire-contract.md §2; работа по коду — раздел 13 там же |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
