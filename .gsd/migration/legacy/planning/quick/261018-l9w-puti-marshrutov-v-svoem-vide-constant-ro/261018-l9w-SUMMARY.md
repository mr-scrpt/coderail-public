---
phase: 261018-l9w
plan: 01
status: complete
subsystem: nest-library / http, документы
tags: [constant-routes, controllers, symmetry, docs, use-factory]
requires: [261018-j8t]
provides:
  - "вид `*.constant-routes.ts` в `infrastructure/http/constants/` (`BOOK_ROUTES`, `LOAN_ROUTES`: `collection` и `item`, `as const`)"
  - "контроллеры книг и выдач берут пути только из констант; строковых путей в декораторах `nest-library/src` нет"
  - "провод прежний: `test/smoke.ts` не тронут, `SMOKE PASSED 85/85`, `IMPORTS PASSED 92 files`"
  - "документы: двадцать семь видов, 92 файла в `src/` и 94 в проекте, пример фабрики по имени типа"
  - "программа сверки `check-code.cjs`, пункты (а)–(ж)"
affects: [docs/architecture.md, nest-library/README.md, .claude/skills/symmetry/examples.md]
tech-stack:
  added: []
  patterns: ["постоянные значения модуля живут в своём виде, как ключи сортировки и колонки", "оба модуля одинаковы, различается только предмет"]
key-files:
  created:
    - nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts
    - nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts
    - .planning/quick/261018-l9w-puti-marshrutov-v-svoem-vide-constant-ro/check-code.cjs
  modified:
    - nest-library/src/modules/book/infrastructure/http/book.controller.ts
    - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
    - docs/architecture.md
    - nest-library/README.md
    - .claude/skills/symmetry/examples.md
decisions:
  - "Пути маршрутов модуля — в своём виде `*.constant-routes.ts` в `infrastructure/http/constants/` (решение человека 2026-10-16)"
  - "Контроллеры берут пути только из констант; провод не меняется"
  - "Пример фабрики в `docs/architecture.md` назван по типу: `(bookQueries: BookQueries): BookApi => bookQueries` (остаток квика 261018-j8t)"
metrics:
  tasks: 2
  commits: 2
  files_changed: 8
  duration: "около 15 минут"
plan_head_before: a16d8dfff004edb65524b2813671ca5a5e48cfed
plan_head_after: f7a6c72ddcf237591cf1d0ed05d28cb66915d5aa
commits: 2
actuals:
  tokens: 14000
  tasks: 2
  commits: 2
completed: 2026-10-18
---

# Квик 261018-l9w: пути маршрутов в своём виде `*.constant-routes.ts` Summary

Пути маршрутов книг и выдач вынесены в `BOOK_ROUTES` и `LOAN_ROUTES` (`infrastructure/http/constants/<m>.constant-routes.ts`); контроллеры берут `collection` и `item` только оттуда; документы называют двадцать семь видов, а пример фабрики в архитектуре назван по типу. Провод не менялся.

## Коммиты

| Задача | Коммит | Файлы |
|--------|--------|-------|
| 1 (tracer) | `29e334a` refactor(quick-261018-l9w): route paths in their own kind *.constant-routes.ts, controllers take paths from it | `book.constant-routes.ts`, `loan.constant-routes.ts`, `book.controller.ts`, `loan.controller.ts` |
| 2 | `f7a6c72` docs(quick-261018-l9w): kind *.constant-routes.ts in architecture, README and symmetry examples; factory example named by type; check program | `docs/architecture.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md`, `check-code.cjs` |

`git rev-list --count a16d8df..HEAD` = 2; `plan_head_before` = `a16d8dfff004edb65524b2813671ca5a5e48cfed`, `plan_head_after` = `f7a6c72ddcf237591cf1d0ed05d28cb66915d5aa`. Удалений файлов в коммитах нет.

## Красные доказательства

