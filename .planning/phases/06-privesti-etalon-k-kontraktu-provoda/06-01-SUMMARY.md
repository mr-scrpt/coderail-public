---
phase: 06-privesti-etalon-k-kontraktu-provoda
plan: 01
subsystem: api
tags: [nestjs, rfc-9457, class-validator, class-transformer, pagination, in-memory-store]

requires:
  - phase: 05-etalon-nest-library
    provides: "nest-library: 25 видов, порты в application, smoke 14/14"
provides:
  - "docs/wire-contract.md и docs/architecture.md переписаны под решения D-01…D-16 (раздел 13 как история)"
  - "class-validator 0.15.1 и class-transformer 0.5.1 закреплены точно"
  - "shared/ разложен на kernel и infrastructure; четыре файла переехали с историей"
  - "одиннадцать новых общих файлов: модель ошибки, причины, тело RFC 9457, фабрика отказа края, токен страницы, предел, MemoryStore"
affects: [06-02, 06-03]

actuals:
  tokens: 20500
  tasks: 2
  commits: 5

tech-stack:
  added: [class-validator 0.15.1, class-transformer 0.5.1]
  patterns:
    - "таблицы код->статус и код->заголовок закрыты Record<AppErrorCode, ...>"
    - "фабрика отказа края возвращает, а не бросает исключение"
    - "токен страницы { v: 1, offset } в base64url, разбор без исключений"
    - "MemoryStore с именованными таблицами как технология хранения"

key-files:
  created:
    - nest-library/src/shared/kernel/app-error.ts
    - nest-library/src/shared/kernel/error-reasons.ts
    - nest-library/src/shared/kernel/field-reasons.ts
    - nest-library/src/shared/kernel/sort-direction.ts
    - nest-library/src/shared/infrastructure/http/app-error-exception.ts
    - nest-library/src/shared/infrastructure/http/problem-details.ts
    - nest-library/src/shared/infrastructure/http/validation-exception-factory.ts
    - nest-library/src/shared/infrastructure/pagination/page-token.ts
    - nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts
  modified:
    - docs/wire-contract.md
    - docs/architecture.md
    - nest-library/package.json
    - nest-library/package-lock.json
    - nest-library/src/app.ts

key-decisions:
  - "domain не выводится в тело ошибки: тело — пять полей RFC 9457 и errors[], причина видна через type (решение 1 плана; оркестратор выносит человеку)"
  - "Декораторы class-validator исполняются снизу вверх: проверка наличия пишется нижней, для чисел и pageToken добавляется @IsDefined()"
  - "Пустой фильтр (author=) проходит край и отбивается схемой критерия как LENGTH_OUT_OF_RANGE"

patterns-established:
  - "Перенос файла и правка содержимого — отдельные коммиты: git log --follow видит историю"
  - "Новый общий файл без потребителей проверяется запуском функций на собранном dist, а не только сборкой"

requirements-completed: [NEXT-01]

coverage:
  - id: D1
    description: "Оба документа контракта несут решения фазы 6; раздел 13 wire-contract не тронут"
    requirement: NEXT-01
    verification:
      - kind: other
        ref: "node verify1.js (проверка задания 1: метки по разделам, раздел 13 байт в байт с 6990495)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Зависимости class-validator 0.15.1 и class-transformer 0.5.1 закреплены точно в package.json и lock; npm ci и npm audit чисты"
    requirement: NEXT-01
    verification:
      - kind: other
        ref: "npm --prefix nest-library ci; audit --omit=dev --audit-level=high; проверка настроек (11 зависимостей без ^ и ~)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Четыре общих файла перенесены в kernel и infrastructure/http с сохранённой историей"
    requirement: NEXT-01
    verification:
      - kind: other
        ref: "git log --follow -M30%: app-result>=3, pipeline>=2, page>=2, app-error-filter>=3"
        status: pass
    human_judgment: false
  - id: D4
    description: "Общая машинерия (таблицы, тело, фабрика, токен, хранилище) ведёт себя по решениям; таблица без кода не компилируется (TS2741)"
    requirement: NEXT-01
    verification:
      - kind: integration
        ref: "запуск функций на собранном dist; tsc --strict на копии problem-details.ts без UNAVAILABLE"
        status: pass
    human_judgment: false
  - id: D5
    description: "Поведение приложения не изменилось: smoke 14/14, строгий tsc чист, направление импортов держится"
    requirement: NEXT-01
    verification:
      - kind: e2e
        ref: "npm --prefix nest-library run smoke -> SMOKE PASSED 14/14; проверка направления импортов: 65 файлов, 143 связи"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-10-12
status: complete
plan_head_before: 03ae45e6ba94fec88181c2bb9e2fc8cee25ec3ca
plan_head_after: e35d19313c274dedef4ab4c28d2ea4b8974cef44
commits: 5
---

# Phase 6 Plan 01: Документы, зависимости, перенос и общая машинерия Summary

