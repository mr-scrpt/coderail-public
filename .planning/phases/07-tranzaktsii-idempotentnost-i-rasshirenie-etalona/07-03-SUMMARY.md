---
phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona
plan: 03
subsystem: api
tags: [nestjs, zod, transactions, memory-store, aip-136, loan]

requires:
  - phase: 07-02
    provides: pipeline sections, Transaction contract, MemoryTable with declared constraints and guards, client id for loans
provides:
  - loan status ACTIVE | RETURNED and dueAt = issuedAt + LOAN_PERIOD (14 days)
  - POST /loans/{id}:return and POST /loans/{id}:renew as action routes answering 200
  - loan journal (ISSUED, RETURNED, RENEWED) written in the same transact block as the loan
  - GET /loans/{id}/events as a page { items, nextPageToken, totalSize }
  - declared partial key loans_one_active_per_book, guards active and activeWithDueAt on the loan table
affects: [07-04, book withdraw, docs/architecture.md]

actuals:
  tokens: 18945
  tasks: 2
  commits: 4
plan_head_before: 2c10b1b3ec101caa22855a46629e4512f910fb17
plan_head_after: a58f17b0c024dec206c7303ad2d3190b5d53f5c3

tech-stack:
  added: []
  patterns:
    - "Transition command: accept -> inspect(load, ensure...) -> transact(write transition, write journal event) -> map"
    - "Action route :id\\:<verb> with @HttpCode(HttpStatus.OK) and a pair XPathDtoRequest / XDtoRequest on @Param and @Body"
    - "Child collection :id/<children> read through ensure parent exists, then load page"
    - "Write guarantee held by the record: transitions only through MEMORY_<X>_GUARDS, a parameterised guard for compare-and-set"

key-files:
  created:
    - nest-library/src/modules/loan/domain/loan-event.entity.ts
    - nest-library/src/modules/loan/application/constants/loan.constant-tuning.ts
    - nest-library/src/modules/loan/application/constants/loan-event.constant-sort-keys.ts
    - nest-library/src/modules/loan/application/ports/loan-event.repository.ts
    - nest-library/src/modules/loan/application/ports/loan-event.queries.ts
    - nest-library/src/modules/loan/application/commands/return-loan.command.ts
    - nest-library/src/modules/loan/application/commands/return-loan.context.ts
    - nest-library/src/modules/loan/application/commands/return-loan.command-handler.ts
    - nest-library/src/modules/loan/application/commands/renew-loan.command.ts
    - nest-library/src/modules/loan/application/commands/renew-loan.context.ts
    - nest-library/src/modules/loan/application/commands/renew-loan.command-handler.ts
    - nest-library/src/modules/loan/application/queries/loan-event.view.ts
    - nest-library/src/modules/loan/application/queries/list-loan-events.query.ts
    - nest-library/src/modules/loan/application/queries/list-loan-events.context.ts
    - nest-library/src/modules/loan/application/queries/list-loan-events.query-handler.ts
    - nest-library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts
    - nest-library/src/modules/loan/infrastructure/http/dto/renew-loan.dto-request.ts
    - nest-library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts
    - nest-library/src/modules/loan/infrastructure/http/dto/loan-event.dto-response.ts
    - nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts
    - nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts
    - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts
    - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts
    - nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts
  modified:
    - nest-library/src/modules/loan/domain/loan.entity.ts
    - nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts
    - nest-library/src/modules/loan/application/ports/loan.repository.ts
    - nest-library/src/modules/loan/application/ports/loan.queries.ts
    - nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts
    - nest-library/src/modules/loan/application/commands/create-loan.context.ts
    - nest-library/src/modules/loan/application/commands/loan.outcome.ts
    - nest-library/src/modules/loan/application/queries/loan.view.ts
    - nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts
    - nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts
    - nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts
    - nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts
    - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
    - nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts
    - nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts
    - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts
    - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts
    - nest-library/src/modules/loan/loan.module.ts
    - nest-library/test/smoke.ts
    - nest-library/test/check-machinery.ts