Задача 1, шаг 0 (до правок кода; сборка — код 0, `IMPORTS PASSED 90 files`, `SMOKE PASSED 85/85`):

```text
$ grep -rn -e '@Controller("' -e '@Get(":' nest-library/src
nest-library/src/modules/book/infrastructure/http/book.controller.ts:14:@Controller("books")
nest-library/src/modules/book/infrastructure/http/book.controller.ts:33:  @Get(":id")
nest-library/src/modules/loan/infrastructure/http/loan.controller.ts:14:@Controller("loans")
nest-library/src/modules/loan/infrastructure/http/loan.controller.ts:33:  @Get(":id")
exit=0   (совпадения есть — красное)

$ grep -n -F '@Controller(BOOK_ROUTES.collection)' nest-library/src/modules/book/infrastructure/http/book.controller.ts
(пусто)
exit=1   (первый же поиск четырёх декораторов с константами пуст — красное)
```

Задача 2, шаг 1 (`check-code.cjs` на дереве после задачи 1, документы ещё равны базе); код 1, пункты (а), (б), (в) прошли, сбои ровно по (г), (д), (е), (ж):

```text
CHECK FAULT (г) docs/architecture.md: differs from aa8205f plus the decided edits; first differing line 12
CHECK FAULT (г) docs/architecture.md: does not contain "двадцать семь видов"
CHECK FAULT (г) docs/architecture.md: does not contain "92 файла в `src/`"
CHECK FAULT (г) docs/architecture.md: does not contain "Двадцать семь видов."
CHECK FAULT (г) docs/architecture.md: no tree line '      constants/       *.constant-routes.ts'
CHECK FAULT (г) docs/architecture.md: no table row starting with '| `*.constant-routes.ts` |'
CHECK FAULT (г) docs/architecture.md: does not contain "(bookQueries: BookQueries): BookApi => bookQueries"
CHECK FAULT (г) docs/architecture.md: still contains "(books: BookQueries)"
CHECK FAULT (г) docs/architecture.md: still contains "двадцать шесть видов"
CHECK FAULT (г) docs/architecture.md: still contains "Двадцать шесть видов"
CHECK FAULT (д) nest-library/README.md: differs from aa8205f plus the decided edits; first differing line 30
CHECK FAULT (д) nest-library/README.md: does not contain "двадцати семи видов"
CHECK FAULT (д) nest-library/README.md: does not contain "`constants/` (пути маршрутов)"
CHECK FAULT (д) nest-library/README.md: no catalog row starting with '| `*.constant-routes.ts` | `infrastructure` |'
CHECK FAULT (д) nest-library/README.md: does not contain "`constant-routes` 2"
CHECK FAULT (д) nest-library/README.md: does not contain "Итого 66 файлов видов"
CHECK FAULT (д) nest-library/README.md: does not contain "66 файлов видов + 26 вне каталога = 92"
CHECK FAULT (д) nest-library/README.md: does not contain "94 файла `.ts` в проекте"
CHECK FAULT (д) nest-library/README.md: still contains "двадцати шести видов"
CHECK FAULT (д) nest-library/README.md: still contains "Итого 64"
CHECK FAULT (д) nest-library/README.md: still contains "= 90 в"
CHECK FAULT (е) .claude/skills/symmetry/examples.md: differs from aa8205f plus the decided edits; first differing line 3
CHECK FAULT (е) .claude/skills/symmetry/examples.md: does not contain "*.constant-routes.ts"
CHECK FAULT (ж) changed paths against aa8205f: 6; missing [".claude/skills/symmetry/examples.md","docs/architecture.md","nest-library/README.md"], extra []
exit=1
```

## Итоговые выводы (зелёное)

Сборка:

```text
$ npm --prefix nest-library run build

> build
> tsc

build exit=0
```

`npm --prefix nest-library run check:imports | grep -x -F 'IMPORTS PASSED 92 files'` → `IMPORTS PASSED 92 files`.

