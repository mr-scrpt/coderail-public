---
phase: 261015-cxd
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261015-cxd]
files_modified:
  - nest-library/src/modules/book/application/ports/book.port-mutation.ts
  - nest-library/src/modules/book/application/ports/book.port-query.ts
  - nest-library/src/modules/book/application/mutations/create-book.command.ts
  - nest-library/src/modules/book/application/mutations/create-book.mutation.ts
  - nest-library/src/modules/book/application/mutations/created-book.outcome.ts
  - nest-library/src/modules/book/application/queries/book.view.ts
  - nest-library/src/modules/book/application/queries/get-book.criteria.ts
  - nest-library/src/modules/book/application/queries/get-book.query.ts
  - nest-library/src/modules/book/application/queries/list-books.criteria.ts
  - nest-library/src/modules/book/application/queries/list-books.query.ts
  - nest-library/src/modules/book/application/constants/book.constant-error-codes.ts
  - nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts
  - nest-library/src/modules/book/application/constants/list-books.constant-tuning.ts
  - nest-library/src/modules/book/infrastructure/http/book.controller.ts
  - nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts
  - nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts
  - nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts
  - nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-mutation.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts
  - nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts
  - nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts
  - nest-library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/src/modules/loan/application/ports/loan-book.port-query.ts
  - nest-library/src/modules/loan/application/ports/loan.port-mutation.ts
  - nest-library/src/modules/loan/application/ports/loan.port-query.ts
  - nest-library/src/modules/loan/application/mutations/create-loan.command.ts
  - nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts
  - nest-library/src/modules/loan/application/mutations/created-loan.outcome.ts
  - nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
  - nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts
  - nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts
  - nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts
  - nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-mutation.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts
  - nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts
  - nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts
  - nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/test/smoke.ts
  - docs/architecture.md
  - docs/wire-contract.md
  - nest-library/README.md
  - .claude/skills/symmetry/examples.md
  - .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/relayout.cjs
  - .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs

estimate:
  tokens: 100000
  raw_tokens: 100000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "Оба модуля разложены по папкам семейств видов (пункт 1–3 решения): в `application/` — `ports/`, `mutations/`, `queries/` (пока только у book), `constants/`; в корне `infrastructure/http/` только `*.controller.ts`, остальное в `dto/` и `mappers/`; в `infrastructure/persistence/` — `repositories/`, `mappers/`, `records/`, `constants/` (пока только у book); пустых папок нет; `domain/` и `<module>.module.ts` на прежних местах — пункты K1–K3 `check.cjs`"
    - "Два файла переименованы по предмету (пункт 5): `application/constants/book.constant-sort-keys.ts` и `infrastructure/persistence/constants/memory-book.constant-sort-columns.ts`; идентификаторы `BOOK_SORT_KEYS`, `BookSortKey`, `MEMORY_BOOK_SORT_COLUMNS` прежние; старых имён файлов нет ни в коде и прогоне, ни в README, `docs/`, `.claude/skills/`, `CLAUDE.md` — пункты K8 и D6"
    - "Изменились только пути (пункт 6): относительно `b1a1088` при `-M30%` — ровно 41 переезд и 5 правок на месте (`book.module.ts`, `book.controller.ts`, `loan.module.ts`, `loan.controller.ts`, `test/smoke.ts`), каждая изменённая строка — `import`; `package.json`, `package-lock.json`, `tsconfig.json`, `test/check-imports.ts` байт в байт как в базе — пункты K5–K7"
    - "Каждый из двух коммитов кода собирается и проходит прогон: `npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 75 files`, последняя `SMOKE PASSED 52/52`; в `src` по-прежнему 75 файлов, 51 файл видов, 26 видов — пункт K4"
    - "История всех 41 перенесённого файла прослеживается: `git log --follow -M30%` по новому пути доходит до последнего коммита старого пути в `b1a1088`; `git log --oneline --follow -- nest-library/src/modules/book/application/queries/list-books.query.ts` без `-M30%` (порог сходства git по умолчанию, 50%) показывает коммиты до переезда (`1d87e47` и старше) — пункт K9"
    - "Документы следуют одним решением (пункт 7): в §1 `docs/architecture.md` дерево модуля с папками семейств; одна и та же фраза «Папка семейства видов — во множественном числе (…)» в правиле имён папок §1 `docs/architecture.md` и §12 `docs/wire-contract.md`; в `nest-library/README.md` новый абзац «Модули лежат в …» и 41 путь каталога видов; в `.claude/skills/symmetry/examples.md` 29 путей и строка о раскладке; всё остальное в этих и прочих документах байт в байт как `b1a1088` — пункты D1–D7"
    - "Три коммита по образцу квика 261006-npv: `refactor(quick-261015-cxd)` для book, `refactor(quick-261015-cxd)` для loan (в каждом `git mv` и правка импортов вместе), `docs(quick-261015-cxd)` для документов"
  artifacts:
    - path: "nest-library/src/modules/book/application/ports/book.port-query.ts"
      provides: "читающий порт книги в папке семейства ports"
      contains: "export const BOOK_PORT_QUERY"
    - path: "nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts"
      provides: "ключи сортировки книги под именем по предмету"
      contains: "BOOK_SORT_KEYS"
    - path: "nest-library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts"
      provides: "колонки сортировки адаптера памяти под именем по адаптеру"
      contains: "MEMORY_BOOK_SORT_COLUMNS"
    - path: "nest-library/src/modules/loan/application/ports/loan-book.port-query.ts"
      provides: "свой читающий порт книги у выдач в папке семейства ports"
      contains: "LOAN_BOOK_PORT_QUERY"
    - path: "nest-library/test/smoke.ts"
      provides: "прогон берёт читающий порт книги по новому пути"
      contains: "../src/modules/book/application/ports/book.port-query"
    - path: "docs/architecture.md"
      provides: "дерево модуля с папками семейств в §1 и фраза о множественном числе"
      contains: "### Модуль `src/modules/<module>/` и папки семейств видов"
    - path: "docs/wire-contract.md"
      provides: "та же фраза о множественном числе в правиле имён папок §12"
      contains: "Папка семейства видов — во множественном числе"
    - path: "nest-library/README.md"
      provides: "абзац о раскладке модуля и пути каталога видов по новому дереву"
      contains: "`application/` разложен по папкам семейств видов"
    - path: ".planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/relayout.cjs"
      provides: "переезд модуля через git mv с пересчётом относительных импортов и перенос путей в двух документах"
      contains: "RELAYOUT"
    - path: ".planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs"
      provides: "сверка раскладки, чистоты переезда, истории и документов с базой b1a1088 и с текстами плана"
      contains: "CHECK OK"
  key_links:
    - from: "nest-library/src/modules/book/book.module.ts"
      to: "nest-library/src/modules/book/application/ports/book.port-query.ts"
      via: "привязка порта к адаптеру по токену BOOK_PORT_QUERY"
      pattern: "from \"\\./application/ports/book\\.port-query\""
    - from: "nest-library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts"
      to: "nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts"
      via: "закрытый набор ключей сортировки на краю (@IsIn)"
      pattern: "from \"\\.\\./\\.\\./\\.\\./application/constants/book\\.constant-sort-keys\""
    - from: "nest-library/test/smoke.ts"
      to: "nest-library/src/modules/book/application/ports/book.port-query.ts"
      via: "подмена провайдера BOOK_PORT_QUERY в случае INTERNAL"
      pattern: "\\.\\./src/modules/book/application/ports/book\\.port-query"
    - from: "nest-library/test/check-imports.ts zoneOf"
      to: "папки семейств под слоем"
      via: "зона — третий сегмент пути, адаптер — четвёртый; более глубокие папки зону не меняют, поэтому файл проверки не правится"
      pattern: "parts\\[2\\] === \"application\""
    - from: "docs/architecture.md §1 правило имён папок"
      to: "docs/wire-contract.md §12 правило имён папок"
      via: "одна и та же фраза из блока cxd-folder-phrase — одно решение, оба места (правило симметрии)"
      pattern: "Папка семейства видов — во множественном числе"