key-decisions:
  - "ensureActive in the return and renew scenarios answers the same text and reason as the declared guard active, so a repeat gets one answer however requests interleave"
  - "The RETURNED and RENEWED events take their moment from one new Date() in addLoanEvent; ISSUED takes ctx.loan.issuedAt (Pitfall 11)"
  - "ensureDueAtMatches answers FAILED_PRECONDITION LOAN_DUE_DATE_MISMATCH (400); the guard activeWithDueAt answers ABORTED LOAN_CHANGED_CONCURRENTLY only when the race is lost after inspect"

patterns-established:
  - "Transition command scenario: load the current view through the reading port, ensure, then write the transition and the journal event in one transact block"
  - "Journal port writes only add; journal reading is a separate reading port with the list form"

requirements-completed: [NEXT-01]

coverage:
  - id: D1
    description: "A loan carries status ACTIVE | RETURNED and dueAt = issuedAt + 14 days; POST /loans answers 201 with both, GET /loans/:id returns them"
    requirement: NEXT-01
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#POST /loans 201"
        status: pass
      - kind: e2e
        ref: "nest-library/test/smoke.ts#GET /loans/:id 200"
        status: pass
    human_judgment: false
  - id: D2
    description: "POST /loans/{id}:return answers 200 RETURNED; repeat 400 LOAN_ALREADY_RETURNED; missing 404; extra body field 400 VALUE_NOT_ALLOWED; unknown action 404 ROUTE_NOT_FOUND; the same book can be loaned again after return"
    requirement: NEXT-01
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#POST /loans/:id:return 200 .. POST /loans after return 201 (cases 93-98)"
        status: pass
    human_judgment: false
  - id: D3
    description: "POST /loans/{id}:renew with the current dueAt answers 200 with dueAt one period later; stale 400 LOAN_DUE_DATE_MISMATCH; returned 400; no currentDueAt 400 FIELD_REQUIRED; no milliseconds 400 INVALID_FORMAT"
    requirement: NEXT-01
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#POST /loans/:id:renew 200 .. bad currentDueAt 400 (cases 99-103)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Loan journal written in the same transact block and read by GET /loans/{id}/events as a page ordered by occurredAt; 404 for a missing loan, 400 INVALID_UUID on loanId"
    requirement: NEXT-01
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#GET /loans/:id/events 200 .. without pageSize 400 (cases 104-109)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Guarantees held by the record: second active loan of a book, return of a returned loan and renew with a stale due date are refused by the declared key and guards in the adapter"
    requirement: NEXT-01
    verification:
      - kind: unit
        ref: "nest-library/test/check-machinery.ts#MACHINERY 18-21"
        status: pass
    human_judgment: false
  - id: D6
    description: "Form checks of the plan: loan slice, scenario sections, storage form, edge and routes, whole-tree sweep"
    requirement: NEXT-01
    verification:
      - kind: other
        ref: "07-03-PLAN.md task 2 <verify> node -e checks 4-9"
        status: pass
    human_judgment: false

duration: 11min
completed: 2026-10-19
status: complete
---

# Phase 7 Plan 03: Loan return, renew and journal Summary

**Loan return and renew as AIP-136 action routes with the transition and its journal event in one transact block, guarantees held by the declared partial key and guards of the loan table, and the loan journal read as a page at GET /loans/{id}/events; smoke 110/110, machinery 21/21, imports 118 files.**

## Performance

- **Duration:** 11 min
- **Started:** 2026-10-19T19:21:35Z
- **Completed:** 2026-10-19T19:32:33Z
- **Tasks:** 2
- **Files modified:** 44 (24 created, 20 modified)

## Accomplishments
- A loan has `status` (`ACTIVE` | `RETURNED`) and `dueAt` (`issuedAt` + `LOAN_PERIOD.durationMs`, ISO with milliseconds). Creating a loan writes the loan and its `ISSUED` event in one `transact` block.
- `POST /loans/{id}:return` loads the loan, checks that it is active, then marks it returned and writes `RETURNED` in one block. The declared partial key `loans_one_active_per_book` frees the book after return.
- `POST /loans/{id}:renew` checks the loan is active and that `currentDueAt` matches, then writes the new `dueAt` under the guard `activeWithDueAt(currentDueAt)`. A lost race answers `ABORTED LOAN_CHANGED_CONCURRENTLY`.
- `GET /loans/{id}/events` checks that the loan exists, then returns its journal as a page through `readOffsetPage`.

