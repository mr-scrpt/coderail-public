---
phase: 261016-ffs
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261016-ffs]
files_modified:
  - nest-library/src/modules/book/application/commands/create-book.command.ts
  - nest-library/src/modules/book/application/commands/create-book.command-handler.ts
  - nest-library/src/modules/book/application/commands/book.outcome.ts
  - nest-library/src/modules/book/application/queries/get-book.query-handler.ts
  - nest-library/src/modules/book/application/queries/list-books.query-handler.ts
  - nest-library/src/modules/book/application/queries/get-book.query.ts
  - nest-library/src/modules/book/application/queries/list-books.query.ts
  - nest-library/src/modules/book/application/ports/book.port-query.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/src/modules/book/infrastructure/http/book.controller.ts
  - nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts
  - nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts
  - nest-library/src/modules/loan/application/commands/create-loan.command.ts
  - nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts
  - nest-library/src/modules/loan/application/commands/loan.outcome.ts
  - nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts
  - nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts
  - nest-library/src/modules/loan/application/queries/get-loan.query.ts
  - nest-library/src/modules/loan/application/queries/list-loans.query.ts
  - nest-library/src/modules/loan/application/ports/loan.port-query.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
  - nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts
  - nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts
  - docs/architecture.md
  - nest-library/README.md
  - docs/wire-contract.md
  - .claude/skills/symmetry/examples.md
  - .claude/skills/symmetry/SKILL.md
files_deleted:
  - nest-library/src/modules/book/application/mutations/create-book.command.ts
  - nest-library/src/modules/book/application/mutations/create-book.mutation.ts
  - nest-library/src/modules/book/application/mutations/created-book.outcome.ts
  - nest-library/src/modules/book/application/queries/get-book.criteria.ts
  - nest-library/src/modules/book/application/queries/list-books.criteria.ts
  - nest-library/src/modules/loan/application/mutations/create-loan.command.ts
  - nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts
  - nest-library/src/modules/loan/application/mutations/created-loan.outcome.ts
  - nest-library/src/modules/loan/application/queries/get-loan.criteria.ts
  - nest-library/src/modules/loan/application/queries/list-loans.criteria.ts

estimate:
  tokens: 90000
  raw_tokens: 90000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "Сообщения и обработчики в обоих модулях названы по CQRS одной формой, меняется только предмет: папка `application/commands/` с `create-<m>.command.ts` (без изменений), `create-<m>.command-handler.ts` (класс `Create<M>CommandHandler`) и `<m>.outcome.ts` (тип `Created<M>Outcome` прежний); папка `application/queries/` с запросами чтения `get-<m>.query.ts` и `list-<m>s.query.ts` (схемы `Get<M>QuerySchema`, `List<M>sQuerySchema`, типы `Get<M>Query`, `List<M>sQuery`), обработчиками `get-<m>.query-handler.ts` и `list-<m>s.query-handler.ts` (классы `Get<M>QueryHandler`, `List<M>sQueryHandler`) и проекцией `<m>.view.ts`; `find nest-library/src` даёт 2 файла `*.command-handler.ts`, 4 `*.query-handler.ts`, 4 `*.query.ts`, ни одного `*.mutation.ts`, `*.criteria.ts`, `created-*.outcome.ts`; папок `application/mutations/` нет ни у книг, ни у выдач"
    - "Слово criteria в коде стало query: ключ контекста обработчика `{ query: Get<M>Query }`, `execute(query)`, `.run({ query })`, `normalizeQuery`, методы читающих портов и адаптеров `get<M>(query: Get<M>Query)` и `list<M>s(query: List<M>sQuery)`, методы маппера запроса `toGet<M>Query`, `toList<M>sQuery`; `grep -rn 'Criteria\\|criteria' nest-library/src nest-library/test` пуст"
    - "Порты и адаптеры хранилища не переименованы — это стороны записи и чтения, а не сообщения: `*.port-mutation.ts`, `*.port-query.ts`, `*.repository-mutation.ts`, `*.repository-query.ts` и их классы и токены прежние; слово Mutation в `nest-library/src` и `nest-library/test` осталось только в их именах и в полях, названных по их типам; проверка описания `grep -rn \"Mutation\" nest-library/src nest-library/test | grep -v \"PortMutation\\|RepositoryMutation\\|PORT_MUTATION\\|port-mutation\\|repository-mutation\"` пуста ровно в записи человека, без исключений; методы `toCreate<M>Command`, `toCreated<M>Response` без изменений"
    - "Поле зависимости названо именем своего типа с маленькой буквы, без сокращений (решение человека 2026-10-16, факт 6): 16 полей в 8 файлах — `bookPortMutation: BookPortMutation`, `bookPortQuery: BookPortQuery` (2), `loanPortQuery: LoanPortQuery` (3), `loanBookPortQuery: LoanBookPortQuery`, `loanPortMutation: LoanPortMutation`, `httpReplier: HttpReplier` (2), `create<M>CommandHandler`, `get<M>QueryHandler`, `list<M>sQueryHandler` в обоих контроллерах; `grep -rn \"private readonly\" nest-library/src/modules --include=*.ts | grep -v \"repositories/\"` даёт ровно 16 строк, и все 16 — новые имена; ни одного прежнего имени поля в `nest-library/src`; внутреннее состояние (`table`, `tables`) и функции (`fn`, `normalizeFn`) не тронуты"
    - "`npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 84 files`, последняя `SMOKE PASSED 83/83`; `nest-library/test/smoke.ts` и `nest-library/test/check-imports.ts` не тронуты"
    - "История файлов сохранена: переезды через `git mv`, по два коммита на модуль; `git log --follow` у каждого обработчика доходит до его прежнего пути (`*.mutation.ts`, прежний `*.query.ts`), у каждого запроса чтения с `-M30%` — до прежнего `*.criteria.ts`, у `<m>.outcome.ts` — до `created-<m>.outcome.ts`"
    - "Документы тем же решением: `docs/architecture.md` — дерево §1, словарь CQRS и записанная причина слова mutation у портов в §4, строка `query` таблицы §5, строки видов §6 с причиной `.pick` (GitLab `permit` + проверки модели, nomulus `DomainCommand.Create`), правило «вход на вопрос, выход на предмет» (одна строка) и правило поля зависимости «именем своего типа» (одна строка, образцы eshop и nomulus) в общих правилах; README, `docs/wire-contract.md` §5, §7, §12, пример и скил симметрии; прежние имена (`criteria`, `.mutation.ts`, `mutations/`, `created-book`, `created-loan`, «критери») в `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`, `.claude/skills` не встречаются; §13 `docs/wire-contract.md`, остальные файлы `docs/` и ведомость `06-REVIEW-DISPOSITION.md` не тронуты; двадцать семь видов и счёт 84/86 прежние"
  artifacts:
    - path: "nest-library/src/modules/book/application/commands/create-book.command-handler.ts"
      provides: "обработчик команды создания книги; бывший create-book.mutation.ts"
      contains: "export class CreateBookCommandHandler {"
    - path: "nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts"
      provides: "обработчик команды выдачи; бывший create-loan.mutation.ts"
      contains: "export class CreateLoanCommandHandler {"
    - path: "nest-library/src/modules/loan/application/commands/loan.outcome.ts"
      provides: "выход обработчика команды выдачи, назван по предмету; бывший created-loan.outcome.ts"
      contains: "export interface CreatedLoanOutcome {"
    - path: "nest-library/src/modules/book/application/queries/get-book.query.ts"
      provides: "запрос чтения «дай книгу»; бывший get-book.criteria.ts"
      contains: "export const GetBookQuerySchema = BookSchema.pick({ id: true });"
    - path: "nest-library/src/modules/loan/application/queries/list-loans.query.ts"
      provides: "запрос чтения «список выдач»; бывший list-loans.criteria.ts"
      contains: "export const ListLoansQuerySchema = z.object({"
    - path: "nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts"
      provides: "обработчик запроса чтения «дай выдачу»; бывший get-loan.query.ts"
      contains: "export class GetLoanQueryHandler {"
    - path: "docs/architecture.md"
      provides: "словарь CQRS и причина слова mutation у портов (§4), строки видов (§6), правило «вход на вопрос, выход на предмет», правило поля зависимости"
      contains: "называется именем своего типа с маленькой буквы"
    - path: "nest-library/README.md"
      provides: "каталог видов с command-handler и query-handler, счёт 58"
      contains: "`command-handler` 2"
  key_links:
    - from: "nest-library/src/modules/book/infrastructure/http/book.controller.ts"
      to: "CreateBookCommandHandler, GetBookQueryHandler, ListBooksQueryHandler"
      via: "внедрение в конструктор, поля названы именем своего типа"
      pattern: 'private readonly createBookCommandHandler: CreateBookCommandHandler,'
    - from: "nest-library/src/modules/loan/loan.module.ts"
      to: "CreateLoanCommandHandler, GetLoanQueryHandler, ListLoansQueryHandler"
      via: "providers модуля выдач"
      pattern: 'CreateLoanCommandHandler,'
    - from: "nest-library/src/modules/{book,loan}/infrastructure/http/mappers/*.mapper-response.ts"
      to: "Created<M>Outcome в application/commands/<m>.outcome.ts"
      via: "импорт типа выхода обработчика команды"
      pattern: 'from "\.\./\.\./\.\./application/commands/(book|loan)\.outcome"'
    - from: "nest-library/src/modules/loan/application/ports/loan.port-query.ts"
      to: "GetLoanQuery, ListLoansQuery в application/queries/*.query.ts"
      via: "параметры методов читающего порта"
      pattern: 'getLoan\(query: GetLoanQuery\)'
    - from: "nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts"
      to: "LoanPortMutation, LoanPortQuery, LoanBookPortQuery"
      via: "поля зависимостей, названные именем своего типа"
      pattern: 'this\.loanPortMutation\.add\('
    - from: "nest-library/src/modules/{book,loan}/application/queries/*.query-handler.ts"
      to: "Pipeline из shared/kernel/pipeline"
      via: "контекст обработчика с ключом query"
      pattern: '\.run\(\{ query \}\)'