---

<objective>
Разложить файлы модулей `book` и `loan` в `nest-library/src/modules/<module>/` по папкам семейств видов — так, как человек утвердил 2026-10-14 (слово «Делай»; запись в `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/.continue-here.md`, блок `decisions_made`, и текст квика 1 там же). Пункты решения, на которые ссылаются задачи:

(1) `application/` → `ports/` (`*.port-mutation.ts`, `*.port-query.ts`), `mutations/` (`*.command.ts`, `*.mutation.ts`, `*.outcome.ts`), `queries/` (`*.criteria.ts`, `*.query.ts`, `*.view.ts`; у loan папка появится со стороной чтения следующим квиком, пустых папок не создавать), `constants/` (`*.constant-error-codes.ts`, `*.constant-sort-keys.ts`, `*.constant-tuning.ts`).
(2) `infrastructure/http/` → `*.controller.ts` остаётся в корне `http/`, `dto/` (`*.dto-request.ts`, `*.dto-response.ts`), `mappers/` (`*.mapper-request.ts`, `*.mapper-response.ts`).
(3) `infrastructure/persistence/` → `repositories/`, `mappers/` (`*.mapper-persistence.ts`), `records/`, `constants/` (`*.constant-sort-columns.ts`).
(4) `domain/` и `<module>.module.ts` без изменений.
(5) Два переименования по предмету или адаптеру; идентификаторы не меняются.
(6) Все перемещения через `git mv`, импорты правятся в том же коммите, каждый коммит собирается: по коммиту на модуль плюс коммит документов; `test/check-imports.ts` не меняется, `test/smoke.ts` получает новый путь.
(7) Документы тем же решением: дерево модуля и фраза о множественном числе в §1 `docs/architecture.md`, та же фраза в §12 `docs/wire-contract.md`, README и примеры скила symmetry.
(8) Проверка: сборка, прогон 75 файлов и 52/52, пустые корни слоёв, нет старых имён, история через переезд, 75 файлов и 26 видов.

Purpose: эталон доводится до идеала квиками, начиная со структуры (курс человека 2026-10-14). Следующий квик (сторона чтения у выдач) кладёт новые файлы сразу в эти папки. Правило симметрии (`CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`): одна раскладка для обоих модулей одним решением, и записано оно в обоих документах, где живёт правило имён папок.

Output: 41 файл на новых путях (book 24, loan 17) через `git mv`, пересчитанные относительные импорты в 32 файлах (book 20 вместе с `test/smoke.ts`, loan 12), обновлённые четыре документа, две программы в каталоге задачи (`relayout.cjs` делает переезд, `check.cjs` сверяет), три коммита.

Чего в плане нет (сознательно): правок содержимого, кроме спецификаторов импортов; переименований идентификаторов; папок под предмет внутри слоя (боевой `persistence/<предмет>/` — у нас модуль и есть предмет); переезда `shared/`, `bootstrap/`, `domain/`; правки `test/check-imports.ts`; правки исторических артефактов `.planning/` (`06-REVIEW.md`, `.continue-here.md`, SUMMARY прежних квиков описывают дерево на момент записи).
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.claude/skills/symmetry/SKILL.md
@nest-library/test/check-imports.ts

Факты сняты при планировании 2026-10-15 живым наблюдением на HEAD `b1a1088` (рабочее дерево по `nest-library/`, `docs/`, `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/` чистое). База всех сравнений — `b1a1088`: коммит плана трогает только `.planning/`.

1. **Дерево сейчас.** В `nest-library/src` 75 файлов `.ts`: корень 3, `bootstrap/config` 4, `shared` 19, `modules/book` 28 (13 в `application/`, 7 в `infrastructure/http/`, 5 в `infrastructure/persistence/`, 2 в `domain/`, `book.module.ts`), `modules/loan` 21 (7, 5, 6, 2, `loan.module.ts`). В описании задачи 27 и 22 — живой счёт 28 и 21, сумма та же. Файлов видов 51, видов 26 (правило: имя из трёх и более частей через точку, предпоследняя часть — вид, `module` не вид).

2. **Таблица семейств** — общая для `relayout.cjs` и `check.cjs`. В `application/`: `port-mutation`, `port-query` → `ports`; `command`, `mutation`, `outcome` → `mutations`; `criteria`, `query`, `view` → `queries`; `constant-error-codes`, `constant-sort-keys`, `constant-tuning` → `constants`. В `infrastructure/http/`: `dto-request`, `dto-response` → `dto`; `mapper-request`, `mapper-response` → `mappers`; `controller` остаётся в корне `http/`. В `infrastructure/persistence/`: `repository-mutation`, `repository-query` → `repositories`; `mapper-persistence` → `mappers`; `record` → `records`; `constant-sort-columns` → `constants`. Переименования: `book-sort-key.constant-sort-keys.ts` → `book.constant-sort-keys.ts`; `memory-book-sort.constant-sort-columns.ts` → `memory-book.constant-sort-columns.ts`.

3. **Переезды book (24)**, пути от `nest-library/src/modules/book/`:

| было | стало |
|---|---|
| `application/book-sort-key.constant-sort-keys.ts` | `application/constants/book.constant-sort-keys.ts` |
| `application/book.constant-error-codes.ts` | `application/constants/book.constant-error-codes.ts` |
| `application/list-books.constant-tuning.ts` | `application/constants/list-books.constant-tuning.ts` |
| `application/book.port-mutation.ts` | `application/ports/book.port-mutation.ts` |
| `application/book.port-query.ts` | `application/ports/book.port-query.ts` |
| `application/create-book.command.ts` | `application/mutations/create-book.command.ts` |
| `application/create-book.mutation.ts` | `application/mutations/create-book.mutation.ts` |
| `application/created-book.outcome.ts` | `application/mutations/created-book.outcome.ts` |
| `application/book.view.ts` | `application/queries/book.view.ts` |
| `application/get-book.criteria.ts` | `application/queries/get-book.criteria.ts` |
| `application/get-book.query.ts` | `application/queries/get-book.query.ts` |
| `application/list-books.criteria.ts` | `application/queries/list-books.criteria.ts` |
| `application/list-books.query.ts` | `application/queries/list-books.query.ts` |
| `infrastructure/http/book.dto-response.ts` | `infrastructure/http/dto/book.dto-response.ts` |
| `infrastructure/http/create-book.dto-request.ts` | `infrastructure/http/dto/create-book.dto-request.ts` |
| `infrastructure/http/get-book.dto-request.ts` | `infrastructure/http/dto/get-book.dto-request.ts` |
| `infrastructure/http/list-books.dto-request.ts` | `infrastructure/http/dto/list-books.dto-request.ts` |
| `infrastructure/http/book.mapper-request.ts` | `infrastructure/http/mappers/book.mapper-request.ts` |
| `infrastructure/http/book.mapper-response.ts` | `infrastructure/http/mappers/book.mapper-response.ts` |
| `infrastructure/persistence/memory-book-sort.constant-sort-columns.ts` | `infrastructure/persistence/constants/memory-book.constant-sort-columns.ts` |
| `infrastructure/persistence/memory-book.mapper-persistence.ts` | `infrastructure/persistence/mappers/memory-book.mapper-persistence.ts` |
| `infrastructure/persistence/memory-book.record.ts` | `infrastructure/persistence/records/memory-book.record.ts` |
| `infrastructure/persistence/memory-book.repository-mutation.ts` | `infrastructure/persistence/repositories/memory-book.repository-mutation.ts` |
| `infrastructure/persistence/memory-book.repository-query.ts` | `infrastructure/persistence/repositories/memory-book.repository-query.ts` |

4. **Переезды loan (17)**, пути от `nest-library/src/modules/loan/`:

| было | стало |
|---|---|
| `application/loan.constant-error-codes.ts` | `application/constants/loan.constant-error-codes.ts` |
| `application/loan-book.port-query.ts` | `application/ports/loan-book.port-query.ts` |
| `application/loan.port-mutation.ts` | `application/ports/loan.port-mutation.ts` |
| `application/loan.port-query.ts` | `application/ports/loan.port-query.ts` |
| `application/create-loan.command.ts` | `application/mutations/create-loan.command.ts` |
| `application/create-loan.mutation.ts` | `application/mutations/create-loan.mutation.ts` |
| `application/created-loan.outcome.ts` | `application/mutations/created-loan.outcome.ts` |
| `infrastructure/http/create-loan.dto-request.ts` | `infrastructure/http/dto/create-loan.dto-request.ts` |
| `infrastructure/http/loan.dto-response.ts` | `infrastructure/http/dto/loan.dto-response.ts` |
| `infrastructure/http/loan.mapper-request.ts` | `infrastructure/http/mappers/loan.mapper-request.ts` |
| `infrastructure/http/loan.mapper-response.ts` | `infrastructure/http/mappers/loan.mapper-response.ts` |
| `infrastructure/persistence/memory-loan-book.record.ts` | `infrastructure/persistence/records/memory-loan-book.record.ts` |
| `infrastructure/persistence/memory-loan.record.ts` | `infrastructure/persistence/records/memory-loan.record.ts` |
| `infrastructure/persistence/memory-loan.mapper-persistence.ts` | `infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts` |
| `infrastructure/persistence/memory-loan-book.repository-query.ts` | `infrastructure/persistence/repositories/memory-loan-book.repository-query.ts` |
| `infrastructure/persistence/memory-loan.repository-mutation.ts` | `infrastructure/persistence/repositories/memory-loan.repository-mutation.ts` |
| `infrastructure/persistence/memory-loan.repository-query.ts` | `infrastructure/persistence/repositories/memory-loan.repository-query.ts` |

5. **Итоговое число файлов по папкам** (независимый образец для пункта K1 `check.cjs`). book: корень модуля 1, `domain` 2, `application/ports` 2, `application/mutations` 3, `application/queries` 5, `application/constants` 3, `infrastructure/http` 1, `infrastructure/http/dto` 4, `infrastructure/http/mappers` 2, `infrastructure/persistence/repositories` 2, `infrastructure/persistence/mappers` 1, `infrastructure/persistence/records` 1, `infrastructure/persistence/constants` 1 — всего 28. loan: корень модуля 1, `domain` 2, `application/ports` 3, `application/mutations` 3, `application/constants` 1, `infrastructure/http` 1, `infrastructure/http/dto` 2, `infrastructure/http/mappers` 2, `infrastructure/persistence/repositories` 3, `infrastructure/persistence/mappers` 1, `infrastructure/persistence/records` 2 — всего 21; папок `application/queries` и `infrastructure/persistence/constants` у loan нет.

6. **Импорты.** Все импорты внутри проекта относительные, каждый одной строкой `import … from "…";`, кавычки двойные; `tsconfig.json` без `paths`; динамических `import("…")` и `require` в `src` и `test` нет. Межмодульных импортов нет (квик 261014-cz3): loan не импортирует book; `app.module.ts` импортирует только `./modules/<m>/<m>.module` и не меняется. Вне модулей путь внутрь модуля есть только у `nest-library/test/smoke.ts` (строки 8–9, `../src/modules/book/application/book.port-query`). Переезд меняет спецификаторы в 32 файлах: book — 17 перенесённых, `book.module.ts`, `book.controller.ts`, `test/smoke.ts`; loan — 10 перенесённых, `loan.module.ts`, `loan.controller.ts`. По 7 файлов в каждом модуле переезжают без единой правки.

7. **Проверка импортов.** `nest-library/test/check-imports.ts`, функция `zoneOf`: зона — третий сегмент пути от `src` (`modules/<m>/<слой>/…`), адаптер — четвёртый (`http` или `persistence`); более глубокие папки зону не меняют. Читает исходники `nest-library/src`, а не `dist`. Файл не правится.

8. **Проба планирования** (2026-10-15, клон `b1a1088` в каталоге scratchpad, тот же алгоритм, что у `relayout.cjs` ниже). После book: `moved 24 edited 20`, сборка — код 0, `IMPORTS PASSED 75 files`, `SMOKE PASSED 52/52` при нетронутом loan. После loan: `moved 17 edited 12`, те же числа. `git diff -M30%` от `b1a1088`: 41 строка `R` и 5 строк `M` (`book.module.ts`, `book.controller.ts`, `loan.module.ts`, `loan.controller.ts`, `test/smoke.ts`), каждая изменённая строка — `import`. Наименьшее сходство 42% (`book.port-query.ts`); ниже 50% ещё `memory-book.constant-sort-columns.ts`, `memory-book.repository-mutation.ts`, `memory-loan-book.repository-query.ts`, `memory-loan.repository-mutation.ts` — у них импорты почти весь файл. Поэтому `git log --follow -M30%` проходит переезд у 41 из 41 файла, а без `-M30%`, при пороге сходства git по умолчанию 50%, — у 36 из 41; у `list-books.query.ts` и при пороге по умолчанию (видны `1d87e47`, `6d04fcc` и старше). Файлов в `src` 75, файлов видов 51, видов 26.

9. **Сборка.** `nest-library/dist` и `nest-library/node_modules` в `nest-library/.gitignore`. `tsc` не чистит `dist`: старые `.js` по прежним путям остаются, но сборке и прогону не мешают (импорты разрешаются по `src`, проверка импортов читает `src`); перед итоговой сборкой задачи 2 `dist` удаляется, чтобы итог собирался с нуля.

