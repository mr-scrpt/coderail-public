---
id: S05
parent: M001
milestone: M001
provides:
  - POST /books целиком в новой форме каталога видов (14 файлов модуля book на пишущей стороне)
  - Сборка приложения на конфиге через zod: schema-config, constant-token, module-config, constant-tuning
  - nest-library/.parked/ с 8 файлами, у которых преемник появится в планах 05-02 и 05-03
  - GET /books/:id целиком через читающую сторону: свой порт, свой токен, свой критерий, своя проекция
  - GET /books с фильтром по автору, поиском по подстроке, сортировкой по закрытому набору ключей и страницей со смещением
  - Третий род ошибки bad-request с ответом 400 для недоверенного ввода query-строки, разобранного и отклонённого в одном месте
  - Контейнер страницы Page<T> в общем слое
  - POST /loans целиком через два пишущих порта: взять книгу через BookPortMutation.takeById, проверить правило «нельзя выдать выданную книгу» намеренно поименованным искателем LoanPortMutation.findActiveByBookId, добавить выдачу
  - Четырнадцать видов каталога имеют по второму члену (book + loan); nest-library/.parked/ больше не существует
  - nest-library/README.md переписан под согласованную форму: ссылается на docs/architecture.md, перечисляет все 54 файла и все 24 вида, не черновик
  - Сквозная механическая проверка всего дерева (54 файла): каталог видов, направление импортов (136 внутрипроектных импортов), отсутствие магических значений и комментариев, закрытость формы записи хранилища
requires: []
affects: []
key_files: []
key_decisions:
  - zod@4.6.6 одобрен человеком на блокирующем чекпоинте подлинности пакета (владелец colinhacks, MIT, 341.7M загрузок в неделю); установлен --save-exact
  - Исправлена проверка в самом плане: третья automated-строка задания 2 требовала git status --porcelain без --no-renames, но тот же план требует переноса через git mv, из-за чего git status показывает перенесённые файлы как rename (R old -> new), а не add — регулярное выражение никогда не совпадало бы с путём назначения. Добавлен флаг --no-renames, смысл проверки не ослаблен
  - Контейнер страницы со смещением (не курсор) — зафиксировано docs/architecture.md разделом 4 для учебного проекта на памяти; переход на курсор затронет порт, адаптер и форму ответа (reversibility: costly)
  - Сортировка в адаптере на памяти через String.localeCompare по полю из MEMORY_BOOK_SORT_COLUMNS — полный Record гарантирует, что ключ без поля не соберётся
  - Разбор недоверенных query-параметров — единственная функция toListBooksCriteria, локальная стрелочная toText для повторного правила длины; имена членов маппера остаются на to
  - Перенос шести файлов модуля loan из .parked/ выполнен в двух коммитах — сначала чистый git mv без изменения содержимого, потом переписывание содержимого по тем же путям — чтобы история осталась видимой при git log --follow -M30%, том же пороге, который использует проверка задания 2 для книг
  - Пишущий порт книги уже существовал (BOOK_PORT_MUTATION, takeById) из плана 05-01 — сценарий выдачи берёт книгу через него без изменений в модуле book
patterns_established:
  - Файл модуля (*.module.ts) — единственное место, которое видит оба слоя application и infrastructure внутри своего модуля; остальные файлы подчиняются направлению слоёв из docs/architecture.md
  - Чтение разбирает недоверенный ввод через чистую функцию, возвращающую Result, и контроллер разворачивает её тем же unwrap, что и AppResult сценария — ветвления в контроллере не появляется
  - Два пишущих порта в одном сценарии записи (BookPortMutation и LoanPortMutation) собираются через конструктор сценария с двумя @Inject, без промежуточного фасада
observability_surfaces: []
drill_down_paths: []
duration: 17min
verification_result: passed
completed_at: 2026-10-12
blocker_discovered: false
---
# S05: Perestroyka Etalona Pod Soglasovannuyu Arhitekturu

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