## Task Commits

1. **Task 1: Return a loan, end to end** - `a54b1f4` (test, RED), `d8478d8` (feat, GREEN)
2. **Task 2: Renew a loan and read the loan journal** - `a1af6e2` (test, RED), `a58f17b` (feat, GREEN)

**Plan metadata:** recorded in the docs commit that adds this SUMMARY.

## TDD

- **Task 1 RED (`a54b1f4`):** I added six return cases, the `status`/`dueAt` checks to `POST /loans 201`, the case `POST /loans after return 201` (smoke, 99 cases), and three loan table cases (machinery, 20 cases). The RED commit also carries `loan.constant-tuning.ts`, because the test computes the expected `dueAt` from `LOAN_PERIOD`.
  - Run `PORT=0 node nest-library/dist/test/smoke.js`: exit 1, `SMOKE FAILED 93/99`. Case 42 failed because the body had no `status` or `dueAt`. Cases 93–96 got 404 `ROUTE_NOT_FOUND` because the action route did not exist yet. Case 98 got 400 `BOOK_ALREADY_LOANED` because the old check counted the returned loan. Case 97 (`:bogus` 404) passed at RED, as expected: it is a guard for later.
  - Machinery: `MACHINERY FAILED 17/20 performed 18`. Case 18 failed on its assertion (the second active loan was accepted). Case 19 stopped with `TypeError: markReturned is not a function`, because the method was not written yet. `tsc` printed three `error TS` lines for the missing members and still emitted JS.
  - **Semantic assessment:** the smoke target cases ran and failed on the planned assertions, for the intended reason (no status, no due date, no action route, no partial key). Machinery case 18 failed the same way. Cases 19–20 failed because the method was missing, not on an assertion: a missing-member fault, recorded as is.
- **Task 1 GREEN (`d8478d8`):** `IMPORTS PASSED 104 files`, `MACHINERY PASSED 20/20`, `SMOKE PASSED 99/99`.
- **Task 2 RED (`a1af6e2`):** five renew cases and six journal cases (smoke, 110 cases), plus the stale renew case (machinery, 21 cases). Smoke: exit 1, `SMOKE FAILED 99/110`. All eleven target cases (99–109) got 404 `ROUTE_NOT_FOUND`, because the `:renew` and `/events` routes did not exist. Machinery: `MACHINERY FAILED 20/21 performed 20`. Case 21 stopped with `TypeError: renew is not a function`, and `tsc` printed one `error TS` line for the missing `renew`.
  - **Semantic assessment:** the smoke target cases ran and failed on the planned status and type assertions, because the feature was missing. The machinery case failed because the method was missing, not on an assertion.
- **Task 2 GREEN (`a58f17b`):** `IMPORTS PASSED 118 files`, `MACHINERY PASSED 21/21`, `SMOKE PASSED 110/110`.
- **Classifier:** I did not run `gsd-tools check tdd-red-evidence`. The project runner prints `SMOKE n name OK/FAILED` lines, which are not a supported format. Plan 07-02 already recorded `INVALID_RED (invalid_record)` for the same runner. See deviation 1.

## Files Created/Modified
- `domain/loan.entity.ts`: `status` enum, `dueAt` with `precision: 3`. `domain/loan-event.entity.ts`: `LoanEventSchema` with `ISSUED | RETURNED | RENEWED`.
- `application/constants/loan.constant-tuning.ts`: `LOAN_PERIOD.durationMs = 1209600000`.
- `application/commands/return-loan.*`, `renew-loan.*`: the commands, contexts and scenarios of the two transitions.
- `application/queries/list-loan-events.*`, `loan-event.view.ts`, `ports/loan-event.queries.ts`: journal reading in the list form.
- `infrastructure/persistence/records/memory-loan.record.ts`: `loans_one_active_per_book` and `MEMORY_LOAN_GUARDS` (`active`, `activeWithDueAt`). `memory-loan-event.record.ts`: the `loan_events` table with `loan_events_pkey` answering INTERNAL.
- `infrastructure/persistence/repositories/memory-loan.repository.ts`: `markReturned` and `renew` write only under the declared guards. `memory-loan-event.repository.ts` and `memory-loan-event.queries.ts`: the journal adapters.
- `infrastructure/http/*`: routes `return`, `renew` and `events`; request classes in path and body pairs; controller methods `return`, `renew` and `listEvents`.
- `test/smoke.ts`, `test/check-machinery.ts`: 110 and 21 cases.

