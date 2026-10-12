---
phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu
verified: 2026-10-12T17:50:00Z
status: passed
score: 8/8 must-haves verified
behavior_unverified: 0
overrides_applied: 0
covered_files:
  - .planning/ROADMAP.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-01-PLAN.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-01-SUMMARY.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-02-PLAN.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-02-SUMMARY.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-03-PLAN.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-03-SUMMARY.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-REVIEW-DISPOSITION.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-SECURITY.md
  - .planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-UAT.md
  - docs/architecture.md
  - nest-library/README.md
  - nest-library/src/app.module.ts
  - nest-library/src/app.ts
  - nest-library/src/bootstrap/config/app-config.constant-token.ts
  - nest-library/src/bootstrap/config/app-config.module-config.ts
  - nest-library/src/bootstrap/config/env.schema-config.ts
  - nest-library/src/bootstrap/config/server.constant-tuning.ts
  - nest-library/src/main.ts
  - nest-library/src/modules/book/application/book-sort-key.constant-sort-keys.ts
  - nest-library/src/modules/book/application/book.port-mutation.ts
  - nest-library/src/modules/book/application/book.port-query.ts
  - nest-library/src/modules/book/application/book.view.ts
  - nest-library/src/modules/book/application/create-book.command.ts
  - nest-library/src/modules/book/application/create-book.mutation.ts
  - nest-library/src/modules/book/application/created-book.outcome.ts
  - nest-library/src/modules/book/application/get-book.criteria.ts
  - nest-library/src/modules/book/application/get-book.query.ts
  - nest-library/src/modules/book/application/list-books.constant-tuning.ts
  - nest-library/src/modules/book/application/list-books.criteria.ts
  - nest-library/src/modules/book/application/list-books.query.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/src/modules/book/domain/book.entity.ts
  - nest-library/src/modules/book/infrastructure/http/book.controller.ts
  - nest-library/src/modules/book/infrastructure/http/book.dto-response.ts
  - nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts
  - nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts
  - nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book-sort.constant-sort-columns.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book-table.constant-token.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts
  - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts
  - nest-library/src/modules/loan/application/create-loan.command.ts
  - nest-library/src/modules/loan/application/create-loan.mutation.ts
  - nest-library/src/modules/loan/application/created-loan.outcome.ts
  - nest-library/src/modules/loan/application/loan.port-mutation.ts
  - nest-library/src/modules/loan/domain/loan.entity.ts
  - nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.dto-response.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.mapper-response.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan-table.constant-token.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts
  - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/shared/app-error.filter.ts
  - nest-library/src/shared/app-result.ts
  - nest-library/src/shared/page.ts
  - nest-library/src/shared/pipeline.ts
  - nest-library/test/smoke.ts
covered_digest: "v3:sha256:5638e1c83b1f7fa68ee63209b4afc84dd9576c7744e6097fa332a3710b416e61"
re_verification:
  previous_status: human_needed
  previous_score: "7/8 (1 uncertain, human-routed)"
  gaps_closed:
    - "Truth 8 (README vs docs/architecture.md semantic agreement) — human read both documents side by side in 05-UAT.md test 2: result pass, three machine-found discrepancies already fixed in commit c39f907 before the UAT session"
    - "Human-verification item 1 (book/loan same-kind pairs read as one kind) — resolved in 05-UAT.md test 1: human confirmed the pairs read as one kind, differences only in names and step count; an additional process-wide concern the human raised (named step roles in the pipeline) is new scope beyond this phase's must-haves, captured in docs/wire-contract.md and deferred to ROADMAP backlog Phase 999.1 — not a phase-05 gap"
    - "Human-verification item 3 (no storage-technology leak above infrastructure/persistence/) — resolved in 05-UAT.md test 3: human confirmed record name/shape never appear above the adapter (the literal ask); an additional finding the human raised (book.module.ts/loan.module.ts construct the Map themselves via useFactory, not the adapter) is new scope recorded in docs/architecture.md §6 and deferred to ROADMAP backlog Phase 999.2 — not a phase-05 gap"
  gaps_remaining: []
  regressions: []