10. **Документы сейчас.** `nest-library/README.md`: строка 30 — абзац «Модули лежат в `nest-library/src/modules/<module>/`: …» одной строкой; каталог видов (строки 185–242) — 41 путь из таблиц 3–4 в 20 строках таблиц; раздел «Файлы вне каталога видов» (строки 244–282) называет только `*.module.ts` модулей, точки входа и `shared` — ни один из этих путей не меняется, правок там нет (в описании задачи «25 путей» — живой счёт 41 в каталоге и 0 вне его). `.claude/skills/symmetry/examples.md` (40 строк): строка 3 — «Пути — от корня репозитория. Код описан на состоянии после квика `261014-k5o` (2026-10-14).»; 29 путей из таблиц 3–4 в строке 9 и строках 22–33 таблицы примера 2; строки 21 (`domain`), 34 (контроллеры) и 40 — пути не меняются (в описании задачи «16 путей» — живой счёт 29). `docs/architecture.md` (213 строк): в §1 дерева модуля нет, есть только дерево `src/shared/`; строка 27 — «### Общий слой `shared/` и правило импортов»; строка 52 — правило имён папок «… Имена папок — строчные, через дефис, в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`). Имена и пути файлов — `docs/wire-contract.md` §12.»; путей модулей в файле нет. `docs/wire-contract.md` (374 строки): строка 347 в §12 — «Правило имён папок: строчные, через дефис, в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`). `*.module.ts` — единственное исключение …»; путей модулей нет. Якорь «в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`).» встречается ровно один раз в каждом из двух документов и ни разу в README. В `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`, `docs/tz.md`, `docs/research.md`, `docs/spec-format.md`, `docs/spec-template.md`, `docs/spike-result.md` путей модулей нет — не трогать.

11. **Исполнение.** Исполнитель работает в worktree, ответвлённом от коммита плана. Перед запуском исполнителя оркестратор коммитит этот файл плана в текущую ветку (`.claude/gsd-core/workflows/quick/steps/worktree-pre-dispatch-commit.md`, шаг 5.6: коммит `docs(261015-cxd): pre-dispatch artifacts …`, его хэш — `QUICK_PLAN_COMMIT`), а первое действие исполнителя по `.claude/gsd-core/workflows/quick.md` достаёт файл через `git show QUICK_PLAN_COMMIT:<путь>`, если его нет на диске. Поэтому в checkout исполнителя план лежит по пути `.planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/261015-cxd-PLAN.md`, в том же каталоге, куда исполнитель пишет `relayout.cjs` и `check.cjs`, и стадия `docs` программы `check.cjs` читает блоки раздела «Тексты документов (дословно)» оттуда (предусловие задачи 3). Коммит плана трогает только `.planning/`, сравнения с `b1a1088` по `nest-library/`, `docs/`, `.claude/skills/` и `CLAUDE.md` он не задевает. Того, что git не отслеживает, в worktree нет: нет `nest-library/node_modules` (поставить `npm --prefix nest-library ci`, ровно по `package-lock.json`, новых пакетов нет) и нет `.claude/gsd-core/` (этому плану gsd-tools не нужен). Песочница не выполняет составные команды с git, heredoc и `bash file`: каждая команда — одна простая команда, без `&&`, `;` и `|`; программы — файлами `.cjs` в каталоге задачи `.planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/`, запуск `node <путь>`. Многострочное сообщение коммита — несколькими `-m`. Программы каталога задачи в коммиты кода не входят: их забирает коммит документов вместе с SUMMARY, как в квиках 261014-k5o и 261014-o13.

12. **Прочие программы.** Проверочные программы прежних квиков сверяют дерево со своей базой и после переезда покраснеют — так и должно быть, их не править; одна строка в SUMMARY.

13. **Стиль.** В `nest-library/**/*.ts` нет комментариев — не добавлять. Двойные кавычки, два пробела, точка с запятой.

### Тексты документов (дословно)

Эти блоки — источник для задачи 3 и для стадии `docs` программы `check.cjs`: она читает их из этого файла по именам. Переносить в документы символ в символ.

`cxd-arch-module` — вставляется в `docs/architecture.md` вместе с одной пустой строкой после него непосредственно перед строкой «### Общий слой `shared/` и правило импортов»:

````text cxd-arch-module
### Модуль `src/modules/<module>/` и папки семейств видов

Модуль предмета лежит в `src/modules/<module>/`: слой — папка, `<module>.module.ts` — в корне модуля, внутри слоя файлы разложены по папкам семейств видов (решение 2026-10-14). Папка семейства появляется вместе с первым файлом своего вида, пустых папок нет: у `loan` сегодня нет `application/queries/` и `infrastructure/persistence/constants/`. Зону импорта папка семейства не меняет: правило импортов ниже смотрит только на слой и на адаптер (`http`, `persistence`), и `npm run check:imports` берёт их из пути так же, как до папок семейств.

```
src/modules/<module>/
  <module>.module.ts
  domain/              *.entity.ts  *.normalizer.ts
  application/
    ports/             *.port-mutation.ts  *.port-query.ts
    mutations/         *.command.ts  *.mutation.ts  *.outcome.ts
    queries/           *.criteria.ts  *.query.ts  *.view.ts
    constants/         *.constant-error-codes.ts  *.constant-sort-keys.ts  *.constant-tuning.ts
  infrastructure/
    http/              *.controller.ts
      dto/             *.dto-request.ts  *.dto-response.ts
      mappers/         *.mapper-request.ts  *.mapper-response.ts
    persistence/
      repositories/    *.repository-mutation.ts  *.repository-query.ts
      mappers/         *.mapper-persistence.ts
      records/         *.record.ts
      constants/       *.constant-sort-columns.ts
```
````