`npm --prefix nest-library run smoke` (код 0; управляющие ANSI-коды цвета убраны, остальное дословно; в конце файла дерево пути `.claude/worktrees/agent-ad5610ff51f92c85b` — путь worktree исполнителя):

```text
> smoke
> node dist/test/check-imports.js && PORT=0 node dist/test/smoke.js

IMPORTS PASSED 92 files
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [NestFactory] Starting Nest application...
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [InstanceLoader] AppModule dependencies initialized +5ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [InstanceLoader] AppConfigModule dependencies initialized +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [InstanceLoader] MemoryPersistenceModule dependencies initialized +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [InstanceLoader] BookModule dependencies initialized +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [InstanceLoader] LoanModule dependencies initialized +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [RoutesResolver] BookController {/books}: +1ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [RouterExplorer] Mapped {/books, POST} route +1ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [RouterExplorer] Mapped {/books, GET} route +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [RouterExplorer] Mapped {/books/:id, GET} route +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [RoutesResolver] LoanController {/loans}: +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [RouterExplorer] Mapped {/loans, POST} route +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [RouterExplorer] Mapped {/loans, GET} route +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [RouterExplorer] Mapped {/loans/:id, GET} route +0ms
[Nest] 2767699  - 10/18/2026, 3:40:04 PM     LOG [NestApplication] Nest application successfully started +1ms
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
[Nest] 2767699  - 10/18/2026, 3:40:04 PM   ERROR [AppErrorFilter] Error: smoke storage failure marker
    at Object.getBook (/home/mr/Hellkitchen/selfspace/coderail/.claude/worktrees/agent-ad5610ff51f92c85b/nest-library/dist/test/smoke.js:153:35)
    at GetBookQueryHandler.findBook (/home/mr/Hellkitchen/selfspace/coderail/.claude/worktrees/agent-ad5610ff51f92c85b/nest-library/dist/src/modules/book/application/queries/get-book.query-handler.js:41:45)
    at /home/mr/Hellkitchen/selfspace/coderail/.claude/worktrees/agent-ad5610ff51f92c85b/nest-library/dist/src/modules/book/application/queries/get-book.query-handler.js:33:33
    at /home/mr/Hellkitchen/selfspace/coderail/.claude/worktrees/agent-ad5610ff51f92c85b/nest-library/dist/src/shared/kernel/pipeline.js:36:32
    at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
    at async PipelineEnd.fn (/home/mr/Hellkitchen/selfspace/coderail/.claude/worktrees/agent-ad5610ff51f92c85b/nest-library/dist/src/shared/kernel/pipeline.js:42:28)
SMOKE 85 GET /books/:id storage failure 500 OK
SMOKE PASSED 85/85
```

(Ошибка `smoke storage failure marker` в журнале Nest — ожидаемый случай 85, прогон её ловит.)

`npm --prefix nest-library run smoke 2>&1 | tail -n 1 | grep -x -F 'SMOKE PASSED 85/85'` → `SMOKE PASSED 85/85`.

Прочие строки `verify`:

```text
ROUTES EXACT
grep -rn -e '@Controller("' -e '@Get(":' nest-library/src; test $? -eq 1   -> пусто, код 0 (GREP-EMPTY-OK)
15:@Controller(BOOK_ROUTES.collection)
34:  @Get(BOOK_ROUTES.item)
15:@Controller(LOAN_ROUTES.collection)
34:  @Get(LOAN_ROUTES.item)
find nest-library/src -name '*.ts' | wc -l = 92 (test -eq 92 -> код 0)
grep -n -F '(books: BookQueries)' docs/architecture.md; test $? -eq 1   -> пусто, код 0
45:      constants/       *.constant-routes.ts
236:| `*.constant-routes.ts` | пути маршрутов модуля — корень коллекции и шаблон элемента, `as const`; контроллер берёт пути только отсюда, строковых путей в декораторах нет (решение 2026-10-16) |
```