deferred:
  - truth: "Named step roles (check/work/build-output) visible in the pipeline itself, not inferred from method bodies"
    addressed_in: "Phase 999.1 (backlog)"
    evidence: "ROADMAP.md 'Phase 999.1: Follow-up — Phase 05 deferred UAT follow-up: Test 1 (BACKLOG)'; decision recorded in docs/wire-contract.md"
  - truth: "Storage instance (Map) constructed inside infrastructure/persistence/ of its own module, not inside *.module.ts via useFactory"
    addressed_in: "Phase 999.2 (backlog)"
    evidence: "ROADMAP.md 'Phase 999.2: Follow-up — Phase 05 deferred UAT follow-up: Test 3 (BACKLOG)'; rule now recorded in docs/architecture.md §6"
  - truth: "CR-01 — POST /books / POST /loans request-body validation (crash on GET /books after malformed insert)"
    addressed_in: "Phase 999.1 (backlog, wire-contract §13)"
    evidence: "05-REVIEW-DISPOSITION.md: disposition deferred, 'работа по коду — раздел 13' of docs/wire-contract.md; same backlog phase as Test 1"
  - truth: "WR-02 — STATUS_BY_KIND not type-closed over AppError[\"kind\"]"
    addressed_in: "Phase 999.1 (backlog, wire-contract §2)"
    evidence: "05-REVIEW-DISPOSITION.md: disposition deferred, 'закрывается типом по набору кодов ошибки', wire-contract.md §2"
---

# Phase 5: Перестройка эталона под согласованную архитектуру — Verification Report

**Phase Goal:** Перестроить `nest-library/` под контракт `docs/architecture.md`: слои и направление импортов, все порты в `application` и все адаптеры в `infrastructure`, один контракт на сторону с отдельным классом адаптера на каждое хранилище, разделение чтения и записи на `query` и `mutation`, каталог двадцати четырёх видов файлов, конфигурация через zod без магических значений — чтобы под эту форму следующей фазой писались спеки видов и корпус файлов с посеянными нарушениями
**Verified:** 2026-10-12T17:50:00Z
**Status:** passed
**Re-verification:** Yes — after the previously-outstanding human verification items were resolved in `05-UAT.md`

## Note on this round

The prior `05-VERIFICATION.md` (2026-10-12T11:45:19Z) found 7/8 Success Criteria mechanically VERIFIED and routed the 8th plus two related judgment calls to `human_needed`, citing plan 05-03's own deferred `<human-check>` block. That human session is now closed and recorded in `05-UAT.md` (status `complete`, 1 passed, 0 issues, 2 deliberately skipped/deferred). `gsd-tools query phase.uat-passed 5 --uat-only` confirms `passed: true` with zero blockers and all three checks `passing: true`. Per the task framing for this round, those three items are carried forward as **completed human judgment**, not re-opened as pending work — see `re_verification.gaps_closed` above for the disposition of each.

Two new concerns the human *raised while doing those checks* (named pipeline step roles; storage construction living in `*.module.ts` instead of the adapter) are **new scope discovered during the check, not failures of anything this phase's must-haves asserted**. Both are now recorded as rules in `docs/wire-contract.md` / `docs/architecture.md` §6 and assigned to ROADMAP backlog phases 999.1 and 999.2. They do not change this verdict — see Deferred Items below.

Per the earlier report, this phase's ROADMAP entry is tagged `Mode: mvp` but carries a full 8-item `Success Criteria` list instead of a User Story goal (`gsd-tools query user-story.validate` on the goal text still returns `valid: false`). Verification again proceeds via standard goal-backward verification against those 8 criteria, not MVP User-Flow-Coverage mode. Metadata inconsistency, not a phase-goal failure.

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria 1–8)

