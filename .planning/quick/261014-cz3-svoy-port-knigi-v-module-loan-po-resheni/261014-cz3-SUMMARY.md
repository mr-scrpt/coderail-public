---
phase: 261014-cz3
plan: 01
status: complete
subsystem: nest-library layers and import check
tags: [WR-05, import-direction, loan, book, port-query]
commits: 4
plan_head_before: 59a83a9c0a6bdf57e00e1b35c6f20ffc0a55d16d
plan_head_after: b764e69e25486deffa158f8915ed61ad2b5180ff
actuals:
  tokens: 15000
  tasks: 3
  commits: 4
key-files:
  created:
    - nest-library/test/check-imports.ts
    - nest-library/src/modules/loan/application/loan-book.port-query.ts
    - nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.record.ts
    - nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts
  modified:
    - nest-library/package.json
    - nest-library/src/modules/loan/application/create-loan.mutation.ts
    - nest-library/src/modules/loan/loan.module.ts
    - nest-library/src/modules/book/book.module.ts
    - nest-library/README.md
    - docs/architecture.md
---

# Quick 261014-cz3: loan has its own book port, the import direction is checked mechanically (WR-05)

The loan module asks `LoanBookPortQuery.exists(bookId)` and imports nothing from the book module; `LoanModule.imports` no longer has `BookModule`, `BookModule` has no `exports`. `nest-library/test/check-imports.ts` implements the table of section 1 of `docs/architecture.md` literally for every module and `shared`, was red on the tree before the fix (two lines about `create-loan.mutation.ts`), is green after (`IMPORTS PASSED 70 files`), and runs first in `npm run smoke`. Smoke 39/39, same cases.

## Commits

- ea66fdb test: import-direction check per architecture section 1, red on create-loan (`check-imports.ts`, script `check:imports`)
- 369369c refactor: loan port `LoanBookPortQuery`, adapter `MemoryLoanBookRepositoryQuery` over the `books` table, own record file, `create-loan.mutation.ts` rewired, `BookModule` links removed
- 90a4aa9 build: `smoke` runs `check-imports.js` first
- b764e69 docs: README, architecture status line, one new paragraph in section 4

## Red proof (task 1, commit ea66fdb, `src` untouched)

Verbatim output of `npm --prefix nest-library run check:imports` (exit code 1):

```
IMPORT VIOLATION src/modules/loan/application/create-loan.mutation.ts -> ../../book/domain/book.entity (cross-module)
IMPORT VIOLATION src/modules/loan/application/create-loan.mutation.ts -> ../../book/application/book.port-mutation (cross-module)
IMPORTS FAILED 2 violations in 67 files
```

Green after the fix (commit 369369c), exit code 0:

```
IMPORTS PASSED 70 files
```

Tracer: after task 1 the whole `<verify>` was re-run once (build, `RED OK`, `RULES OK`, `SMOKE PASSED 39/39`); log line: Tracer verified end-to-end, expanding.

## Checks

- build: exit 0
- `npm --prefix nest-library run smoke`: first line `IMPORTS PASSED 70 files`, last line `SMOKE PASSED 39/39`
- check-imports-red.cjs (task 1 only, before the fix): `RED OK`
- check-imports-rules.cjs: `RULES OK` (tree A: exactly 21 violations in 22 files, all ten rules fire, including the copy of the WR-05 shape; tree B: `IMPORTS PASSED 7 files`; tree C: `IMPORTS FAILED no files under`)
- check-code.cjs: `CODE OK`
- check-docs.cjs: `DOCS OK`
- `grep -n "Третья форма метода читающего порта" docs/architecture.md`: one line (93), inside section 4, between the reading-port paragraph and the table
- `package-lock.json` unchanged, dependencies equal to `521dfb6`, no files deleted by any commit

## Decisions

- `docs/architecture.md` section 4 was extended by the owner decision 2026-10-14: a presence check (`exists`) is the third legitimate form of a reading-port method, as a general rule and not an exception for loans. The form of the loan port did not change. Exactly one paragraph was added, plus the status line; the rest of the file is byte-identical to `521dfb6` (verified by `check-docs.cjs`).
- `check-imports.ts` prints ALL violations, not only the first one (plan choice): the file and import are named for each, and the whole picture comes in one run.

## Deviations from Plan

None - plan executed exactly as written.

Environment notes (not deviations): `npm ci --prefix nest-library` was run as step 0 in the fresh worktree; the plan-head ledger file was not written, `plan_head_before` is the spawn base 59a83a9 given by the orchestrator. The four `check-*.cjs` programs, this SUMMARY and PLAN.md are left uncommitted for the orchestrator.

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path or schema at a trust boundary; the new port returns only a `boolean`.

## Self-Check: PASSED

- Files: loan-book.port-query.ts, memory-loan-book.record.ts, memory-loan-book.repository-query.ts, test/check-imports.ts, the four check programs - all FOUND
- Commits ea66fdb, 369369c, 90a4aa9, b764e69 - all ancestors of HEAD
