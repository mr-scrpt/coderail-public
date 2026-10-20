---
phase: 261013-gbn
plan: 01
subsystem: nest-library error model
tags: [WR-04, refactor, app-error, factories]
status: complete
requirements: [QUICK-261013-gbn, WR-04]
commits: 4
plan_head_before: 717687a0a81fbcfe7384a8f8656fba3e23984390
plan_head_after: 0ed1463
key-files:
  modified:
    - nest-library/src/shared/kernel/app-error.ts
    - nest-library/src/modules/book/application/get-book.query.ts
    - nest-library/src/shared/kernel/schema-check.ts
    - nest-library/src/shared/infrastructure/http/validation-exception-factory.ts
    - nest-library/src/shared/infrastructure/http/app-error-filter.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts
    - nest-library/src/modules/loan/application/create-loan.mutation.ts
    - nest-library/src/shared/kernel/error-reasons.ts
    - nest-library/src/modules/book/application/book.constant-error-codes.ts
    - nest-library/src/modules/loan/application/loan.constant-error-codes.ts
    - docs/wire-contract.md
actuals:
  tasks: 3
  commits: 4
---

# Quick 261013-gbn: AppErrors factories per WR-04

Nine error codes now have one factory each in `shared/kernel/app-error.ts` (`AppErrors`); all nine former hand-written literals build errors through them, three dead reason-type exports are gone, and wire-contract §6 and §10 describe the rule.

## Commits

- 65e2ba9 refactor: add AppErrors factories, book not-found through them (tracer)
- 7589e16 refactor: every AppError built through AppErrors (eight remaining places)
- 45eb55a refactor: drop ErrorReason, BookErrorReason, LoanErrorReason
- 0ed1463 docs: wire-contract §6 and §10

## Verification

- build: exit 0; smoke: `SMOKE PASSED 36/36` after each task
- check-factories.cjs: `FACTORIES OK`; check-cleanup.cjs: `CLEANUP OK`

## Deviations from Plan

- `AppErrorOptions` is written on a single line (the check expects the `fieldViolations?` text on the same line as the type name); this was adjusted in the task 2 commit, so the task 1 commit has the multi-line form.
- The plan-head ledger file was not created (the sandbox refused the compound command); the base is the known worktree base 717687a.

## Known Stubs

None.