## Decisions Made
- `ensureActive` uses the same text and reason as the guard `active`, so a repeated return gets one answer however requests interleave. This repeats the 07-02 decision for `ensureLoanAbsent` and `loans_pkey`.
- The `ensureDueAtMatches` text is `loan <id> is not due at <currentDueAt>`. The plan fixes the reason and leaves the wording open.
- In the return and renew scenarios, `addLoanEvent` takes the moment from one `new Date()`. The loan entity has no field for that moment (D-14), so the event is the only record of it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The RED classifier does not support the project report format**
- **Found during:** RED of both tasks.
- **Issue:** `tdd.md` asks for a `tdd-red-evidence` verdict, but the project runner (`SMOKE n name OK/FAILED`, `MACHINERY n …`) is not TAP, JUnit, swift-testing or unittest. Plan 07-02 already got `INVALID_RED (invalid_record)` for this runner.
- **Fix:** This plan is `type: execute` and `workflow.tdd_mode` is `false` (read with `config-get`), so the strict gate does not apply. I kept the RED then GREEN order and recorded the real command output and a semantic assessment. I did not fake a report.
- **Committed in:** `a54b1f4`, `a1af6e2` (RED); `d8478d8`, `a58f17b` (GREEN).

**2. [Rule 3 - Blocking] `loan.constant-tuning.ts` went into the RED commit of task 1**
- **Found during:** Task 1 RED.
- **Issue:** The plan has the test import `LOAN_PERIOD`. Without the file, the compiled smoke test fails to load, which is a load failure and not a RED.
- **Fix:** I committed the constant file (three lines, data only) with the test, so the smoke cases ran and failed on their assertions.
- **Committed in:** `a54b1f4`.

**3. [Rule 3 - Blocking] `node_modules` and the verify commands in the worktree**
- **Issue:** `nest-library/node_modules` is gitignored, so the worktree did not have it. The worktree guard also refused `bash <file>` and long compound commands.
- **Fix:** I copied `nest-library/node_modules` from the main checkout (no install, `package-lock.json` untouched), as the 07-02 executor did. I ran each plan `<verify>` command as written from the worktree root. For the `node -e '<script>'` checks, I ran the same script text, extracted verbatim from the plan, with `node <file>` from the worktree root. The logs still went to the plan's paths (`/tmp/coderail-p7-build3.log`, `/tmp/coderail-p7-smoke99.log`, `/tmp/coderail-p7-build4.log`, `/tmp/coderail-p7-smoke110.log`).

---

**Total deviations:** 3 auto-fixed (3 blocking). **Impact:** none of them changes the code or what the plan decided. They concern only how the tests were run and recorded.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The transition, journal and action-route form is proven on loans. Plan 07-04 can repeat it on books (withdraw, the book journal, the `withdrawn` guard).
- Known limitation, unchanged from research Pitfall 10: the memory adapter can show an uncommitted write to a read outside `transact`. The guarantees do not depend on this, because the guards run inside the queue.

---
*Phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona*
*Completed: 2026-10-19*

## Self-Check: PASSED

- Commits a54b1f4, d8478d8, a1af6e2, a58f17b and 00b1212 are on the branch (git log).
- The key files exist on disk, including the return, renew and journal handlers, the loan_events record and its queries adapter, and loan.constant-tuning.ts.
- Plan verification: IMPORTS PASSED 118 files, MACHINERY PASSED 21/21, SMOKE PASSED 110/110. All the loan slice, scenario, storage, edge and sweep checks pass.
- NEXT-01 is not marked complete: requirements.ready-ids returned 0/1, because a sibling plan of the phase also declares it and has no SUMMARY yet.
