---
phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona
plan: 01
subsystem: docs
tags: [architecture, wire-contract, pipeline, transaction, idempotency, aip-136, aip-154, aip-216]

requires:
  - phase: 06-privesti-etalon-k-kontraktu-provoda
    provides: "contract documents matching nest-library after phase 6; section 13 of wire-contract as history"
provides:
  - "docs/architecture.md carrying D-01…D-22 of phase 7: pipeline sections, Transaction contract, declared constraints and guards, client id, transitions, renew, AIP-136 routes, responsibility table, deferred list"
  - "docs/wire-contract.md carrying uses of ALREADY_EXISTS/ABORTED, client id and renew bodies, journal lists, throw/catch rule, rejected request keys, 23 shared paths"
affects: [07-02, 07-03, 07-04, specs of *.command-handler.ts, *.query-handler.ts, *.record.ts, *.constant-routes.ts]

actuals:
  tokens: 18000
  tasks: 2
  commits: 2
plan_head_before: 36b529dfd6b47e9897cd360cdbc74cf4b4539c68
plan_head_after: 32b33a5

tech-stack:
  added: []
  patterns:
    - "Decisions recorded in the contract documents before code (D-21), status says the documents lead the code until the end of the phase"

key-files:
  created: []
  modified:
    - docs/architecture.md
    - docs/wire-contract.md

key-decisions:
  - "Pipeline sections accept/inspect/transact/after with roles normalize, validate, load, ensure, write, effect and exit map; the word step is gone (D-01…D-04)"
  - "Transaction contract in shared/kernel/transaction.ts (Transaction, TRANSACTION), bound in MemoryPersistenceModule; MemoryTransaction with snapshot, queue, AsyncLocalStorage join; retry only database failures (D-05…D-07)"
  - "Guarantees are declared in *.record.ts (MEMORY_*_CONSTRAINTS, MEMORY_*_GUARDS) and executed by MemoryTable.insert/update -> Result; write ports return Result; existsBy… is a precondition, not a guarantee (D-08…D-11)"
  - "catch only at the border with foreign code that throws by nature, one file per technology; today page-token.ts, main.ts and app-error-filter.ts named honestly (decision 6, confirmed by the human 2026-10-19)"
  - "Client id in create body, transition repeat is FAILED_PRECONDITION, status enum, renew with currentDueAt echo (ABORTED LOAN_CHANGED_CONCURRENTLY on race), LOAN_PERIOD in module constant-tuning, AIP-136 action routes (D-12…D-20)"

patterns-established:
  - "One name form for state-aware existence checks: state word between exists and By (existsActiveByBookId, existsAvailableById), divergence from Spring Data PartTree recorded"
  - "Two questions to the neighbour instead of one yes/no: existsById (404) and existsAvailableById (400 BOOK_WITHDRAWN)"

requirements-completed: [NEXT-01]

coverage:
  - id: D1
    description: "docs/architecture.md carries phase 7 decisions in sections 1, 2, 3, 4, 6, 8, 9; status says decisions are recorded before code"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "07-01-PLAN.md task 1 <automated> node -e check: prints 'docs/architecture.md carries D-01...D-22 in sections 1, 2, 3, 4, 6 and 8'"
        status: pass
      - kind: other
        ref: "grep -c '^## [1-9]\\. ' docs/architecture.md = 9"
        status: pass
    human_judgment: true
    rationale: "Token checks prove presence of names, not that the prose states each decision faithfully and without promising deferred items as built (prohibitions with verification: judgment)"
  - id: D2
    description: "docs/wire-contract.md carries phase 7 decisions in sections 2, 5, 6, 7, 9, 10, 11, 12; section 13 byte-identical to 50ec17c"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "07-01-PLAN.md task 2 <automated> node -e check (baseline exported to a file, see Deviations): prints 'docs/wire-contract.md carries D-09...D-21 in sections 2, 5, 6, 7, 9, 10, 11, 12; section 13 stayed as history'"
        status: pass
      - kind: other
        ref: "grep -c '^## [0-9]*\\. ' docs/wire-contract.md = 14; 23 rows in §12 path table"
        status: pass
    human_judgment: true
    rationale: "Wording of the catch rule and of rejected request keys is a judgment of faithfulness to D-11/D-12, not checkable by tokens"
  - id: D3
    description: "nest-library code untouched by this plan"
    verification:
      - kind: other
        ref: "git status --porcelain -- nest-library is empty"
        status: pass
    human_judgment: false