---

<objective>
Имена по CQRS — решение человека 2026-10-16: сообщение и его обработчик называются как в учебнике CQRS и у eshop (`CreateOrderCommand` + `CreateOrderCommandHandler`, `Ordering.API/Application/Commands/`): команда → обработчик команды, запрос чтения → обработчик запроса чтения. Сегодня обработчик записи назван словом GraphQL (`*.mutation.ts`), обработчик чтения занял слово «query» (`*.query.ts`), а вход чтения назван словом Spring/Hibernate. После квика: `application/commands/` с `*.command.ts`, `*.command-handler.ts`, `*.outcome.ts`; `application/queries/` с `*.query.ts` (запрос чтения), `*.query-handler.ts`, `*.view.ts`. Правило имён: вход называется по вопросу (`create-loan.command.ts`, `get-loan.query.ts`, `list-loans.query.ts`), выход — по предмету (`loan.outcome.ts`, `loan.view.ts`). Порты и адаптеры хранилища остаются `port-mutation` / `port-query` и `repository-mutation` / `repository-query`: это стороны записи и чтения, а не сообщения (eshop: `IOrderRepository` и `IOrderQueries`); причина расхождения записывается в `docs/architecture.md` §4. Второе решение человека того же дня (2026-10-16, «Согласовываем все, чтобы было симметрично и одинаково»): поле зависимости — порт, обработчик, служба, пришедшие через конструктор, — называется именем своего типа с маленькой буквы, без сокращений; 16 полей в 8 файлах, которые квик и так трогает, получают такие имена в тех же коммитах, а правило записывается одной строкой в общих правилах `docs/architecture.md` (факт 6). Это одобренное человеком отклонение от пункта (4) описания («поля контроллера createLoan / getLoan / listLoans остаются»); остальное описание в силе.

Purpose: правило симметрии проекта (корневой `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`): один вопрос решается одной формой и одинаковыми видами файлов в обоих модулях; здесь форма меняется везде одним записанным решением — код обоих модулей и документы вместе. Образцы человека сверены при планировании в `/home/mr/Hellkitchen/selfspace/references` (факт 8).

Output: переезды через `git mv` в обоих модулях (история сохраняется), правки импортов, имён и полей зависимостей в 26 файлах кода (новых файлов поля не добавляют), пять документов. Пять коммитов: по два на модуль (tracer — книги), один на документы.
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.claude/skills/symmetry/SKILL.md

Факты сняты при планировании 2026-10-16 живым наблюдением на HEAD `076d690`; рабочее дерево по `nest-library/`, `docs/`, `.claude/skills/`, `CLAUDE.md` чистое. База всех сравнений — `076d690` (полный хэш `076d690d623688daa09b0ec3ba156dffc1454746`): коммит плана трогает только `.planning/`.

**Факт 1. Сейчас.** В `nest-library/src` 84 файла `.ts`; прогон `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. В каждом модуле `application/mutations/` (`create-<m>.command.ts`, `create-<m>.mutation.ts` с классом `Create<M>Mutation`, `created-<m>.outcome.ts` с типом `Created<M>Outcome`) и `application/queries/` (`get-<m>.criteria.ts` и `list-<m>s.criteria.ts` со схемами `Get<M>CriteriaSchema`, `List<M>sCriteriaSchema` и типами `Get<M>Criteria`, `List<M>sCriteria`; `get-<m>.query.ts` и `list-<m>s.query.ts` с классами `Get<M>Query`, `List<M>sQuery`; `<m>.view.ts`). Слово criteria в коде — ровно в восьми файлах на модуль: два файла схем, два обработчика чтения (ключ контекста `criteria`, параметр `execute(criteria: …)`, метод `normalizeCriteria`, `ctx.criteria`, `.run({ criteria })`), читающий порт `ports/<m>.port-query.ts` (параметры `get<M>(criteria: …)`, `list<M>s(criteria: …)`), адаптер чтения `infrastructure/persistence/repositories/memory-<m>.repository-query.ts` (те же параметры и чтения `criteria.<поле>`), маппер запроса `infrastructure/http/mappers/<m>.mapper-request.ts` (методы `toGet<M>Criteria`, `toList<M>sCriteria`) и контроллер (вызовы этих методов). В `nest-library/test` слов criteria и Mutation нет; `test/check-imports.ts` смотрит только на слои и адаптеры в пути, видов файлов не знает.

**Факт 2. Форма описания задачи проверена на копии.** Репозиторий склонирован в scratchpad (проект не тронут), на клоне сделаны ровно правки задач 1–3 в порядке плана, четырьмя коммитами кода и одним документов. После каждого из четырёх коммитов кода: `tsc` — код 0, `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Механическая замена `Criteria` → `Query` и `criteria` → `query` в восьми файлах модуля из факта 1 (после первого коммита модуля, когда классы обработчиков уже `…QueryHandler`) столкновений имён не даёт: тип `Get<M>Query` живёт в `get-<m>.query.ts`, класс `Get<M>QueryHandler` — в `get-<m>.query-handler.ts`; декоратор `Query` из `@nestjs/common` в контроллере не задет. Итог первого клона: все проверки описания задачи зелёные, кроме двух мест из фактов 6 и 7. После решения человека по полям (факт 6) проверка повторена на новом клоне с `076d690` теми же пятью коммитами, поля переименованы в первом коммите каждого модуля: после каждого из четырёх коммитов кода `tsc` — 0, `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`; проверка описания со словом Mutation пуста в записи человека; старых имён полей нет, новых ровно 16; в итоговой разнице прежний 41 путь; все проверки `git log --follow` из `<verify>` зелёные (похожесть переездов обработчиков 85–91%).

**Факт 3. Два коммита на модуль — ради истории (проверено на клоне).** Имя `get-<m>.query.ts` сначала уходит обработчику, потом его занимает бывший `get-<m>.criteria.ts`. Если оба переезда в одном коммите, git видит путь `get-<m>.query.ts` изменённым, а не переехавшим: `git log --follow -M30%` нового `get-<m>.query.ts` уводит в историю прежнего обработчика, а история `get-<m>.criteria.ts` теряется (на клоне — 0 совпадений пути `get-book.criteria.ts`). В два коммита (сначала обработчики и папка записи, потом запросы чтения) обе линии верны: `git log --follow --name-only --format=` у `get-<m>.query-handler.ts` содержит путь прежнего `get-<m>.query.ts`, у `create-<m>.command-handler.ts` — `mutations/create-<m>.mutation.ts`, у `<m>.outcome.ts` — `mutations/created-<m>.outcome.ts`; `git log --follow -M30% --name-only --format=` у нового `get-<m>.query.ts` и `list-<m>s.query.ts` содержит прежний `*.criteria.ts` и не содержит путей обработчиков. Порог `-M30%` нужен запросам чтения: файл из шести строк, меняются две (похожесть ниже 50%), как у переезда 261006-npv.

**Факт 4. Страж уборки worktree.** В итоговой разнице `076d690..HEAD` (`--no-renames`) 41 путь: 31 из `files_modified` и 10 удалённых. Пути `queries/*.criteria.ts` при пороге git 50% выглядят удалением (их пара — переписанный `*.query.ts`), поэтому все десять прежних путей объявлены в `files_deleted` — по ним `worktree.cleanup-wave` слияние не заблокирует.

**Факт 5. Worktree.** В свежем worktree нет `nest-library/node_modules` и `nest-library/dist` (оба в `.gitignore`); нужен `npm --prefix nest-library ci`. Команда прогона с проверкой первой и последней строки — та же, что в квике `261016-dth` (там проверена): `npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 84 files|SMOKE PASSED 83/83|'`.

**Факт 6. Поля зависимостей — решение человека 2026-10-16.** Без правки полей проверка описания со словом Mutation печатала бы одну строку — обращение обработчика команды выдачи к пишущему порту через поле, названное по стороне. Человек не одобрил ни это поле, ни исключение в проверке и выбрал переименование, расширив его до одного правила на все поля зависимостей («Согласовываем все, чтобы было симметрично и одинаково»): сегодня в коде три разные формы одного и того же — по предмету (`books`, `loans` в `create-book.mutation.ts:21`, `get-book.query.ts:20`, `list-books.query.ts:21`, `get-loan.query.ts:20`, `list-loans.query.ts:20`), по предмету и стороне (`bookQuery`, `loanQuery`, `loanMutation` в `create-loan.mutation.ts:27-29`) и по действию (`replier`, `createBook`, `getBook`, `listBooks`, `createLoan`, `getLoan`, `listLoans` в `book.controller.ts:17-20`, `loan.controller.ts:17-20`; строки на `076d690`, сверено).

Правило (обязательное, одобрено): поле зависимости — то, что класс получает через конструктор как зависимость: порт, обработчик, служба — называется именем своего типа с маленькой буквы, без сокращений. Образцы: eshop `src/Ordering.API/Application/Commands/CreateOrderCommandHandler.cs:9-13` (`_orderRepository: IOrderRepository`, `_identityService: IIdentityService`, `_mediator: IMediator`); nomulus `core/src/main/java/google/registry/flows/domain/DomainCreateFlow.java:215-226` (`extensionManager: ExtensionManager`, `historyBuilder: DomainHistory.Builder`); документация Nest `catsService: CatsService` (строки eshop и nomulus сверены в `/home/mr/Hellkitchen/selfspace/references`). Внутреннее состояние (`table` у адаптеров хранилища, `tables` у `MemoryStore`) и функции (`fn`, `normalizeFn` в `shared/kernel/pipeline.ts`) — не зависимости, их квик не трогает.