# Phase 5 Plan 3: Модуль `loan` по проверенной форме и закрытие фазы Summary

**`POST /loans` через два пишущих порта (взять книгу, намеренно поименованный искатель `findActiveByBookId` против повторной выдачи, добавить выдачу) — четырнадцать видов каталога получают второй член, `README.md` переписан, и сквозная проверка всего дерева нашла разрыв истории у двух файлов книги из плана 05-01, который не может быть исправлен без переписывания опубликованной истории.**

## Performance

- **Duration:** 17 min
- **Started:** 2026-10-12T11:08:00Z
- **Completed:** 2026-10-12T11:25:10Z
- **Tasks:** 2
- **Files modified:** 24 (8 созданных, 6 перенесённых из парковки с переписанным содержимым, 10 изменённых, включая README.md и WINDOWS.md)

## Accomplishments
- `POST /loans` проходит составной сценарий на `Pipeline` из четырёх шагов: взять книгу через `BOOK_PORT_MUTATION.takeById` (404, если книги нет), спросить активную выдачу через намеренно поименованный искатель `LOAN_PORT_MUTATION.findActiveByBookId` (409, если выдача есть), добавить выдачу, собрать выход — правило решается на сущности, а не на проекции (D-04)
- Шесть файлов модуля `loan` извлечены из `nest-library/.parked/` в ДВА коммита каждый раз: сначала чистый `git mv` без изменения содержимого (100% схожести, история фиксируется), затем отдельный коммит с переписанным содержимым по тем же путям. Это осознанное отличие от того, как план 05-01 перенёс файлы модуля `book` (одним коммитом сразу с переписыванием) — и именно та разница, которая не даёт истории модуля `loan` сломаться на пороге `-M30%`, который использует проверка этого же плана
- Четырнадцать видов каталога (`command`, `mutation`, `outcome`, `port-mutation`, `repository-mutation`, `record`, `mapper-persistence`, `dto-request`, `dto-response`, `mapper-request`, `mapper-response`, `controller`, `entity`, `constant-token`) теперь имеют по два члена — один у `book`, один у `loan` — все в одинаковых местах относительно своего модуля
- `nest-library/.parked/` больше не существует
- `nest-library/README.md` переписан целиком: ссылается на `docs/architecture.md` как на контракт, которому проект соответствует; таблица слоёв; полный каталог 24 видов с перечнем членов и причиной для семи видов с одним членом; список 9 файлов вне каталога; четыре маршрута и 14 случаев прогона; инструкция запуска с `PORT`; что сознательно не вошло
- Прогон `npm run smoke` вырос до 14 случаев (`SMOKE PASSED 14/14`)
- Сквозная механическая проверка всего дерева (54 файла, 136 внутрипроектных импортов): каталог видов, направление импортов, отсутствие магических значений и комментариев, закрытость обеих форм записи хранилища — все прошли
- **Найден и не скрыт разрыв истории у плана 05-01**: проверка задания 2 на `git log --follow -M30%` для трёх файлов модуля `book` показывает, что два из трёх (`create-book.mutation.ts`, `memory-book.repository-mutation.ts`) держат только 1 коммит вместо ≥3 — см. «Issues Encountered»

## Task Commits

1. **Задание 1 (часть 1/2): чистый перенос шести файлов модуля `loan` из парковки** — `f282154` (refactor) — только `git mv`, содержимое не менялось, 100% схожести на каждом файле
2. **Задание 1 (часть 2/2): `POST /loans` по проверенной форме, четырнадцать видов получают второй член** — `620fe89` (feat) — переписано содержимое шести перенесённых файлов, добавлены восемь новых файлов, `app.module.ts` подключает `LoanModule`, `smoke.ts` вырос до 14 случаев
3. **Задание 2: `README.md` под новую форму и сквозная проверка дерева** — `33d1229` (docs) — код не менялся, только `README.md`; все проверки задания 2 запущены и задокументированы, включая найденный разрыв истории