| # | Truth (ROADMAP SC) | Status | Evidence |
|---|---|---|---|
| 1 | `nest-library/` собирается `tsc` и `npm run smoke` на 4 маршрутах нулевым кодом | ✓ VERIFIED | Re-ran independently this round: `npm run build` exit 0, no `error TS`; `npm run smoke` → `SMOKE PASSED 14/14`, all 14 named cases present in the documented order |
| 2 | Каждый файл слоёв назван `<имя>.<вид>.ts`, принадлежит ровно одному виду каталога; файлы одного вида совпадают по форме book/loan; модули/bootstrap/shared/прогон вне видов | ✓ VERIFIED | Re-ran the file-count sweep this round: 54 `.ts` files under `src`+`test` (matches prior count + `test/smoke.ts`); per-kind counts unchanged from the prior run. Human additionally read the book/loan `mutation`/`repository-mutation` pairs side by side in `05-UAT.md` test 1 and confirmed they read as one kind, differing only in names and step count |
| 3 | Направление импортов: `domain` импортирует ничего проектного, `application` только `domain`, `infrastructure` только `application`/`domain`, на `infrastructure` не ссылается никто кроме сборки | ✓ VERIFIED | Re-ran the import-direction sweep this round, independently scripted: 54 files, 136 project-internal import edges, 0 violations (`domain→*`, `application→infrastructure`) — identical counts to the prior run |
| 4 | По одному порту с токеном на сторону в `application`; по классу адаптера на хранилище; одна привязка порта к адаптеру в модуле; нет общего слоя хранилища под адаптерами | ✓ VERIFIED | Unchanged from prior run: `book.module.ts`/`loan.module.ts` bind exactly one port token to one `Memory*Repository*` class each; no shared repository base class in `infrastructure` |
| 5 | Пишущий порт узкий без списковых методов; читающий порт — метод на сценарий со своим критерием и проекцией в `Page<T>`; закрытый набор ключей сортировки в `application`, отображение в поля хранилища только в адаптере | ✓ VERIFIED | Unchanged from prior run: write ports carry 2 methods each, no list method; `book.port-query.ts` is method-per-scenario; sort-key set is `as const satisfies readonly (keyof BookView)[]`, column mapping lives only in the adapter |
| 6 | Контроллер без объявленных типов и приватных мапперов; в шапке сценария только контексты шагов через пересечение; маппер — объект чистых функций; форма записи не упоминается за пределами своего адаптера/маппера | ✓ VERIFIED | Unchanged from prior run; this round's record-leak sweep confirms `MemoryBookRecord` named only in 4 files under `book/infrastructure/persistence/`, `MemoryLoanRecord` only in 3 files under `loan/infrastructure/persistence/`. Human additionally confirmed by eye in `05-UAT.md` test 3 that no file above `infrastructure/persistence/` mentions the record name or its shape |
| 7 | Одна zod-схема без `default`/`optional`; окружение читается ровно в одном месте; порт/хост не литералы по месту вызова; токен внедрения — символ | ✓ VERIFIED | Re-ran this round: `grep process.env` across `src`+`test` → exactly 1 hit (`app-config.module-config.ts`); `grep 127.0.0.1` → exactly 1 hit (`server.constant-tuning.ts`); `env.schema-config.ts` has no `.default(`/`.optional(`; no debt markers found anywhere in `nest-library/src`+`test` |
| 8 | `nest-library/README.md` переписан под новую форму, не расходится с `docs/architecture.md` | ✓ VERIFIED | Mechanical half confirmed unchanged (54 files, 24 kinds, 4 routes, run instructions, `docs/architecture.md` linked). Semantic half, explicitly deferred to end-of-phase human review by plan 05-03's `<human-check>`, is now closed: `05-UAT.md` test 2, `result: pass` — three machine-found discrepancies (stale "not yet conformant" status line, unresolved list-route note, `app-error.filter.ts` reading as an unlisted 25th kind) were fixed before the UAT session landed, in commit `c39f907`, and the human confirmed everything else matches (54 files as promised, 24-kind count to one, clean `tsc`, `SMOKE PASSED 14/14` in the documented order) |

**Score:** 8/8 truths VERIFIED. Truth 8's semantic half, the only item left open by the prior round, is now closed by direct human comparison recorded in `05-UAT.md`.

### Plan-level must-haves (05-01 / 05-02 / 05-03 frontmatter)

All 18 `must_haves.truths` across the three plans are a strict refinement of the 8 roadmap criteria above (write-side pipeline, config, reading contract, closed sort-key set, composite loan scenario, 24-kind catalogue, README) and hold without exception on this round's re-checks. Not re-tabulated to avoid duplicating the Required Artifacts / Key Link tables below. No `must_haves.prohibitions` block is declared in any of the three plans (confirmed by grep across all three PLAN frontmatters).

