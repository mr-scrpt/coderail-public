---
phase: 06-privesti-etalon-k-kontraktu-provoda
plan: 02
subsystem: api
tags: [nestjs, rfc-9457, zod, class-validator, pipeline, pagination, in-memory-store]

requires:
  - phase: 06-privesti-etalon-k-kontraktu-provoda
    provides: "план 06-01: модель ошибки, тело RFC 9457, фабрика отказа края, токен страницы, MemoryStore"
provides:
  - "ядро: err принимает AppError, пайплайн трёх состояний validate/step/map/run, checkSchema по схеме zod"
  - "единственный throw проекта в реплаере, глобальный фильтр @Catch() с application/problem+json"
  - "модуль book целиком в новой форме: сущность и команда — схемы zod, критерии — схемы, классы запроса class-validator"
  - "страница { items, nextPageToken, totalSize } на токене со skip, предел и закладка в readOffsetPage"
  - "прогон на 27 случаях с проверкой тела ошибки"
affects: [06-03]

actuals:
  tokens: 16000
  tasks: 2
  commits: 4

tech-stack:
  added: []
  patterns:
    - "пайплайн трёх состояний: PipelineStart (только validate) -> PipelineSteps (step, map) -> PipelineEnd (только run)"
    - "край проверяет форму классами class-validator, смысл проверяет validate по схеме zod"
    - "контроллер: одна строка через this.replier.reply(...), единственный throw в реплаере"
    - "адаптеры берут таблицу по имени из MemoryStore, модуль предмета хранилище не создаёт"
    - "readOffsetPage: предел размера страницы и разбор закладки в общей машинерии чтения"

key-files:
  created:
    - nest-library/src/shared/kernel/schema-check.ts
    - nest-library/src/shared/infrastructure/http/http-replier.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts
    - nest-library/src/modules/book/application/book.constant-error-codes.ts
  modified:
    - nest-library/src/shared/kernel/app-result.ts
    - nest-library/src/shared/kernel/pipeline.ts
    - nest-library/src/shared/kernel/page.ts
    - nest-library/src/shared/infrastructure/http/app-error-filter.ts
    - nest-library/src/app.ts
    - nest-library/src/app.module.ts
    - nest-library/src/modules/book/book.module.ts
    - nest-library/src/modules/book/domain/book.entity.ts
    - nest-library/src/modules/book/application/create-book.command.ts
    - nest-library/src/modules/book/application/create-book.mutation.ts
    - nest-library/src/modules/book/application/get-book.criteria.ts
    - nest-library/src/modules/book/application/get-book.query.ts
    - nest-library/src/modules/book/application/list-books.criteria.ts
    - nest-library/src/modules/book/application/list-books.query.ts
    - nest-library/src/modules/book/application/list-books.constant-tuning.ts
    - nest-library/src/modules/book/application/book.port-query.ts
    - nest-library/src/modules/book/infrastructure/http/book.controller.ts
    - nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts
    - nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts
    - nest-library/src/modules/book/infrastructure/http/book.dto-response.ts
    - nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts
    - nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts
    - nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts
    - nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts
    - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts
    - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts
    - nest-library/test/smoke.ts
  deleted:
    - nest-library/src/modules/book/infrastructure/persistence/memory-book-table.constant-token.ts
  parked:
    - nest-library/.parked/create-loan.mutation.ts
    - nest-library/.parked/loan.controller.ts
    - nest-library/.parked/loan.module.ts

key-decisions:
  - "Парковка по решению 12 плана: четыре файла уходят в nest-library/.parked/ чистым git mv; get-book.query.ts вернулся заданием 2, три файла loan ждут плана 06-03"
  - "Фильтр переводит HttpException со статусом 400 в VALIDATION_FAILED / MALFORMED_REQUEST и 404 в NOT_FOUND / ROUTE_NOT_FOUND с постоянными текстами, всё прочее в INTERNAL (решение 11 плана)"
  - "checkSchema берёт первое замечание zod; message ошибки равен тексту замечания, причина верхнего уровня и домен приходят из origin модуля"