**Plan metadata:** будет записано отдельным коммитом (docs: complete plan), включая `SUMMARY.md` и `.planning/WINDOWS.md`

## Files Created/Modified

Создано:
- `nest-library/src/modules/loan/application/create-loan.command.ts`, `created-loan.outcome.ts` — вход и выход сценария отдельными файлами
- `nest-library/src/modules/loan/application/loan.port-mutation.ts` — узкий пишущий порт выдачи и его токен, два метода (`add`, `findActiveByBookId`)
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-table.constant-token.ts` — токен таблицы в памяти
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts` — объект чистых функций между сущностью и формой записи
- `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts`, `loan.dto-response.ts`, `loan.mapper-response.ts` — формы провода и маппер ответа

Перенесено из парковки с переписыванием (`git mv` в отдельном коммите, затем переписывание содержимого — история идёт за файлом на пороге `-M30%`):
- `.parked/create-loan.service.ts` → `application/create-loan.mutation.ts`
- `.parked/loan.repository.ts` → `infrastructure/persistence/memory-loan.repository-mutation.ts`
- `.parked/insert-loan.repo-result.ts` → `infrastructure/persistence/memory-loan.record.ts`
- `.parked/create-loan.mapper.ts` → `infrastructure/http/loan.mapper-request.ts`
- `.parked/loan.controller.ts` → `infrastructure/http/loan.controller.ts`
- `.parked/loan.module.ts` → `loan.module.ts`

Изменено: `app.module.ts` (подключён `LoanModule`), `test/smoke.ts` (14 случаев), `README.md` (переписан целиком), `.planning/WINDOWS.md` (две записи о разрыве истории книги из 05-01)

## Decisions Made
- Перенос файлов модуля `loan` из парковки выполнен в двух коммитах вместо одного, чтобы `git mv` был засчитан как переименование (100% схожести) до того, как следующий коммит перепишет содержимое — иначе итоговое содержимое оказалось бы менее чем на 30% похоже на исходное, и `git log --follow -M30%` потерял бы историю, как это произошло в плане 05-01 для книги
- Пишущий порт книги (`BOOK_PORT_MUTATION`, метод `takeById`) не менялся — сценарий выдачи берёт книгу через существующий порт модуля `book`, импортируя `BookModule` в `LoanModule`

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Перенос файлов модуля `loan` разбит на два коммита, чтобы история не терялась**
- **Found during:** Задание 1, после первой попытки сделать перенос и переписывание одним коммитом
- **Issue:** Первая попытка (`git mv` шести файлов сразу с переписыванием содержимого под новый контракт в одном коммите) прошла все проверки задания 1, но при проверке на пороге `git log --follow -M30%` (том же, который использует задание 2 для файлов книги) история четырёх из шести файлов обрывалась на этом же коммите — содержимое изменилось более чем на 70%, git не распознал перенос как переименование
- **Fix:** Коммит отменён (`git reset --soft HEAD~1`, без потери изменений в рабочем дереве — это НЕ переписывание опубликованной истории, а отмена моего же последнего локального коммита перед финализацией плана). Шесть файлов временно вернулись к исходному содержимому по новым путям, закоммичены как чистый `git mv` (100% схожести, `f282154`), затем содержимое переписано под новый контракт отдельным коммитом (`620fe89`)
- **Files modified:** все шесть перенесённых файлов модуля `loan`
- **Verification:** `git log --follow -M30%` по всем шести файлам после фикса — цепочка истории до `feat(04-02)` включительно (см. coverage D7 выше)
- **Committed in:** `f282154`, `620fe89`

---

**Total deviations:** 1 auto-fixed (1 bug в собственном порядке коммитов этого плана)
**Impact on plan:** Исправление затронуло только порядок и границы коммитов этого плана, не код продукта и не чужую историю. Результат: все файлы, перенесённые ЭТИМ планом, проходят тот же порог истории, который задание 2 требует от файлов книги.

