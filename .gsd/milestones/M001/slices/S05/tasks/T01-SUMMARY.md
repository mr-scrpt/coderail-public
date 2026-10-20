---
id: T01
parent: S05
milestone: M001
provides:
  - POST /books целиком в новой форме каталога видов (14 файлов модуля book на пишущей стороне)
  - Сборка приложения на конфиге через zod: schema-config, constant-token, module-config, constant-tuning
  - nest-library/.parked/ с 8 файлами, у которых преемник появится в планах 05-02 и 05-03
requires: []
affects: []
key_files: []
key_decisions: []
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: 45min
verification_result: passed
completed_at: 2026-10-12
blocker_discovered: false
---
# T01: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu 01

**# Phase 5 Plan 1: Сквозной срез `POST /books` под новую архитектуру Summary**

## What Happened

# Phase 5 Plan 1: Сквозной срез `POST /books` под новую архитектуру Summary

**`POST /books` целиком в каталоге из 24 видов файлов docs/architecture.md: контроллер → маппер → команда → сценарий на Pipeline → узкий пишущий порт → адаптер на памяти, плюс сборка приложения на zod-конфиге с символьным токеном порта.**

## Performance

- **Duration:** 45 min
- **Started:** 2026-10-12T10:05:14Z
- **Completed:** 2026-10-12T10:50:00Z
- **Tasks:** 3 (чекпоинт подлинности пакета, сквозной срез, отказ конфигурации + механические проверки)
- **Files modified:** 25 изменённых/перенесённых + 8 запаркованных + 2 удалённых

## Accomplishments
- `POST /books` проходит все 14 новых видов файлов пишущей стороны модуля `book`, подтверждено прогоном `smoke.ts` (`SMOKE PASSED 1/1`)
- Сборка приложения через четыре файла `bootstrap/config/`: схема окружения без `default`/`optional`, символьный токен, фабрика-модуль, константы хоста и таймаута остановки
- Приложение падает явно и без утечки значений при отсутствующем `PORT`, таймаут остановки на `SIGTERM` берётся из константы
- Файлы с преемником в планах 05-02 и 05-03 запаркованы в `nest-library/.parked/` (8 файлов) через `git mv`, старая форма модуля `book` на пишущей стороне не осталась ни одним файлом
- Все восемь механических проверок задания 3 (отказ конфигурации, каталог видов, направление импортов, конфигурация, форма пишущей стороны, закрытость формы записи, отсутствие комментариев) прошли без добавления кода — все утверждения D-07 были уже доказаны заданием 2

## Task Commits

Задание было выполнено в две отдельные задачи с одним коммитом кода (задание 3 не потребовало изменений — только проверки):

1. **Задание 1: Проверка подлинности пакета `zod`** — без коммита (решение человека, зафиксировано здесь и в отчёте оркестратора); approved: `zod@4.6.6`
2. **Задание 2: `POST /books` целиком в новой форме, вместе со сборкой на конфиге** — `5b76800` (feat)
3. **Задание 3: Отказ конфигурации и механические проверки формы** — без отдельного коммита: все шесть `<automated>` проверок задания прошли на коде, уже закоммиченном в задании 2; новых изменений не требовалось (`git status --short` пуст после прогона всех проверок)

**Plan metadata:** будет записан этим же коммитом SUMMARY.md (docs: complete plan)

## Files Created/Modified

