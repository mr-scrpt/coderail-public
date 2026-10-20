---
phase: 261018-j8t
plan: 01
subsystem: nest-library / shared kernel, memory persistence, domain, modules
tags: [normalize-uuid, page-skip, pipeline-entry, parameter-names, symmetry, docs]
requires: [261016-lba]
provides:
  - "примитив ядра `normalizeUuid` (обрезка через `normalizeText` и строчные буквы); `id` книги, `id` и `bookId` выдачи нормализуются им"
  - "`readOffsetPage` сам отказывает неверному `skip` причиной `VALUE_NOT_ALLOWED` по полю `skip`"
  - "в `pipeline.ts` единственный экспорт — `Pipeline`, вход в конвейер один"
  - "параметры конструктора и фабрики, несущие зависимость, названы по типу в шести местах"
  - "прогон 85/85, документы говорят то же, что код"
affects: [docs/architecture.md, docs/wire-contract.md, nest-library/README.md]
tech-stack:
  added: []
  patterns: ["примитив ядра для идентификатора на примитиве текста", "машинерия страницы проверяет вход независимо от края", "один вход в конвейер", "параметр зависимости именем своего типа"]
key-files:
  created:
    - .planning/quick/261018-j8t-kod-etalona-po-resheniyam-cheloveka-2026/check-code.cjs
  modified:
    - nest-library/src/shared/kernel/text-normalization.ts
    - nest-library/src/modules/book/domain/book.normalizer.ts
    - nest-library/src/modules/loan/domain/loan.normalizer.ts
    - nest-library/test/smoke.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts
    - nest-library/src/shared/kernel/pipeline.ts
    - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts
    - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts
    - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts
    - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts
    - nest-library/src/modules/book/book.module.ts
    - nest-library/src/app.module.ts
    - docs/architecture.md
    - docs/wire-contract.md
    - nest-library/README.md
decisions:
  - "WR-03: идентификаторы приводятся к строчным в роли normalize примитивом ядра normalizeUuid (решение человека 2026-10-18)"
  - "WR-02: readOffsetPage проверяет skip сам, существующей причиной VALUE_NOT_ALLOWED; WR-01: тип и форму проверяет край, смысл — сценарий и машинерия (решение человека 2026-10-18)"
  - "IN-02: единственный вход в конвейер — Pipeline.start(), классы состояний не экспортируются (решение человека 2026-10-18)"
  - "Решение c: правило имени по типу распространено на параметры конструктора и фабрики (решение человека 2026-10-18)"
metrics:
  duration: "около 25 минут"
  completed: 2026-10-18
status: complete
commits: 4
plan_head_before: d354860f581b1652aa836406451f90eb59235032
plan_head_after: 7c5bc34cf4bd3eb5736d10857e18529a4810c7ab
actuals:
  tokens: 17000
  tasks: 3
  commits: 4
---

# Quick 261018-j8t: код эталона по решениям человека 2026-10-18

Четыре точечные правки `nest-library/src` (идентификаторы к строчным в роли `normalize`; сдвиг страницы в машинерии; единственный вход в конвейер; имена параметров зависимости по типу), два дымовых случая (83 и 84) и фразы в трёх документах. Сборка чистая, прогон `IMPORTS PASSED 90 files` и `SMOKE PASSED 85/85`, программа сверки `CHECK PASSED`.

## Что сделано

| Задача | Коммит | Путей | Прогон |
|---|---|---|---|
| 1 (tracer) идентификаторы | `580c4a5` fix(quick-261018-j8t): identifiers normalized by normalizeUuid - trim and lower case | 7 | `IMPORTS PASSED 90 files`, `SMOKE PASSED 85/85` |
| 2а сдвиг страницы | `b4fe262` fix(quick-261018-j8t): page machinery checks skip on its own | 4 | `SMOKE PASSED 85/85`, `SKIP REFUSED` |
| 2б вход в конвейер | `075261c` refactor(quick-261018-j8t): one entry into the pipeline - Pipeline.start() | 2 | `SMOKE PASSED 85/85` |
| 3 имена параметров, сверка | `7c5bc34` refactor(quick-261018-j8t): dependency parameters named by their type, check program | 8 | `IMPORTS PASSED 90 files`, `SMOKE PASSED 85/85`, `CHECK PASSED` |

