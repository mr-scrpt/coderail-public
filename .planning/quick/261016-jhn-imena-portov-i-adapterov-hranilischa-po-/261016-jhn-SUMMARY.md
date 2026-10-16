---
phase: 261016-jhn
plan: 01
subsystem: nest-library
tags: [cqrs, naming, symmetry, ports, adapters]
status: complete
requirements: [QUICK-261016-jhn]
key-files:
  created: []
  modified:
    - nest-library/src/modules/book/application/commands/create-book.command-handler.ts
    - nest-library/src/modules/book/application/queries/get-book.query-handler.ts
    - nest-library/src/modules/book/application/queries/list-books.query-handler.ts
    - nest-library/src/modules/book/book.module.ts
    - nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts
    - nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts
    - nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts
    - nest-library/src/modules/loan/loan.module.ts
    - nest-library/src/app.module.ts
    - nest-library/test/smoke.ts
    - docs/architecture.md
    - nest-library/README.md
    - .claude/skills/symmetry/examples.md
    - .claude/skills/symmetry/SKILL.md
  renamed:
    - "book.port-mutation.ts -> book.repository.ts"
    - "book.port-query.ts -> book.queries.ts"
    - "memory-book.repository-mutation.ts -> memory-book.repository.ts"
    - "memory-book.repository-query.ts -> memory-book.queries.ts"
    - "loan.port-mutation.ts -> loan.repository.ts"
    - "loan.port-query.ts -> loan.queries.ts"
    - "loan-book.port-query.ts -> loan-book.queries.ts"
    - "memory-loan.repository-mutation.ts -> memory-loan.repository.ts"
    - "memory-loan.repository-query.ts -> memory-loan.queries.ts"
decisions:
  - "Ports and adapters of storage are named by CQRS: write port is Repository, read port is Queries, adapter is technology first plus the kind of its port (human decision 2026-10-16); word port stays only as the folder name application/ports/"
  - "Four kinds (port-mutation, port-query, repository-mutation, repository-query) become two (repository, queries), each with two roles by layer; catalog is 25 kinds, count 4 repository + 5 queries, total 58"
  - "Scope above the 15-file plan threshold (23 paths in files_modified plus 9 in files_deleted = 32) is accepted and the plan is not split: one human decision for both modules by the symmetry rule, mechanical edits, estimate 75000 of 100000, precedent 261016-ffs (31 + 10 paths)"
commits: 5
plan_head_before: 82e0ba21535f15527f206b7348de7c175e0fd1e4
plan_head_after: 1c9cb9c6e65ea69782e78be199f5a98d0e169913
actuals:
  tokens: 45000
  tasks: 3
  commits: 5
completed: 2026-10-16
---

# Квик 261016-jhn: имена портов и адаптеров хранилища по CQRS

Порты и адаптеры хранилища в обоих модулях названы одной формой по CQRS. В CQRS два слова, command и query; слово mutation было третьим и лишним. Порт записи теперь `Repository`, порт чтения — `Queries`, адаптер — технология в начале и вид своего порта. Слово «порт» осталось только именем папки `application/ports/`.

## Что стало

- Порты в `application/ports/`: `book.repository.ts` (`BookRepository`, `BOOK_REPOSITORY`), `book.queries.ts` (`BookQueries`, `BOOK_QUERIES`), `loan.repository.ts` (`LoanRepository`, `LOAN_REPOSITORY`), `loan.queries.ts` (`LoanQueries`, `LOAN_QUERIES`), `loan-book.queries.ts` (`LoanBookQueries`, `LOAN_BOOK_QUERIES`). Методы и подписи прежние.
- Адаптеры в `infrastructure/persistence/repositories/`: `memory-book.repository.ts` (`MemoryBookRepository`), `memory-book.queries.ts` (`MemoryBookQueries`), `memory-loan.repository.ts` (`MemoryLoanRepository`), `memory-loan.queries.ts` (`MemoryLoanQueries`).
- Поля зависимостей названы именем своего типа: `bookRepository`, `bookQueries`, `loanRepository`, `loanQueries`, `loanBookQueries`. Всего 16 полей, из них 8 с новыми именами. Параметры фабрик (`books`) и `api/book.api.ts` прежние.
- `book.module.ts` привязывает `BOOK_API` к `BOOK_QUERIES`, `app.module.ts` привязывает `LOAN_BOOK_QUERIES` к `BOOK_API`.
- `test/smoke.ts`: импорт из `book.queries`, переменная `failingBookQueries`, подмена `overrideProvider(BOOK_QUERIES)`; случаев по-прежнему 83. `test/check-imports.ts` не тронут.
- Документы: `docs/architecture.md` (дерево, связь модулей, хранилище, причина в разделе про чтение и запись, строки видов, образец поля, из раздела открытых вопросов убран пункт о слове репозитория), README (каталог двадцати пяти видов, счёт `repository` 4, `queries` 5, итого 58), пример и скил симметрии.