Создано:
- `nest-library/src/bootstrap/config/env.schema-config.ts` — единственная zod-схема окружения (`PORT`, без `default`/`optional`)
- `nest-library/src/bootstrap/config/app-config.constant-token.ts` — символьный токен `SERVER_CONFIG` и форма `ServerConfig`
- `nest-library/src/bootstrap/config/app-config.module-config.ts` — модуль-фабрика, читающий `process.env` ровно здесь
- `nest-library/src/bootstrap/config/server.constant-tuning.ts` — хост и таймаут остановки числами в одном месте
- `nest-library/src/modules/book/application/create-book.command.ts`, `created-book.outcome.ts` — вход и выход сценария отдельными файлами
- `nest-library/src/modules/book/application/book.port-mutation.ts` — узкий пишущий порт книги и его токен
- `nest-library/src/modules/book/infrastructure/persistence/memory-book-table.constant-token.ts` — токен общей таблицы в памяти для будущих mutation/query адаптеров
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts` — объект чистых функций между сущностью и формой записи
- `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts`, `book.dto-response.ts`, `book.mapper-response.ts` — формы провода и маппер ответа

Перенесено с переписыванием (`git mv`, история идёт за файлом):
- `create-book.service.ts` → `application/create-book.mutation.ts`
- `infrastructure/book.repository.ts` → `infrastructure/persistence/memory-book.repository-mutation.ts`
- `infrastructure/insert-book.repo-result.ts` → `infrastructure/persistence/memory-book.record.ts`
- `http/create-book.mapper.ts` → `infrastructure/http/book.mapper-request.ts`
- `http/book.controller.ts` → `infrastructure/http/book.controller.ts`

Изменено на месте: `book.module.ts`, `app.module.ts`, `main.ts`, `test/smoke.ts`, `package.json`, `package-lock.json`

Запарковано в `nest-library/.parked/` (преемник в 05-02): `get-book.service.ts`, `get-book.mapper.ts`
Запарковано в `nest-library/.parked/` (преемник в 05-03): `create-loan.service.ts`, `loan.repository.ts`, `insert-loan.repo-result.ts`, `create-loan.mapper.ts`, `loan.controller.ts`, `loan.module.ts`

Удалено без преемника: `book/infrastructure/find-book-by-id.repo-result.ts`, `loan/infrastructure/find-active-loan-by-book-id.repo-result.ts`

## Decisions Made
- **`zod@4.6.6`** одобрен человеком на блокирующем чекпоинте (2026-10-12): владелец `colinhacks`, MIT, `git+https://github.com/colinhacks/zod.git`, 341 697 718 загрузок за неделю, контигуальные версии `4.6.2`–`4.6.6`. Установлен точной версией через `--save-exact`.
- Оркестратор независимо перепроверил все заявленные факты задания 2 перед тем, как представить их человеку (build, smoke, отказ без `PORT`, направление импортов, закрытость формы записи, пиннинг `zod`, отсутствие комментариев, счётчики файлов) — все подтвердились.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Проверка парковки файлов в задании 2 никогда не совпадала бы при соблюдении требования `git mv`**
- **Found during:** Task 2 (проверка после переноса файлов)
- **Issue:** Третья `<automated>`-строка задания 2 проверяла `git -C . status --porcelain nest-library | grep -qE '^.?.? *nest-library/\.parked/'`. Тот же план требует переноса файлов только через `git mv` (для сохранения истории). `git mv` всегда стейджит перенос как rename, и `git status --porcelain` по умолчанию показывает его как `R  старый/путь -> nest-library/.parked/новый`, где путь назначения стоит ПОСЛЕ `-> `, а не в начале строки. Якорённое регулярное выражение `^.?.? *nest-library/\.parked/` в принципе не может совпасть со строкой такого вида — проверка была бы красной при любом корректном выполнении требования про `git mv`.
- **Fix:** Добавлен флаг `--no-renames` к вызову `git status --porcelain` в этой строке задания 2. С этим флагом git не сворачивает перенос в rename-строку и показывает файл назначения как отдельную запись `A  nest-library/.parked/...`, которая совпадает с якорённым регулярным выражением. Смысл проверки (файлы в `.parked/` действительно отслеживаются git, а не просто лежат на диске) не изменился и не ослаблен.
- **Files modified:** `.planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-01-PLAN.md`
- **Verification:** `git status --porcelain --no-renames nest-library | grep -qE '^.?.? *nest-library/\.parked/'` — exit 0 после фикса; до фикса — exit 1
- **Committed in:** `5b76800` (часть коммита задания 2)

---

**Total deviations:** 1 auto-fixed (1 bug в собственной проверке плана)
**Impact on plan:** Исправление касается только текста проверки внутри `05-01-PLAN.md`, не кода продукта. Условие, которое проверка должна подтверждать (файлы в `.parked/` реально отслежены git), было истинным и до фикса — ложноотрицательным был только текст регулярного выражения.

## Issues Encountered

Наблюдение, не требующее изменений в этом плане (решение зафиксировано, D-07 не пересматривается): сообщение об отказе при отсутствующем `PORT` — это `ZodError` вида `"expected": "number", "received": "NaN", "path": ["PORT"], "message": "Invalid input: expected number, received NaN"`. Все три утверждения из must-haves выполнены (ненулевой код выхода, имя переменной `PORT` названо, никакое значение не подставлено молча), но формулировка описывает несовпадение типа, а не отсутствие переменной — потому что `z.coerce.number()` превращает `undefined` в `NaN` до проверки границ. Стоит учесть при следующей фазе, нужно ли менять формулировку (например, явной проверкой на `undefined` до `coerce`) — сама схема и подход (`zod` без `default`/`optional`) пересмотру не подлежат.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Готово для плана 05-02 (сторона чтения, `GET /books` с критерием, проекцией и страницей): пишущий порт `BOOK_PORT_MUTATION` экспортируется из `BookModule`, таблица в памяти доступна по токену `MEMORY_BOOK_TABLE` для совместного читающего адаптера; запаркованные `get-book.service.ts` и `get-book.mapper.ts` ждут своего преемника.
- Готово для плана 05-03 (модуль `loan` по проверенной форме): все шесть файлов модуля `loan` на пишущей стороне и `loan.module.ts` запаркованы, ждут переноса по уже проверенной форме записи.
- Блокеров нет. Единственное открытое наблюдение — формулировка сообщения об отказе конфигурации (см. «Issues Encountered») — не блокирует план и не требует действия сейчас.

## Self-Check: PASSED

Все перечисленные в `key-files` файлы найдены на диске (`ls -la`), коммиты `5b76800` (задание 2) и `1893602` (метаданные плана) подтверждены как предки `HEAD` (`git merge-base --is-ancestor`).

---
*Phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu*
*Completed: 2026-10-12*