patterns-established:
  - "Перенос файла и правка содержимого — отдельные коммиты (git log --follow видит историю get-book.query.ts)"
  - "Сквозной срез на одном маршруте (POST /books) до размножения формы на чтение"

requirements-completed: [NEXT-01]

coverage:
  - id: D1
    description: "POST /books проходит новый путь: край, контроллер в одну строку, реплаер, validate по схеме, MemoryStore, фильтр и тело RFC 9457 (случаи 1-7)"
    requirement: NEXT-01
    verification:
      - kind: e2e
        ref: "npm --prefix nest-library run smoke -> SMOKE 1..7 OK, SMOKE PASSED 7/7 после задания 1"
        status: pass
    human_judgment: false
  - id: D2
    description: "GET /books/:id и GET /books на токене со skip, страница { items, nextPageToken, totalSize }, предел и закладка в общей машинерии (случаи 8-27)"
    requirement: NEXT-01
    verification:
      - kind: e2e
        ref: "npm --prefix nest-library run smoke -> SMOKE PASSED 27/27 в порядке таблицы плана"
        status: pass
    human_judgment: false
  - id: D3
    description: "Цепочка без validate, с двумя validate и со step после map не компилируется (TS2339), правильная собирается"
    requirement: NEXT-01
    verification:
      - kind: other
        ref: "проверка задания 1: tsc --strict на четырёх копиях цепочки"
        status: pass
    human_judgment: false
  - id: D4
    description: "throw только в http-replier.ts, new Map только в memory-store.ts, unwrap нет, классы запроса импортируются значением, модули не создают хранилище"
    requirement: NEXT-01
    verification:
      - kind: other
        ref: "проверка sweeps задания 2 и tracer-проверка"
        status: pass
    human_judgment: false
  - id: D5
    description: "Форма видов модуля book и направление импортов держатся (65 файлов, 164 связи)"
    requirement: NEXT-01
    verification:
      - kind: other
        ref: "три проверки формы и направления в задании 2"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-10-12
status: complete
plan_head_before: 431bce54e557f6732d4bdc2c2dbea96fe2bb5e5e
plan_head_after: 6d04fcc9256f3cb3e62d1d44635395ac1f18d9b8
commits: 4
---

# Phase 6 Plan 02: Переворот ядра и модуль book в новой форме Summary

**Ядро перевёрнуто на ошибку по google.rpc.Code и тело RFC 9457 с единственным throw в реплаере, пайплайн трёх состояний validate/step/map закрыт типами (TS2339), модуль book целиком на схемах zod, классах class-validator на краю и странице { items, nextPageToken, totalSize } на токене со skip: 27 из 27.**

## Performance

- **Duration:** около 25 мин
- **Completed:** 2026-10-12T19:06:00Z
- **Tasks:** 2 (трассирующий срез POST /books и расширение на чтение)
- **Files modified:** 35 в nest-library по diff от базы (780 вставок, 322 удаления)

## Accomplishments