Файлы по коммитам:

1. `nest-library/src/shared/kernel/text-normalization.ts`, `nest-library/src/modules/book/domain/book.normalizer.ts`, `nest-library/src/modules/loan/domain/loan.normalizer.ts`, `nest-library/test/smoke.ts`, `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`.
2. `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts`, `nest-library/README.md`, `docs/wire-contract.md`, `docs/architecture.md`.
3. `nest-library/src/shared/kernel/pipeline.ts`, `docs/architecture.md`.
4. четыре адаптера `memory-book.repository.ts`, `memory-book.queries.ts`, `memory-loan.repository.ts`, `memory-loan.queries.ts`; `nest-library/src/modules/book/book.module.ts`, `nest-library/src/app.module.ts`, `docs/architecture.md`, `.planning/quick/261018-j8t-kod-etalona-po-resheniyam-cheloveka-2026/check-code.cjs`.

## Красные доказательства

**1. Прогон до правки нормализатора (задача 1, шаг 1)** — счёт 85 и два новых случая, `normalizeText` ещё на всех идентификаторах:

```
SMOKE 83 GET /books/:id upper-case id 200 FAILED expected=200 with the same book for the upper-case id got=404 {"type":"urn:nest-library:error/BOOK_NOT_FOUND","status":404,"title":"Resource not found","detail":"book 617766B8-B9E2-49FE-A62C-E00F4D924F9B not found","instance":"/books/617766B8-B9E2-49FE-A62C-E00F4D924F9B"}
SMOKE 84 GET /loans/:id upper-case id 200 FAILED expected=200 with the same loan for the upper-case id got=404 {"type":"urn:nest-library:error/LOAN_NOT_FOUND","status":404,"title":"Resource not found","detail":"loan D726F9BC-0864-451B-900A-E67CBF433AC6 not found","instance":"/loans/D726F9BC-0864-451B-900A-E67CBF433AC6"}
SMOKE FAILED 83/85
```

Код выхода прогона — 1.

**2. Сдвиг страницы (задача 2, шаг 1)** — команда третьей строки `verify` на дереве после задачи 1, до правки `memory-read.ts`: код выхода 1, вывода нет (отрицательный сдвиг давал `ok: true`). После вставки трёх строк та же команда печатает `SKIP REFUSED`, код 0. В `pipeline.ts` на базе было 5 строк, начинающихся с `export` (`Pipeline` и четыре класса состояний); после правки — 1.

**3. Программа сверки до переименований (задача 3, шаг 1)** — на дереве после задач 1 и 2, код выхода 1, сбои ровно по (б), (ж), (з); пункты (а), (в), (г), (д), (е) прошли:

```
CHECK FAULT (б) lines with the old parameter name 'store: MemoryStore' in nest-library/src: 4 (expected 0)
CHECK FAULT (б) lines with '(books: BookQueries)' in nest-library/src: 1 (expected 0)
CHECK FAULT (б) lines with '(books: BookApi)' in nest-library/src: 1 (expected 0)
CHECK FAULT (б) lines with 'memoryStore: MemoryStore' in nest-library/src: 0 (expected 4)
CHECK FAULT (б) nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts: differs from cb70c87 beyond the decided change (constructor parameter memoryStore, two lines)
CHECK FAULT (б) nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts: differs from cb70c87 beyond the decided change (constructor parameter memoryStore, two lines)
CHECK FAULT (б) nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts: differs from cb70c87 beyond the decided change (constructor parameter memoryStore, two lines)
CHECK FAULT (б) nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts: differs from cb70c87 beyond the decided change (constructor parameter memoryStore, two lines)
CHECK FAULT (б) nest-library/src/modules/book/book.module.ts: differs from cb70c87 beyond the decided change (factory parameter bookQueries, one line)
CHECK FAULT (б) nest-library/src/app.module.ts: differs from cb70c87 beyond the decided change (factory parameter bookApi, one line)
CHECK FAULT (ж) docs/architecture.md: missing «расширено на параметры решением 2026-10-18»
CHECK FAULT (ж) docs/architecture.md: missing the whole line of the parameter-name rule
CHECK FAULT (з) changed paths against cb70c87: 9 (expected 15); missing ["nest-library/src/app.module.ts","nest-library/src/modules/book/book.module.ts","nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts","nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts","nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts","nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts"], extra []
```

