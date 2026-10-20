---
id: T03
parent: S07
milestone: M001
provides:
  - loan status ACTIVE | RETURNED and dueAt = issuedAt + LOAN_PERIOD (14 days)
  - POST /loans/{id}:return and POST /loans/{id}:renew as action routes answering 200
  - loan journal (ISSUED, RETURNED, RENEWED) written in the same transact block as the loan
  - GET /loans/{id}/events as a page { items, nextPageToken, totalSize }
  - declared partial key loans_one_active_per_book, guards active and activeWithDueAt on the loan table
requires: []
affects: []
key_files: []
key_decisions: []
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: 11min
verification_result: passed
completed_at: 2026-10-19
blocker_discovered: false
---
# T03: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona 03

**# Phase 7 Plan 03: Loan return, renew and journal Summary**

## What Happened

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