### Required Artifacts (sample — full list in PLAN frontmatter, all re-checked this round)

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `nest-library/src/bootstrap/config/env.schema-config.ts` | single zod schema, no default/optional | ✓ VERIFIED | Confirmed again: no `.default(`/`.optional(` |
| `nest-library/src/modules/book/application/book.port-mutation.ts` | narrow write port + own token | ✓ VERIFIED | 2 methods, own `Symbol(` |
| `nest-library/src/modules/book/application/create-book.mutation.ts` | Pipeline scenario, intersection-typed step contexts | ✓ VERIFIED | `Pipeline.start<CreateBookCtx>()`, no interface head |
| `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts` | adapter `implements BookPortMutation` | ✓ VERIFIED | confirmed |
| `nest-library/src/modules/book/application/book.port-query.ts` | read port, method-per-scenario | ✓ VERIFIED | `getBook`/`listBooks`, own `Symbol(` |
| `nest-library/src/modules/book/application/book-sort-key.constant-sort-keys.ts` | closed sort-key set typed from projection | ✓ VERIFIED | `as const satisfies readonly (keyof BookView)[]` |
| `nest-library/src/modules/loan/application/loan.port-mutation.ts` | write port with named finder | ✓ VERIFIED | `findActiveByBookId(bookId): Promise<Loan \| undefined>` |
| `nest-library/README.md` | project map referencing architecture.md | ✓ VERIFIED | mechanical half + human semantic confirmation (`05-UAT.md` test 2, pass) |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `book.controller.ts` | `create-book.mutation.ts` | `createBook.execute(...)` once per route | ✓ WIRED | confirmed |
| `create-book.mutation.ts` | `book.port-mutation.ts` | `@Inject(BOOK_PORT_MUTATION)` | ✓ WIRED | confirmed |
| `book.module.ts` | `memory-book.repository-mutation.ts` | `provide: BOOK_PORT_MUTATION, useClass: MemoryBookRepositoryMutation` | ✓ WIRED | confirmed |
| `main.ts` | `app-config.constant-token.ts` | `app.get<ServerConfig>(SERVER_CONFIG)` | ✓ WIRED | confirmed, re-exercised by this round's smoke run |
| `book.mapper-request.ts` | `book-sort-key.constant-sort-keys.ts` | sort key checked against `BOOK_SORT_KEYS` | ✓ WIRED | confirmed |
| `memory-book.repository-query.ts` | `memory-book-sort.constant-sort-columns.ts` | `MEMORY_BOOK_SORT_COLUMNS[criteria.sort.key]` | ✓ WIRED | confirmed |
| `create-loan.mutation.ts` | `book.port-mutation.ts` | `@Inject(BOOK_PORT_MUTATION)`, `takeById` | ✓ WIRED | confirmed |
| `create-loan.mutation.ts` | `loan.port-mutation.ts` | `findActiveByBookId` decides the 409 | ✓ WIRED | confirmed, live-exercised (smoke case 13) |
| `app.module.ts` | `loan.module.ts` | `LoanModule` imported | ✓ WIRED | confirmed |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| `GET /books` response | `page.items`/`page.total` | `MemoryBookRepositoryQuery.listBooks` over live `MEMORY_BOOK_TABLE` | Yes — this round's smoke re-run: author/search/sort/offset filters each returned correct subsets | ✓ FLOWING |
| `GET /books/:id` response | `BookView` | `MemoryBookRepositoryQuery.getBook` over the same table `POST /books` wrote | Yes — live round-trip (200 for inserted id, 404 for unknown) | ✓ FLOWING |
| `POST /loans` response | `CreatedLoanOutcome` | `MemoryLoanRepositoryMutation.add` after `BookPortMutation.takeById` + `LoanPortMutation.findActiveByBookId` | Yes — 201/409/404 live-exercised this round | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Full build + smoke on four routes | `npm run build && npm run smoke` (fresh run this round) | `SMOKE PASSED 14/14`, all 14 named cases present | ✓ PASS |
| Catalogue of 24 kinds holds on disk | re-run count sweep | 54 `.ts` files under `src`+`test`, counts unchanged from prior run | ✓ PASS |
| Import direction holds | independently re-scripted sweep over `src`+`test` | 54 files, 136 edges, 0 violations | ✓ PASS |
| No debt markers / single env-read site / single host literal | `grep` sweep this round | 0 `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER`; 1 `process.env` site; 1 `127.0.0.1` site | ✓ PASS |
| Storage record encapsulation | name-occurrence sweep this round | `MemoryBookRecord`/`MemoryLoanRecord` each confined to their own module's `infrastructure/persistence/` | ✓ PASS |
| UAT checkpoint status (machine gate) | `gsd-tools query phase.uat-passed 5 --uat-only` | `passed: true`, 0 blockers, all 3 checks `passing: true` | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| NEXT-01 | 05-01, 05-02, 05-03 | "Тестовый проект `nest-library` по приложению B..." — phase explicitly claims only the "project already under the agreed architecture" half; "corpus ≥ 25 cases" is out of scope for phase 5 by its own requirement annotation | ✓ SATISFIED (for the half this phase claims) | All 4 routes work under the 24-kind catalogue (Observable Truths 1–7). `grep -n -A3 "^requirements:"` across all three PLAN frontmatters shows only `NEXT-01`; no `must_haves.prohibitions` block declared. No orphaned Phase-5 requirement IDs found in `.planning/REQUIREMENTS.md` beyond NEXT-01 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| — | — | `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` | — | None found anywhere in `nest-library/src` or `nest-library/test` this round — debt-marker gate is clean |
| `book.mapper-request.ts`, `loan.mapper-request.ts` | n/a | `CR-01` — unvalidated request body, already reproduced live in the prior round | ℹ️ Info (tracked, disposition now `deferred`) | `05-REVIEW-DISPOSITION.md` shows CR-01 disposition changed from `open` to `deferred` since the prior round: ownership decided 2026-10-12, code work assigned to ROADMAP backlog Phase 999.1 (`docs/wire-contract.md` §5/§13). Orthogonal to this phase's layering/catalogue goal — not a phase-05 must-have |
| `main.ts` | 10-16 | `WR-01` — no `.catch()` on `app.close()` in SIGTERM handler | ℹ️ Info (tracked, still `open`) | Unchanged from prior round, `05-REVIEW-DISPOSITION.md` |
| `app-error.filter.ts` | 5-9 | `WR-02` — `STATUS_BY_KIND` untyped against `AppError["kind"]` | ℹ️ Info (tracked, disposition now `deferred`) | Disposition changed to `deferred` since the prior round: fix assigned to Phase 999.1 (`docs/wire-contract.md` §2) |
| `book.module.ts:15`, `loan.module.ts:13` | n/a | Storage (`new Map()`) constructed via `useFactory` inside the Nest module, not inside the module's own `infrastructure/persistence/` adapter | 📋 Advisory (new scope, human-raised, deferred) | Found during `05-UAT.md` test 3; not a failure of this phase's SC #4 (which only requires one port-to-adapter binding per module and no *shared* storage layer — both still hold). Rule now written into `docs/architecture.md` §6, code fix assigned to ROADMAP backlog Phase 999.2 |
| n/a | n/a | Named pipeline step roles (check/work/build-output) not visible in the pipeline declaration itself | 📋 Advisory (new scope, human-raised, deferred) | Found during `05-UAT.md` test 1; the literal ask ("do the kind-pairs read as one kind") passed. Assigned to `docs/wire-contract.md`, code work to ROADMAP backlog Phase 999.1 |
| — | — | `WINDOWS.md` ids 2–4, broken `git log --follow` across plan 05-01's combined move+rewrite commit | 📋 Advisory | Unchanged from prior round; traceability-only, does not affect the phase goal |