После этой красной строки в программе поправлена одна мелочь: подсчёт строк со `store: MemoryStore` вёл вычитание строк `memoryStore: MemoryStore` (в них подстрока `store: MemoryStore` не встречается из-за заглавной `S`, вычитание было лишним); теперь считается ровно по факту 6. На результат не влияет.

## Итоговые проверки (дословно)

`npm --prefix nest-library run build` — код 0:

```
> build
> tsc
```

`npm --prefix nest-library run smoke` — код 0 (цветовые коды Nest убраны):

```
> smoke
> node dist/test/check-imports.js && PORT=0 node dist/test/smoke.js

IMPORTS PASSED 90 files
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [NestFactory] Starting Nest application...
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [InstanceLoader] AppModule dependencies initialized +5ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [InstanceLoader] AppConfigModule dependencies initialized +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [InstanceLoader] MemoryPersistenceModule dependencies initialized +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [InstanceLoader] BookModule dependencies initialized +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [InstanceLoader] LoanModule dependencies initialized +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [RoutesResolver] BookController {/books}: +2ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [RouterExplorer] Mapped {/books, POST} route +1ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [RouterExplorer] Mapped {/books, GET} route +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [RouterExplorer] Mapped {/books/:id, GET} route +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [RoutesResolver] LoanController {/loans}: +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [RouterExplorer] Mapped {/loans, POST} route +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [RouterExplorer] Mapped {/loans, GET} route +0ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [RouterExplorer] Mapped {/loans/:id, GET} route +1ms
[Nest] 2112210  - 10/18/2026, 2:17:09 PM     LOG [NestApplication] Nest application successfully started +0ms
SMOKE 1 POST /books x3 201 OK
SMOKE 2 POST /books empty body 400 OK
SMOKE 3 POST /books wrong types 400 OK
SMOKE 4 POST /books extra field 400 OK
SMOKE 5 POST /books long title 400 OK
SMOKE 6 POST /books blank title 400 OK
SMOKE 7 POST /books malformed json 400 OK
SMOKE 8 POST /books body over 100kb 413 OK
SMOKE 9 POST /books charset=iso-8859-1 415 OK
SMOKE 10 GET /nope 404 OK
SMOKE 11 GET /books/:id 200 OK
SMOKE 12 GET /books/:id missing 404 OK
SMOKE 13 GET /books/unknown 400 OK
SMOKE 14 GET /books/%FF 400 OK
SMOKE 15 GET /books 200 OK
SMOKE 16 GET /books no match 200 OK
SMOKE 17 GET /books?author 200 OK
SMOKE 18 GET /books?search 200 OK
SMOKE 19 GET /books?sortDir=desc 200 OK
SMOKE 20 GET /books first page 200 OK
SMOKE 21 GET /books next page 200 OK
SMOKE 22 GET /books last page 200 OK
SMOKE 23 GET /books?skip 200 OK
SMOKE 24 GET /books skip past end 200 OK
SMOKE 25 GET /books without pageSize 400 OK
SMOKE 26 GET /books?pageSize=empty 400 OK
SMOKE 27 GET /books without pageToken 400 OK
SMOKE 28 GET /books without skip 400 OK
SMOKE 29 GET /books?skip=empty 400 OK
SMOKE 30 GET /books without sortKey 400 OK
SMOKE 31 GET /books without sortDir 400 OK
SMOKE 32 GET /books?pageSize=1e1 400 OK
SMOKE 33 GET /books?skip=-1 400 OK
SMOKE 34 GET /books?sortKey=unknown 400 OK
SMOKE 35 GET /books extra param 400 OK
SMOKE 36 GET /books?pageSize=101 400 OK
SMOKE 37 GET /books?pageSize=0 400 OK
SMOKE 38 GET /books?pageToken=bad 400 OK
SMOKE 39 GET /books?pageToken=padded 400 OK
SMOKE 40 GET /books?search=long 400 OK
SMOKE 41 GET /books?author=empty 400 OK
SMOKE 42 POST /loans 201 OK
SMOKE 43 POST /loans again 400 OK
SMOKE 44 POST /loans missing book 404 OK
SMOKE 45 POST /loans empty body 400 OK
SMOKE 46 POST /loans wrong types 400 OK
SMOKE 47 POST /loans unknown book id 400 OK
SMOKE 48 POST /loans after refusals 201 OK
SMOKE 49 POST /loans padded ids 201 OK
SMOKE 50 GET /loans/:id 200 OK
SMOKE 51 GET /loans/:id missing 404 OK
SMOKE 52 GET /loans/unknown 400 OK
SMOKE 53 GET /loans 200 OK
SMOKE 54 GET /loans no match 200 OK
SMOKE 55 GET /loans?bookId 200 OK
SMOKE 56 GET /loans?memberId 200 OK
SMOKE 57 GET /loans?sortDir=desc 200 OK
SMOKE 58 GET /loans first page 200 OK
SMOKE 59 GET /loans next page 200 OK
SMOKE 60 GET /loans last page 200 OK
SMOKE 61 GET /loans?skip 200 OK
SMOKE 62 GET /loans skip past end 200 OK
SMOKE 63 GET /loans without pageSize 400 OK
SMOKE 64 GET /loans?pageSize=empty 400 OK
SMOKE 65 GET /loans without pageToken 400 OK
SMOKE 66 GET /loans without skip 400 OK
SMOKE 67 GET /loans?skip=empty 400 OK
SMOKE 68 GET /loans without sortKey 400 OK
SMOKE 69 GET /loans without sortDir 400 OK
SMOKE 70 GET /loans?skip=-1 400 OK
SMOKE 71 GET /loans?sortKey=unknown 400 OK
SMOKE 72 GET /loans extra param 400 OK
SMOKE 73 GET /loans?pageSize=101 400 OK
SMOKE 74 GET /loans?pageSize=0 400 OK
SMOKE 75 GET /loans?pageToken=bad 400 OK
SMOKE 76 GET /loans?memberId=long 400 OK
SMOKE 77 GET /loans?bookId=empty 400 OK
SMOKE 78 POST /books padded title 201 OK
SMOKE 79 GET /books/:id padded title 200 OK
SMOKE 80 GET /books?author padded 200 OK
SMOKE 81 GET /books/:id padded id 200 OK
SMOKE 82 GET /loans/:id padded id 200 OK
SMOKE 83 GET /books/:id upper-case id 200 OK
SMOKE 84 GET /loans/:id upper-case id 200 OK
[Nest] 2112210  - 10/18/2026, 2:17:09 PM   ERROR [AppErrorFilter] Error: smoke storage failure marker
    at Object.getBook (.../nest-library/dist/test/smoke.js:153:35)
    at GetBookQueryHandler.findBook (.../nest-library/dist/src/modules/book/application/queries/get-book.query-handler.js:41:45)
    at .../nest-library/dist/src/modules/book/application/queries/get-book.query-handler.js:33:33
    at .../nest-library/dist/src/shared/kernel/pipeline.js:36:32
    at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
    at async PipelineEnd.fn (.../nest-library/dist/src/shared/kernel/pipeline.js:42:28)
SMOKE 85 GET /books/:id storage failure 500 OK
SMOKE PASSED 85/85
```