Новые имена — 16 полей в 8 файлах (все восемь уже в `files_modified`, новых файлов нет):

| Файл (после переезда) | Было | Стало |
|---|---|---|
| `book/application/commands/create-book.command-handler.ts` | `books: BookPortMutation` | `bookPortMutation` |
| `book/application/queries/get-book.query-handler.ts`, `list-books.query-handler.ts` | `books: BookPortQuery` | `bookPortQuery` |
| `loan/application/queries/get-loan.query-handler.ts`, `list-loans.query-handler.ts` | `loans: LoanPortQuery` | `loanPortQuery` |
| `loan/application/commands/create-loan.command-handler.ts` | `bookQuery: LoanBookPortQuery`, `loanQuery: LoanPortQuery`, `loanMutation: LoanPortMutation` | `loanBookPortQuery`, `loanPortQuery`, `loanPortMutation` |
| `book/infrastructure/http/book.controller.ts` | `replier`, `createBook`, `getBook`, `listBooks` | `httpReplier`, `createBookCommandHandler`, `getBookQueryHandler`, `listBooksQueryHandler` |
| `loan/infrastructure/http/loan.controller.ts` | `replier`, `createLoan`, `getLoan`, `listLoans` | `httpReplier`, `createLoanCommandHandler`, `getLoanQueryHandler`, `listLoansQueryHandler` |

Обращения `this.<поле>.` идут следом — 14 строк на `076d690`: по одной в обработчиках книг (3) и выдач (2 у запросов чтения, 3 у команды) и по три в каждом контроллере (в каждой строке контроллера два поля: реплаер и обработчик). Ловушка: в обработчиках списков есть приватные методы-шаги `listBooks` и `listLoans` (вызов `this.listBooks(ctx)`, `this.listLoans(ctx)`) — это не поля, их не трогать; поэтому обращения меняются только по образцу «`this.<поле>.`» с точкой и только в названных файлах. С переименованными полями проверка описания со словом Mutation пуста в записи человека: в именах `bookPortMutation`, `loanPortMutation` есть `PortMutation`.

Одобренное отклонение от описания (записать исполнителю в SUMMARY): пункт (4) описания говорил, что поля контроллера `createLoan` / `getLoan` / `listLoans` остаются; человек 2026-10-16 заменил это одним правилом выше. Остальное описание в силе.

**Факт 7. Область проверки документов уточнена.** Проверка описания `grep -rn "criteria\|\.mutation\.ts\|mutations/\|created-book\|created-loan\|критери" docs nest-library/README.md .claude/skills` по всему `docs` печатает и строки другого предмета, которые квик не трогает: поле `criteria` вопросов классификатора Jev и «критерии» оценки в `docs/spec-format.md` (31, 164), `docs/research.md` (18, 30, 133), `docs/tz.md` (153, 162), `docs/spike-result.md` (191, 284). Поэтому проверка ведётся по четырём документам пунктов (6)–(10) — `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`, `.claude/skills` — и должна быть пуста (в §13 `docs/wire-contract.md` ни одного совпадения нет и сегодня), а нетронутость остальных файлов `docs/` проверяется отдельно `git diff --quiet`. Сверх названных в описании мест та же проверка требует правки: `docs/architecture.md` строки 82 (перечень папок семейств, `mutations`) и 249 («Поле критерия…» в правиле о нормализации), `docs/wire-contract.md` строки 96 и 97 (§5, «поле критерия», «схеме … критерия»). Они правятся одним оборотом каждая (задача 3); записать в SUMMARY.

**Факт 8. Образцы сверены.** eshop: `src/Ordering.API/Application/Commands/CreateOrderCommand.cs` и `CreateOrderCommandHandler.cs` (класс `CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, bool>`); `src/Ordering.API/Application/Queries/IOrderQueries.cs` (`GetOrderAsync`, `GetOrdersFromUserAsync`) и `OrderViewModel.cs` (записи `Order`, `OrderSummary` — файл проекций по предмету); `src/Ordering.Domain/AggregatesModel/OrderAggregate/IOrderRepository.cs`. GitLab: `app/controllers/projects/merge_requests/application_controller.rb:85` — `params.require(:merge_request).permit(merge_request_params_attributes)`, 88–97 — явный список полей; `app/models/merge_request.rb:428-447` — `validates`/`validate` модели. nomulus: `core/src/main/java/google/registry/model/domain/DomainCommand.java:112` — `public static class Create extends DomainCreateOrChange<Domain.Builder>`, поля сообщения EPP по 132; `core/src/main/java/google/registry/model/eppoutput/CreateData.java` — выход создания `DomainCreateData`, `HostCreateData`.

**Факт 9. Места в документах** (номера строк на `076d690`; перед правкой найти место по тексту). `docs/architecture.md`: 12 (статус, «двадцать семь видов, 84 файла в `src/` (86 с прогоном…)» — не меняется), 38–39 (дерево модуля), 67 (схема в правиле чисел), 82 (папки семейств), 143 (§4 «Стороны разделены»), 147 (читающий порт), 153 (таблица «что где»), 172 (§5, строка `criteria`), 187–189 и 197–198 (§6, стороны записи и чтения), 221 (`*.mapper-request.ts`), 240 (заголовок общих правил), 249 (нормализация). `nest-library/README.md`: 30 (папки `application/`), 46 и 49 (маршруты чтения одной), 54 (см. факт 10), 239–241 (сторона записи), 247 (абзац стороны чтения), 251–252 (сторона чтения), 275 (`*.mapper-request.ts`), 294 (счёт по видам), 319 (пункт `filter-bounds.ts`). `docs/wire-contract.md`: 96–97 (§5), 190 (§7), 358 (§12, папки семейств); §13 — строки 360–379, не трогать. `.claude/skills/symmetry/examples.md`: 3, 9, 22–24, 26–29, 51, 55. `.claude/skills/symmetry/SKILL.md`: 17.

**Факт 10. Замечено, вне области.** `nest-library/README.md` строка 54 говорит «тот же срез страницы `readOffsetPage` со своим пределом», а с квика `261016-dth` предел один на всё приложение. Совпадений с проверками этого квика строка не даёт; не править, записать в SUMMARY как наблюдение для человека.

**Факт 11. Оценка объёма.** `query estimate-calibration`: `factor 1`, `sample_count 0`, `confidence low`. `query estimate-check --tokens 90000 --calibrated` (после добавления полей зависимостей и строки правила): бюджет 100000, `over_budget false`, рекомендации нет. Задачи 1 и 2 трогают по 13 файлов — это один переезд модуля, делить его нельзя без промежуточного состояния с половиной имён; поля зависимостей лежат в тех же файлах и новых не добавляют.

**Факт 12. Прежние имена полей в документах.** На `076d690` `grep -rn 'this\.\(books\|loans\|bookQuery\|loanQuery\|loanMutation\|replier\|createBook\|getBook\|listBooks\|createLoan\|getLoan\|listLoans\)\b'` и `grep -rn 'readonly \(books\|loans\|replier\)'` по `docs/architecture.md nest-library/README.md docs/wire-contract.md .claude/skills` — совпадений нет (слово «реплаер» и путь `http-replier.ts` в документах — имя файла и роли, не поле). Править в документах, кроме новой строки правила, нечего; задача 3 проверяет, что так и осталось.

**Факт 13. Замечено, вне области.** Четыре адаптера хранилища получают `MemoryStore` параметром конструктора `store` (`memory-<m>.repository-mutation.ts:14`, `memory-<m>.repository-query.ts:20`) и полем его не держат — держат свою таблицу `table`, внутреннее состояние. Правило человека говорит о поле зависимости, поэтому параметр квик не трогает; записать в SUMMARY как наблюдение для человека (если правило должно распространяться и на параметры, это отдельное решение).

**Покрытие описания задачи.**

| Пункт описания | Где |
|---|---|
| (1) `application/commands/`: `*.command.ts` без изменений, `*.command-handler.ts` с `Create<M>CommandHandler`, `<m>.outcome.ts` с прежним типом | задача 1 шаг 1 (книги), задача 2 шаг 1 (выдачи) |
| (2) `queries/`: сначала обработчики `*.query-handler.ts`, потом запросы чтения `*.query.ts` со схемами и типами `…Query…` | шаги 1 и 2 задач 1 и 2 (порядок — факт 3) |
| (3) criteria → query во всём коде: контекст, параметры, `normalizeQuery`, порты, адаптеры, мапперы `toGet<M>Query`, `toList<M>sQuery` | шаг 2 задач 1 и 2 |
| (4) контроллеры и файлы модулей на новых классах; `toCreated<M>Response` прежний; поля контроллеров — по решению человека 2026-10-16 именем своего типа (одобренное отклонение, факт 6) | шаг 1 задач 1 и 2 |
| решение человека 2026-10-16: поле зависимости называется именем своего типа — 16 полей в 8 файлах, строка правила в `docs/architecture.md` | шаг 1 задач 1 и 2 (поля), задача 3 шаг 1 (строка правила) |
| (5) `test/` не меняется; 83 случая; 84 файла | `<verify>` задач 1–2, `<verification>` п. 5 |
| (6) `docs/architecture.md` §1, §4, §5, §6, правило имён, причина `.pick` | задача 3 шаг 1 |
| (7) `nest-library/README.md` | задача 3 шаг 2 |
| (8) `docs/wire-contract.md` §7, §12; §13 не трогать | задача 3 шаг 3 (плюс §5 — факт 7) |
| (9) `examples.md` | задача 3 шаг 4 |
| (10) `SKILL.md` строка 17 | задача 3 шаг 5 |
| ведомость `06-REVIEW-DISPOSITION.md` не трогать | все задачи; `<verification>` п. 7 |
| проверки описания | `<verify>` задач и `<verification>`; проверка со словом Mutation — в записи человека, без исключений (факт 6); уточнение области документов — факт 7 |
</context>

