---
phase: 261016-ffs
plan: 01
subsystem: nest-library
tags: [cqrs, naming, symmetry, dependency-fields]
status: complete
requirements: [QUICK-261016-ffs]
key-files:
  created:
    - nest-library/src/modules/book/application/commands/create-book.command-handler.ts
    - nest-library/src/modules/book/application/commands/book.outcome.ts
    - nest-library/src/modules/book/application/queries/get-book.query-handler.ts
    - nest-library/src/modules/book/application/queries/list-books.query-handler.ts
    - nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts
    - nest-library/src/modules/loan/application/commands/loan.outcome.ts
    - nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts
    - nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts
  modified:
    - nest-library/src/modules/book/application/queries/get-book.query.ts
    - nest-library/src/modules/book/application/queries/list-books.query.ts
    - nest-library/src/modules/loan/application/queries/get-loan.query.ts
    - nest-library/src/modules/loan/application/queries/list-loans.query.ts
    - nest-library/src/modules/book/book.module.ts
    - nest-library/src/modules/loan/loan.module.ts
    - nest-library/src/modules/book/infrastructure/http/book.controller.ts
    - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
    - docs/architecture.md
    - nest-library/README.md
    - docs/wire-contract.md
    - .claude/skills/symmetry/examples.md
    - .claude/skills/symmetry/SKILL.md
  deleted:
    - nest-library/src/modules/book/application/mutations/ (папка целиком, файлы переехали в commands/)
    - nest-library/src/modules/loan/application/mutations/ (папка целиком, файлы переехали в commands/)
    - nest-library/src/modules/book/application/queries/get-book.criteria.ts
    - nest-library/src/modules/book/application/queries/list-books.criteria.ts
    - nest-library/src/modules/loan/application/queries/get-loan.criteria.ts
    - nest-library/src/modules/loan/application/queries/list-loans.criteria.ts
decisions:
  - "Messages and handlers named by CQRS: command + command handler, query (read request) + query handler; input named by question, output named by subject (human decision 2026-10-16)"
  - "Storage-side ports and adapters keep port-mutation / port-query / repository-mutation / repository-query: they name the side, not the message; reason written in docs/architecture.md section 4"
  - "Dependency field is named by its own type with a lowercase first letter, no abbreviations; 16 fields in 8 files (human decision 2026-10-16)"
commits: 5
plan_head_before: 58eb8a67c8b068f42a696dc25f5d7de3312c6d0c
plan_head_after: 3ef1d8a8d8357e8ec602bf72ac423deee43871a5
actuals:
  tokens: 60000
  tasks: 3
  commits: 5
completed: 2026-10-16
---

# Квик 261016-ffs: имена по CQRS, поля зависимостей по типу

Сообщения и обработчики обоих модулей названы по CQRS одной формой: команда и её обработчик, запрос чтения и его обработчик. Слово criteria в коде больше нет, папок `mutations/` нет, поля зависимостей названы именем своего типа. Документы описывают те же имена.

## Что стало

- `application/commands/`: `create-<m>.command.ts` (без изменений), `create-<m>.command-handler.ts` (класс `Create<M>CommandHandler`), `<m>.outcome.ts` (тип `Created<M>Outcome` прежний).
- `application/queries/`: запросы чтения `get-<m>.query.ts` и `list-<m>s.query.ts` (схемы `Get<M>QuerySchema`, `List<M>sQuerySchema`), обработчики `get-<m>.query-handler.ts` и `list-<m>s.query-handler.ts`, проекция `<m>.view.ts` как была.
- Ключ контекста обработчика чтения теперь `query`, метод `normalizeQuery`, параметры портов и адаптеров чтения `get<M>(query)` и `list<M>s(query)`, методы маппера `toGet<M>Query`, `toList<M>sQuery`.
- Порты и адаптеры хранилища не переименованы (`*.port-mutation.ts`, `*.port-query.ts`, `*.repository-mutation.ts`, `*.repository-query.ts`): это стороны записи и чтения, а не сообщения. Причина записана в `docs/architecture.md` §4.
- 16 полей зависимостей в 8 файлах названы именем своего типа: `bookPortMutation`, `bookPortQuery` (2), `loanPortQuery` (3), `loanBookPortQuery`, `loanPortMutation`, `httpReplier` (2), `create<M>CommandHandler`, `get<M>QueryHandler`, `list<M>sQueryHandler` (по два на модуль в контроллерах). Правило записано одной строкой в общих правилах `docs/architecture.md`.