`check-code.cjs` (после коммита 2, на чистом дереве):

```text
$ node .planning/quick/261018-l9w-puti-marshrutov-v-svoem-vide-constant-ro/check-code.cjs
CHECK PASSED
exit=0
```

## Границы (пункт ж)

`CHECK PASSED` включает пункт (ж): против `aa8205f` в области изменены ровно семь путей кода и документов (`book.constant-routes.ts`, `loan.constant-routes.ts`, оба контроллера, `docs/architecture.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md`) плюс `261018-l9w-PLAN.md` и `check-code.cjs`; `git diff --quiet aa8205f --` по `nest-library/test` (в том числе `smoke.ts`), `nest-library/package.json`, `nest-library/package-lock.json`, `docs/wire-contract.md`, `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/strict-gsd`, `.claude/skills/symmetry/SKILL.md`, `.planning/ROADMAP.md`, `06-REVIEW.md`, `06-REVIEW-DISPOSITION.md` — код 0. `STATE.md` и `ROADMAP.md` исполнитель не трогал; SUMMARY в коммиты исполнителя не входит.

## Deviations from Plan

Исполнение — ровно по плану; правки кода и документов совпали с фактами 2 и 3 байт в байт, каждая строка «было» и каждый якорь нашлись ровно один раз. Расхождения и выборы планировщика факта 7 записаны по строке:

- **Д1.** `docs/architecture.md:188` «Двадцать шесть видов.» в описании не назван; найден grep'ом при планировании, менялся правкой А4 под правилом описания «все прочие упоминания 26 видов привести к 27».
- **Д2 (решено оркестратором до проверки плана).** Форма файла констант — по ключу на строку, как у `MEMORY_BOOK_SORT_COLUMNS`: у соседей объекты из двух ключей записаны по ключу на строку (`SERVER`, `MEMORY_BOOK_SORT_COLUMNS`, `BOOK_ERROR_REASONS`), одной строкой — только объекты из одного ключа (`FILTER`, `PAGINATION`); запись одной строкой в описании была сокращённой записью значения, а не формы.
- **Д3 (решено оркестратором до проверки плана).** Таблицу пар примера 2 в `.claude/skills/symmetry/examples.md` не трогаем (строки `constant-routes` в ней нет, как нет и строки `normalizer`); в файле меняется только строка 3.
- **Д4.** Описание называет дерево §1 «строки 32–48»; на базе содержимое дерева — строки 32–49; вставка А2 пошла после строки `mappers/` под `http/` (после `dto/` и `mappers/`), как сказано в описании. В результате строка дерева стоит на строке 45.
- **Д5.** Область пункта (ж) ограничена путями проекта: в основном checkout есть незатреканные файлы GSD и чужая правка `06-VERIFICATION.md`; `ROADMAP.md` и ведомость проверяются отдельно, `STATE.md` — после оркестратора.

Замечания исполнителя, не меняющие результат:

- Сборка и первый прогон `smoke` шага 3 задачи 1 запущены параллельно; после этого прогон и проверка импортов повторены последовательно — `IMPORTS PASSED 92 files`, `SMOKE PASSED 85/85`.
- Два исполнения в песочнице потребовали разбить составные команды на простые (ограничение инструмента на сложные конструкции с `git`); на результат это не влияет.

## Known Stubs

Нет.

## Threat Flags

Нет: новых маршрутов, пакетов, хранимых данных и причин отказа квик не добавил; адреса провода прежние (`Mapped {/books, POST|GET}`, `{/books/:id, GET}`, то же у `/loans` — в журнале прогона).

## Self-Check: PASSED

- `book.constant-routes.ts`, `loan.constant-routes.ts`, `check-code.cjs` — на диске, в коммитах `29e334a` и `f7a6c72`.
- Оба хэша — предки `HEAD`; `git rev-list --count a16d8df..HEAD` = 2.