<!-- planner-discipline-allow: criteria -->
<!-- planner-discipline-allow: Criteria -->
<!-- planner-discipline-allow: Criteria\|criteria -->
<!-- planner-discipline-allow: Mutation -->
<!-- planner-discipline-allow: .mutation.ts -->
<!-- planner-discipline-allow: *.mutation.ts -->
<!-- planner-discipline-allow: *.criteria.ts -->
<!-- planner-discipline-allow: mutations/ -->
<!-- planner-discipline-allow: created-*.outcome.ts -->
<!-- planner-discipline-allow: created-book -->
<!-- planner-discipline-allow: created-loan -->
<!-- planner-discipline-allow: критери -->
<!-- planner-discipline-allow: criteria\|\.mutation\.ts\|mutations/\|created-book\|created-loan\|критери -->
<!-- plan-criteria-allow: R1 - the exact counts 16 and 7 come from grep -c over private readonly declaration lines; every such line declares exactly one dependency field (the plain wc -l total of the same lines is checked to be 16 too), so the line count equals the field count; the human set the count-16 check on 2026-10-16 -->
<tasks>

<task type="tracer">
  <name>Задача 1 (tracer): книги по CQRS — папка commands, обработчики, запросы чтения, сборка и прогон</name>
  <files>nest-library/src/modules/book/application/commands/create-book.command.ts, nest-library/src/modules/book/application/commands/create-book.command-handler.ts, nest-library/src/modules/book/application/commands/book.outcome.ts, nest-library/src/modules/book/application/queries/get-book.query-handler.ts, nest-library/src/modules/book/application/queries/list-books.query-handler.ts, nest-library/src/modules/book/application/queries/get-book.query.ts, nest-library/src/modules/book/application/queries/list-books.query.ts, nest-library/src/modules/book/application/ports/book.port-query.ts, nest-library/src/modules/book/book.module.ts, nest-library/src/modules/book/infrastructure/http/book.controller.ts, nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts, nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts, nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts</files>
  <precondition>`find nest-library/src -name '*.ts' | wc -l` печатает 84, и `git cat-file -e 076d690` — код 0 (база сравнений в задачах 2–3).</precondition>
  <action>
Решение человека 2026-10-16 (имена по CQRS), пункты (1)–(4) описания и правило полей зависимостей (факт 6) для модуля `book`. Сквозной путь: маршруты `POST /books`, `GET /books/:id`, `GET /books` → контроллер → обработчики команды и запросов чтения → читающий порт → адаптер чтения; прогон 83/83 доказывает, что сборка Nest находит новые классы. Все переезды только через `git mv` (история, факт 3).