## Как проверено

Сборка (`tsc`, код 0) и прогон (`IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`) пройдены на нетронутом дереве и после каждого из четырёх коммитов кода. Случай 83 подменяет `BOOK_QUERIES` и ждёт 500, то есть сборка Nest разрешает именно новый токен. Проверки задач 1–3 и общий список проверок зелёные: файлов `*.repository.ts` 4, `*.queries.ts` 5, `*.query.ts` 4, всего 84; прежних имён в коде нет; слова port вне папки `ports/` нет; 32 пути в разнице с базой `0f44461`; `docs/wire-contract.md`, `check-imports.ts`, `package.json`, `package-lock.json`, `CLAUDE.md` и ведомость фазы 06 не тронуты; `git log --follow` ведёт все девять новых путей к прежним.

## Коммиты

- `84676ce` книги: переезд (только пути импорта)
- `b73695e` книги: новые имена
- `f9d7980` выдачи: переезд
- `ba0d643` выдачи: новые имена
- `1c9cb9c` документы

## Решения и записи для человека

**Факт 11. Объём выше порога плана, план не делился.** В плане 23 пути в `files_modified` и 9 в `files_deleted`, всего 32 пути, порог проверки объёма — 15 файлов. Причины: человек принял одно решение для обоих модулей, и по правилу симметрии форма меняется везде сразу, иначе между слияниями в соседних модулях стояли бы две формы имён; правки механические (девять `git mv`, остальное замены в одну–три строки); оценка 75 000 токенов из бюджета 100 000; прецедент — квик `261016-ffs` (31 + 10 путей, проверка `passed`, 7/7).

**Факт 6. Три места сверх описания задачи**, правлены тем же решением: `nest-library/README.md` строка 52 (`loan-book.port-query.ts`, `loan.port-query.ts` в абзаце о проверке наличия), `.claude/skills/symmetry/examples.md` строка 9 (пять прежних имён портов и адаптер) и `docs/architecture.md` строка 188 («Двадцать семь видов.» с заглавной буквы, проверка описания чувствительна к регистру и её не ловила).

**Факт 7. Синонимы «пишущий порт» и «читающий порт» оставлены.** В новом тексте роли названы «порт записи», «порт чтения», «адаптер». В остальных местах документов старые синонимы «пишущий порт», «читающий порт» не тронуты (около восемнадцати мест вне переписанных строк: в `docs/architecture.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md`; сам человек в замене строки 11 примера пишет «пишущий порт выдач»). Нужен ли один термин во всех документах — отдельное решение за человеком.

**Разница в номерах разделов.** Описание задачи называет таблицу хранилища разделом §4, а в `docs/architecture.md` это раздел §3 «Хранилище»; правилась та же таблица по тем же строкам. Раздел §4 «Чтение и запись» — это место, где записана причина названия.

## Отклонения от плана

Нет, план выполнен как написан. Прежние проверки старых квиков могут краснеть по самому описанию задачи (имена поменялись), не чинил.

## Известные заглушки

Нет. Заглушек в изменённых файлах не добавлено.

## Self-Check: PASSED

Девять новых путей существуют, пять коммитов видны в `git log 82e0ba2..HEAD`, девять прежних путей в `files_deleted` исчезли, сборка и прогон зелёные на последнем коммите.