`cxd-folder-phrase` — вставляется через один пробел сразу после якоря «в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`).» в строке 52 `docs/architecture.md` и в строке 347 `docs/wire-contract.md`:

```text cxd-folder-phrase
Папка семейства видов — во множественном числе (`ports`, `mutations`, `queries`, `constants`, `dto`, `mappers`, `repositories`, `records`).
```

`cxd-readme-modules` — заменяет целиком строку 30 `nest-library/README.md` (ту, что начинается с «Модули лежат в `nest-library/src/modules/<module>/`:»):

```text cxd-readme-modules
Модули лежат в `nest-library/src/modules/<module>/`: `domain/` (сущность и её нормализатор); `application/` разложен по папкам семейств видов — `ports/` (порты записи и чтения), `mutations/` (вход, сценарий и выход записи), `queries/` (критерий, сценарий и проекция чтения), `constants/` (причины отказов, ключи сортировки, числа); `infrastructure/http/` — контроллер в корне, `dto/` (классы запроса и ответы), `mappers/` (мапперы провода); `infrastructure/persistence/` — `repositories/` (адаптеры хранилища), `mappers/` (мапперы персистентности), `records/` (формы записи), `constants/` (колонки сортировки); `<module>.module.ts` лежит в корне модуля. Папка семейства видов называется во множественном числе и появляется вместе с первым файлом своего вида, поэтому у выдач нет `application/queries/` и `infrastructure/persistence/constants/`. Дерево модуля — `docs/architecture.md` §1.
```

`cxd-examples-paths` — заменяет целиком строку 3 `.claude/skills/symmetry/examples.md` (ту, что начинается с «Пути — от корня репозитория.»):

```text cxd-examples-paths
Пути — от корня репозитория, по раскладке после квика `261015-cxd` (2026-10-15, папки семейств видов). Код описан на состоянии после квика `261014-k5o` (2026-10-14).
```
</context>

<tasks>

<task type="tracer">
  <name>Задача 1: модуль book по папкам семейств — сквозь application, http, persistence и прогон; сборка и smoke зелёные</name>
  <files>.planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/relayout.cjs, .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs, nest-library/src/modules/book/application/ports/book.port-mutation.ts, nest-library/src/modules/book/application/ports/book.port-query.ts, nest-library/src/modules/book/application/mutations/create-book.command.ts, nest-library/src/modules/book/application/mutations/create-book.mutation.ts, nest-library/src/modules/book/application/mutations/created-book.outcome.ts, nest-library/src/modules/book/application/queries/book.view.ts, nest-library/src/modules/book/application/queries/get-book.criteria.ts, nest-library/src/modules/book/application/queries/get-book.query.ts, nest-library/src/modules/book/application/queries/list-books.criteria.ts, nest-library/src/modules/book/application/queries/list-books.query.ts, nest-library/src/modules/book/application/constants/book.constant-error-codes.ts, nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts, nest-library/src/modules/book/application/constants/list-books.constant-tuning.ts, nest-library/src/modules/book/infrastructure/http/book.controller.ts, nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts, nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts, nest-library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts, nest-library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts, nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts, nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts, nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-mutation.ts, nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts, nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts, nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts, nest-library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts, nest-library/src/modules/book/book.module.ts, nest-library/test/smoke.ts</files>

  <read_first>nest-library/test/check-imports.ts (функция zoneOf), nest-library/src/modules/book/book.module.ts, nest-library/test/smoke.ts (строки 1–12), факты 2–9 раздела context этого плана</read_first>

  <precondition>`git diff --stat b1a1088 HEAD -- nest-library docs CLAUDE.md .claude/CLAUDE.md .claude/skills` печатает пусто и `git status --porcelain -- nest-library docs .claude/skills` печатает пусто: с базы плана эти пути никто не менял. Иначе остановиться и записать вывод в SUMMARY.</precondition>

  <action>
Тракер: модуль book проходит все три слоя с папками семейств (application, http, persistence) и вход прогона `test/smoke.ts` одним коммитом, и после него приложение целиком собирается и проходит прогон 52/52. Так раскладка проверена сквозь стек до переезда второго модуля. Реализует пункты (1), (2), (3), (5) и (6) решения для book; пункт (4) — `domain/` и `book.module.ts` остаются на местах.

Шаг 0. Если в checkout нет `nest-library/node_modules` — `npm --prefix nest-library ci`. Проверить предусловие двумя командами из `<precondition>`.

Шаг 1. Создать `.planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/relayout.cjs` — CommonJS, только встроенные модули Node (`node:fs`, `node:path`, `node:child_process`). Корень `path.resolve(__dirname, "../../..")`, все пути от корня, git через `spawnSync("git", args, { cwd: корень, encoding: "utf8" })`. Таблица семейств и два переименования — константами файла, ровно как в факте 2. Аргумент — `book`, `loan` или `docs`; иное — `RELAYOUT FAULT usage`, код 1.
Режим модуля (`book`, `loan`), строго в таком порядке, и ничего не трогать, пока не пройдены пункты а–в:
а) `git status --porcelain -- nest-library` пуст, иначе `RELAYOUT FAULT dirty nest-library`, код 1;
б) карта переездов: каждый файл `.ts`, лежащий прямо в `nest-library/src/modules/<m>/application/`, прямо в `…/infrastructure/http/` (кроме `*.controller.ts`) или прямо в `…/infrastructure/persistence/`; вид — предпоследняя часть имени через точку; папка — по таблице семейств своего слоя; имя — из таблицы переименований или прежнее; вид без семейства — `RELAYOUT FAULT no family <путь>`, код 1;
в) новые тексты: для каждого `.ts` в `nest-library/src` и `nest-library/test` каждый спецификатор вида `from "<начинается с точки>"` разрешить от папки файла на его прежнем месте с добавкой `.ts`; цели нет на диске — `RELAYOUT FAULT unresolved <файл> <спецификатор>`, код 1; если переезжает цель или сам файл, новый спецификатор — относительный путь от новой папки файла к новому месту цели без `.ts`, с `./` в начале, когда он не начинается с точки; остальной текст файла не трогать; относительный `import("` или `require("` в этих файлах — `RELAYOUT FAULT dynamic import <файл>`, код 1;
г) для каждой пары создать папку назначения (`fs.mkdirSync` с `recursive: true`) и выполнить `git mv <было> <стало>`; провал — `RELAYOUT FAULT git mv <было>` с выводом stderr, код 1; затем записать новые тексты по новым путям;
д) напечатать `RELAYOUT <m> moved <число пар> edited <число переписанных файлов>`.
Режим `docs` (для задачи 3): пары — строки `R…` вывода `git diff --name-status -M30% b1a1088 HEAD -- nest-library/src`; их не 41 — `RELAYOUT FAULT pairs <число>`, код 1; в `nest-library/README.md` и `.claude/skills/symmetry/examples.md` каждое вхождение старого полного пути заменить новым (`split`/`join`; ни один полный путь не входит в другой, порядок замен не важен); напечатать `RELAYOUT docs README <число замен> examples <число замен>`.

Шаг 2. Создать `.planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs` — CommonJS, только встроенные модули, корень и git как у `relayout.cjs`, база `b1a1088`. Аргумент — стадия: `book` (переехал только book), `code` (оба модуля), `docs` (оба модуля и документы); иное — `CHECK FAULT usage`, код 1. Каждое нарушение — строка `CHECK FAULT <пункт> <что не так>`; в конце `CHECK OK <стадия>` с кодом 0 или `CHECK FAILED <стадия> <число нарушений>` с кодом 1. Ожидаемые пары переездов программа считает сама: файлы модулей стадии из `git ls-tree -r --name-only b1a1088 -- nest-library/src/modules/<m>` по тому же правилу и той же таблице семейств и переименований, что `relayout.cjs` (факт 2). Пункты:
K1 раскладка — у каждого переехавшего модуля множество файлов на диске под `nest-library/src/modules/<m>` равно новым путям пар плюс неподвижным (`domain/*`, `infrastructure/http/*.controller.ts`, `<m>.module.ts`), и число файлов в каждой папке равно таблице факта 5; у непереехавшего модуля (loan на стадии `book`) список файлов как в базе;
K2 корни слоёв — у переехавших модулей прямо в `application/` и в `infrastructure/persistence/` нет ни одного файла, прямо в `infrastructure/http/` из файлов только `*.controller.ts`; под `nest-library/src/modules` нет пустых папок; у loan нет папок `application/queries` и `infrastructure/persistence/constants`;
K3 вид → папка — каждый файл в папке семейства имеет вид из этого семейства по таблице факта 2;
K4 счёт — в `nest-library/src` 75 файлов `.ts`, файлов видов 51, различных видов 26 (правило факта 1);
K5 только импорты — в выводе `git diff -M30% -U0 b1a1088 -- nest-library/src nest-library/test` каждая строка, начинающаяся с `+` или `-`, кроме заголовков `+++ ` и `--- `, начинается с `+import ` или `-import `, и таких строк больше нуля;
K6 переезды — в выводе `git diff --name-status -M30% b1a1088 -- nest-library/src nest-library/test` строки `R…` в точности ожидаемые пары (24 на `book`, 41 на `code` и `docs`), строки `M` в точности `book.module.ts`, `infrastructure/http/book.controller.ts`, `nest-library/test/smoke.ts` (на `code` и `docs` ещё `loan.module.ts` и `infrastructure/http/loan.controller.ts`), других строк нет;
K7 неподвижное — `git diff --quiet b1a1088 -- nest-library/package.json nest-library/package-lock.json nest-library/tsconfig.json nest-library/test/check-imports.ts` даёт код 0; на стадии `book` то же для `nest-library/src/modules/loan`;
K8 старые имена — ни в именах, ни в тексте файлов `nest-library/src` и `nest-library/test` нет подстрок из левых частей таблицы переименований факта 2 без суффикса вида (две подстроки: имя до первой точки у каждого из двух старых файлов); в `application/constants/book.constant-sort-keys.ts` есть `BOOK_SORT_KEYS` и `BookSortKey`, в `infrastructure/persistence/constants/memory-book.constant-sort-columns.ts` есть `MEMORY_BOOK_SORT_COLUMNS`;
K9 история — сначала `git status --porcelain -- nest-library/src nest-library/test` должен быть пуст, иначе `CHECK FAULT K9 commit first`; для каждой пары `L` = вывод `git log -1 --format=%H b1a1088 -- <было>`, и вывод `git log --follow -M30% --format=%H -- <стало>` содержит `L`; плюс без `-M30%`, при пороге сходства git по умолчанию (50%): вывод `git log --follow --format=%H -- nest-library/src/modules/book/application/queries/list-books.query.ts` содержит `L` его старого пути (на стадии `book` этот файл уже переехал); напечатать `HISTORY <прошло>/<всего>`;
K10 документы до своей стадии — на `book` и `code` вывод `git diff --name-only b1a1088 -- docs nest-library/README.md .claude/skills CLAUDE.md .claude/CLAUDE.md` пуст;
стадия `docs` вместо K10 проверяет документы по блокам раздела «Тексты документов (дословно)» этого плана: программа читает `261015-cxd-PLAN.md` из своего каталога (`path.join(__dirname, "261015-cxd-PLAN.md")`; в checkout исполнителя файл есть — факт 11); файла нет или он не читается — одно нарушение `CHECK FAULT plan missing <путь>`, D1–D4 не выполняются, итог `CHECK FAILED docs <число>` с кодом 1, а не падение программы на чтении; блок открывается строкой из трёх или более обратных кавычек, за которыми идут `text cxd-<имя>`, и закрывается первой следующей строкой из того же числа обратных кавычек; текст блока — строки между ними, соединённые `\n`; блоков `cxd-arch-module`, `cxd-folder-phrase`, `cxd-readme-modules`, `cxd-examples-paths` ровно по одному, иначе нарушение. Якорь `S` — строка «в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`).»; база документа — вывод `git show b1a1088:<путь>`.
D1 README — база, в которой каждый старый полный путь пар заменён новым и единственная строка, начинающаяся с «Модули лежат в `nest-library/src/modules/<module>/`:», заменена текстом `cxd-readme-modules`, совпадает с файлом байт в байт;
D2 examples — база `.claude/skills/symmetry/examples.md`, пути заменены так же, единственная строка, начинающаяся с «Пути — от корня репозитория.», заменена `cxd-examples-paths` — совпадает с файлом;
D3 architecture — база `docs/architecture.md`, в единственной строке с `S` сразу после `S` вставлены пробел и `cxd-folder-phrase`, перед единственной строкой «### Общий слой `shared/` и правило импортов» вставлены строки `cxd-arch-module` и одна пустая строка — совпадает с файлом;
D4 wire-contract — база `docs/wire-contract.md`, в единственной строке с `S` сразу после `S` вставлены пробел и `cxd-folder-phrase` — совпадает с файлом;
D5 границы — `git diff --name-only b1a1088 -- . ":(exclude).planning" ":(exclude)nest-library/src" ":(exclude)nest-library/test"` выводит ровно четыре пути: `.claude/skills/symmetry/examples.md`, `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`;
D6 старые имена в документах — в `nest-library/README.md`, во всех файлах под `docs/` и `.claude/skills/` и в `CLAUDE.md` нет тех же двух подстрок, что в K8;
D7 живые пути — каждое вхождение `nest-library/src/…ts` без `<` в README и `examples.md` указывает на существующий файл.

Шаг 3 (красное доказательство проверки). `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs book` на нетронутом дереве — ожидается код 1 и строки `CHECK FAULT` как минимум по K1, K2 и K6. Первые строки вывода — в SUMMARY. Ничего не коммитить.

Шаг 4. `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/relayout.cjs book` — ожидается `RELAYOUT book moved 24 edited 20` (факты 6 и 8). Другие числа — остановиться и записать расхождение в SUMMARY.

Шаг 5. `npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 75 files`, последняя `SMOKE PASSED 52/52`. Красное — чинить программу, а не файлы руками: откатить переезд (`git reset --hard HEAD` — только в worktree исполнителя и только до коммита задачи), исправить `relayout.cjs`, повторить шаг 4.

Шаг 6. `git add nest-library/src nest-library/test`; `git status --porcelain -- nest-library` — только строки `R` и `M` по таблице факта 3, без `??`. Коммит: `git commit -m "refactor(quick-261015-cxd): book module files into kind-family folders" -m "application/{ports,mutations,queries,constants}, infrastructure/http/{dto,mappers} with the controller at the http root, infrastructure/persistence/{repositories,mappers,records,constants}. Moved by git mv; only import specifiers change. Renamed by subject: book.constant-sort-keys.ts, memory-book.constant-sort-columns.ts; identifiers unchanged. test/smoke.ts follows book.port-query." -m "<строки атрибуции из системного напоминания исполнителя: Co-Authored-By и Claude-Session>"`. Программы каталога задачи в коммит не входят.

Шаг 7. `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs book` — `HISTORY 25/25` (24 пары плюс `list-books.query.ts` при пороге git по умолчанию) и `CHECK OK book`. Если после коммита всплыло нарушение K1–K8 — исправить отдельным коммитом с той же областью, без `--amend`, и записать в SUMMARY.

Комментарии в `nest-library/**/*.ts` не добавлять. Имена идентификаторов, порядок строк импорта, `import type` против `import` — без изменений; меняется только текст спецификатора в кавычках.
  </action>
  <!-- planner-discipline-allow: book-sort-key -->
  <!-- planner-discipline-allow: memory-book-sort -->

  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs book</automated>
  </verify>

  <done>До переезда `check.cjs book` даёт код 1 и строки `CHECK FAULT` (в SUMMARY). `relayout.cjs book` печатает `RELAYOUT book moved 24 edited 20`. Сборка — код 0; прогон — первая строка `IMPORTS PASSED 75 files`, последняя `SMOKE PASSED 52/52`. Коммит `refactor(quick-261015-cxd): book module files into kind-family folders` содержит 24 переезда и правки `book.module.ts`, `book.controller.ts`, `test/smoke.ts`, и ничего больше. После коммита `check.cjs book` печатает `HISTORY 25/25` и `CHECK OK book`.</done>
</task>

<task type="auto">
  <name>Задача 2: модуль loan той же раскладкой; итоговое дерево, чистая сборка и история всех 41 файла</name>
  <files>nest-library/src/modules/loan/application/ports/loan-book.port-query.ts, nest-library/src/modules/loan/application/ports/loan.port-mutation.ts, nest-library/src/modules/loan/application/ports/loan.port-query.ts, nest-library/src/modules/loan/application/mutations/create-loan.command.ts, nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts, nest-library/src/modules/loan/application/mutations/created-loan.outcome.ts, nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts, nest-library/src/modules/loan/infrastructure/http/loan.controller.ts, nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts, nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts, nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts, nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-mutation.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts, nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts, nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts, nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts, nest-library/src/modules/loan/loan.module.ts</files>

  <read_first>факты 4, 5 и 8 раздела context; вывод `check.cjs book` из задачи 1</read_first>

  <action>
Расширение проверенной в задаче 1 раскладки на второй модуль — пункты (1)–(6) решения для loan, той же формой, что у book (правило симметрии). Папки `application/queries/` и `infrastructure/persistence/constants/` у loan не создаются: файлов этих видов у выдач пока нет, их положит следующий квик (пункт 1 решения).

Шаг 1. `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/relayout.cjs loan` — ожидается `RELAYOUT loan moved 17 edited 12`. Другие числа — остановиться и записать в SUMMARY.

Шаг 2. `rm -rf nest-library/dist` (итог собирается с нуля, факт 9); `npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 75 files`, последняя `SMOKE PASSED 52/52`.

Шаг 3. `git add nest-library/src`; `git status --porcelain -- nest-library` — только строки `R` и `M` по таблице факта 4, без `??`. Коммит: `git commit -m "refactor(quick-261015-cxd): loan module files into kind-family folders" -m "Same families as book. No application/queries or persistence/constants until loan has files of those kinds. Moved by git mv; only import specifiers change." -m "<строки атрибуции из системного напоминания исполнителя>"`.

Шаг 4. `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs code` — `HISTORY 42/42` (41 пара плюс `list-books.query.ts` при пороге git по умолчанию) и `CHECK OK code`. Нарушение после коммита — исправить отдельным коммитом, без `--amend`, записать в SUMMARY.

Шаг 5 (свидетельство для SUMMARY, не ворота: ворота истории — K9 в `check.cjs code`, `HISTORY 42/42`). `git log --oneline --follow -- nest-library/src/modules/book/application/queries/list-books.query.ts` — вывод целиком в SUMMARY: видны коммит задачи 1 и коммиты до переезда (`1d87e47`, `6d04fcc` и старше).
  </action>

  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs code</automated>
  </verify>

  <done>`relayout.cjs loan` печатает `RELAYOUT loan moved 17 edited 12`. Сборка на пустом `dist` — код 0; прогон — `IMPORTS PASSED 75 files` и `SMOKE PASSED 52/52`. Коммит `refactor(quick-261015-cxd): loan module files into kind-family folders` содержит 17 переездов и правки `loan.module.ts`, `loan.controller.ts`, и ничего больше. `check.cjs code` печатает `HISTORY 42/42` и `CHECK OK code`. `git log --follow` по `list-books.query.ts` показывает коммиты старше переезда.</done>
</task>

<task type="auto">
  <name>Задача 3: документы тем же решением — дерево и фраза в architecture §1, фраза в wire-contract §12, README и примеры скила</name>
  <files>docs/architecture.md, docs/wire-contract.md, nest-library/README.md, .claude/skills/symmetry/examples.md</files>

  <read_first>факты 10 и 11 и раздел «Тексты документов (дословно)» раздела context; docs/architecture.md (строки 16–53); docs/wire-contract.md (строка 347); nest-library/README.md (строка 30); .claude/skills/symmetry/examples.md (строки 1–9)</read_first>

  <precondition>`test -f .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/261015-cxd-PLAN.md` даёт код 0: план лежит в checkout исполнителя рядом с `check.cjs` (коммит плана оркестратора до запуска исполнителя или первое действие исполнителя из `QUICK_PLAN_COMMIT` — факт 11), и стадия `docs` читает из него блоки `cxd-*` (их число по одному на имя сверяет сама `check.cjs`). Иначе остановиться и записать в SUMMARY, стадию `docs` не запускать.</precondition>

  <action>
Пункт (7) решения: одно решение — все места, где живут раскладка и правило имён папок. Правило имён папок записано в двух документах, поэтому фраза о множественном числе входит в оба одним и тем же текстом (правило симметрии: меняется правило — меняются оба места одним решением).

Шаг 0. Проверить предусловие командой из `<precondition>` (план на месте в checkout исполнителя, факт 11).

Шаг 1 (красное доказательство). `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs docs` до правок — ожидается код 1 и строки `CHECK FAULT` по D1–D4 и D7, и ни одной строки `CHECK FAULT plan missing` (иначе красное — от отсутствия плана, а не от содержимого документов: остановиться). Первые строки — в SUMMARY.

Шаг 2. `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/relayout.cjs docs` — ожидается `RELAYOUT docs README 41 examples 29` (факт 10). Другие числа — остановиться и записать в SUMMARY.

Шаг 3. Правки инструментом Edit, тексты — дословно из блоков раздела «Тексты документов (дословно)»:
- `docs/architecture.md`: перед строкой «### Общий слой `shared/` и правило импортов» вставить блок `cxd-arch-module` и после него одну пустую строку (пустая строка над вставкой уже есть — строка 26 после таблицы слоёв); в строке 52 сразу после якоря «в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`).» вставить пробел и текст `cxd-folder-phrase` — предложение «Имена и пути файлов — `docs/wire-contract.md` §12.» остаётся после неё;
- `docs/wire-contract.md`: в строке 347 сразу после того же якоря вставить пробел и тот же текст `cxd-folder-phrase` — предложение про `*.module.ts` остаётся после неё;
- `nest-library/README.md`: строку 30 целиком заменить текстом `cxd-readme-modules`;
- `.claude/skills/symmetry/examples.md`: строку 3 целиком заменить текстом `cxd-examples-paths`.
Больше в документах ничего не менять: раздел «Файлы вне каталога видов» README правок не требует (факт 10), счётчики, таблица видов §6, примеры 1–3 скила по смыслу остаются; `CLAUDE.md`, `.claude/CLAUDE.md`, `SKILL.md` и прочие документы `docs/` не трогать.

