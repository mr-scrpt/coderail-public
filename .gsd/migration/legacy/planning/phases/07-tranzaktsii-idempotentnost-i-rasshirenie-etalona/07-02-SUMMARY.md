---
phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona
plan: 02
subsystem: nest-library machinery (pipeline, transaction, memory storage)
tags: [typescript, nestjs, pipeline, transaction, asynclocalstorage, idempotency, memory-store]

requires:
  - phase: 07-01
    provides: wire contract and architecture decisions D-01..D-22 for sections, transaction contract, declared constraints and client id
provides:
  - pipeline by sections accept / inspect / transact / after, map, run; step removed; only Pipeline exported
  - Transaction contract and TRANSACTION token in shared/kernel/transaction.ts
  - MemoryTransaction (snapshot, one-by-one queue, nested join via AsyncLocalStorage, restore on err and on throw)
  - MemoryStore.table(name, constraints) -> MemoryTable with get/values/insert/update -> Result, snapshot/restore on the same Maps
  - declared books_pkey and loans_pkey in *.record.ts; writing ports answer Promise<Result<...>>
  - id from the client in POST /books and POST /loans; repeat -> 409 BOOK_ALREADY_EXISTS / LOAN_ALREADY_EXISTS
  - LoanQueries.existsById and CreateLoanCommandHandler.ensureLoanAbsent as the first inspect check
  - test/check-machinery.ts (17 cases) and script check:machinery, smoke runs imports, machinery and the run
affects: [07-03, 07-04, return-loan, renew-loan, withdraw-book, journals]

actuals:
  tokens: 20247
  tasks: 2
  commits: 3
plan_head_before: 4d5267d50a5c985a0d60088f08c3c00476695ba2
plan_head_after: 6e8985014b67aefb56ce61fbee3198ce6d260c27

tech-stack:
  added: []
  patterns:
    - "Pipeline sections: closed section states hold the built function as a public readonly member, so an empty section or accept without validate does not compile"
    - "Transaction: ensure-style inspect outside the block, all writes in one transaction.run call"
    - "Storage executes declarations: adapters take memoryStore.table(TABLE, CONSTRAINTS) and never write the Map by hand"

