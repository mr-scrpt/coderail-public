---
phase: 06
review: 06-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: skipped
    title: "`normalize` role can throw, contradicting the contract \"отказать не может\""
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "Page fields are only half-guarded by the criteria schema, and one refusal gets two different answers"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "UUID lookups are case-sensitive; the new normalizer does not canonicalize ids"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "Smoke run does not exercise three of the new normalization paths"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "Root `CLAUDE.md` contradicts itself on manual edits"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Table name `\"books\"` is a duplicated literal across two adapters"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "Type-state of `Pipeline` can be bypassed through public constructors"
  - id: IN-03
    severity: info
    disposition: deferred
    title: "Check-then-act in the loan scenario has no guard in the write"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "The new root rule has no skill, unlike the rule it follows"
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "Client errors outside \"400 / 404\" are reported as 500 INTERNAL"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "The smoke runner can hang, prints PASSED on failures, and under-tests the contract"
open: 0
total: 11
recorded: 2026-10-14T15:28:50.683Z
---

# Phase 06: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | skipped | решение человека 2026-10-18: тип и форму проверяет только край, внутри тип не перепроверяется (GitLab app/models/project.rb:684-690, Nomulus RequestParameters.java:70,92); код не менялся, фраза в docs/architecture.md §6 — quick 261018-j8t |
| WR-02 | warning | fixed | quick 261018-j8t: b4fe262 (merge e22f9d5); readOffsetPage проверяет skip (VALUE_NOT_ALLOWED, поле skip); verified 6/6; smoke 85/85 |
| WR-03 | warning | fixed | quick 261018-j8t: 580c4a5 (merge e22f9d5); normalizeUuid для id книги, id и bookId выдачи; smoke cases 83–84; verified 6/6 |
| WR-04 | warning | fixed | quick 261015-j00: 9d37fcb; padded loan (case 49) и padded ids в пути (cases 81, 82) |
| WR-05 | warning | fixed | quick 261018-kas: CLAUDE.md строка 3 «не генерируется GSD, правится только через /gsd-quick» |
| IN-01 | info | fixed | quick 261015-pts: bb60550, a9ff33c, 4e91d26 (merge 1223882); имя таблицы "books" в одном месте |
| IN-02 | info | fixed | quick 261018-j8t: 075261c (merge e22f9d5); в pipeline.ts экспортируется только Pipeline |
| IN-03 | info | deferred | решение человека 2026-10-18: в фазу 7 вместе с транзакцией и идемпотентностью (уникальность при «проверил → записал»: ключ в записи или транзакция); фазы 7 в ROADMAP ещё нет и вопрос ещё не записан — впереди /gsd-phase и /gsd-capture по слову человека (261018-kas-SUMMARY.md, «Отложенные шаги») |
| IN-04 | info | fixed | quick 261018-kas: скил .claude/skills/strict-gsd, ссылка в CLAUDE.md |
| CR-01 | critical | fixed | quick 261014-cdk: 8b4d794, 4409d24, e1a59a8 (merge 3ed63fa); verified 9/9; smoke 39/39 (not in the current review) |
| WR-06 | warning | fixed | quick 261013-fx1: 0820f8b, a659e07, 9dd1782 (merge 54a5914); smoke 36/36 (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
