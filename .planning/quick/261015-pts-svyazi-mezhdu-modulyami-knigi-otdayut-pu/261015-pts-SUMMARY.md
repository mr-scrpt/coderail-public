---
phase: 261015-pts
plan: 01
subsystem: nest-library / module links
tags: [module-api, composition-root, import-check, docs]
status: complete
requires: [261015-j00]
provides: [book public API (BOOK_API), LoanModule.register, api zone in import check]
affects: [nest-library/src/modules/book, nest-library/src/modules/loan, nest-library/src/app.module.ts, nest-library/test/check-imports.ts, docs/architecture.md, nest-library/README.md, .claude/skills/symmetry/examples.md]
key-files:
  created:
    - nest-library/src/modules/book/api/book.api.ts
    - .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs
  modified:
    - nest-library/src/modules/book/application/ports/book.port-query.ts
    - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts
    - nest-library/src/modules/book/book.module.ts
    - nest-library/src/modules/loan/loan.module.ts
    - nest-library/src/app.module.ts
    - nest-library/test/smoke.ts
    - nest-library/test/check-imports.ts
    - docs/architecture.md
    - nest-library/README.md
    - .claude/skills/symmetry/examples.md
  deleted:
    - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts
    - nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts
decisions:
  - "Books expose only api/book.api.ts (BookApi.existsById, BOOK_API); loans declare their own port and import nothing from books; only app.module.ts binds LOAN_BOOK_PORT_QUERY to BOOK_API through LoanModule.register"
  - "Import check: api zone (only shared/kernel), reasons api and api-only-from-module, cross-module unchanged"
commits: 3
plan_head_before: c12e5207dbfce5153cee56ba6400b3b053a6bbe3
plan_head_after: 4e91d2683261d01969c064b137e5498d78d66a53
actuals:
  tokens: 12000
  tasks: 3
  commits: 3
---

# Phase 261015-pts Plan 01: Links between modules — books expose a public API, loans get it in the composition root

Books now give out exactly one thing, `BOOK_API` (`existsById`), loans keep their own port `LOAN_BOOK_PORT_QUERY` with no adapter and no import from books, and `app.module.ts` binds the two through `LoanModule.register`; the import check knows the `api` folder, and three documents carry the same decision.

## Commits (measured from the persisted ledger, base c12e520)

| Task | Hash | Subject | Paths |
|---|---|---|---|
| 1 (tracer) | bb60550 | feat(quick-261015-pts): books expose a public API, loans get the book port from the composition root | 11 |
| 2 | a9ff33c | feat(quick-261015-pts): import check guards the api folder — api-only-from-module and api rules | 2 |
| 3 | 4e91d26 | docs(quick-261015-pts): links between modules in architecture §1-§3, §6, §9; README and symmetry examples | 4 |

`git rev-list --count c12e520..HEAD` = 3. Paths: 11, 2, 4, as the plan expected. `check.cjs` is tracked (`git ls-files --error-unmatch` exit 0) and is in all three commits (fact 9). No unexpected deletions (the two declared deletions are in bb60550).

The executor reached the end of the plan in one run (fact 10, point 8 for review).

## Red proofs

**Task 1 — `check.cjs code` on the untouched tree (exit 1), first lines:**

```
CHECK FAULT C1 нет файла nest-library/src/modules/book/api/book.api.ts
CHECK FAULT C1 файл не удалён: nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts
CHECK FAULT C1 файл не удалён: nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts
CHECK FAULT C1 файлов .ts под nest-library/src: 86, ожидалось 85
CHECK FAULT C2 нет файла nest-library/src/modules/book/api/book.api.ts
CHECK FAULT C3 в nest-library/src/modules/book/application/ports/book.port-query.ts подстрока existsById 0 раз, ожидалась одна
```

(then C3–C8 and C11 findings; C7 ended as `исключение: Cannot find module .../dist/src/modules/book/api/book.api.js`.)

**Task 2 — `check.cjs code` on the tree of commit bb60550 (exit 1), only C9 findings; C7 printed both WIRING lines:**

```
WIRING real OK
WIRING override OK
CHECK FAULT C9 нет подстроки: source.kind === "application" || source.kind === "api"
CHECK FAULT C9 нет подстроки: source.kind === "api"
CHECK FAULT C9 нет подстроки: "api-only-from-module"
CHECK FAULT C9 source.kind === "api" встречается меньше двух раз: нет правила источника в relativeViolates
```

**Task 3 — `check.cjs docs` on the tree of commit a9ff33c (exit 1), first lines:**

```
CHECK FAULT D1 заголовок «### Связи между модулями» 0 раз, ожидался один
CHECK FAULT D2 в дереве модуля нет строки «  api/  *.api.ts» сразу за «  <module>.module.ts»
CHECK FAULT D2 строка таблицы импортов для modules/*/api 0 раз, ожидалась одна
CHECK FAULT D2 §1: нет подстроки: api-only-from-module
CHECK FAULT D2 §1: нет подстроки: импортируют только файлы сборки
CHECK FAULT D2 §1: нет подстроки: на папку публичного API `api/`
CHECK FAULT D3 §3: нет подстроки: Хранилище общее только как технология
```

