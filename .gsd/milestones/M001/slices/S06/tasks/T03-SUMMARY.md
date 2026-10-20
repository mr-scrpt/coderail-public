---
id: T03
parent: S06
milestone: M001
provides:
  - модуль loan на той же форме, что book; POST /loans с отказом FAILED_PRECONDITION
  - двадцать пять видов файлов, 44 члена; 67 файлов в src, 68 с прогоном
  - прогон на 34 случаях, SMOKE PASSED 34/34
  - README по готовому коду; статусы обоих документов контракта «соответствует с фазы 6»
requires: []
affects: []
key_files: []
key_decisions: []
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: 5min
verification_result: passed
completed_at: 2026-10-12
blocker_discovered: false
---
# T03: 06-privesti-etalon-k-kontraktu-provoda 03

**# Phase 6 Plan 03: Модуль loan и закрытие фазы Summary**

## What Happened

# Phase 6 Plan 03: Модуль loan и закрытие фазы Summary

**Модуль `loan` на форме `book` с отказом `FAILED_PRECONDITION` для выданной книги, прогон 34/34, сквозные проверки дерева из 68 файлов и README по готовому коду**

## Performance

- **Duration:** около 5 мин по времени коммитов (10c3907 в 22:16 до e4b0e6d в 22:21 по +03:00), плюс чтение плана и образцов до первого коммита
- **Completed:** 2026-10-12
- **Tasks:** 2
- **Files modified:** 16 (379 вставок, 117 удалений)

## Accomplishments

- `POST /loans` работает в новом пути ошибки: цепочка `validate → takeBook → ensureBookFree → addLoan → map`; повторная выдача — 400 `Precondition failed` с типом `urn:nest-library:error/BOOK_ALREADY_LOANED` без `errors`, отсутствующая книга — 404 `BOOK_NOT_FOUND` (домен `loan`) без `errors`.
- Край и схема закрыты на втором маршруте записи: пустое тело даёт `FIELD_REQUIRED`, `memberId: 2` — `WRONG_TYPE`, `bookId: "unknown"` — `INVALID_UUID` с типом `LOAN_INVALID`; после отказов Neuromancer выдаётся с 201, то есть отказ ничего не создал.
- Второй член у каждого вида, где он возможен: `constant-error-codes` — 2, `entity` — 2, `dto-request` — 4; `constant-token` остался с одним членом (`app-config.constant-token.ts`) после удаления токена таблицы выдач.
- `README.md` переписан по готовому коду: девять кодов с таблицей, четыре маршрута, запрос списка, 34 случая по именам, каталог 25 видов с 44 членами, 23 файла вне каталога, список того, чего в проекте нет.
- Статусы `docs/architecture.md` и `docs/wire-contract.md` говорят «соответствует с фазы 6»; раздел 13 контракта не тронут.

## Task Commits

1. **Задание 1, возврат из парковки (чистый `git mv`)** — `10c3907` (refactor)
2. **Задание 1, модуль loan, прогон 28–34** — `b0942f4` (feat)
3. **Задание 2, README и статусы документов** — `e4b0e6d` (docs)

**Plan metadata:** коммит этого SUMMARY следует за ними.

## Files Created/Modified

- `nest-library/src/modules/loan/application/loan.constant-error-codes.ts` — домен `loan`, три причины, `LOAN_INVALID_INPUT`
- `nest-library/src/modules/loan/application/create-loan.mutation.ts` — сценарий выдачи на `Pipeline`, два пишущих порта
- `nest-library/src/modules/loan/loan.module.ts` — `imports: [BookModule, MemoryPersistenceModule]`, реплаер, привязка порта
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` — маршрут в одну строку через реплаер
- `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts` — класс с проверками формы
- `nest-library/src/modules/loan/domain/loan.entity.ts`, `application/create-loan.command.ts` — схемы zod
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts`, `memory-loan.repository-mutation.ts` — имя таблицы рядом с записью, таблица берётся у `MemoryStore`
- `nest-library/src/app.module.ts` — `LoanModule` вернулся в сборку
- `nest-library/test/smoke.ts` — случаи 28–34, `TOTAL_CASES = 34`
- `nest-library/README.md`, `docs/architecture.md`, `docs/wire-contract.md` — описание и статусы

## Decisions Made

Следовал плану. `domain` по-прежнему не выводится в тело ответа (решение 1 плана 06-01), причина видна в `type`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Регулярное выражение в `<automated>` проверке согласованности документов видит 15 случаев прогона из 34**
- **Found during:** Задание 2, проверка 3
- **Issue:** проверка собирает имена случаев по `check\(\s*([0-9]+),\s*"…"` и требует 34, но 19 случаев в `test/smoke.ts` вызываются через помощник `checkProblem(n, "name", …)` (он существует с плана 06-02), и они под шаблон не попадают; проверка при любом корректном коде показывает 15 и падает
- **Fix:** проверка запущена с шаблоном `check(?:Problem)?\(` — всё остальное в тексте проверки без изменений; код `smoke.ts` не менялся ради проверки (случаи 1–27 плана не трогать)
- **Files modified:** нет (поправлена только копия проверки в scratchpad)
- **Verification:** 34 имени найдены, все названы в README; итог проверки: «68 files, 25 kinds, 18 shared files, 34 smoke cases»
- **Committed in:** не применимо

---

**Total deviations:** 1 (проверка плана, не код)
**Impact on plan:** кода не касается; плану стоит поправить шаблон в проверке задания 2, иначе верификатор получит ложное падение.

## Issues Encountered

Песочница отказывала составным командам с `git` и `node -e` с длинными телами. Каждая `<automated>` проверка сохранена в scratchpad как скрипт-файл без изменения текста и запущена `node <скрипт>` из корня worktree; файлы записаны инструментом Write.

## Human check (для верификатора конца фазы)

`human_judgment: true`, не чекпоинт. Прочесть рядом две пары файлов — `create-book.mutation.ts` / `create-loan.mutation.ts` и `get-book.query.ts` / `list-books.query.ts` — и подтвердить: (1) роли шагов читаются из самой цепочки без заглядывания в тела методов; (2) README не расходится с `docs/architecture.md` и `docs/wire-contract.md`; (3) решение планировщика, что `domain` есть в модели ошибки, но не выводится в тело (тело остаётся пятью полями RFC 9457 и `errors[]`, причина видна в `type`); если `domain` нужен на проводе — это отдельное решение с правкой контракта §3 и критерия 3.

## Authentication Gates

None.

## User Setup Required

None - no external service configuration required.

## Known Stubs

Нет.

## Next Phase Readiness

- Эталон закрыт по десяти критериям фазы; спеки видов можно писать по двум файлам на вид (кроме семи видов с одним членом, они помечены в README).
- Приложение B в `docs/tz.md` по-прежнему подлежит переписыванию.

## Self-Check: PASSED

- Файлы на месте: `loan.constant-error-codes.ts`, `create-loan.mutation.ts`, `loan.module.ts`, `README.md`, `test/smoke.ts`; `memory-loan-table.constant-token.ts` и `nest-library/.parked/` отсутствуют.
- Коммиты 10c3907, b0942f4, e4b0e6d принадлежат HEAD.
- Сборка чистая (0 строк `error TS`), `SMOKE PASSED 34/34`, все восемь node-проверок заданий пройдены.

---
*Phase: 06-privesti-etalon-k-kontraktu-provoda*
*Completed: 2026-10-12*