## Issues Encountered

**Разрыв истории у плана 05-01, найден проверкой задания 2, не исправлен.** Задание 2 этого плана проверяет `git log --follow -M30%` по трём файлам модуля `book`, перенесённым планом 05-01: `create-book.mutation.ts`, `memory-book.repository-mutation.ts`, `book.mapper-request.ts` — каждый должен дать ≥3 коммита. По факту:

- `create-book.mutation.ts` — 1 коммит (нужно ≥3)
- `memory-book.repository-mutation.ts` — 1 коммит (нужно ≥3; при понижении порога до `-M10%` тоже 1 — схожесть с исходным `book.repository.ts` ниже порога распознавания переименования вообще, это не истончение истории, а её полная потеря до коммита `5b76800`)
- `book.mapper-request.ts` — 3 коммита (проходит, ровно на границе)

Причина: коммит `5b76800` плана 05-01 выполнил `git mv` и полное переписывание содержимого в ОДНОМ коммите — именно то, что эта фаза заставила меня не делать для модуля `loan` (см. «Deviations from Plan» выше). Для `create-book.mutation.ts` и `memory-book.repository-mutation.ts` итоговое содержимое оказалось менее чем на 30% похоже на исходное, git не распознал перенос как переименование в этом коммите, и `--follow` не может перейти через него к более ранней истории.

Исправить нельзя без переписывания уже опубликованной истории нескольких коммитов (`5b76800` — предок множества более поздних коммитов этой и слитых веток) — запрещённая операция для исполнителя плана (`destructive_git_prohibition`, недопустимость force-push и rewrite опубликованной истории). Это решение, которое принадлежит человеку: принять разрыв как есть, или когда-нибудь намеренно воссоздать историю книги отдельной операцией вне обычного исполнения плана.

Зафиксировано в `.planning/WINDOWS.md` двумя записями (`id: 2`, `id: 3`, `kind: deviation`, `status: open`, `phase: 05`) — ссылки на обе записи и точный текст команд проверки см. в coverage D8 выше.

**Важно:** этот разрыв НЕ в моих собственных файлах. Проверка `-M30%` для всех шести файлов, перенесённых ЭТИМ планом (модуль `loan`), проходит целиком (см. coverage D7) — я специально разбил перенос на два коммита, чтобы не повторить ту же ошибку.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Фаза 5 закрыта по коду: все четыре маршрута работают (`POST /books`, `GET /books/:id`, `GET /books`, `POST /loans`), каталог из 24 видов полностью заполнен (14 видов с двумя членами, 7 с одним — задокументировано и объяснено в README), `nest-library/.parked/` не существует, `README.md` переписан и ссылается на `docs/architecture.md`
- **Человеку нужно принять решение по разрыву истории книги** (см. «Issues Encountered»): принять как есть, или заказать отдельную операцию восстановления истории вне стандартного потока исполнения плана
- Человеку нужно пройти три пункта `human-check` задания 2 (пары файлов одного вида, соответствие README документу архитектуры, независимость кода выше `infrastructure/persistence/` от выбора адаптера хранилища) — отложено до конца фазы (`workflow.human_verify_mode: end-of-phase`), см. coverage D9
- Следующий шаг по `ROADMAP.md`: спеки видов файлов и корпус файлов с посеянными нарушениями под новую архитектуру (следующая фаза, после согласования архитектуры человеком, которое уже зафиксировано в `docs/architecture.md`)

## Self-Check: PASSED

Все файлы из `key-files.created` и `key-files.modified` найдены на диске (`[ -f ]`). Коммиты `f282154`, `620fe89`, `33d1229` подтверждены как предки `HEAD` (`git merge-base --is-ancestor`).

---
*Phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu*
*Completed: 2026-10-12*
<!-- gsd:state-version=149:1 -->
