---
phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu
plan: 02
subsystem: architecture
tags: [nestjs, ports-and-adapters, cqrs-read-side, pagination, typescript]

requires:
  - phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu
    provides: "POST /books целиком в новой форме каталога видов, таблица в памяти по токену MEMORY_BOOK_TABLE, запаркованные get-book.service.ts и get-book.mapper.ts"
provides:
  - "GET /books/:id целиком через читающую сторону: свой порт, свой токен, свой критерий, своя проекция"
  - "GET /books с фильтром по автору, поиском по подстроке, сортировкой по закрытому набору ключей и страницей со смещением"
  - "Третий род ошибки bad-request с ответом 400 для недоверенного ввода query-строки, разобранного и отклонённого в одном месте"
  - "Контейнер страницы Page<T> в общем слое"
affects: [05-03-perestroyka-etalona-pod-soglasovannuyu-arhitekturu]

actuals:
  tokens: 7303
  tasks: 2
  commits: 2
  plan_head_before: 4ff5b6a9771b4c259f2b3f98e9d071b91930a892
  plan_head_after: 77c2aa2d56b9c28cb30c84dc53aee7bcfbaff917

tech-stack:
  added: []
  patterns:
    - "Читающий порт с методом на сценарий: каждый метод принимает свой *.criteria.ts и возвращает свою *.view.ts или Page<view>"
    - "Закрытый набор ключей сортировки объявлен в application через as const satisfies readonly (keyof View)[] — не может молча разойтись с проекцией"
    - "Отображение ключа сортировки в поле хранилища — полный Record<SortKey, keyof Record> только внутри адаптера"
    - "Разбор и отказ недоверенного query-ввода — одна чистая функция mapper-request, возвращающая Result; контроллер разворачивает её тем же unwrap, что и результат сценария"

key-files:
  created:
    - nest-library/src/shared/page.ts
    - nest-library/src/modules/book/application/book.view.ts
    - nest-library/src/modules/book/application/get-book.criteria.ts
    - nest-library/src/modules/book/application/book.port-query.ts
    - nest-library/src/modules/book/application/get-book.query.ts
    - nest-library/src/modules/book/application/list-books.criteria.ts
    - nest-library/src/modules/book/application/list-books.query.ts
    - nest-library/src/modules/book/application/book-sort-key.constant-sort-keys.ts
    - nest-library/src/modules/book/application/list-books.constant-tuning.ts
    - nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts
    - nest-library/src/modules/book/infrastructure/persistence/memory-book-sort.constant-sort-columns.ts
    - nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts
    - nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts
  modified:
    - nest-library/src/shared/app-result.ts
    - nest-library/src/shared/app-error.filter.ts
    - nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts
    - nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts
    - nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts
    - nest-library/src/modules/book/infrastructure/http/book.dto-response.ts
    - nest-library/src/modules/book/infrastructure/http/book.controller.ts
    - nest-library/src/modules/book/book.module.ts
    - nest-library/test/smoke.ts

key-decisions:
  - "Контейнер страницы со смещением (не курсор) — зафиксировано docs/architecture.md разделом 4 для учебного проекта на памяти; переход на курсор затронет порт, адаптер и форму ответа (reversibility: costly)"
  - "Сортировка в адаптере на памяти через String.localeCompare по полю из MEMORY_BOOK_SORT_COLUMNS — полный Record гарантирует, что ключ без поля не соберётся"
  - "Разбор недоверенных query-параметров — единственная функция toListBooksCriteria, локальная стрелочная toText для повторного правила длины; имена членов маппера остаются на to"

patterns-established:
  - "Чтение разбирает недоверенный ввод через чистую функцию, возвращающую Result, и контроллер разворачивает её тем же unwrap, что и AppResult сценария — ветвления в контроллере не появляется"

requirements-completed: [NEXT-01]

coverage:
  - id: D1
    description: "GET /books/:id отдаёт 200 с книгой и 404 с видом ошибки not-found, пройдя читающий порт, критерий и проекцию"
    requirement: "NEXT-01"
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 3 GET /books/:id 200"
        status: pass
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 4 GET /books/unknown 404"
        status: pass
    human_judgment: false
  - id: D2
    description: "GET /books отдаёт 200 и страницу со списком и общим числом при фильтре по автору, поиске по подстроке, сортировке по ключу из закрытого набора и смещении со размером страницы"
    requirement: "NEXT-01"
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 5 GET /books?author 200"
        status: pass
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 6 GET /books?search 200"
        status: pass
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 7 GET /books?sort 200"
        status: pass
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 8 GET /books?offset&size 200"
        status: pass
    human_judgment: false
  - id: D3
    description: "Запрос с ключом сортировки вне закрытого набора, размером страницы больше максимума или текстом поиска длиннее максимума получает 400 до обращения к хранилищу"
    requirement: "NEXT-01"
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 9 GET /books?sort=unknown 400"
        status: pass
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 10 GET /books?size=9999 400"
        status: pass
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 11 GET /books?search=long 400"
        status: pass
    human_judgment: false
  - id: D4
    description: "Ключи сортировки — закрытый набор в application, типизированный от своей проекции; отображение в поля хранилища живёт только в адаптере как полный Record"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "node -e form-of-reading-side check (05-02-PLAN.md Задание 2, verify строка 4)"
        status: pass
      - kind: other
        ref: "node -e storage-form-leak check (05-02-PLAN.md Задание 2, verify строка 5)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Читающий порт имеет по методу на сценарий, каждый со своим критерием и проекцией; пишущий порт не получил спискового, поискового, сортировочного или страничного метода"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "node -e reading-contract check (05-02-PLAN.md Задание 1, verify строка 4)"
        status: pass
    human_judgment: false
  - id: D6
    description: "История файлов, достанных из парковки (get-book.service.ts, get-book.mapper.ts), идёт за файлом через git mv; в парковке остаётся шесть файлов для плана 05-03"
    verification:
      - kind: other
        ref: "git mv nest-library/.parked/get-book.service.ts -> get-book.query.ts; git mv nest-library/.parked/get-book.mapper.ts -> get-book.dto-request.ts; ls nest-library/.parked/*.ts | wc -l == 6"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-10-12
status: complete
---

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