## Коммиты

| Шаг | Коммит | Тема |
|-----|--------|------|
| 1 (трассер) | 968e1d8 | refactor(quick-261016-ffs): book write side in commands/, handlers named by CQRS, dependency fields named by type |
| 1 | d8fff0f | refactor(quick-261016-ffs): book read input is a query message |
| 2 | 3f13224 | refactor(quick-261016-ffs): loan write side in commands/, handlers named by CQRS, dependency fields named by type |
| 2 | cc953fb | refactor(quick-261016-ffs): loan read input is a query message |
| 3 | 3ef1d8a | docs(quick-261016-ffs): CQRS names and dependency field rule - architecture, README, wire-contract, symmetry skill |

## Проверки

- После каждого из четырёх коммитов кода: `npm --prefix nest-library run build` код 0, `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Исходное дерево до правок прошло так же.
- Все автоматические проверки задач 1, 2 и 3 зелёные (запускались одним скриптом на задачу).
- Проверка со словом Mutation пуста в записи человека, без исключений: остались только `PortMutation`, `RepositoryMutation`, `PORT_MUTATION`, `port-mutation`, `repository-mutation`.
- `grep -rn "private readonly"` по модулям (без `repositories/`) даёт ровно 16 строк, и все 16 с новыми именами.
- История файлов сохранена (`git mv`, по два коммита на модуль): `git log --follow` ведёт обработчики к `*.mutation.ts` и прежним `*.query.ts`, запросы чтения (с `-M30%`) к `*.criteria.ts`, `<m>.outcome.ts` к `created-<m>.outcome.ts`.
- В итоговой разнице с `076d690` ровно 41 путь (31 из `files_modified` и 10 из `files_deleted`); `nest-library/test`, `package.json`, `package-lock.json` и ведомость фазы 06 не тронуты.
- §13 `docs/wire-contract.md` и остальные файлы `docs/` байт в байт прежние; двадцать семь видов и счёт 84/86 прежние.

## Отклонения от плана

Отклонений нет: план исполнен как написан.

Одобренное человеком отклонение от описания задачи (факт 6 плана): пункт (4) описания говорил, что поля контроллера `createLoan` / `getLoan` / `listLoans` остаются. Человек 2026-10-16 заменил это одним правилом: поле зависимости называется именем своего типа с маленькой буквы, без сокращений. Поэтому переименованы 16 полей в 8 файлах (список выше), а не только поля, названные по стороне. Остальное описание в силе.

## Замечено при планировании и исполнении (для человека, не правилось)

- **Факт 7 (область проверки документов).** Проверка слов `criteria`, `.mutation.ts`, `mutations/`, `created-book`, `created-loan`, «критери» по всему `docs` печатает и чужие строки: поле `criteria` вопросов Jev и «критерии» оценки в `docs/spec-format.md`, `docs/research.md`, `docs/tz.md`, `docs/spike-result.md`. Их квик не трогал; проверка ведётся по четырём документам (`docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`, `.claude/skills`). Сверх названных в описании мест правились ещё: `docs/architecture.md` строки про перечень папок семейств (`mutations` -> `commands`) и «Поле критерия…» в правиле о нормализации; `docs/wire-contract.md` §5 («поле критерия», «схеме … критерия»).
- **Факт 10 (устаревшая фраза в README).** В `nest-library/README.md:54` осталось «тот же срез страницы `readOffsetPage` со своим пределом», а с квика `261016-dth` предел один на всё приложение. Строку не правил, она вне области.
- **Факт 13 (параметры конструктора и фабрики).** Четыре адаптера хранилища получают `MemoryStore` параметром конструктора `store` (`memory-<m>.repository-mutation.ts`, `memory-<m>.repository-query.ts`) и полем его не держат, держат свою таблицу `table` (внутреннее состояние). В `nest-library/src/modules/book/book.module.ts` параметр фабрики `useFactory: (books: BookPortQuery)` — тоже параметр, не поле. Оба случая правило полей не затрагивает, оставлены как есть. Если правило должно распространяться и на параметры, это отдельное решение человека.

## Известные заглушки

Нет.

## Self-Check: PASSED

- Созданные файлы (`*.command-handler.ts`, `*.query-handler.ts`, `<m>.outcome.ts`, `*.query.ts`) на месте, старых путей нет.
- Пять коммитов (968e1d8, d8fff0f, 3f13224, cc953fb, 3ef1d8a) входят в историю ветки.