key-files:
  created:
    - nest-library/src/shared/kernel/transaction.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts
    - nest-library/test/check-machinery.ts
  modified:
    - nest-library/src/shared/kernel/pipeline.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts
    - nest-library/src/modules/book/** (command handler, command, outcome, port, queries handlers, dto, mappers, controller, record, adapters)
    - nest-library/src/modules/loan/** (same set plus loan.queries.ts)
    - nest-library/test/smoke.ts
    - nest-library/package.json

key-decisions:
  - "MemoryTable.update builds next = { ...current, ...patch, id } as a new object and checks constraints excluding the row itself; a missing row is AppErrors.internal with INTERNAL_ERROR"
  - "MemoryStore.restore clears and refills the same Map objects, including tables created after the snapshot"
  - "ensureLoanAbsent answers the same text and reason as the declared loans_pkey, so a repeat gets one answer however requests interleave"
  - "Machinery test lives in test/check-machinery.ts with MACHINERY n name OK lines, run as the second step of npm run smoke"

patterns-established:
  - "Command scenario: constructor order reading ports, transaction, writing ports; chain accept -> inspect(ensure...) -> transact(this.transaction, write) -> map -> run"
  - "Reading scenario: accept -> inspect(load) -> map -> run, no transaction"
  - "Record file declares TABLE, record shape and CONSTRAINTS as const satisfies MemoryConstraints<Record>"

requirements-completed: []

coverage:
  - id: D1
    description: "Pipeline built by sections; 3 well-formed chains compile, 20 malformed chains fail with TS2xxx; pipeline.ts exports only Pipeline"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "07-02-PLAN.md task 1 verify #3 (tsc over 23 chains in a temp copy of kernel)"
        status: pass
    human_judgment: false
  - id: D2
    description: "MemoryTransaction keeps writes on ok, restores the snapshot on err and on throw, frees the queue, runs blocks one by one and joins a nested block"
    requirement: "NEXT-01"
    verification:
      - kind: unit
        ref: "nest-library/test/check-machinery.ts#transaction cases 8-12"
        status: pass
    human_judgment: false
  - id: D3
    description: "MemoryTable executes declarations: insert, same key refused, partial key, update new object, guard, constraints without itself, missing row internal"
    requirement: "NEXT-01"
    verification:
      - kind: unit
        ref: "nest-library/test/check-machinery.ts#table cases 1-7"
        status: pass
    human_judgment: false
  - id: D4
    description: "Pipeline sections in action: inspect refusal skips transact, transact refusal rolls back and skips after, after runs after the commit"
    requirement: "NEXT-01"
    verification:
      - kind: unit
        ref: "nest-library/test/check-machinery.ts#pipeline cases 13-15"
        status: pass
    human_judgment: false
  - id: D5
    description: "POST /books and POST /loans take id from the client: no id 400 FIELD_REQUIRED, bad id 400 INVALID_UUID, repeat 409 *_ALREADY_EXISTS, first record untouched; declared keys of both adapters"
    requirement: "NEXT-01"
    verification:
      - kind: integration
        ref: "npm --prefix nest-library run smoke (SMOKE 85-92 of 93/93)"
        status: pass
      - kind: unit
        ref: "nest-library/test/check-machinery.ts#cases 16-17"
        status: pass
    human_judgment: false
  - id: D6
    description: "Whole tree keeps its placements: throw only in the replier, catch at three borders, try in page-token and memory-transaction, new Map in memory-store, no step, no comments; scenario, storage and edge forms as decided"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "07-02-PLAN.md task 2 verify #4-#6 (sweep, scenario form, edge and routes)"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-10-19
status: complete
---

# Phase 7 Plan 02: Machinery and Translation Summary

**Pipeline by sections accept / inspect / transact / after, a Transaction contract with MemoryTransaction (snapshot, queue, nested join), MemoryStore that executes declared books_pkey / loans_pkey, and the client id in POST /books and POST /loans with 409 on repeat; smoke 93/93, machinery 17/17, imports 94 files.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-10-19T18:54:44Z
- **Completed:** 2026-10-19T19:06:39Z
- **Tasks:** 2
- **Files modified:** 37 (3 created, 34 modified)

## Accomplishments
- The kernel pipeline is now built by sections, and a wrongly built chain does not compile: `step` is gone, and an empty section, `accept` without `validate`, a write inside `inspect`, a second `inspect` and similar mistakes all fail with TS2xxx errors.
- There is now a transaction contract in the kernel, with a memory adapter behind it. All writes of a command go through one `transaction.run`. On an error result or an exception, the adapter restores the snapshot of the store and releases the queue.
- Storage now carries out what each record file declares. `MemoryTable.insert` and `update` answer `Result`, and the record files declare `books_pkey` and `loans_pkey`. None of the four adapters writes the Map by hand, branches, or names a constraint.
- The client now sends the `id` in both create endpoints. A repeat with the same id gets 409 with `BOOK_ALREADY_EXISTS` or `LOAN_ALREADY_EXISTS`, and the first record stays as it was. For loans, the new `ensureLoanAbsent` check runs first, so a repeated create gets 409 instead of 400 `BOOK_ALREADY_LOANED` (Pitfall 1).
- All six scenarios of both modules moved to the new forms. The 84 earlier cases still pass in their earlier order; the only expectation change is the contract change for `id` (D-12).

## Task Commits

1. **Task 1 (tracer): sections, transaction, declared keys, client id for books; translation of the rest** - `6c76fa4` (feat)
2. **Task 2 (tdd): client id for loans with the first check, machinery test** - `7fc583a` (test, RED), `6e89850` (feat, GREEN)

No REFACTOR commit: there was nothing to clean up after GREEN.

## Tracer feedback gate

Task 1 is `type="tracer"`. The run is interactive (`auto_advance` false, `_auto_chain_active` false), `human_verify_mode` is `end-of-phase`, and the tracer has only `<automated>` checks. That is row 3 of the gate: re-run the checks and continue if they pass, with no checkpoint. All five automated checks passed (clean build, run 89/89 in the decided order, pipeline type closure 3/20, tree sweep, scenario form, storage form), and execution moved on to task 2.

## TDD (task 2)

- **RED (`7fc583a`):** I added the loan id cases to `test/smoke.ts` (93 cases), `test/check-machinery.ts` (17 cases) and the scripts. I ran them on the code as it stood after task 1 (command `PORT=0 node nest-library/dist/test/smoke.js`, exit 1, `SMOKE FAILED 69/93`).
  - **Target cases that failed:** 89 `POST /loans without id 400` (got 201), 90 `POST /loans bad id 400`, 91 `POST /loans same id 409` and 92 `GET /loans/:id after same id 200`. Cases 90 and 91 got 400 `property id should not exist` and case 92 got 404. The changed earlier loan cases (42–49) failed the same way, because the edge rejected `id` as an extra field.
  - **Semantic assessment:** every target case ran and failed on the planned assertion, for the intended reason: the client `id` was not part of the loan contract yet. There were no build errors, no load failures, and no unrelated failures.
  - **Machinery test:** it was green at RED, 17/17. That is expected: it tests machinery that task 1 had already built (the plan puts it in task 2), so it is a regression net and not a RED driver.
- **GREEN (`6e89850`):** I added `id` to the command and the body, `LoanQueries.existsById`, the `ensureLoanAbsent` check, and the client id in `addLoan`, and removed `randomUUID` from `src`. Result: smoke 93/93, machinery 17/17.
- **Classifier:** `gsd-tools check tdd-red-evidence` returned `INVALID_RED (invalid_record)` with the error "Unsupported report format". The project runner prints `SMOKE n name OK/FAILED` lines, which are not TAP, JUnit, swift-testing or unittest. See deviation 1.

## Files Created/Modified
- `nest-library/src/shared/kernel/transaction.ts`: the `Transaction` contract and the `TRANSACTION` token.
- `nest-library/src/shared/kernel/pipeline.ts`: the pipeline by sections; only `Pipeline` is exported.
- `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts`: the constraint and guard types, `MemoryTable`, and `MemoryStore.table`, `snapshot` and `restore`.
- `nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts`: the memory transaction adapter.
- `nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts`: binds `TRANSACTION` and exports both tokens.
- `nest-library/src/modules/book/**`: the client id, `BOOK_ALREADY_EXISTS`, `BookOutcome` / `toBookOutcomeResponse`, `books_pkey`, the `MemoryTable` adapters, and the sections in the scenarios.
- `nest-library/src/modules/loan/**`: the client id, `LOAN_ALREADY_EXISTS`, `LoanOutcome` / `toLoanOutcomeResponse`, `loans_pkey`, `existsById`, `ensureLoanAbsent`, the `MemoryTable` adapters, and the sections in the scenarios.
- `nest-library/test/smoke.ts`: 93 cases, with `TITLE_ALREADY_EXISTS`, `solarisId`, `firstLoanId` and `paddedLoanUuid`.
- `nest-library/test/check-machinery.ts`: the machinery test, 17 cases.
- `nest-library/package.json`: adds `check:machinery`; `smoke` now runs imports, then machinery, then the run.

## Decisions Made
- The `if`, `continue` and `for` inside `MemoryTable` and `MemoryStore` are code of the storage technology, not of the adapters. The adapters only call `insert` and unwrap the `Result`.
- `restore` also empties tables that were created after the snapshot was taken. That is a full rollback of the store state.
- The pipeline helpers `transactAfter` and `mapAfter` are shared by the states that allow `transact` and `map`. They are not exported.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The RED classifier does not support the project report format**
- **Found during:** Task 2, RED phase.
- **Issue:** `gsd-tools check tdd-red-evidence` accepts TAP, JUnit, swift-testing and unittest reports. The plan fixes the project runner format as `SMOKE n name OK/FAILED` and `MACHINERY n name OK/FAILED`, and the classifier answered `INVALID_RED (invalid_record)`.
- **Fix:** The strict gate in `tdd.md` "Gate Enforcement Rules" applies to `type: tdd` plans with `workflow.tdd_mode` on. This plan is `type: execute`, and `workflow.tdd_mode` is `false` (read through `config-get`). So I followed the RED → GREEN order and recorded the real command output, the classifier verdict and a semantic assessment (above), and went on to GREEN. I did not fake a TAP report.
- **Files modified:** none.
- **Verification:** RED `SMOKE FAILED 69/93` on the target cases 89–92; GREEN `SMOKE PASSED 93/93`.
- **Committed in:** `7fc583a` (RED), `6e89850` (GREEN).

**2. [Rule 3 - Blocking] There were no dependencies in the worktree**
- **Found during:** start of Task 1.
- **Issue:** `nest-library/node_modules` is gitignored, so it was not in the worktree, and `tsc` and the run could not start.
- **Fix:** I copied the already installed `node_modules` from the main checkout (`cp -a`). This is the same set from `package-lock.json`: nothing new was installed and the lockfile did not change. The folder is gitignored and is not in any commit.
- **Files modified:** none tracked.

---

**Total deviations:** 2 (both Rule 3). **Impact:** neither changes the product. The first is a mismatch between the checking tool and the project's test format, and is open to review by a human.

## Issues Encountered
- In the machinery test, the TypeScript type of a step that only returns `err(...)` was inferred as `unknown`. I gave it the explicit type `AppResult<{ id: string }>`. This was test code before the RED commit.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- The machinery is in place for 07-03 and 07-04: the `after` section, `MemoryTable.update` with guards, and the transaction for the return, renew and withdraw actions and for the journals.
- NEXT-01 is not marked complete: `requirements.ready-ids` says 0/1, because the other plans of the phase that declare it are not finished.
- Ready for 07-03.

---
*Phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona*
*Completed: 2026-10-19*

## Self-Check: PASSED

- Files: transaction.ts, memory-transaction.ts, check-machinery.ts, 07-02-SUMMARY.md exist.
- Commits 6c76fa4, 7fc583a, 6e89850 are on worktree-agent-ad1bf8e507c9c105a; evaluation-scope resolves the plan commits.
- Re-run at the end: build clean, IMPORTS PASSED 94 files, MACHINERY PASSED 17/17, SMOKE PASSED 93/93, type closure 3/20, sweep, scenario, storage and edge checks green.
