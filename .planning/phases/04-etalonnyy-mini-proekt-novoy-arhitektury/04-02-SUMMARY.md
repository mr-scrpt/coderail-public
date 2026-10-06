---
phase: 04-etalonnyy-mini-proekt-novoy-arhitektury
plan: 02
subsystem: nest-library
tags: [nestjs, typescript, result-pattern, pipeline, in-memory-repository, loan]

requires:
  - phase: 04-01
    provides: "Проект `nest-library/` целиком (общий слой `src/shared/`, bootstrap, модуль `book` на два маршрута), форма шести видов файлов на реальном коде, три из шести случаев прогона"
provides:
  - "Модуль `loan` целиком: `POST /loans` — выдача книги читателю (201), повторная выдача той же книги (409, правило ТЗ «нельзя выдать выданную книгу»), выдача неизвестной книги (404)"
  - "`CreateLoanService` — первый сервис с двумя репозиториями в конструкторе и цепочкой из четырёх шагов `Pipeline` (resolveBook, ensureBookAvailable, insertLoan, toDto)"
  - "`test/smoke.ts` на все шесть случаев D-18, печатает `SMOKE PASSED 6/6`"
  - "`nest-library/README.md` — черновик на согласование: таблица шести видов, список всех 25 файлов `.ts` дословными путями, договорённости в форме «что должно быть»"
  - "Эталон закрыт: каждый из шести видов представлен минимум дважды, форма совпадает между модулями `book` и `loan` — подтверждено детерминированным прогоном по всем 16 файлам видов"
affects: ["следующая фаза: спеки видов эталона и корпус файлов с нарушениями — после согласования README человеком"]

actuals:
  tokens: 5651
  tasks: 2
  commits: 2
  plan_head_before: 4538f5d6a433ee07c02c8252e9e143f11ae87e7b
  plan_head_after: b15a925e9c357baa2b9326d22c64481d8abf331f

tech-stack:
  added: []
  patterns:
    - "Сервис с двумя репозиториями: `CreateLoanService` принимает `BookRepository` и `LoanRepository` через конструктор, читает оба в разных шагах одной цепочки `Pipeline`"
    - "Межмодульная граница через `exports`: `BookModule` отдаёт `BookRepository` наружу, `LoanModule` импортирует `BookModule`, чтобы собрать `CreateLoanService`"
    - "Правило домена живёт шагом сервиса (`ensureBookAvailable` → `err(\"conflict\", ...)`), а не в репозитории — репозиторий выдачи ограничен чтением/записью `Map` и поиском по значению без импорта других репозиториев"

key-files:
  created:
    - nest-library/src/loan/loan.entity.ts
    - nest-library/src/loan/insert-loan.repo-result.ts
    - nest-library/src/loan/find-active-loan-by-book-id.repo-result.ts
    - nest-library/src/loan/loan.repository.ts
    - nest-library/src/loan/create-loan.service.ts
    - nest-library/src/loan/create-loan.mapper.ts
    - nest-library/src/loan/loan.controller.ts
    - nest-library/src/loan/loan.module.ts
    - nest-library/README.md
  modified:
    - nest-library/src/app.module.ts
    - nest-library/src/book/book.module.ts
    - nest-library/test/smoke.ts

key-decisions:
  - "`LoanRepository.findActiveByBookId` ищет первую выдачу по значению `Map` через `Array.from(items.values()).find(...)` — без `if` и без обращения к другому репозиторию или к Result-обёртке, как того требует D-13"
  - "`ensureBookAvailable` возвращает тот же тип контекста, что принимает (`ResolvedBookCtx`), без добавления поля — расширение через `extends` используется только там, где шаг добавляет новые данные (после `resolveBook` и после `insertLoan`), это не противоречит D-14 (минимум два расширения из трёх контекстов есть)"
  - "Общий прогон формы по всем 16 файлам видов (задание 2) прошёл без необходимости чинить код — форма модуля `loan`, написанная по аналогии с `book`, совпала с первого раза"

requirements-completed: [NEXT-01]

coverage:
  - id: D1
    description: "POST /loans выдаёт книгу читателю целиком: мапper → CreateLoanService (Pipeline, 4 шага, 2 репозитория) → LoanRepository → Map → 201 с id/bookId/memberId/issuedAt"
    requirement: "NEXT-01"
    verification:
      - kind: integration
        ref: "nest-library/test/smoke.ts — SMOKE 4 POST /loans 201 OK"
        status: pass
    human_judgment: false
  - id: D2
    description: "Повторный POST /loans с той же книгой отвечает 409 через значение-ошибку err(\"conflict\", ...) из шага ensureBookAvailable — настоящее правило ТЗ «нельзя выдать выданную книгу», не придуманный случай"
    requirement: "NEXT-01"
    verification:
      - kind: integration
        ref: "nest-library/test/smoke.ts — SMOKE 5 POST /loans 409 OK"
        status: pass
      - kind: other
        ref: "node -e (деterministic composite-scenario check, см. 04-02-PLAN.md <verify> задания 1) — composite scenario holds: four steps, two repositories, both error kinds, no rule in the repository"
        status: pass
    human_judgment: false
  - id: D3
    description: "POST /loans с неизвестным bookId отвечает 404 через err(\"not-found\", ...) из шага resolveBook, цепочка дальше не идёт"
    requirement: "NEXT-01"
    verification:
      - kind: integration
        ref: "nest-library/test/smoke.ts — SMOKE 6 POST /loans 404 OK"
        status: pass
    human_judgment: false
  - id: D4
    description: "Форма шести видов файлов повторяется между модулями book и loan, а не похожа: один детерминированный прогон по всем 16 файлам видов разом"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "деterministic form-check (node -e, см. 04-02-PLAN.md <verify> задания 2) — form holds for 16 kind files in both modules; no comments in 25 TypeScript files"
        status: pass
    human_judgment: true
    rationale: "Гейт проверяет форму механически (суффиксы, состав шапки, отсутствие throw/catch/if, отсутствие комментариев), но согласование самой архитектуры эталона — предмет фазы — остаётся за человеком (see D5 ниже и человекочекpoint задания 2)"
  - id: D5
    description: "nest-library/README.md готов как черновик на согласование: таблица видов, полный список 25 файлов .ts + служебных файлов дословными путями, договорённости в форме «что должно быть», раздел о том, чего в проекте нет"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "деterministic README-completeness check (node -e, см. 04-02-PLAN.md <verify> задания 2) — README lists all 25 source files, the six kinds and how to build and run"
        status: pass
    human_judgment: true
    rationale: "Задание 2 несёт <human-check> (три вопроса: нарезка видов, видимость договорённостей в тексте, форма execute/Pipeline) — режим проверки конец фазы (human_verify_mode: end-of-phase), ответ человека собирается на уровне фазы, не этого плана"

duration: "~15 min"
completed: 2026-10-06
status: complete
---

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