Шаг 4. `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs docs` — `CHECK OK docs` (вместе с K1–K9, `HISTORY 42/42`).

Шаг 5. `git add docs/architecture.md docs/wire-contract.md nest-library/README.md .claude/skills/symmetry/examples.md`; коммит: `git commit -m "docs(quick-261015-cxd): kind-family folders in architecture §1, wire-contract §12, README and symmetry examples" -m "Module tree with family folders in architecture §1; the same plural-folder phrase in the folder naming rule of architecture §1 and wire-contract §12; README module paragraph and 41 catalog paths; 29 paths and the layout line in the symmetry examples." -m "<строки атрибуции из системного напоминания исполнителя>"`.

Шаг 6. Итог: `npm --prefix nest-library run build` и `npm --prefix nest-library run smoke` ещё раз — `IMPORTS PASSED 75 files`, `SMOKE PASSED 52/52`.
  </action>

  <verify>
    <automated>node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs docs</automated>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
  </verify>

  <done>До правок `check.cjs docs` даёт код 1 (в SUMMARY). `relayout.cjs docs` печатает `RELAYOUT docs README 41 examples 29`. `check.cjs docs` печатает `CHECK OK docs`: README, `examples.md`, `architecture.md`, `wire-contract.md` равны базе `b1a1088` с заменой путей и вставками ровно из блоков плана; вне `.planning/` и `nest-library/src`, `nest-library/test` изменены только эти четыре файла; старых имён файлов нет ни в одном документе; каждый путь в README и `examples.md` существует. Коммит `docs(quick-261015-cxd): …` содержит только четыре документа. Сборка и прогон — `IMPORTS PASSED 75 files`, `SMOKE PASSED 52/52`.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| реестр npm → `nest-library/node_modules` | `npm ci` в свежем worktree, пакеты ровно по `package-lock.json` |