(В стеке сбоя хранилища абсолютные пути worktree заменены на `...`; это ожидаемая запись ошибки случая 85, не сбой.)

`node .planning/quick/261018-j8t-kod-etalona-po-resheniyam-cheloveka-2026/check-code.cjs` — код 0:

```
CHECK PASSED
```

`git grep -n -e "store: MemoryStore" -e "books: BookQueries" -e "books: BookApi" -- nest-library/src` — пусто (код 1, прежних имён параметров нет).

Одностроковые проверки задач: `UUID NORMALIZED` (задача 1), `SKIP REFUSED` (задача 2), в `pipeline.ts` `grep -c '^export'` = 1, `grep -c "SMOKE PASSED 85/85" nest-library/README.md` = 1.

## Границы правки (пункт (з) программы сверки)

Против `cb70c87` изменены ровно 15 путей кода и документов, файлов `.ts` под `nest-library/src` — 90. Не тронуты: край (`*.dto-request.ts`), схемы (`*.entity.ts`, `*.command.ts`, `*.query.ts`), `ensureBookFree` и порты, тело `normalizeText`, `field-reasons.ts` (по-прежнему восемь причин), `test/check-imports.ts`, `package.json` и `package-lock.json`, оба `CLAUDE.md`, `.claude/skills/`, `06-REVIEW.md`, `06-REVIEW-DISPOSITION.md`. `ROADMAP.md` не менялся.