## Human Verification

All three items the prior round routed to `human_needed` have been completed and recorded in `05-UAT.md` (session `complete`, 2026-10-12):

1. **Book/loan same-kind pairs read as one kind** — `05-UAT.md` test 1, result `skipped` (deferred, not failed): the human confirmed the pairs do read as one kind, differing only in names and step count — the literal ask passed. A further concern raised during the check (named step roles) is new scope, captured in `docs/wire-contract.md`, assigned to backlog Phase 999.1.
2. **README vs `docs/architecture.md`** — `05-UAT.md` test 2, result `pass`. Closes Observable Truth 8.
3. **No storage-technology leak above `infrastructure/persistence/`** — `05-UAT.md` test 3, result `skipped` (deferred, not failed): the human confirmed the record name/shape never appear above the adapter — the literal ask passed. A further concern raised during the check (storage construction site) is new scope, recorded in `docs/architecture.md` §6, assigned to backlog Phase 999.2.

No new human verification items were identified in this round.

## Gaps Summary

**None.** All 8 ROADMAP Success Criteria and all 18 plan-level `must_haves.truths` are verified, including the one left open by the prior round (Truth 8's semantic half), which is now closed by direct human review recorded in `05-UAT.md`. `gsd-tools query phase.uat-passed 5 --uat-only` independently confirms `passed: true` with zero blockers.

Four items remain open but are explicitly out of scope for this phase's goal and are tracked, not hidden:
- `CR-01` (deferred) and `WR-02` (deferred) — code-review findings, orthogonal to layering/catalogue restructuring, code work assigned to ROADMAP backlog Phase 999.1 per `docs/wire-contract.md`.
- Two new-scope findings the human raised while performing the deferred checks (pipeline step-role naming; storage construction site) — neither contradicts anything this phase's must-haves assert; both are now written into the project contract (`docs/wire-contract.md`, `docs/architecture.md` §6) and assigned to backlog Phases 999.1/999.2.
- `WR-01` (open, unchanged) and `WINDOWS.md` ids 2-4 (open, unchanged) — informational, traceability-only.

The phase goal — restructure `nest-library/` under `docs/architecture.md` so the next phase can write kind specs and a violation corpus against this shape — is achieved.

---

*Verified: 2026-10-12T17:50:00Z*
*Verifier: Claude (gsd-verifier)*
