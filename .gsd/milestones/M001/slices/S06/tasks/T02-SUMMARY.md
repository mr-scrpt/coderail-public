---
id: T02
parent: S06
milestone: M001
provides:
  - ядро: err принимает AppError, пайплайн трёх состояний validate/step/map/run, checkSchema по схеме zod
  - единственный throw проекта в реплаере, глобальный фильтр @Catch() с application/problem+json
  - модуль book целиком в новой форме: сущность и команда — схемы zod, критерии — схемы, классы запроса class-validator
  - страница { items, nextPageToken, totalSize } на токене со skip, предел и закладка в readOffsetPage
  - прогон на 27 случаях с проверкой тела ошибки
requires: []
affects: []
key_files: []
key_decisions: []
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: 25min
verification_result: passed
completed_at: 2026-10-12
blocker_discovered: false
---
# T02: 06-privesti-etalon-k-kontraktu-provoda 02

**# Phase 6 Plan 02: Переворот ядра и модуль book в новой форме Summary**

## What Happened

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