## Расхождения описания с деревом (Д1–Д6 плана), для возражений человека

- **Д1.** Путь сборки — `nest-library/dist/src/shared/infrastructure/persistence/memory/memory-read.js` и `nest-library/dist/src/shared/kernel/text-normalization.js` (`rootDir: "."`), а не `dist/shared/…`; описание само просило уточнить путь.
- **Д2 (выделено).** Три лишние строки документов сверх названных в описании: «сегодня только обрезка» в строке вида `*.normalizer.ts` (`docs/architecture.md:219` и `nest-library/README.md:266`) и «обрезает пробелы по краям» в таблице ступеней (`nest-library/README.md:108`) стали бы неверными после `normalizeUuid`; исправлены тем же решением (3) — замены Р2, Р6, Р10.
- **Д3.** Счёт случаев найден grep'ом: `docs/architecture.md:12` («прогон 83/83»), `nest-library/README.md:19` (три места: словами, `SMOKE PASSED`, `SMOKE FAILED`), `nest-library/README.md:119` (словами) — Р1, Р5, Р7. В `docs/wire-contract.md` и прочих `docs/` счёта нет.
- **Д4 (выделено).** Тело `normalizeUuid` в коде — `return normalizeText(value).toLowerCase();`, а не повтор обрезки внутри примитива. Причина: записанное правило `docs/architecture.md` «Обрезка в `src` записана в одном месте — в примитиве» стало бы ложным при повторе обрезки. Поведение то же («обрезка пробелов плюс строчные буквы»), проверки (д) и (е) проходят.
- **Д5.** В проверке (ж) описания подстрока «решение 2026-10-18 по WR-02» для `docs/architecture.md` не совпадала с текстом, который описание само велит вписать («решение 2026-10-18 по WR-01 и WR-02»). Вписан текст описания (Р15); в архитектуре проверяется «решение 2026-10-18 по WR-01 и WR-02», «решение 2026-10-18 по WR-02» — в `docs/wire-contract.md` (Р14).
- **Д6.** «`items` равно `[2]`» в проверке (г) — это `value.items` (форма результата `{ ok: true, value }`).

При исполнении других расхождений с деревом не найдено: строки, на которые ссылается план (номера и тексты «было»), совпали; каждая замена документов встретилась в файле ровно один раз.

## Deviations from Plan

None - plan executed exactly as written (кроме правки подсчёта в `check-code.cjs`, описанной в разделе «Красные доказательства»).

## Known Stubs

Нет.

## Threat Flags

Нет новых поверхностей: маршрутов, пакетов, хранимых данных и причин отказа квик не добавляет; T-j8t-01…03 закрыты (сдвиг, вход в конвейер, регистр идентификатора).

## Self-Check: PASSED

- Коммиты `580c4a5`, `b4fe262`, `075261c`, `7c5bc34` есть в истории ветки `worktree-agent-abe974cad6cbc0322`.
- `check-code.cjs` существует и даёт `CHECK PASSED`; сборка и прогон зелёные.
