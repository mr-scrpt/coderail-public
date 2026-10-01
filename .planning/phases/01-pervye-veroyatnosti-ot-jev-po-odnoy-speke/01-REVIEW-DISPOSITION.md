---
phase: 01
review: 01-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: open
    title: "`_dont`-инструкции грамматически разорваны для 6 из 7 правил — ломает собственно измеряемую величину"
  - id: WR-01
    severity: warning
    disposition: open
    title: "при ошибке API посреди многофайлового прогона все уже оплаченные результаты теряются"
  - id: WR-02
    severity: warning
    disposition: open
    title: "редакция ошибки от утечки ключа покрывает только `APIConnectionError`, не остальные ветки"
  - id: IN-01
    severity: info
    disposition: open
    title: "поле `quantifier` парсится и прокидывается, но нигде не используется"
  - id: IN-02
    severity: info
    disposition: open
    title: "`readExpected()` — единственный путь без контролируемой ошибки"
  - id: IN-03
    severity: info
    disposition: open
    title: "`spike/package.json` не фиксирует требование Node ≥ 22"
  - id: IN-04
    severity: info
    disposition: open
    title: "синтезированная статья-утверждение CTL-FM не дословна из спеки, хотя комментарий обещает обратное"
open: 7
total: 7
recorded: 2026-10-01T15:33:26.470Z
---

# Phase 01: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | open | - |
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
