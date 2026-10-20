---
id: T02
parent: S04
milestone: M001
provides:
  - Модуль `loan` целиком: `POST /loans` — выдача книги читателю (201), повторная выдача той же книги (409, правило ТЗ «нельзя выдать выданную книгу»), выдача неизвестной книги (404)
  - `CreateLoanService` — первый сервис с двумя репозиториями в конструкторе и цепочкой из четырёх шагов `Pipeline` (resolveBook, ensureBookAvailable, insertLoan, toDto)
  - `test/smoke.ts` на все шесть случаев D-18, печатает `SMOKE PASSED 6/6`
  - `nest-library/README.md` — черновик на согласование: таблица шести видов, список всех 25 файлов `.ts` дословными путями, договорённости в форме «что должно быть»
  - Эталон закрыт: каждый из шести видов представлен минимум дважды, форма совпадает между модулями `book` и `loan` — подтверждено детерминированным прогоном по всем 16 файлам видов
requires: []
affects: []
key_files: []
key_decisions: []
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: ~15 min
verification_result: passed
completed_at: 2026-10-06
blocker_discovered: false
---
# T02: 04-etalonnyy-mini-proekt-novoy-arhitektury 02

**# Phase 4 Plan 2: Составной сценарий `POST /loans` и README-черновик Summary**

## What Happened

# Phase 4 Plan 2: Составной сценарий `POST /loans` и README-черновик Summary

**Третий маршрут (`POST /loans`) с двумя репозиториями в одном сервисе, четырёхшаговой цепочкой `Pipeline` и настоящим правилом ТЗ «нельзя выдать выданную книгу» (409); все шесть случаев D-18 прогоняются зелёными, форма шести видов файлов подтверждена одним детерминированным прогоном по 16 файлам, `nest-library/README.md` написан как черновик на согласование человеком.**

## Performance

- **Duration:** ~15 min
- **Tasks:** 2 (тип `tracer` и `auto`, оба выполнены полностью)
- **Files modified:** 12 (8 новых файлов модуля `loan` + README.md, 3 правки проводки: `app.module.ts`, `book.module.ts`, `test/smoke.ts`)

## Accomplishments

- Модуль `loan` целиком: `Loan` (entity), `InsertLoanResult`/`FindActiveLoanByBookIdResult` (repo-result ×2), `LoanRepository` (repository), `CreateLoanService` (service — первый сервис с двумя репозиториями и четырьмя шагами), `CreateLoanRequest`/`toCreateLoanCommand` (mapper), `CreateLoanResponse`/`LoanController` (controller), `LoanModule`
- Правило домена «нельзя выдать выданную книгу» живёт шагом сервиса `ensureBookAvailable` (значение-ошибка `err("conflict", ...)`), а не в репозитории — `LoanRepository` остался чистым хранилищем без обращения к Result-обёртке и без импорта другого репозитория
- Межмодульная проводка: `BookModule` отдаёт `BookRepository` наружу (`exports`), `LoanModule` импортирует `BookModule`, `AppModule` подключает оба модуля
- `test/smoke.ts` дополнен случаями 4–6 (выдача 201, повторная выдача 409, неизвестная книга 404) — все шесть случаев D-18 печатают `SMOKE PASSED 6/6`
- Общий детерминированный прогон формы по всем 16 файлам видов (задание 2) прошёл с первого раза — форма модуля `loan` совпала с формой `book` без правок кода
- `nest-library/README.md` на русском: заголовок с явным словом «черновик», команды сборки/прогона, таблица шести видов (5 колонок), список всех 25 файлов `.ts` плюс служебные файлы дословными путями, договорённости в форме «что должно быть», раздел «чего нет и почему»
- `npm install`, `npm run build`, `npm run smoke` прогнаны исполнителем лично после каждого задания — все зелёные (вывод ниже)

## Task Commits

1. **Задание 1: Составной сценарий целиком — `POST /loans` с двумя репозиториями, правилом «нельзя выдать выданную книгу» и всеми шестью случаями прогона** - `eb530c2` (feat)
2. **Задание 2: Общий прогон формы по всем шестнадцати файлам видов и `README.md` — черновик на согласование человеком** - `b15a925` (docs)

**Plan metadata:** будет добавлена оркестратором после слияния волны (worktree-режим не пишет STATE.md/ROADMAP.md).

## Files Created/Modified