duration: 10min
completed: 2026-10-19
status: complete
---

# Phase 7 Plan 01: Contract documents carry phase 7 decisions Summary

**Both contract documents record D-01…D-22 before code: pipeline sections accept/inspect/transact/after, Transaction contract in the kernel with MemoryTransaction, guarantees declared in `*.record.ts` and executed by `MemoryTable`, client `id`, AIP-136 actions, ABORTED/ALREADY_EXISTS uses and the throw/catch rule; section 13 of the wire contract left as history.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-10-19T16:55:46Z
- **Completed:** 2026-10-19T17:05:30Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- `docs/architecture.md`: status rewritten (documents lead code until end of phase 7); §1 adds `*.constant-tuning.ts` for modules, `transaction.ts`, `memory-transaction.ts`, `LOAN_PERIOD`; §2 `BookApi` with two questions and the two known limits without a back-link; §3 declared constraints and guards, `MemoryStore.table`/`MemoryTable`, Postgres mapping, implementation rules, `MemoryTransaction`; §4 write port returns `Result`, named transitions, load via read port, `existsBy…` as precondition, state-aware names vs Spring `PartTree`; §6 table rows and the rules: sections and roles, type vs spec, transaction contract, three zones, seven-row responsibility table, enum status, client id, transitions, renew, route grammar, constructor order, one "now", difference vs symmetry; §8 deferred items of phase 7 and "Закрыто фазой 7"; §9 sources.
- `docs/wire-contract.md`: status; §2 uses of phase 7 codes; §5 `id` in create body, renew body with `precision: 3`, empty action body classes, two-class request files; §6 new reasons; §7 journal lists; §9 throw/catch rule with the three existing `catch` sites named; §10 rows for transaction files; §11 storage-error translation and transaction now "да", AIP rows, rejected request keys with reasons; §12 twenty-three paths. §13 and §14 untouched.

## Task Commits

1. **Task 1: docs/architecture.md under phase 7 decisions** - `f35060f` (docs)
2. **Task 2: docs/wire-contract.md under phase 7 decisions** - `32b33a5` (docs)

## Files Created/Modified

- `docs/architecture.md` - layers, storage, read/write and catalog with phase 7 decisions
- `docs/wire-contract.md` - wire contract with phase 7 codes, bodies, routes, catch rule, shared files

## Decisions Made

Recorded the planner's decisions 1–15 of 07-01-PLAN.md into the documents as phase 7 decisions, as the plan required. Small consistency edits inside the named sections: §2 example parameter `(books: BookApi)` corrected to `(bookApi: BookApi)` to match `app.module.ts` and the naming rule; §3 "ни условий" narrowed to "ни условий выборки" so it does not contradict the new declared write guards; §7 opening line now says the list form is one for books, loans and event journals.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Verification command for task 2 could not run as written**
- **Found during:** Task 2
- **Issue:** The worktree harness refuses commands that embed `git` inside other programs (`child_process.execSync("git show 50ec17c:…")` in the `node -e` check), and the compound `git status … > /tmp/… && test` form.
- **Fix:** Exported the baseline with a plain `git show 50ec17c:docs/wire-contract.md` into the session scratchpad and ran the identical `node -e` check reading that file; ran `git status --porcelain -- nest-library` as a separate command (empty output) instead of via `/tmp/coderail-p7-docs-status.log`. Checked tokens and the byte comparison of section 13 are unchanged.
- **Files modified:** none
- **Verification:** both success lines printed, exit 0
- **Committed in:** n/a

---

**Total deviations:** 1 auto-fixed (blocking, verification mechanics only)
**Impact on plan:** None on content; the checks are the same.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 07-02 (machinery tracer): the documents name `Transaction`, `TRANSACTION`, `MemoryTransaction`, `MemoryTable`, `MEMORY_*_CONSTRAINTS`/`MEMORY_*_GUARDS`, the section API and port signatures the code must follow. NEXT-01 is shared with 07-02…07-04 and is not marked complete in REQUIREMENTS.md yet (`requirements.ready-ids` → 0/1).

---
*Phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona*
*Completed: 2026-10-19*

## Self-Check: PASSED

- FOUND: docs/architecture.md, docs/wire-contract.md, 07-01-SUMMARY.md
- FOUND: f35060f, 32b33a5, 8bc73b0 on this branch (git log 36b529d..HEAD)
- Both plan-level node checks print their success lines; nest-library untouched