Шаг 0. Если в checkout нет `nest-library/node_modules` — `npm --prefix nest-library ci` (факт 5). Проверить предусловие. Собрать нетронутое дерево и прогнать: `npm --prefix nest-library run build`, `npm --prefix nest-library run smoke` — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`.

Шаг 1 — первый коммит: папка записи и обработчики. Каталог модуля — `nest-library/src/modules/book`.
- `git mv nest-library/src/modules/book/application/mutations nest-library/src/modules/book/application/commands`; затем в `commands/`: `git mv` `create-book.mutation.ts` → `create-book.command-handler.ts` и `created-book.outcome.ts` → `book.outcome.ts`. `create-book.command.ts` и `book.outcome.ts` по содержанию не меняются (тип `CreatedBookOutcome` прежний).
- В `queries/`: `git mv` `get-book.query.ts` → `get-book.query-handler.ts` и `list-books.query.ts` → `list-books.query-handler.ts`.
- `commands/create-book.command-handler.ts`: класс `CreateBookMutation` → `CreateBookCommandHandler`; импорт типа `CreatedBookOutcome` из `./book.outcome`; поле зависимости по решению человека (факт 6): объявление в конструкторе становится `private readonly bookPortMutation: BookPortMutation`, обращение `this.books.add(` → `this.bookPortMutation.add(`. Больше ничего (контекст `{ command }`, методы — прежние).
- `queries/get-book.query-handler.ts`: класс `GetBookQuery` → `GetBookQueryHandler`; `queries/list-books.query-handler.ts`: класс `ListBooksQuery` → `ListBooksQueryHandler`. В обоих поле зависимости: объявление становится `private readonly bookPortQuery: BookPortQuery`, обращения `this.books.getBook(` и `this.books.listBooks(` → `this.bookPortQuery.getBook(` и `this.bookPortQuery.listBooks(`. Приватный метод-шаг `listBooks` и его вызов `this.listBooks(ctx)` — не поле, не трогать (факт 6). Больше ничего в этом коммите.
- `book.module.ts`: импорты классов из `./application/commands/create-book.command-handler`, `./application/queries/get-book.query-handler`, `./application/queries/list-books.query-handler` на тех же строках, что прежние; в `providers` — `CreateBookCommandHandler`, `GetBookQueryHandler`, `ListBooksQueryHandler` на месте прежних.
- `infrastructure/http/book.controller.ts`: те же три импорта (пути `../../application/commands/create-book.command-handler`, `../../application/queries/get-book.query-handler`, `../../application/queries/list-books.query-handler`) и типы параметров конструктора; поля зависимостей по решению человека (факт 6, одобренное отклонение от пункта (4) описания) — конструктор становится `@Inject(HTTP_REPLIER) private readonly httpReplier: HttpReplier,`, `private readonly createBookCommandHandler: CreateBookCommandHandler,`, `private readonly getBookQueryHandler: GetBookQueryHandler,`, `private readonly listBooksQueryHandler: ListBooksQueryHandler,` (порядок строк прежний), а в трёх телах маршрутов обращения к реплаеру и к обработчикам идут следом: `this.httpReplier.reply(await this.createBookCommandHandler.execute(`, `… this.listBooksQueryHandler.execute(`, `… this.getBookQueryHandler.execute(`. Замена только по образцу «`this.<поле>.`» с точкой; остальной текст строк и имена методов маппера в этом коммите прежние.
- `infrastructure/http/mappers/book.mapper-request.ts`: тип `CreateBookCommand` из `../../../application/commands/create-book.command`; метод `toCreateBookCommand` прежний.
- `infrastructure/http/mappers/book.mapper-response.ts`: тип `CreatedBookOutcome` из `../../../application/commands/book.outcome`; метод `toCreatedBookResponse` прежний.
- `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Коммит (только пути модуля книг): `refactor(quick-261016-ffs): book write side in commands/, handlers named by CQRS, dependency fields named by type`.

Шаг 2 — второй коммит: вход чтения стал запросом чтения.
- В `queries/`: `git mv` `get-book.criteria.ts` → `get-book.query.ts` и `list-books.criteria.ts` → `list-books.query.ts` (имена свободны после шага 1).
- В восьми файлах модуля из факта 1 (`queries/get-book.query.ts`, `queries/list-books.query.ts`, `queries/get-book.query-handler.ts`, `queries/list-books.query-handler.ts`, `ports/book.port-query.ts`, `infrastructure/persistence/repositories/memory-book.repository-query.ts`, `infrastructure/http/mappers/book.mapper-request.ts`, `infrastructure/http/book.controller.ts`) заменить `Criteria` на `Query` и `criteria` на `query` везде — проверено на клоне (факт 2), например `sed -i 's/Criteria/Query/g; s/criteria/query/g'` ровно по этим восьми путям. Итог, который проверяется: схемы `GetBookQuerySchema`, `ListBooksQuerySchema` и типы `GetBookQuery`, `ListBooksQuery`; в обработчиках импорт из `./get-book.query` / `./list-books.query`, контекст `type GetBookCtx = { query: GetBookQuery };` (у списка `{ query: ListBooksQuery }`), `execute(query: …)`, `.normalize((ctx) => this.normalizeQuery(ctx))`, `ctx.query`, `.run({ query })`, метод `normalizeQuery`; порт — `getBook(query: GetBookQuery)`, `listBooks(query: ListBooksQuery)`; адаптер — те же параметры и чтения `query.<поле>`; маппер запроса — `toGetBookQuery`, `toListBooksQuery`; контроллер зовёт их. Порядок строк, отступы и остальной текст не меняются; комментариев о прежних именах не оставлять.
- `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Коммит: `refactor(quick-261016-ffs): book read input is a query message`.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 84 files|SMOKE PASSED 83/83|'</automated>
    <automated>test -z "$(find nest-library/src/modules/book -name '*.mutation.ts' -o -name '*.criteria.ts' -o -name 'created-*.outcome.ts')"</automated>
    <automated>test ! -d nest-library/src/modules/book/application/mutations</automated>
    <automated>test "$(find nest-library/src/modules/book -name '*.command-handler.ts' | wc -l) $(find nest-library/src/modules/book -name '*.query-handler.ts' | wc -l) $(find nest-library/src/modules/book -name '*.query.ts' | wc -l)" = "1 2 2"</automated>
    <automated>test -z "$(grep -rn 'Criteria\|criteria' nest-library/src/modules/book)"</automated>
    <automated>test -z "$(grep -rn 'Mutation' nest-library/src/modules/book | grep -v 'PortMutation\|RepositoryMutation\|PORT_MUTATION\|port-mutation\|repository-mutation')"</automated>
    <automated>grep -q 'private readonly createBookCommandHandler: CreateBookCommandHandler,' nest-library/src/modules/book/infrastructure/http/book.controller.ts</automated>
    <automated>test -z "$(grep -rn 'readonly \(books\|replier\|createBook\|getBook\|listBooks\):' nest-library/src/modules/book)"</automated>
    <automated>test -z "$(grep -rn 'this\.\(books\|replier\|createBook\|getBook\|listBooks\)\.' nest-library/src/modules/book)"</automated>
    <automated>test "$(grep -rn 'private readonly' nest-library/src/modules/book --include=*.ts | grep -v 'repositories/' | grep -c 'readonly \(bookPortMutation: BookPortMutation\|bookPortQuery: BookPortQuery\|httpReplier: HttpReplier\|createBookCommandHandler: CreateBookCommandHandler\|getBookQueryHandler: GetBookQueryHandler\|listBooksQueryHandler: ListBooksQueryHandler\)')" -eq 7</automated>
    <automated>grep -q 'export const GetBookQuerySchema = BookSchema.pick({ id: true });' nest-library/src/modules/book/application/queries/get-book.query.ts</automated>
    <automated>h=$(git log --format=%s 076d690..HEAD -- nest-library/src/modules/book) || exit 1; test "$(printf '%s\n' "$h" | wc -l)" -eq 2</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/book/application/commands/create-book.command-handler.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/book/application/mutations/create-book.mutation.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/book/application/queries/get-book.query-handler.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/book/application/queries/get-book.query.ts'</automated>
    <automated>h=$(git log --follow -M30% --name-only --format= -- nest-library/src/modules/book/application/queries/get-book.query.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/book/application/queries/get-book.criteria.ts'</automated>
    <automated>h=$(git log --follow -M30% --name-only --format= -- nest-library/src/modules/book/application/queries/list-books.query.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/book/application/queries/list-books.criteria.ts'</automated>
  </verify>
  <done>У книг `application/commands/` с командой, обработчиком команды `CreateBookCommandHandler` и `book.outcome.ts`; в `application/queries/` запросы чтения `GetBookQuery`, `ListBooksQuery` и обработчики `GetBookQueryHandler`, `ListBooksQueryHandler`; слова criteria в модуле нет; семь полей зависимостей книг названы именем своего типа (`bookPortMutation`, `bookPortQuery` ×2, `httpReplier`, `createBookCommandHandler`, `getBookQueryHandler`, `listBooksQueryHandler`), прежних имён полей нет; сборка и прогон `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83` после каждого из двух коммитов; `git log --follow` ведёт каждый файл к его прежнему пути.</done>
</task>

<task type="auto">
  <name>Задача 2: выдачи той же формой — папка commands, обработчики, запросы чтения</name>
  <files>nest-library/src/modules/loan/application/commands/create-loan.command.ts, nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts, nest-library/src/modules/loan/application/commands/loan.outcome.ts, nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts, nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts, nest-library/src/modules/loan/application/queries/get-loan.query.ts, nest-library/src/modules/loan/application/queries/list-loans.query.ts, nest-library/src/modules/loan/application/ports/loan.port-query.ts, nest-library/src/modules/loan/loan.module.ts, nest-library/src/modules/loan/infrastructure/http/loan.controller.ts, nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts, nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts</files>
  <action>
Решение человека 2026-10-16, пункты (1)–(5) описания и правило полей зависимостей (факт 6) для модуля `loan`. Форма та же, что у книг в задаче 1, меняется только предмет (правило симметрии): результат должен выглядеть так, будто файлы книг взяли и заменили предмет. Каталог модуля — `nest-library/src/modules/loan`. Все переезды только через `git mv`.

Шаг 1 — первый коммит: папка записи и обработчики.
- `git mv nest-library/src/modules/loan/application/mutations nest-library/src/modules/loan/application/commands`; в `commands/`: `create-loan.mutation.ts` → `create-loan.command-handler.ts`, `created-loan.outcome.ts` → `loan.outcome.ts`. `create-loan.command.ts` и `loan.outcome.ts` по содержанию не меняются (тип `CreatedLoanOutcome` прежний).
- В `queries/`: `get-loan.query.ts` → `get-loan.query-handler.ts`, `list-loans.query.ts` → `list-loans.query-handler.ts`.
- `commands/create-loan.command-handler.ts`: класс `CreateLoanMutation` → `CreateLoanCommandHandler`; импорт типа `CreatedLoanOutcome` из `./loan.outcome`. Три поля зависимостей по решению человека (факт 6) получают имена своих типов, порядок строк прежний: `@Inject(LOAN_BOOK_PORT_QUERY) private readonly loanBookPortQuery: LoanBookPortQuery,`, `@Inject(LOAN_PORT_QUERY) private readonly loanPortQuery: LoanPortQuery,`, `@Inject(LOAN_PORT_MUTATION) private readonly loanPortMutation: LoanPortMutation,`; обращения в шагах идут следом: `this.loanBookPortQuery.existsById(`, `this.loanPortQuery.existsByBookId(`, `this.loanPortMutation.add(`. Шаги и их порядок прежние.
- `queries/get-loan.query-handler.ts`: класс `GetLoanQuery` → `GetLoanQueryHandler`; `queries/list-loans.query-handler.ts`: класс `ListLoansQuery` → `ListLoansQueryHandler`. В обоих поле зависимости: объявление становится `private readonly loanPortQuery: LoanPortQuery`, обращения `this.loans.getLoan(` и `this.loans.listLoans(` → `this.loanPortQuery.getLoan(` и `this.loanPortQuery.listLoans(`. Приватный метод-шаг `listLoans` и его вызов `this.listLoans(ctx)` — не поле, не трогать.
- `loan.module.ts`: импорты из `./application/commands/create-loan.command-handler`, `./application/queries/get-loan.query-handler`, `./application/queries/list-loans.query-handler` на тех же строках; в `providers` внутри `register` — `CreateLoanCommandHandler`, `GetLoanQueryHandler`, `ListLoansQueryHandler` на месте прежних.
- `infrastructure/http/loan.controller.ts`: те же три импорта (пути `../../application/commands/create-loan.command-handler` и `../../application/queries/…-handler`) и типы параметров конструктора; поля по решению человека (факт 6, одобренное отклонение от пункта (4) описания) — той же формой, что у книг: `@Inject(HTTP_REPLIER) private readonly httpReplier: HttpReplier,`, `private readonly createLoanCommandHandler: CreateLoanCommandHandler,`, `private readonly getLoanQueryHandler: GetLoanQueryHandler,`, `private readonly listLoansQueryHandler: ListLoansQueryHandler,`; обращения в трёх телах маршрутов — `this.httpReplier.reply(await this.createLoanCommandHandler.execute(`, `… this.listLoansQueryHandler.execute(`, `… this.getLoanQueryHandler.execute(`. Замена только по образцу «`this.<поле>.`» с точкой.
- `infrastructure/http/mappers/loan.mapper-request.ts`: тип `CreateLoanCommand` из `../../../application/commands/create-loan.command`; `infrastructure/http/mappers/loan.mapper-response.ts`: тип `CreatedLoanOutcome` из `../../../application/commands/loan.outcome`, метод `toCreatedLoanResponse` прежний.
- Сборка и прогон — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Коммит (только пути модуля выдач): `refactor(quick-261016-ffs): loan write side in commands/, handlers named by CQRS, dependency fields named by type`.

Шаг 2 — второй коммит: вход чтения стал запросом чтения.
- В `queries/`: `git mv` `get-loan.criteria.ts` → `get-loan.query.ts`, `list-loans.criteria.ts` → `list-loans.query.ts`.
- В восьми файлах модуля (`queries/get-loan.query.ts`, `queries/list-loans.query.ts`, `queries/get-loan.query-handler.ts`, `queries/list-loans.query-handler.ts`, `ports/loan.port-query.ts`, `infrastructure/persistence/repositories/memory-loan.repository-query.ts`, `infrastructure/http/mappers/loan.mapper-request.ts`, `infrastructure/http/loan.controller.ts`) заменить `Criteria` на `Query` и `criteria` на `query` — как в задаче 1 шаг 2. Итог: `GetLoanQuerySchema`, `ListLoansQuerySchema`, `GetLoanQuery`, `ListLoansQuery`; контекст `{ query: GetLoanQuery }` и `{ query: ListLoansQuery }`, `execute(query: …)`, `normalizeQuery`, `.run({ query })`; порт `getLoan(query: GetLoanQuery)`, `listLoans(query: ListLoansQuery)`, `existsByBookId` прежний; адаптер — те же параметры и чтения `query.<поле>`; маппер `toGetLoanQuery`, `toListLoansQuery`, `toCreateLoanCommand` прежний.
- Сборка и прогон — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Коммит: `refactor(quick-261016-ffs): loan read input is a query message`.
- В SUMMARY записать факт 6: одобренное человеком 2026-10-16 отклонение от пункта (4) описания — 16 полей зависимостей названы именем своего типа; проверка описания со словом Mutation прошла в записи человека, без исключений.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 84 files|SMOKE PASSED 83/83|'</automated>
    <automated>test -z "$(find nest-library/src -name '*.mutation.ts' -o -name '*.criteria.ts' -o -name 'created-*.outcome.ts')"</automated>
    <automated>test ! -d nest-library/src/modules/book/application/mutations</automated>
    <automated>test ! -d nest-library/src/modules/loan/application/mutations</automated>
    <automated>test "$(find nest-library/src -name '*.command-handler.ts' | wc -l) $(find nest-library/src -name '*.query-handler.ts' | wc -l) $(find nest-library/src -name '*.query.ts' | wc -l) $(find nest-library/src -name '*.ts' | wc -l)" = "2 4 4 84"</automated>
    <automated>test -z "$(grep -rn 'Criteria\|criteria' nest-library/src nest-library/test)"</automated>
    <automated>test -z "$(grep -rn "Mutation" nest-library/src nest-library/test | grep -v "PortMutation\|RepositoryMutation\|PORT_MUTATION\|port-mutation\|repository-mutation")"</automated>
    <automated>test -z "$(grep -rn "readonly \(books\|loans\|bookQuery\|loanQuery\|loanMutation\|replier\|createBook\|getBook\|listBooks\|createLoan\|getLoan\|listLoans\):" nest-library/src)"</automated>
    <automated>test -z "$(grep -rn 'this\.\(books\|loans\|bookQuery\|loanQuery\|loanMutation\|replier\|createBook\|getBook\|listBooks\|createLoan\|getLoan\|listLoans\)\.' nest-library/src)"</automated>
    <automated>test "$(grep -rn "private readonly" nest-library/src/modules --include=*.ts | grep -v "repositories/" | grep -c "readonly \(bookPortMutation: BookPortMutation\|bookPortQuery: BookPortQuery\|loanPortQuery: LoanPortQuery\|loanBookPortQuery: LoanBookPortQuery\|loanPortMutation: LoanPortMutation\|httpReplier: HttpReplier\|createBookCommandHandler: CreateBookCommandHandler\|getBookQueryHandler: GetBookQueryHandler\|listBooksQueryHandler: ListBooksQueryHandler\|createLoanCommandHandler: CreateLoanCommandHandler\|getLoanQueryHandler: GetLoanQueryHandler\|listLoansQueryHandler: ListLoansQueryHandler\)")" -eq 16</automated>
    <automated>test "$(grep -rn "private readonly" nest-library/src/modules --include=*.ts | grep -v "repositories/" | wc -l)" -eq 16</automated>
    <automated>grep -q 'const loan = await this.loanPortMutation.add({' nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts</automated>
    <automated>git diff --quiet 076d690 HEAD -- nest-library/test</automated>
    <automated>grep -q 'export class CreateLoanCommandHandler {' nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts</automated>
    <automated>grep -q 'getLoan(query: GetLoanQuery)' nest-library/src/modules/loan/application/ports/loan.port-query.ts</automated>
    <automated>h=$(git log --format=%s 076d690..HEAD -- nest-library/src/modules/loan) || exit 1; test "$(printf '%s\n' "$h" | wc -l)" -eq 2</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/loan/application/commands/loan.outcome.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/application/mutations/created-loan.outcome.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/application/queries/list-loans.query.ts'</automated>
    <automated>h=$(git log --follow -M30% --name-only --format= -- nest-library/src/modules/loan/application/queries/get-loan.query.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/application/queries/get-loan.criteria.ts'</automated>
    <automated>h=$(git log --follow -M30% --name-only --format= -- nest-library/src/modules/loan/application/queries/list-loans.query.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/application/queries/list-loans.criteria.ts'</automated>
  </verify>
  <done>Оба модуля одной формой: 2 обработчика команды, 4 обработчика запроса чтения, 4 запроса чтения, 84 файла в `src`; папок `mutations/` нет; слова criteria в `src` и `test` нет; проверка описания со словом Mutation пуста в записи человека, без исключений; 16 полей зависимостей в 8 файлах названы именем своего типа, прежних имён полей нет, обе стороны — одной формой (факт 6); `test/` не тронут; `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83` после каждого из двух коммитов; история прослеживается.</done>
</task>

<task type="auto">
  <name>Задача 3: документы тем же решением — architecture, README, wire-contract, пример и скил симметрии</name>
  <files>docs/architecture.md, nest-library/README.md, docs/wire-contract.md, .claude/skills/symmetry/examples.md, .claude/skills/symmetry/SKILL.md</files>
  <action>
Решение человека 2026-10-16, пункты (6)–(10) описания. Номера строк — факт 9 (на `076d690`; место искать по тексту). В русском тексте: `*.command-handler.ts` — «обработчик команды», `*.query.ts` — «запрос чтения», `*.query-handler.ts` — «обработчик запроса чтения», HTTP-запрос рядом с запросом чтения — «запрос провода». Слово «сценарий» как общее имя случая использования остаётся там, где его не называют ниже. Правится только названное; §13 `docs/wire-contract.md`, остальные файлы `docs/` и ведомость `06-REVIEW-DISPOSITION.md` не трогать. Все тексты ниже проверены на клоне (факт 2): с ними все проверки `<verify>` зелёные. Обратная косая черта перед обратной кавычкой в строках таблиц ниже — только экранирование внутри плана: в файл пишется обратная кавычка без косой черты, как в соседних строках таблиц.

Шаг 1. `docs/architecture.md`.
- §1, дерево модуля, строки 38–39 заменить двумя строками (четыре пробела отступа, звёздочка в той же колонке, что у соседних строк): `    commands/          *.command.ts  *.command-handler.ts  *.outcome.ts` и `    queries/           *.query.ts  *.query-handler.ts  *.view.ts`.
- Строка 67: «схема (`*.criteria.ts`) и число врозь» → «схема (`*.query.ts`) и число врозь».
- Строка 82: «(`ports`, `mutations`, `queries`,» → «(`ports`, `commands`, `queries`,».
- §4, строку 143 «Стороны разделены: `mutation` и `query`.» заменить тремя блоками через пустую строку:
  (а) абзац «Стороны записи и чтения разделены, и слова `mutation` и `query` в именах портов и адаптеров хранилища (`*.port-mutation.ts`, `*.port-query.ts`, `*.repository-mutation.ts`, `*.repository-query.ts`) называют сторону: пишет она или читает. Сообщения, которые приходят в приложение, и их обработчики названы по CQRS (решение 2026-10-16), как в учебнике и в eshop (`src/Ordering.API/Application/Commands/CreateOrderCommand.cs` и `CreateOrderCommandHandler.cs`):»;
  (б) таблица-словарь с шапкой `| Сообщение | Обработчик | Выход |`, разделителем `|---|---|---|` и двумя строками: `| команда \`*.command.ts\` (\`CreateLoanCommand\`) | обработчик команды \`*.command-handler.ts\` (\`CreateLoanCommandHandler\`) | \`*.outcome.ts\` |` и `| запрос чтения \`*.query.ts\` (\`GetLoanQuery\`, \`ListLoansQuery\`) | обработчик запроса чтения \`*.query-handler.ts\` (\`GetLoanQueryHandler\`, \`ListLoansQueryHandler\`) | \`*.view.ts\` |`;
  (в) абзац-причина «Почему у портов слово `mutation`, а у обработчиков `command`: порт и адаптер называют сторону хранилища, а не сообщение. У eshop так же: пишущая сторона — `IOrderRepository` (`src/Ordering.Domain/AggregatesModel/OrderAggregate/IOrderRepository.cs`), читающая — `IOrderQueries` (`src/Ordering.API/Application/Queries/IOrderQueries.cs`), а сообщения и обработчики рядом называются `CreateOrderCommand` и `CreateOrderCommandHandler`. Прежде обработчик записи назывался словом GraphQL, вход чтения — словом Spring и Hibernate для условий выборки, а слово `query` занимал обработчик чтения; теперь `query` называет само сообщение — запрос чтения.» Прежних имён видов в этом абзаце не писать (их ловит проверка).
- Строка 147: «каждый со своим критерием, и возвращает» → «каждый со своим запросом чтения, и возвращает».
- Строка 153: «| критерий: фильтр, поиск, сортировка, страница |» → «| запрос чтения: фильтр, поиск, сортировка, страница |».
- §5, строка 172 целиком: `| \`query\` | нет | не покидает процесс, это запрос чтения — вход сценария чтения |`.
- §6, «Сторона записи», строки 187–189 заменить тремя:
  `| \`*.command.ts\` | команда — вход сценария записи: схема из полей сущности (\`.pick\`) и тип из неё. Почему \`.pick\`, а не своя схема: явный список полей плюс правила полей у сущности, как у GitLab \`permit\` и проверки модели (\`app/controllers/projects/merge_requests/application_controller.rb:85-97\`, \`app/models/merge_request.rb:428-447\`); своя схема у команды нужна только тогда, когда форма на проводе расходится с правилами сущности (nomulus \`DomainCommand.Create\` — сообщение протокола EPP, \`core/src/main/java/google/registry/model/domain/DomainCommand.java:112-132\`) |`;
  `| \`*.command-handler.ts\` | обработчик команды: сценарий записи на \`Pipeline\` с ролями \`normalize\` / \`validate\` / \`step\` / \`map\`, в шапке только контексты шагов; роли шагов названы, см. ниже |`;
  `| \`*.outcome.ts\` | выход обработчика команды; файл назван по предмету (\`loan.outcome.ts\`) |`.
- §6, «Сторона чтения», строки 197–198 заменить двумя (порядок: сообщение, потом обработчик):
  `| \`*.query.ts\` | запрос чтения: схема с правилами чтения (длины фильтров, ключи сортировки, страница) и тип из неё |`;
  `| \`*.query-handler.ts\` | обработчик запроса чтения: сценарий чтения на \`Pipeline\` с ролями \`normalize\` / \`validate\` / \`step\` / \`map\` |`.
- Строка 221: `| \`*.mapper-request.ts\` | запрос провода в команду или в запрос чтения |`.
- «Правила, общие для нескольких видов» (240): первым пунктом списка, перед «Типы не копятся в шапках», вставить: «- **Имена входов и выходов: вход на вопрос, выход на предмет** (решение 2026-10-16). Вход называется по вопросу: `create-loan.command.ts`, `get-loan.query.ts`, `list-loans.query.ts`; обработчик — по своему входу: `create-loan.command-handler.ts`, `get-loan.query-handler.ts`. Выход называется по предмету: `loan.outcome.ts`, `loan.view.ts`; одна проекция `loan.view.ts` отвечает и на «дать одну», и на «дать список». Образцы: eshop `src/Ordering.API/Application/Queries/OrderViewModel.cs` — файл проекций назван по предмету, в нём `Order` для `GetOrderAsync` и `OrderSummary` для `GetOrdersFromUserAsync`; nomulus `core/src/main/java/google/registry/model/eppoutput/CreateData.java` — выход создания `DomainCreateData`, `HostCreateData`.» Фраза «вход на вопрос, выход на предмет» в файле только здесь; слово `permit` — только в строке `*.command.ts`.
- Сразу за этим пунктом, перед «Типы не копятся в шапках», вставить пункт правила полей зависимостей (решение человека 2026-10-16, факт 6; текст человека дословно, жирным — как у соседних пунктов, плюс пометка решения и образцы): «- **Поле зависимости — порт, обработчик, служба, пришедшие через конструктор — называется именем своего типа с маленькой буквы** (`loanPortMutation: LoanPortMutation`, `createLoanCommandHandler: CreateLoanCommandHandler`); внутреннее состояние и функции под правило не подпадают (решение 2026-10-16). Образцы: eshop `src/Ordering.API/Application/Commands/CreateOrderCommandHandler.cs:9-13` (`_orderRepository: IOrderRepository`, `_identityService: IIdentityService`, `_mediator: IMediator`); nomulus `core/src/main/java/google/registry/flows/domain/DomainCreateFlow.java:215-226` (`extensionManager: ExtensionManager`, `historyBuilder: DomainHistory.Builder`).» Слова «именем своего типа» в файле только здесь.
- Прежних имён полей зависимостей в четырёх документах нет (факт 12): кроме строки правила, в документах про поля править нечего.
- Строка 249 (факт 7): «Поле критерия, которого нет у сущности,» → «Поле запроса чтения, которого нет у сущности,».
- Строка статуса 12, заголовок «Двадцать семь видов» §6 и счёт 84/86 не менять.

Шаг 2. `nest-library/README.md`.
- Строка 30: «`mutations/` (вход, сценарий и выход записи), `queries/` (критерий, сценарий и проекция чтения)» → «`commands/` (команда, обработчик команды и выход записи), `queries/` (запрос чтения, обработчик и проекция)».
- Строки 46 и 49: «через читающий порт, критерий и проекцию» → «через читающий порт, запрос чтения и проекцию» (в обеих).
- Строка 239 (`*.command.ts`): в колонке «Члены» оба пути — `nest-library/src/modules/book/application/commands/create-book.command.ts`, `nest-library/src/modules/loan/application/commands/create-loan.command.ts`; остальное без изменений.
- Строка 240 целиком: `| \`*.command-handler.ts\` | \`application\` | обработчик команды: сценарий записи на \`Pipeline\`: \`normalize\`, \`validate\`, шаги, \`map\`; в шапке только контексты шагов | \`nest-library/src/modules/book/application/commands/create-book.command-handler.ts\`, \`nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts\` |`.
- Строка 241 целиком: `| \`*.outcome.ts\` | \`application\` | выход обработчика команды, файл назван по предмету | \`nest-library/src/modules/book/application/commands/book.outcome.ts\`, \`nest-library/src/modules/loan/application/commands/loan.outcome.ts\` |`.
- Строка 247: «по критерию и сценарию на вопросы» → «по запросу чтения и обработчику запроса на вопросы»; «Кроме того, сценарий записи выдачи спрашивает» → «Кроме того, обработчик команды выдачи спрашивает». Остальной текст абзаца без изменений.
- Строки 251–252 заменить двумя:
  `| \`*.query.ts\` | \`application\` | запрос чтения: схема с правилами чтения и тип из неё | \`nest-library/src/modules/book/application/queries/get-book.query.ts\`, \`nest-library/src/modules/book/application/queries/list-books.query.ts\`, \`nest-library/src/modules/loan/application/queries/get-loan.query.ts\`, \`nest-library/src/modules/loan/application/queries/list-loans.query.ts\` |`;
  `| \`*.query-handler.ts\` | \`application\` | обработчик запроса чтения: сценарий чтения на \`Pipeline\`: \`normalize\`, \`validate\`, шаги, \`map\` | \`nest-library/src/modules/book/application/queries/get-book.query-handler.ts\`, \`nest-library/src/modules/book/application/queries/list-books.query-handler.ts\`, \`nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts\`, \`nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts\` |`.
- Строка 275: «запрос в команду или в критерий, только перекладывает поля» → «запрос провода в команду или в запрос чтения, только перекладывает поля».
- Строка 294: начало «`command` 2, `mutation` 2, `outcome` 2, `port-mutation` 2, `repository-mutation` 2, `criteria` 4, `query` 4, `view` 2,» → «`command` 2, `command-handler` 2, `outcome` 2, `port-mutation` 2, `repository-mutation` 2, `query` 4, `query-handler` 4, `view` 2,»; остальная строка и «Итого 58 файлов видов.» без изменений.
- Строка 319: «в схемах критериев списков» → «в схемах запросов чтения списков».
- Строку 54 не трогать (факт 10).

Шаг 3. `docs/wire-contract.md`.
- §5, строка 96 (факт 7): «своё поле критерия (`search`)» → «своё поле запроса чтения (`search`)»; строка 97: «по zod-схеме сущности, команды или критерия (D-08)» → «по zod-схеме сущности, команды или запроса чтения (D-08)».
- §7, строка 190: «а схема критерия отказывает» → «а схема запроса чтения отказывает».
- §12, строка 358: «(`ports`, `mutations`, `queries`,» → «(`ports`, `commands`, `queries`,».
- §13 не трогать.

Шаг 4. `.claude/skills/symmetry/examples.md`.
- Строка 3: вторую фразу «Код описан на состоянии после квика `261016-dth` (2026-10-16).» → «Код описан на состоянии после квика `261016-ffs` (2026-10-16: папка записи `commands/`, имена по CQRS).»; первая фраза без изменений.
- Строка 9: «Сценарий `nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts` задаёт» → «Обработчик команды `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts` задаёт».
- Таблица примера 2, строки 22–24 заменить тремя: `| \`command\` | \`nest-library/src/modules/book/application/commands/create-book.command.ts\` | \`nest-library/src/modules/loan/application/commands/create-loan.command.ts\` |`, `| \`command-handler\` | \`nest-library/src/modules/book/application/commands/create-book.command-handler.ts\` | \`nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts\` |`, `| \`outcome\` | \`nest-library/src/modules/book/application/commands/book.outcome.ts\` | \`nest-library/src/modules/loan/application/commands/loan.outcome.ts\` |`.
- Строки 26–29 заменить четырьмя: `| \`query\` | \`nest-library/src/modules/book/application/queries/get-book.query.ts\` | \`nest-library/src/modules/loan/application/queries/get-loan.query.ts\` |`, `| \`query\` | \`nest-library/src/modules/book/application/queries/list-books.query.ts\` | \`nest-library/src/modules/loan/application/queries/list-loans.query.ts\` |`, `| \`query-handler\` | \`nest-library/src/modules/book/application/queries/get-book.query-handler.ts\` | \`nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts\` |`, `| \`query-handler\` | \`nest-library/src/modules/book/application/queries/list-books.query-handler.ts\` | \`nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts\` |`.
- Строка 51: «отсутствие видов `criteria`, `query`, `view`,» → «отсутствие видов `query`, `query-handler`, `view`,».
- Строка 55: «своё поле критерия примитивом ядра» → «своё поле запроса чтения примитивом ядра».

Шаг 5. `.claude/skills/symmetry/SKILL.md`, строка 17: «`*.port-mutation.ts`, `*.mutation.ts`, `*.query.ts` и остальные» → «`*.port-mutation.ts`, `*.command-handler.ts`, `*.query-handler.ts` и остальные».

Шаг 6. Проверки из `<verify>`; коммит пятью путями из `<files>`: `docs(quick-261016-ffs): CQRS names and dependency field rule - architecture, README, wire-contract, symmetry skill`. В SUMMARY записать факты 7, 10 и 13.
  </action>
  <verify>
    <automated>test -z "$(grep -rn 'criteria\|\.mutation\.ts\|mutations/\|created-book\|created-loan\|критери' docs/architecture.md docs/wire-contract.md nest-library/README.md .claude/skills)"</automated>
    <automated>git diff --quiet 076d690 HEAD -- docs/spec-format.md docs/research.md docs/tz.md docs/spike-result.md docs/spec-template.md</automated>
    <automated>for f in docs/architecture.md nest-library/README.md .claude/skills/symmetry/examples.md .claude/skills/symmetry/SKILL.md; do test "$(grep -c command-handler "$f")" -ge 1 || exit 1; done</automated>
    <automated>test "$(grep -c 'вход на вопрос, выход на предмет' docs/architecture.md)" -eq 1</automated>
    <automated>test "$(grep -c permit docs/architecture.md)" -eq 1</automated>
    <automated>test "$(grep -c "именем своего типа" docs/architecture.md)" -eq 1</automated>
    <automated>grep -qF '`loanPortMutation: LoanPortMutation`, `createLoanCommandHandler: CreateLoanCommandHandler`' docs/architecture.md</automated>
    <automated>grep -qF 'CreateOrderCommandHandler.cs:9-13' docs/architecture.md</automated>
    <automated>grep -qF 'DomainCreateFlow.java:215-226' docs/architecture.md</automated>
    <automated>test -z "$(grep -rn 'this\.\(books\|loans\|bookQuery\|loanQuery\|loanMutation\|replier\|createBook\|getBook\|listBooks\|createLoan\|getLoan\|listLoans\)\b' docs/architecture.md nest-library/README.md docs/wire-contract.md .claude/skills)"</automated>
    <automated>test -z "$(grep -rn 'readonly \(books\|loans\|replier\)' docs/architecture.md nest-library/README.md docs/wire-contract.md .claude/skills)"</automated>
    <automated>grep -qF '    commands/          *.command.ts  *.command-handler.ts  *.outcome.ts' docs/architecture.md</automated>
    <automated>grep -qF 'IOrderQueries' docs/architecture.md</automated>
    <automated>grep -qF 'двадцать семь видов, 84 файла в `src/` (86 с прогоном и проверкой импортов)' docs/architecture.md</automated>
    <automated>grep -qF '`command` 2, `command-handler` 2, `outcome` 2, `port-mutation` 2, `repository-mutation` 2, `query` 4, `query-handler` 4, `view` 2,' nest-library/README.md</automated>
    <automated>grep -qF 'Итог: 58 файлов видов + 26 вне каталога = 84 в `src/`' nest-library/README.md</automated>
    <automated>grep -qF 'после квика `261016-ffs`' .claude/skills/symmetry/examples.md</automated>
    <automated>old=$(git show 076d690:docs/wire-contract.md) || exit 1; test "$(printf '%s\n' "$old" | sed -n '/^## 13\./,/^## 14\./p')" = "$(sed -n '/^## 13\./,/^## 14\./p' docs/wire-contract.md)"</automated>
  </verify>
  <done>Пять документов говорят на одном словаре: команда, обработчик команды, запрос чтения, обработчик запроса чтения, запрос провода; в `docs/architecture.md` дерево §1, словарь и причина в §4, строка `query` в §5, строки видов в §6 с причиной `.pick`, правило «вход на вопрос, выход на предмет» одной строкой и следом правило поля зависимости «именем своего типа» одной строкой с образцами eshop и nomulus; прежних имён полей в документах нет; README со счётом 58 и новыми путями; прежние имена в четырёх документах не встречаются; §13 и прочие файлы `docs/` байт в байт прежние; коммит сделан.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| клиент → `POST /books`, `GET /books(/:id)`, `POST /loans`, `GET /loans(/:id)` | вход с провода проверяют класс запроса и схемы команд и запросов чтения; квик меняет только имена файлов, классов и параметров, не правила |
| реестр npm → `nest-library/node_modules` | `npm ci` в свежем worktree, пакеты ровно по `package-lock.json` |

## STRIDE Threat Register

ASVS уровень 1, блокирующий порог — high. Нумерация своя у квика, `T-ffs-SC` зарезервирован. Новых маршрутов, входов с провода, пакетов и хранимых данных квик не добавляет.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-ffs-01 | Denial of Service | сборка Nest: `book.module.ts`, `loan.module.ts`, контроллеры (классы обработчиков переименованы) | low | mitigate | Сборка и прогон после каждого из четырёх коммитов кода: `tsc` — 0, приложение поднимается, все шесть маршрутов отвечают (`SMOKE PASSED 83/83`); проверка импортов `IMPORTS PASSED 84 files` |
| T-ffs-02 | Tampering | схемы запросов чтения `get-*.query.ts`, `list-*.query.ts` (бывшие схемы входа чтения) — проверка входа с провода | low | mitigate | В схемах меняются только имена констант и типов, правила (`pick`, `FILTER.maxTextLength`, ключи сортировки, страница) прежние; случаи отказов прогона (`LENGTH_OUT_OF_RANGE`, `PAGE_SIZE_OUT_OF_BOUNDS`, `NOT_FOUND`) зелёные; `nest-library/test` не меняется (`git diff --quiet`) |
| T-ffs-SC | Tampering | `npm --prefix nest-library ci` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; `package.json` и `package-lock.json` квик не меняет (`<verification>` п. 5) |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm --prefix nest-library ci`, если нет `nest-library/node_modules`):
1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 84 files`, последняя `SMOKE PASSED 83/83`.
3. Проверки описания задачи: `find nest-library/src -name '*.mutation.ts' -o -name '*.criteria.ts' -o -name 'created-*.outcome.ts'` пуст; `test ! -d` для `nest-library/src/modules/book/application/mutations` и `nest-library/src/modules/loan/application/mutations`; `find nest-library/src -name '*.command-handler.ts'` — 2 файла, `-name '*.query-handler.ts'` — 4, `-name '*.query.ts'` — 4; `grep -rn "Criteria\|criteria" nest-library/src nest-library/test` пуст; `grep -rn "Mutation" nest-library/src nest-library/test | grep -v "PortMutation\|RepositoryMutation\|PORT_MUTATION\|port-mutation\|repository-mutation"` пуст — в записи человека, без исключений (факт 6); поля зависимостей (решение человека 2026-10-16): `grep -rn "readonly \(books\|loans\|bookQuery\|loanQuery\|loanMutation\|replier\|createBook\|getBook\|listBooks\|createLoan\|getLoan\|listLoans\):" nest-library/src` пуст, `grep -rn "private readonly" nest-library/src/modules --include=*.ts | grep -v "repositories/" | grep -c "readonly \(bookPortMutation: BookPortMutation\|bookPortQuery: BookPortQuery\|loanPortQuery: LoanPortQuery\|loanBookPortQuery: LoanBookPortQuery\|loanPortMutation: LoanPortMutation\|httpReplier: HttpReplier\|createBookCommandHandler: CreateBookCommandHandler\|getBookQueryHandler: GetBookQueryHandler\|listBooksQueryHandler: ListBooksQueryHandler\|createLoanCommandHandler: CreateLoanCommandHandler\|getLoanQueryHandler: GetLoanQueryHandler\|listLoansQueryHandler: ListLoansQueryHandler\)"` — 16, `grep -c "именем своего типа" docs/architecture.md` — 1; `grep -rn "criteria\|\.mutation\.ts\|mutations/\|created-book\|created-loan\|критери"` по `docs/architecture.md docs/wire-contract.md nest-library/README.md .claude/skills` пуст, а по всему `docs` печатает только строки файлов, которые квик не трогает (факт 7); `grep -c "command-handler"` для `docs/architecture.md nest-library/README.md .claude/skills/symmetry/examples.md .claude/skills/symmetry/SKILL.md` — не меньше 1 в каждом; `grep -c "вход на вопрос, выход на предмет" docs/architecture.md` — 1; `grep -c "permit" docs/architecture.md` — 1.
4. Пять коммитов области `quick-261016-ffs` в порядке: книги — папка записи, обработчики и поля зависимостей; книги — запросы чтения; выдачи — папка записи, обработчики и поля зависимостей; выдачи — запросы чтения; документы (5 путей).
5. `git diff --name-only --no-renames 076d690 HEAD -- nest-library docs .claude CLAUDE.md | wc -l` — 41 (31 из `files_modified` и 10 из `files_deleted`); `git diff --quiet 076d690 HEAD -- nest-library/package.json nest-library/package-lock.json nest-library/test` — код 0.
6. `git log --follow` (для запросов чтения с `-M30%`) у каждого нового пути доходит до прежнего (факт 3) — проверки `<verify>` задач 1 и 2.
7. `git diff --quiet 076d690 HEAD -- .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md` — код 0 (ведомость не тронута).
</verification>

<success_criteria>
- Оба модуля названы по CQRS одной формой: `commands/` (команда, обработчик команды, выход по предмету) и `queries/` (запрос чтения, обработчик запроса чтения, проекция); порты и адаптеры хранилища со словами сторон прежние.
- Поля зависимостей в обоих модулях названы одной формой — именем своего типа с маленькой буквы (16 полей в 8 файлах); проверка описания со словом Mutation пуста в записи человека; правило записано одной строкой в `docs/architecture.md`.
- Сборка — код 0; прогон `IMPORTS PASSED 84 files` и `SMOKE PASSED 83/83` после каждого коммита кода; `nest-library/test` не тронут.
- История каждого переехавшего файла прослеживается `git log --follow`.
- `docs/architecture.md`, `nest-library/README.md`, `docs/wire-contract.md`, `.claude/skills/symmetry/examples.md`, `.claude/skills/symmetry/SKILL.md` описывают новые имена, словарь CQRS, причину слова mutation у портов, причину `.pick`, правило «вход на вопрос, выход на предмет» и правило поля зависимости; двадцать семь видов и счёт 84/86 прежние.
- §13 `docs/wire-contract.md`, прочие файлы `docs/` и ведомость фазы 06 не тронуты.
- В SUMMARY записаны факт 6 (одобренное человеком 2026-10-16 отклонение от пункта (4) описания — поля зависимостей) и факты 7, 10 и 13 как найденные при планировании.
</success_criteria>

<output>
Create `.planning/quick/261016-ffs-imena-po-cqrs-reshenie-cheloveka-2026-10/261016-ffs-SUMMARY.md` when done
</output>