Новых границ доверия нет: квик меняет только пути файлов и строки импорта, поведение приложения и провод не меняются (прогон 52/52 до и после).

## STRIDE Threat Register

ASVS уровень 1, блокирующий порог — high. Нумерация своя у квика, `T-cxd-SC` зарезервирован.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-cxd-01 | Tampering | переезд 41 файла (правка содержимого могла бы пройти незамеченной под видом переезда) | low | mitigate | K5 и K6 `check.cjs`: от `b1a1088` при `-M30%` ровно ожидаемые переезды и пять правок на месте, каждая изменённая строка — `import`; прогон 52/52 и проверка импортов 75 файлов на каждом коммите кода |
| T-cxd-02 | Repudiation | история файлов (переезд без следа сделал бы `git blame` и `git log` слепыми) | low | mitigate | Только `git mv`; K9 `check.cjs`: `git log --follow -M30%` у всех 41 файла доходит до последнего коммита старого пути, `list-books.query.ts` — и при пороге git по умолчанию (50%) |
| T-cxd-03 | Tampering | документы-контракт (`docs/architecture.md`, `docs/wire-contract.md`) расходятся с деревом или друг с другом | low | mitigate | D1–D7 `check.cjs`: четыре документа равны базе с заменой путей и вставками ровно из блоков плана, одна фраза в обоих документах, остальные документы байт в байт, все пути живые |
| T-cxd-SC | Tampering | `npm --prefix nest-library ci` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; K7 требует, чтобы `package.json` и `package-lock.json` совпадали с `b1a1088` |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm --prefix nest-library ci`, если нет `nest-library/node_modules`):
1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 75 files`, последняя `SMOKE PASSED 52/52`.
3. `node .planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/check.cjs docs` — `HISTORY 42/42`, `CHECK OK docs` (раскладка, корни слоёв, вид → папка, 75 файлов и 26 видов, только импорты, ровно 41 переезд, неподвижное, старые имена, история, документы).
4. `git log --oneline --follow -- nest-library/src/modules/book/application/queries/list-books.query.ts` — коммиты до переезда видны (свидетельство для человека; машинные ворота истории — K9 в пункте 3).
5. Три коммита области `quick-261015-cxd` в порядке: book, loan, docs; красные доказательства `check.cjs book` и `check.cjs docs` до правок — в SUMMARY.