(total 48 findings D1–D10, D12; D11 was already green.)

## Green results after each commit

| After | build | smoke first line | smoke last line | check.cjs |
|---|---|---|---|---|
| bb60550 | exit 0 | `IMPORTS PASSED 85 files` | `SMOKE PASSED 83/83` | `WIRING real OK`, `WIRING override OK`, `CHECK OK code` |
| a9ff33c | exit 0 | `IMPORTS PASSED 85 files` | `SMOKE PASSED 83/83` | `WIRING real OK`, `WIRING override OK`, `CHECK OK code` |
| 4e91d26 | exit 0 | `IMPORTS PASSED 85 files` | `SMOKE PASSED 83/83` | `code`: `WIRING real OK`, `WIRING override OK`, `CHECK OK code`; `docs`: `CHECK OK docs` |

Tracer feedback gate (end-of-phase mode, automated-only verify): after Task 1 the three `<automated>` commands were re-run end to end and passed, so execution continued to Task 2 without a checkpoint.

## Import check with the three temporary files (Task 2, step 4)

Probes: `nest-library/src/modules/loan/application/ports/probe-book-api.ts` (type from `../../../book/api/book.api`), `nest-library/src/modules/book/application/probe-own-api.ts` (from `../api/book.api`), `nest-library/src/modules/book/api/probe-api-source.ts` (from `../application/ports/book.port-query`). `npm --prefix nest-library run check:imports` (no rebuild), exit 1:

```
IMPORT VIOLATION src/modules/book/api/probe-api-source.ts -> ../application/ports/book.port-query (api)
IMPORT VIOLATION src/modules/book/application/probe-own-api.ts -> ../api/book.api (api-only-from-module)
IMPORT VIOLATION src/modules/loan/application/ports/probe-book-api.ts -> ../../../book/api/book.api (cross-module)
IMPORTS FAILED 3 violations in 88 files
```

After deleting the three files: `IMPORTS PASSED 85 files`; `git status --porcelain -- nest-library` showed only the intended `check-imports.ts`. The probes were never staged.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug in plan] C11 and the task-3 `code` stage contradict each other**
- **Found during:** Task 1, writing `check.cjs`.
- **Issue:** C11 demands exactly ten changed paths under `nest-library`; task 3 (and its verify, which runs `check.cjs code`) also changes `nest-library/README.md`, an eleventh path. `check.cjs code` could never be green in task 3.
- **Fix:** C11 ignores `nest-library/README.md` (the constant `README_PATH`), so the ten task-1 paths must match exactly and the README may additionally be changed. D12 still counts all thirteen paths exactly.
- **Files modified:** `check.cjs`.
- **Commit:** bb60550 (written), 4e91d26 (final).

**2. [Rule 2 - strictness] C9 checks the api source rule twice**
- **Issue:** the plan's substring `source.kind === "api"` is also a substring of the package condition, so the item would stay green without the source rule in `relativeViolates`.
- **Fix:** C9 additionally requires at least two occurrences of `source.kind === "api"`. The items the plan listed are all kept.
- **Commit:** a9ff33c.

**3. [Presentation] D2 also checks the column of `*.api.ts`**
- Plan A3 says `*.api.ts` stands in the same column as `*.entity.ts`; D2 now verifies that, in addition to the listed checks. Not a content change.

### Plan edits marked "следствие" (consequence edits beyond the task description)

A2 (§1 paragraph: the rule now also looks at the `api/` folder), R1 (README module layout), R2 (README import-rule paragraph), the `book.module.ts` description in R10, and in E3 the recorded reason for the difference "books have an API, loans do not" (symmetry rule requires a recorded reason).

### Other notes

- `nest-library/test/smoke.ts` got exactly one line, `existsById` in `failingBookPort` (fact 3); cases and `TOTAL_CASES = 83` are unchanged.
- The first probe lay in `modules/loan/application/ports/`, not in the root of `application/` (fact 2); the third probe is the planner's addition.
- Review item (4): `*.module.ts` stay free for the import check, so a module file that imports a neighbour is not caught; today only the grep of point (6) (C5) guards `loan.module.ts`.
- Review item (7): the check programs of earlier quicks (their own base and their count of 86 files / 61 kind files) may now turn red; this is expected, they describe the old state.
- Review item (1): IN-01 of the second phase-6 review is closed in substance; the mark in `06-REVIEW-DISPOSITION.md` was not touched, what to write there is for the human to decide.
- T-pts-01 (accept): the `BOOK_API` factory returns the whole reading adapter under the type `BookApi`; the boundary is the type and the import check.
- Threat flags: none. No new routes, inputs from the wire or stored data. No new packages (C10 green).
- The sandbox rejected nothing; one heredoc-written throwaway helper (`readme-edit.cjs`) was created and deleted before any commit, never staged.

## Known Stubs

None.

## Self-Check: PASSED

- Files: `nest-library/src/modules/book/api/book.api.ts` FOUND; `check.cjs` FOUND and tracked; the two deleted files absent.
- Commits bb60550, a9ff33c, 4e91d26 are ancestors of HEAD.
- `check.cjs code` -> `CHECK OK code`, `check.cjs docs` -> `CHECK OK docs` on HEAD.