**Контракт провода и архитектура переписаны под решения фазы, добавлены class-validator и class-transformer, shared/ разложен на kernel и infrastructure, и появились одиннадцать общих файлов (RFC 9457 с таблицами, закрытыми по Record<AppErrorCode>, фабрика отказа края, токен страницы base64url, MemoryStore) без изменения поведения: 14/14.**

## Performance

- **Duration:** 25 min
- **Completed:** 2026-10-12T18:50:00Z
- **Tasks:** 2
- **Files modified:** 30 (по diff от базы: 476 вставок, 85 удалений)

## Accomplishments

- `docs/wire-contract.md` (§3, §5–§12) и `docs/architecture.md` (§1, §3, §4, §6, §8) несут решения D-01…D-16; раздел 13 совпадает байт в байт с коммитом `6990495`.
- Две зависимости закреплены точно; `npm ci` по закоммиченному lock и `npm audit --omit=dev --audit-level=high` чисты.
- Четыре файла перенесены `git mv` отдельным коммитом, потом отдельным коммитом поправлены импорты; в `src/shared/` не осталось файлов вне подпапок.
- Одиннадцать новых общих файлов проверены запуском на собранном `dist`: девять кодов, две закрытые таблицы, тело ошибки (для `INTERNAL` — `about:blank` без текста и `errors[]`), фабрика возвращает `AppErrorException`, токен даёт `0` на пустой строке и `undefined` на одиннадцати видах мусора, `MemoryStore` держит одну таблицу на имя.

## Task Commits

1. **Task 1: документы контракта** - `7c7965f` (docs)
2. **Task 2, шаг 1: зависимости** - `0066c21` (chore)
3. **Task 2, шаг 2: чистый перенос** - `0949bb5` (refactor)
4. **Task 2, шаг 3: пути импорта** - `d2f1850` (refactor)
5. **Task 2, шаг 4: общая машинерия** - `e35d193` (feat)

**Plan metadata:** коммит SUMMARY идёт следующим (docs).

## Files Created/Modified

- `nest-library/src/shared/kernel/app-error.ts` - девять кодов, нарушение по полю, `AppError`, `AppErrorOrigin`
- `nest-library/src/shared/kernel/error-reasons.ts`, `field-reasons.ts` - пять и восемь причин, значение равно ключу; `APP_ERROR_DOMAIN`
- `nest-library/src/shared/kernel/sort-direction.ts` - `asc`, `desc`
- `nest-library/src/shared/infrastructure/http/problem-details.ts` - тело RFC 9457, две таблицы
- `nest-library/src/shared/infrastructure/http/validation-exception-factory.ts` - ограничение class-validator в причину
- `nest-library/src/shared/infrastructure/http/app-error-exception.ts` - исключение-обёртка с полем `appError`
- `nest-library/src/shared/infrastructure/pagination/page-token.ts`, `pagination-bounds.ts` - закладка и потолок 100
- `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts`, `memory-persistence.module.ts` - хранилище в памяти и модуль технологии

## Decisions Made

Следовал плану. Решение 1 плана (`domain` не на проводе) вынесено человеку оркестратором.

## Deviations from Plan

None - plan executed exactly as written.

Две мелочи без отклонения от смысла: в `problem-details.ts` общий `detail` для `INTERNAL` — текст `An internal error occurred` (текст план оставлял исполнителю); для записи без ограничений и без вложенных записей фабрика отказа подставляет запасное нарушение `VALUE_NOT_ALLOWED`.

## Issues Encountered

Песочница рабочего дерева отказывается запускать составные команды с `git` и длинные `node -e`; проверки задания записаны в файлы scratchpad и запущены оттуда (текст проверок не менялся, только `require` разрешён от `process.cwd()`).

## Authentication Gates

None.

## Known Stubs

None. `MemoryStore`, `MemoryPersistenceModule`, `AppErrorException`, `toProblemDetails` и остальное пока без потребителей — это намеренно, их подключает план 06-02.

## Threat Flags

None - новых сетевых путей и границ доверия сверх `<threat_model>` плана нет; T-06-01 (утечка из `INTERNAL`) и T-06-02 (мусорная закладка) закрыты проверкой запуском.

## Next Phase Readiness

План 06-02 получает готовые кирпичи общего слоя. В `kernel/app-result.ts` пока живут старые `AppError` и `AppErrorException` — их заменяет 06-02; в двух модулях ещё `new Map()` — их уберут 06-02 и 06-03.

## Self-Check: PASSED

- Созданные файлы на месте (одиннадцать общих файлов, оба документа, SUMMARY).
- Коммиты `7c7965f`, `0066c21`, `0949bb5`, `d2f1850`, `e35d193` входят в историю ветки.
- Критерии: проверка документов, настройки, переносы с историей, поведение машинерии, закрытые таблицы (TS2741), направление импортов, сборка, smoke 14/14, audit — зелёные.

---
*Phase: 06-privesti-etalon-k-kontraktu-provoda*
*Completed: 2026-10-12*