- Сквозной срез `POST /books` прошёл весь новый путь с первого запуска: 7 из 7 (тело `{}`, неверные типы, лишнее поле, слишком длинное название, нечитаемый JSON, неизвестный маршрут). Отказ ничего не создаёт: в списке потом ровно три книги.
- Ядро: `err` принимает `AppError` целиком, `Pipeline` стал тремя состояниями, `checkSchema` переводит ответ zod в `VALIDATION_FAILED` с одним нарушением по полю (`INVALID_UUID`, `LENGTH_OUT_OF_RANGE`, `WRONG_TYPE`, `VALUE_NOT_ALLOWED`, `INVALID_FORMAT`).
- Общий HTTP: реплаер по токену `HTTP_REPLIER` с единственным `throw`; глобальный `@Catch()`-фильтр отдаёт `application/problem+json` с `instance` = `request.path`; глобальный `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `stopAtFirstError`, `transform`) с фабрикой плана 06-01.
- Сторона чтения: `readOffsetPage` держит предел `min(50, 100)` и разбор закладки (`PAGE_SIZE_OUT_OF_BOUNDS`, `PAGE_TOKEN_INVALID`), `skip` складывается со смещением из токена, `skip` за концом даёт пустую страницу.
- `GET /books/unknown` — 400 `INVALID_UUID` от схемы; нулевой UUID — 404 `BOOK_NOT_FOUND` без `errors`.
- Модуль `book` импортирует `MemoryPersistenceModule`, `new Map` в модулях больше нет, файл `memory-book-table.constant-token.ts` удалён.
- Проверки: строгий `tsc` чист, `SMOKE PASSED 27/27` в порядке таблицы, все проверки sweeps / направления импортов / формы видов зелёные.

## Task Commits

1. **Парковка четырёх файлов (чистый git mv)** - `1b6edc6` (refactor)
2. **Задание 1: POST /books сквозным срезом** - `12c4ac3` (feat)
3. **Возврат get-book.query.ts из парковки (чистый git mv)** - `0078113` (refactor)
4. **Задание 2: GET /books/:id и GET /books** - `6d04fcc` (feat)

**Plan metadata:** коммит SUMMARY идёт следующим (docs).

Трассирующий гейт: после задания 1 проверки перезапущены целиком, результат 7/7; `⚡ Tracer verified end-to-end — expanding`.

## Files Created/Modified

- `nest-library/src/shared/kernel/schema-check.ts` - `checkSchema(schema, input, origin)`
- `nest-library/src/shared/infrastructure/http/http-replier.ts` - реплаер и провайдер, единственный throw
- `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts` - `readOffsetPage`
- `nest-library/src/modules/book/application/book.constant-error-codes.ts` - домен и причины модуля
- `nest-library/src/modules/book/**` - сущность, команда и критерии как схемы; сценарии на validate/step/map; классы запроса; адаптеры на MemoryStore
- `nest-library/.parked/` - три файла `loan`, вернутся в плане 06-03
- `nest-library/test/smoke.ts` - 27 случаев и проверка тела ошибки по правилам плана

## Decisions Made

Следовал плану, включая решения 11 и 12. Исполнительских решений сверх плана не принималось.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

Песочница рабочего дерева отказывается запускать составные команды с `git`, heredoc и `bash file`. Проверки `<automated>` извлечены из плана в файлы scratchpad (текст проверок не менялся) и запущены `node <файл>`; shell-проверки (`npm ci`, сборка, прогон) выполнены теми же командами по отдельности. Проверка парковки задания 1 (`t1-6`) верна только для состояния после задания 1; после задания 2 её роль играет последняя проверка задания 2.

## Authentication Gates

None.

## Known Stubs

None.

## Threat Flags

None - новых сетевых путей и границ доверия сверх `<threat_model>` плана нет. Смягчения T-06-03, T-06-05, T-06-06, T-06-07 подтверждены прогоном (случаи 2-6, 24, 7 и проверка `originalUrl` отсутствует в фильтре).

## Next Phase Readiness

Модуль `loan` ждёт план 06-03: три файла в `nest-library/.parked/`, `LoanModule` убран из `app.module.ts`, `POST /loans` недоступен. Форма сценария, контроллера, класса запроса и адаптера на `MemoryStore` проверена на книгах и готова к повтору. В `memory-loan-table.constant-token.ts` и `loan.module.ts` (в парковке) ещё живёт `new Map`.

## Self-Check: PASSED

- Созданные файлы на месте (`schema-check.ts`, `http-replier.ts`, `memory-read.ts`, `book.constant-error-codes.ts`).
- Коммиты `1b6edc6`, `12c4ac3`, `0078113`, `6d04fcc` входят в историю ветки.
- Критерии заданий 1 и 2 и проверки плана зелёные: сборка, smoke 7/7 и 27/27, TS2339 для неверных цепочек, sweeps, направление импортов, форма видов, история `get-book.query.ts`.

---
*Phase: 06-privesti-etalon-k-kontraktu-provoda*
*Completed: 2026-10-12*