- `nest-library/src/loan/loan.entity.ts` — вид entity, `Loan`
- `nest-library/src/loan/insert-loan.repo-result.ts`, `find-active-loan-by-book-id.repo-result.ts` — вид repo-result, по файлу на метод
- `nest-library/src/loan/loan.repository.ts` — вид repository, `insert` и `findActiveByBookId` на `Map`, поиск без ветвления (`Array.find`)
- `nest-library/src/loan/create-loan.service.ts` — вид service, главный файл задания: два репозитория в конструкторе, четыре приватных шага, три контекста (два через `extends`)
- `nest-library/src/loan/create-loan.mapper.ts` — вид mapper, `CreateLoanRequest` → `CreateLoanCommand`
- `nest-library/src/loan/loan.controller.ts` — вид controller, один маршрут, один приватный маппер ответа, один `unwrap`
- `nest-library/src/loan/loan.module.ts` — модуль loan вне видов, забирает `BookModule`
- `nest-library/src/app.module.ts` — подключён `LoanModule`
- `nest-library/src/book/book.module.ts` — `BookModule` отдаёт `BookRepository` наружу (`exports`)
- `nest-library/test/smoke.ts` — случаи 4–6, итог на шесть случаев
- `nest-library/README.md` — черновик на согласование

## Вывод прогонов (D-20)

**`npm --prefix nest-library install --no-audit --no-fund`:**
```
added 109 packages in 376ms
```

**`npm --prefix nest-library run build`** (после задания 1 и повторно после задания 2):
```
> build
> tsc
```
(нулевой код, вывод пуст — компилятор не сообщил ни одной ошибки типа ни разу)

**`npm --prefix nest-library run smoke`** (после задания 1, финальные шесть случаев):
```
SMOKE 1 POST /books 201 OK
SMOKE 2 GET /books/:id 200 OK
SMOKE 3 GET /books/unknown 404 OK
SMOKE 4 POST /loans 201 OK
SMOKE 5 POST /loans 409 OK
SMOKE 6 POST /loans 404 OK
SMOKE PASSED 6/6
```
(повторно прогнан после задания 2 с тем же результатом)

**Детерминированный прогон составного сценария (задание 1, `<verify>` плана):**
```
composite scenario holds: four steps, two repositories, both error kinds, no rule in the repository
```

**Общий прогон формы по 16 файлам видов (задание 2, `<verify>` плана):**
```
the form holds for all 16 kind files in both modules; no comments in 25 TypeScript files
```

**Полнота README (задание 2, `<verify>` плана):**
```
the README lists all 25 source files, the six kinds and how to build and run
```

**`git status --porcelain nest-library` после финального прогона:** пусто — ни `node_modules`, ни `dist` не попали в git.

## Decisions Made

- `LoanRepository.findActiveByBookId` ищет через `Array.from(items.values()).find(...)` — ни `if`, ни обращение к другому репозиторию, ни к Result-обёртке (D-13 держится буква в букву)
- `ensureBookAvailable` не добавляет новое поле контекста (возвращает тот же `ResolvedBookCtx`), поэтому расширение через `extends` используется дважды из трёх контекстов (`ResolvedBookCtx` и `CreatedLoanCtx`), а не во всех трёх — этого достаточно по гейту плана («не меньше двух из них объявлены через `extends`»)
- Общий прогон формы (задание 2) не потребовал правок кода — специально оставлено в SUMMARY как факт, что форма модуля `loan`, написанная по аналогии с `book`, совпала с первого раза без расхождений

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Эталон закрыт: три маршрута, шесть случаев прогона, 25 файлов `.ts`, каждый из шести видов представлен минимум дважды, форма совпадает между модулями `book` и `loan`
- `nest-library/README.md` готов как черновик — ждёт решения человека по трём вопросам из `<human-check>` задания 2 (нарезка видов, видимость договорённостей в тексте, форма `execute`/`Pipeline`/разделения типов по уровням); режим проверки — конец фазы (`human_verify_mode: end-of-phase`), ответ собирается на уровне фазы через `/gsd-verify-work`, не в этом плане
- Следующая фаза (спеки видов эталона, корпус файлов с посеянными нарушениями, прогон классификатора) начинается только после согласования README человеком
- Блокеров нет

## Self-Check: PASSED

- Все 12 файлов задания 1+2 найдены на диске (`src/loan/*` ×8, `app.module.ts`, `book.module.ts`, `test/smoke.ts`, `README.md`)
- Оба коммита (`eb530c2`, `b15a925`) — предки HEAD (`git merge-base --is-ancestor`)
- Все `<acceptance_criteria>` обоих заданий повторно прогнаны после коммита 2 — зелёные (install/build/smoke на шести случаях, составной сценарий, форма по 16 файлам видов, полнота README)
- Плановая `<verification>` (раздел плана, пункты 1–7, автоматизируемые) прогнана целиком после коммита 2 — зелёная; пункт 8 (решение человека) — за пределами этого плана, режим конец фазы

---
*Phase: 04-etalonnyy-mini-proekt-novoy-arhitektury*
*Completed: 2026-10-06*