Ручные эквиваленты проверок пункта (8) решения, которые `check.cjs` уже делает: `ls nest-library/src/modules/*/application/*.ts` и `ls nest-library/src/modules/*/infrastructure/persistence/*.ts` ничего не находят (K2); в корне `infrastructure/http/` только `*.controller.ts` (K2); поиск старых имён файлов по `nest-library/src`, `nest-library/test`, `nest-library/README.md`, `docs`, `.claude/skills`, `CLAUDE.md` пуст (K8, D6).

Детекторы планирования (2026-10-15): API-coverage по описанию задачи — `detected: false`, внешнего API нет, матрица не нужна; assumption-delta — `skipped` (`phase_unresolved`, у квика нет раздела в ROADMAP); schema-gate — файлов схем ORM нет.
</verification>

<success_criteria>
- Пункты (1)–(5) решения 2026-10-14: оба модуля в папках семейств видов, контроллер в корне `http/`, `domain/` и `<module>.module.ts` на местах, пустых папок нет, два файла переименованы по предмету и адаптеру, идентификаторы прежние.
- Пункт (6): 41 переезд через `git mv`, изменились только спецификаторы импортов; `test/check-imports.ts` не тронут, `test/smoke.ts` берёт порт по новому пути; каждый коммит кода собирается и проходит прогон 52/52 с проверкой импортов 75 файлов.
- Пункт (7): дерево модуля в §1 `docs/architecture.md`, одна фраза о множественном числе папок семейств в §1 `docs/architecture.md` и §12 `docs/wire-contract.md`, README и примеры скила по новому дереву; остальное байт в байт как `b1a1088`.
- Пункт (8): все проверки зелёные, 75 файлов и 26 видов, история прослеживается.
- Три коммита области `quick-261015-cxd`, каждый со строками атрибуции в конце сообщения.
</success_criteria>

<output>
Create `.planning/quick/261015-cxd-struktura-sloev-po-semeystvam-vidov-v-ne/261015-cxd-SUMMARY.md` when done.

В SUMMARY обязательно: два красных доказательства (первые строки `check.cjs book` на нетронутом дереве и `check.cjs docs` до правок документов); строки `RELAYOUT` всех трёх запусков; первая и последняя строки прогона после каждого коммита кода; строка `HISTORY` и `CHECK OK` каждой стадии; вывод `git log --oneline --follow` по `list-books.query.ts`; хэши трёх коммитов.

Пункты на просмотр человеку: (1) живые числа расходятся с описанием задачи — в book 28 файлов и в loan 21 (не 27 и 22), в README меняется 41 путь каталога видов и ни одного в разделе «Файлы вне каталога видов» (не 25), в `examples.md` 29 путей (не 16); (2) в `examples.md` кроме путей заменена строка 3 о том, на чьей раскладке описаны пути, — её можно вернуть; (3) в §1 `docs/architecture.md` у дерева модуля свой подзаголовок и фраза о том, что папка семейства не меняет зону импорта, — их можно снять; (4) `git log --follow` без `-M30%` (порог сходства git по умолчанию, 50%) проходит переезд у 36 из 41 файла: у пяти файлов импорты составляют больше половины текста, им нужен `-M30%`; (5) пути в исторических артефактах `.planning/` (в том числе находки `06-REVIEW.md` и тексты квиков в `.continue-here.md`) остались старыми — следующие квики сверяют их по таблицам фактов 3–4 этого плана; (6) если покраснели программы прежних квиков — одной строкой, что это ожидаемо.
</output>
