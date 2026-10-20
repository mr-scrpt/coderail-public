---
id: T02
parent: S05
milestone: M001
provides:
  - GET /books/:id целиком через читающую сторону: свой порт, свой токен, свой критерий, своя проекция
  - GET /books с фильтром по автору, поиском по подстроке, сортировкой по закрытому набору ключей и страницей со смещением
  - Третий род ошибки bad-request с ответом 400 для недоверенного ввода query-строки, разобранного и отклонённого в одном месте
  - Контейнер страницы Page<T> в общем слое
requires: []
affects: []
key_files: []
key_decisions: []
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: 12min
verification_result: passed
completed_at: 2026-10-12
blocker_discovered: false
---
# T02: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu 02

**# Phase 5 Plan 2: Сторона чтения — `GET /books/:id` и `GET /books` под новую архитектуру Summary**

## What Happened

# Phase 5 Plan 2: Сторона чтения — `GET /books/:id` и `GET /books` под новую архитектуру Summary

**Второй сквозной срез: читающая сторона модуля `book` целиком — свой порт, свой токен, критерий и проекция на сценарий, закрытый набор ключей сортировки и контейнер страницы со смещением, плюс третий род ошибки `bad-request` для недоверенного query-ввода.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-10-12T13:51:21+03:00
- **Completed:** 2026-10-12T14:03:24+03:00
- **Tasks:** 2
- **Files modified:** 22 (13 созданных, включая 2 перенесённых из парковки с историей; 9 изменённых)

## Accomplishments
- `GET /books/:id` проходит через читающий порт `BookPortQuery`, критерий `GetBookCriteria` и проекцию `BookView`; пишущий порт `BookPortMutation` не изменился и спискового метода не получил
- `GET /books` отдаёт страницу со смещением: фильтр по автору на точное равенство, поиск по подстроке в нижнем регистре по названию и автору, сортировка по закрытому набору ключей `BOOK_SORT_KEYS` с учётом направления, срез по смещению и размеру
- Закрытый набор ключей сортировки типизирован от `BookView` через `as const satisfies readonly (keyof BookView)[]`; отображение в поля хранилища — полный `Record<BookSortKey, keyof MemoryBookRecord>`, живёт только в адаптере
- Третий род ошибки `bad-request` в `AppError` отображается в HTTP 400 через `AppErrorFilter`; недоверенный query-ввод (длина текста, принадлежность набору ключей, направление, смещение, размер страницы) разбирается и отклоняется ровно в `toListBooksCriteria`, до обращения к хранилищу
- Файлы `get-book.service.ts` и `get-book.mapper.ts` извлечены из `nest-library/.parked/` через `git mv` и переписаны под новый контракт; в парковке остались шесть файлов для плана 05-03
- Прогон `smoke.ts` вырос до 11 случаев (`SMOKE PASSED 11/11`); все механические проверки формы читающей стороны, закрытости формы хранилища, отсутствия комментариев (40 файлов) и направления импортов (40 файлов, 99 внутрипроектных импортов) прошли без доработок

## Task Commits

1. **Задание 1: Читающий контракт и `GET /books/:id` через сторону чтения** - `384fae7` (feat)
2. **Задание 2: `GET /books` с фильтром, поиском, сортировкой, страницей и отказом недоверенного ввода** - `77c2aa2` (feat)

**Plan metadata:** записывается этим же коммитом SUMMARY.md (docs: complete plan)

## Files Created/Modified

Создано:
- `nest-library/src/shared/page.ts` — контейнер страницы со смещением (`items`, `total`), общий слой, не вид файла
- `nest-library/src/modules/book/application/book.view.ts` — проекция чтения книги
- `nest-library/src/modules/book/application/get-book.criteria.ts`, `list-books.criteria.ts` — входы чтения
- `nest-library/src/modules/book/application/book.port-query.ts` — читающий порт книги с собственным токеном `BOOK_PORT_QUERY`, два метода
- `nest-library/src/modules/book/application/book-sort-key.constant-sort-keys.ts` — закрытый набор `BOOK_SORT_KEYS` и тип `BookSortKey`
- `nest-library/src/modules/book/application/list-books.constant-tuning.ts` — границы страницы и длины текста
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts` — адаптер чтения на памяти
- `nest-library/src/modules/book/infrastructure/persistence/memory-book-sort.constant-sort-columns.ts` — отображение ключа сортировки в поле записи
- `nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts` — форма query-параметров списка, все строками

Перенесено с переписыванием (`git mv`, история идёт за файлом):
- `.parked/get-book.service.ts` → `application/get-book.query.ts`
- `.parked/get-book.mapper.ts` → `infrastructure/http/get-book.dto-request.ts`

Изменено:
- `nest-library/src/shared/app-result.ts` — третий род ошибки `bad-request`
- `nest-library/src/shared/app-error.filter.ts` — `bad-request` → HTTP 400
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts` — третья функция `toBookView`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts` — `toGetBookCriteria`, `toListBooksCriteria` (разбор и отказ недоверенного ввода)
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts` — `toBookResponse`, `toBookPageResponse`
- `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts` — вторая форма `BookPageDtoResponse`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts` — маршруты `GET /books` (список, до маршрута с параметром) и `GET /books/:id`
- `nest-library/src/modules/book/book.module.ts` — привязка `BOOK_PORT_QUERY` к адаптеру, провайдеры `GetBookQuery`, `ListBooksQuery`
- `nest-library/test/smoke.ts` — 11 случаев вместо одного

## Decisions Made
- Контейнер страницы со смещением, а не курсором — решение зафиксировано `docs/architecture.md` разделом 4 для учебного проекта на памяти; задание 2 несёт `reversibility="costly"`, так как переход на курсор затронет порт, адаптер и форму ответа
- Сортировка в адаптере на памяти реализована через `String.prototype.localeCompare` по полю, взятому из полного `Record` — ключ без поля не собрался бы на этапе компиляции
- Разбор недоверенных query-параметров сосредоточен в одной функции `toListBooksCriteria` с локальной стрелочной `toText` для повторяющегося правила длины текста; членом объекта-маппера она не стала, имена членов маппера остались на `to`

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Готово для плана 05-03 (модуль `loan` по уже проверенной форме): `BOOK_PORT_MUTATION` и таблица в памяти не изменились, читающая сторона модуля `book` — working example обоих читающих видов (`criteria`, `query`, `view`, `port-query`, `repository-query`, `constant-sort-keys`, `constant-sort-columns`) для повторения на `loan`, если потребуется
- Четыре маршрута из критерия 1 роадмапа работают на три четверти: `POST /books`, `GET /books/:id`, `GET /books`. Остаётся `POST /loans`
- Блокеров нет

## Self-Check: PASSED

Все файлы из `key-files.created` и `key-files.modified` найдены на диске (`[ -f ]`); коммиты `384fae7` и `77c2aa2` подтверждены как предки `HEAD` (`git merge-base --is-ancestor`).

---
*Phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu*
*Completed: 2026-10-12*
