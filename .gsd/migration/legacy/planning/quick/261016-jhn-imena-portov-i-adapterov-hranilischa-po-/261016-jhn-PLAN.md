---
phase: 261016-jhn
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261016-jhn]
files_modified:
  - nest-library/src/modules/book/application/ports/book.repository.ts
  - nest-library/src/modules/book/application/ports/book.queries.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts
  - nest-library/src/modules/book/application/commands/create-book.command-handler.ts
  - nest-library/src/modules/book/application/queries/get-book.query-handler.ts
  - nest-library/src/modules/book/application/queries/list-books.query-handler.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/test/smoke.ts
  - nest-library/src/modules/loan/application/ports/loan.repository.ts
  - nest-library/src/modules/loan/application/ports/loan.queries.ts
  - nest-library/src/modules/loan/application/ports/loan-book.queries.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts
  - nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts
  - nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts
  - nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/app.module.ts
  - docs/architecture.md
  - nest-library/README.md
  - .claude/skills/symmetry/examples.md
  - .claude/skills/symmetry/SKILL.md
files_deleted:
  - nest-library/src/modules/book/application/ports/book.port-mutation.ts
  - nest-library/src/modules/book/application/ports/book.port-query.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-mutation.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts
  - nest-library/src/modules/loan/application/ports/loan.port-mutation.ts
  - nest-library/src/modules/loan/application/ports/loan.port-query.ts
  - nest-library/src/modules/loan/application/ports/loan-book.port-query.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-mutation.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts

estimate:
  tokens: 75000
  raw_tokens: 75000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "Порты хранилища в обоих модулях названы одной формой по CQRS, меняется только предмет (решение человека 2026-10-16): в `application/ports/` порт записи `<m>.repository.ts` (интерфейс `<M>Repository`, токен `<M>_REPOSITORY = Symbol(\"<M>Repository\")`) и порт чтения `<m>.queries.ts` (`<M>Queries`, `<M>_QUERIES`), у выдач ещё `loan-book.queries.ts` (`LoanBookQueries`, `LOAN_BOOK_QUERIES`); методы и их подписи прежние"
    - "Адаптеры в `infrastructure/persistence/repositories/` названы видом своего порта с технологией в начале имени: `memory-book.repository.ts` (`MemoryBookRepository implements BookRepository`), `memory-book.queries.ts` (`MemoryBookQueries implements BookQueries`), `memory-loan.repository.ts` (`MemoryLoanRepository implements LoanRepository`), `memory-loan.queries.ts` (`MemoryLoanQueries implements LoanQueries`); `find nest-library/src` даёт 4 файла `*.repository.ts`, 5 файлов `*.queries.ts`, 4 файла `*.query.ts`, ни одного `*.port-*.ts` и `*.repository-*.ts`, всего 84 файла `.ts`"
    - "Прежних имён в коде нет: `grep -rn \"Mutation\\|PortQuery\\|RepositoryQuery\\|PORT_MUTATION\\|PORT_QUERY\\|port-mutation\\|port-query\\|repository-mutation\\|repository-query\" nest-library/src nest-library/test` пуст; слово port в коде осталось только именем папки `application/ports/` (`grep -rn 'Port\\b\\|Port[A-Z_]\\|port[A-Z]\\|PORT_' nest-library/src/modules nest-library/src/app.module.ts nest-library/test/smoke.ts` пуст)"
    - "Поля зависимостей названы именем своего типа: `grep -rn \"private readonly\" nest-library/src/modules --include=*.ts | grep -v \"repositories/\"` даёт 16 строк, среди них 8 строк с `bookRepository: BookRepository` (1), `bookQueries: BookQueries` (2), `loanRepository: LoanRepository` (1), `loanQueries: LoanQueries` (3), `loanBookQueries: LoanBookQueries` (1); `book.module.ts` привязывает `BOOK_API` строкой `useFactory: (books: BookQueries): BookApi => books, inject: [BOOK_QUERIES]`, `app.module.ts` — `{ provide: LOAN_BOOK_QUERIES, useFactory: (books: BookApi): LoanBookQueries => books, inject: [BOOK_API] }`; имена параметров фабрик (`books`) и `api/book.api.ts` прежние"
    - "`npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 84 files`, последняя `SMOKE PASSED 83/83` после каждого из четырёх коммитов кода; `nest-library/test/smoke.ts` импортирует `BOOK_QUERIES` и `BookQueries` из `book.queries`, подменяет `overrideProvider(BOOK_QUERIES)` значением `failingBookQueries`, `TOTAL_CASES` прежний 83; `nest-library/test/check-imports.ts` не тронут"
    - "История сохранена: все девять переездов через `git mv`, по два коммита на модуль (сначала переезд с правкой путей импорта, потом имена); `git log --follow --name-only --format=` у каждого из девяти новых путей содержит его прежний путь без понижения порога похожести"
    - "Документы тем же решением: двадцать пять видов; `docs/architecture.md` — §1 дерево, §2 имена связи модулей, §3 таблица хранилища, §4 стороны записи и чтения названы по роли с причиной (в CQRS два слова, command и query; слово mutation третье и лишнее; eshop `IOrderRepository`, `IOrderQueries`, `RedisBasketRepository`), §6 по строке на `*.repository.ts` и `*.queries.ts` с двумя ролями по слою, образец правила поля `loanRepository: LoanRepository`, пункт §8 о слове репозитория на стороне чтения убран; README — каталог двадцати пяти видов, две строки с 4 и 5 путями, счёт `repository` 4, `queries` 5, итого 58; пример и скил симметрии; `grep -rn` прежних имён и «двадцать семь»/«двадцати семи» по `docs/architecture.md docs/wire-contract.md nest-library/README.md .claude/skills` пуст; `docs/wire-contract.md`, прочие файлы `docs/` и ведомость `06-REVIEW-DISPOSITION.md` не тронуты"
  artifacts:
    - path: "nest-library/src/modules/book/application/ports/book.repository.ts"
      provides: "порт записи книг; бывший book.port-mutation.ts"
      contains: "export const BOOK_REPOSITORY = Symbol(\"BookRepository\");"
    - path: "nest-library/src/modules/book/application/ports/book.queries.ts"
      provides: "порт чтения книг; бывший book.port-query.ts"
      contains: "export const BOOK_QUERIES = Symbol(\"BookQueries\");"
    - path: "nest-library/src/modules/loan/application/ports/loan.repository.ts"
      provides: "порт записи выдач; бывший loan.port-mutation.ts"
      contains: "export const LOAN_REPOSITORY = Symbol(\"LoanRepository\");"
    - path: "nest-library/src/modules/loan/application/ports/loan.queries.ts"
      provides: "порт чтения выдач; бывший loan.port-query.ts"
      contains: "export const LOAN_QUERIES = Symbol(\"LoanQueries\");"
    - path: "nest-library/src/modules/loan/application/ports/loan-book.queries.ts"
      provides: "порт чтения выдач «есть ли книга»; бывший loan-book.port-query.ts"
      contains: "export const LOAN_BOOK_QUERIES = Symbol(\"LoanBookQueries\");"
    - path: "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts"
      provides: "адаптер записи книг на памяти; бывший memory-book.repository-mutation.ts"
      contains: "export class MemoryBookRepository implements BookRepository {"
    - path: "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts"
      provides: "адаптер чтения книг на памяти; бывший memory-book.repository-query.ts"
      contains: "export class MemoryBookQueries implements BookQueries {"
    - path: "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts"
      provides: "адаптер записи выдач на памяти; бывший memory-loan.repository-mutation.ts"
      contains: "export class MemoryLoanRepository implements LoanRepository {"
    - path: "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts"
      provides: "адаптер чтения выдач на памяти; бывший memory-loan.repository-query.ts"
      contains: "export class MemoryLoanQueries implements LoanQueries {"
    - path: "docs/architecture.md"
      provides: "стороны записи и чтения названы по роли и причина (§4), строки видов repository и queries (§6), двадцать пять видов"
      contains: "в CQRS два слова, command и query"
    - path: "nest-library/README.md"
      provides: "каталог двадцати пяти видов, счёт repository 4, queries 5, итого 58"
      contains: "`repository` 4"
  key_links:
    - from: "nest-library/src/modules/book/book.module.ts"
      to: "MemoryBookRepository, MemoryBookQueries"
      via: "привязка портов книг к адаптерам в providers"
      pattern: "{ provide: BOOK_REPOSITORY, useClass: MemoryBookRepository },"
    - from: "nest-library/src/modules/book/book.module.ts"
      to: "BOOK_API → BOOK_QUERIES"
      via: "фабрика публичного API книг от порта чтения"
      pattern: "useFactory: (books: BookQueries): BookApi => books, inject: [BOOK_QUERIES]"
    - from: "nest-library/src/app.module.ts"
      to: "LOAN_BOOK_QUERIES ← BOOK_API"
      via: "сборка привязывает порт выдач к API книг"
      pattern: "{ provide: LOAN_BOOK_QUERIES, useFactory: (books: BookApi): LoanBookQueries => books, inject: [BOOK_API] },"
    - from: "nest-library/src/modules/loan/loan.module.ts"
      to: "MemoryLoanRepository, MemoryLoanQueries"
      via: "привязка портов выдач к адаптерам в providers register"
      pattern: "{ provide: LOAN_REPOSITORY, useClass: MemoryLoanRepository },"
    - from: "nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts"
      to: "LoanBookQueries, LoanQueries, LoanRepository"
      via: "внедрение в конструктор, поля названы именем своего типа"
      pattern: "@Inject(LOAN_REPOSITORY) private readonly loanRepository: LoanRepository,"
    - from: "nest-library/test/smoke.ts"
      to: "BOOK_QUERIES"
      via: "подмена порта чтения книг в случае 83 (сбой хранилища, 500)"
      pattern: ".overrideProvider(BOOK_QUERIES)"
---

<objective>
Имена портов и адаптеров хранилища по CQRS — решение человека 2026-10-16. В CQRS два слова — command и query; слово mutation у портов третье и лишнее, у eshop его нет. Порт записи называется `Repository`, порт чтения — `Queries`, как `IOrderRepository` (eshop `src/Ordering.Domain/AggregatesModel/OrderAggregate/IOrderRepository.cs:6`) и `IOrderQueries` (`src/Ordering.API/Application/Queries/IOrderQueries.cs:3`); адаптер — технология в начале имени, как `RedisBasketRepository` к `IBasketRepository` (`src/Basket.API/Repositories/RedisBasketRepository.cs:6`). Слово «port» остаётся только именем папки `application/ports/`. Четыре вида (`port-mutation`, `port-query`, `repository-mutation`, `repository-query`) становятся двумя — `repository` и `queries`; у вида две роли по слою: в `application/ports/` интерфейс и токен, в `infrastructure/persistence/repositories/` класс с технологией в начале имени файла. Каталог — двадцать пять видов; счёт по видам `repository` 4, `queries` 5, итого 58 файлов видов, 84 файла в `src`, 86 с прогоном и проверкой импортов.

Purpose: правило симметрии проекта (корневой `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`): форма меняется везде одним записанным решением — код обоих модулей, сборка, прогон и документы вместе, причина записывается в `docs/architecture.md` §4.

Output: девять переездов через `git mv` (история сохраняется), правки путей импорта, имён интерфейсов, токенов, классов и полей зависимостей в 19 файлах кода (9 новых путей и 10 правленых, новых файлов нет), четыре документа. Пять коммитов: по два на модуль (tracer — книги), один на документы. Объём — 23 пути в `files_modified` и 9 в `files_deleted`, выше порога плана в 15 файлов; план одним решением на оба модуля не делится, обоснование — факт 11, исполнитель записывает его в SUMMARY.
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.claude/skills/symmetry/SKILL.md

Факты сняты при планировании 2026-10-16 живым наблюдением на HEAD `0f44461` (полный хэш `0f444615e32a0a8d15f994808c5f55fd6c073e00`); рабочее дерево по `nest-library/`, `docs/`, `.claude/skills/`, `CLAUDE.md` чистое. База всех сравнений — `0f44461`: коммит плана трогает только `.planning/`.

**Факт 1. Сейчас.** В `nest-library/src` 84 файла `.ts`; прогон `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Порты в `application/ports/`: `book.port-mutation.ts` (`BookPortMutation`, `BOOK_PORT_MUTATION = Symbol("BookPortMutation")`, метод `add`), `book.port-query.ts` (`BookPortQuery`, `BOOK_PORT_QUERY`; `getBook`, `listBooks`, `existsById`), `loan.port-mutation.ts` (`LoanPortMutation`, `LOAN_PORT_MUTATION`; `add`), `loan.port-query.ts` (`LoanPortQuery`, `LOAN_PORT_QUERY`; `getLoan`, `listLoans`, `existsByBookId`), `loan-book.port-query.ts` (`LoanBookPortQuery`, `LOAN_BOOK_PORT_QUERY`; `existsById`). Адаптеры в `infrastructure/persistence/repositories/`: `memory-book.repository-mutation.ts` (`MemoryBookRepositoryMutation implements BookPortMutation`), `memory-book.repository-query.ts` (`MemoryBookRepositoryQuery implements BookPortQuery`), `memory-loan.repository-mutation.ts` (`MemoryLoanRepositoryMutation implements LoanPortMutation`), `memory-loan.repository-query.ts` (`MemoryLoanRepositoryQuery implements LoanPortQuery`). Прежние имена в коде — ровно в этих девяти файлах и ещё в десяти: книги — `application/commands/create-book.command-handler.ts`, `application/queries/get-book.query-handler.ts`, `application/queries/list-books.query-handler.ts`, `book.module.ts`, `nest-library/test/smoke.ts` (строки 8–9 импорты, 239 `failingBookPort`, 247–248 подмена); выдачи — `application/commands/create-loan.command-handler.ts`, `application/queries/get-loan.query-handler.ts`, `application/queries/list-loans.query-handler.ts`, `loan.module.ts`, `nest-library/src/app.module.ts` (строки 6–7, 17). `nest-library/test/check-imports.ts` видов файлов не знает: смотрит только на слой, папку `api/` и адаптер в пути — переезды внутри тех же папок ему безразличны, файл не меняется. В комментариях кода слов порта и адаптера нет.

**Факт 2. Форма описания задачи проверена на копии.** Репозиторий склонирован в scratchpad (проект не тронут), на клоне сделаны ровно правки задач 1–3 в порядке плана, четырьмя коммитами кода и одним документов. После каждого из четырёх коммитов кода: `tsc` — код 0, `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Механическая замена имён (`sed -i` по таблицам задач 1 и 2 ровно по названным файлам) столкновений не даёт: ни одно прежнее имя модуля не входит подстрокой в другое прежнее имя того же набора файлов (`BookPortQuery` входит в `LoanBookPortQuery`, но это файлы разных задач; `LoanPortQuery` в `LoanBookPortQuery` не входит). После пяти коммитов все проверки описания зелёные: `find` по `*.port-*.ts` и `*.repository-*.ts` пуст, `*.repository.ts` — 4, `*.queries.ts` — 5, `*.query.ts` — 4 (`*.query.ts` не совпадает с `*.queries.ts`), всего 84; `grep` прежних имён по `src` и `test` пуст; `private readonly` без `repositories/` — 16 строк, из них 8 с пятью новыми полями; `grep` по документам пуст, `IOrderQueries` в `docs/architecture.md` — 2, `repository.ts` в `SKILL.md` — 1; `git diff --quiet 0f44461 HEAD -- nest-library/test/check-imports.ts docs/wire-contract.md` — 0; `git log --follow` у всех девяти новых путей доходит до прежнего пути при пороге по умолчанию.

**Факт 3. Два коммита на модуль — ради истории (проверено на клоне).** Файлы портов крошечные (5–13 строк), и в каждом меняются строки интерфейса и токена. Если переезд и новые имена в одном коммите, похожесть падает ниже 50%: на клоне в итоговой разнице `0f44461..HEAD` (это и есть «один коммит») `book.port-mutation.ts` → `book.repository.ts`, `loan.port-mutation.ts` → `loan.repository.ts` и `loan-book.port-query.ts` → `loan-book.queries.ts` видны как удаление и добавление, а не переезд, и `git log --follow` такой линии не находит. Поэтому каждый модуль идёт двумя коммитами: (а) переезд — `git mv` и правка только путей импорта (`from "…/ports/book.port-mutation"` → `from "…/ports/book.repository"` и т. п.), имена интерфейсов, токенов, классов и полей в этом коммите прежние, и это компилируется, потому что имя в TypeScript не зависит от имени файла; в коммите переезда порты не меняются вовсе (похожесть 100%), адаптеры — одной строкой импорта; (б) имена — правка идентификаторов в тех же файлах без переездов. На клоне после (а) и после (б) `tsc` — 0 и прогон 83/83, а `git log --follow --name-only --format=` у каждого нового пути содержит прежний путь без понижения порога.

**Факт 4. Страж уборки worktree.** В итоговой разнице `0f44461..HEAD` (`--no-renames`) 32 пути: 23 из `files_modified` и 9 удалённых. Три переезда из факта 3 при пороге git 50% выглядят удалением, поэтому все девять прежних путей объявлены в `files_deleted` — по ним `worktree.cleanup-wave` слияние не заблокирует.

**Факт 5. Worktree.** В свежем worktree нет `nest-library/node_modules` и `nest-library/dist` (оба в `.gitignore`); нужен `npm --prefix nest-library ci`. Прогон читает `dist/`, поэтому перед каждым прогоном — сборка. Команда прогона с проверкой первой и последней строки — та же, что в квиках `261016-dth` и `261016-ffs` (там проверена): `npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 84 files|SMOKE PASSED 83/83|'`. В коммит добавлять только названные пути, не `git add -A`.

**Факт 6. Места сверх описания — их требуют проверки самого описания.** Проверка описания по документам (`grep -rn "port-mutation\|port-query\|…\|двадцати семи" docs/architecture.md docs/wire-contract.md nest-library/README.md .claude/skills`) на `0f44461` печатает и строки, которых описание не называет: `nest-library/README.md:52` (`loan-book.port-query.ts`, `loan.port-query.ts` в абзаце о проверке наличия) и `.claude/skills/symmetry/examples.md:9` (`LoanBookPortQuery`, `loan-book.port-query.ts`, `book.port-query.ts`, `LoanPortQuery`, `loan.port-query.ts`, `memory-loan.repository-query.ts`). Кроме того, `docs/architecture.md:188` начинается словами «Двадцать семь видов.» с заглавной буквы — проверка описания чувствительна к регистру и её не ловит, но это тот же счёт видов, что в строке 12. Все три места правятся тем же решением (задача 3); записать в SUMMARY.

**Факт 7. Русские слова.** В новом и переписанном тексте документов роли называются «порт записи», «порт чтения», «адаптер», как в описании. Прежние синонимы «пишущий порт», «читающий порт» стоят в документах в 18 местах (6 в `docs/architecture.md`, 7 в `nest-library/README.md`, 5 в `.claude/skills/symmetry/examples.md`) вне строк, названных описанием; сам человек в замене строки 11 примера пишет «пишущий порт выдач», поэтому квик эти места не трогает. Записать в SUMMARY как наблюдение для человека: если нужен один термин во всех документах, это отдельное решение.

**Факт 8. Образцы сверены** в `/home/mr/Hellkitchen/selfspace/references/eshop`: `src/Ordering.Domain/AggregatesModel/OrderAggregate/IOrderRepository.cs:6` — `public interface IOrderRepository : IRepository<Order>`; `src/Ordering.API/Application/Queries/IOrderQueries.cs:3` — `public interface IOrderQueries`; `src/Basket.API/Repositories/RedisBasketRepository.cs:6` — `public class RedisBasketRepository(…) : IBasketRepository`; `src/Ordering.Infrastructure/Repositories/OrderRepository.cs:3` — `public class OrderRepository` (`: IOrderRepository` строкой ниже); `src/Ordering.API/Application/Queries/OrderQueries.cs:3` — `public class OrderQueries(OrderingContext context)` (`: IOrderQueries` строкой ниже).

**Факт 9. Места в документах** (номера строк на `0f44461`; перед правкой найти место по тексту). `docs/architecture.md`: 12 (статус), 37 и 46 (дерево §1), 105–107 (§2, связь модулей), 126–128 и 130 (таблица хранилища; описание называет её §4, по документу это §3 «Хранилище», строки те же), 143 и 150 (§4), 188 (§6, счёт видов, факт 6), 197–198 и 207–208 (§6, строки видов), 250 (правило поля зависимости), 271 (§8, пункт о слове `repository-query`). `nest-library/README.md`: 52 (факт 6), 231 (заголовок каталога), 242–243 (сторона записи), 247 (абзац стороны чтения), 254–255 (сторона чтения), 294 (счёт по видам); 335 (итог 58 + 26 = 84) не меняется. `.claude/skills/symmetry/examples.md`: 3, 9 (факт 6), 11, 25, 31, 36, 37, 57. `.claude/skills/symmetry/SKILL.md`: 17. `docs/wire-contract.md` совпадений не содержит и не трогается, его §13 тоже.

**Факт 10. Оценка объёма.** `query estimate-calibration`: `factor 1`, `sample_count 0`, `confidence low`. `query estimate-check --tokens 75000 --calibrated`: бюджет 100000, `over_budget false`, рекомендации нет. Задачи 1 и 2 трогают 9 и 10 файлов — это одно переименование модуля, делить его нельзя без промежуточного состояния с половиной имён; правки в каждом файле в одну–три строки.

**Факт 11. Число файлов выше порога плана — превышение обосновано, план не делится.** В `files_modified` 23 пути (9 новых путей переездов, 10 правленых файлов кода, 4 документа), в `files_deleted` 9 прежних путей — всего 32 пути в разнице `0f44461..HEAD` (факт 4), это выше порога в 15 файлов на план, который ставит проверка объёма (`scope_sanity`). Превышение принято сознательно, деление по модулям (план «книги», план «выдачи», отдельный шаг документов) отвергнуто, причины:
- Правило «Симметрия решений» (корневой `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`) требует менять форму везде одним записанным решением; человек 2026-10-16 принял одно решение для обоих модулей сразу. Отдельные планы сливаются в главную ветку по отдельности: между слияниями в соседних модулях стояли бы две формы имён портов и адаптеров, а документы описывали бы ни ту, ни другую. Внутри этого плана промежуточные коммиты живут только в ветке исполнителя, в главную ветку всё приходит одним слиянием.
- Правки механические: 9 переездов `git mv`, в коммите переезда содержимое портов не меняется (факт 3); остальное — замены в одну–три строки (путь импорта, имя интерфейса, токена, класса, поля) по таблицам задач 1 и 2; вся последовательность прогнана на клоне (факт 2).
- Оценка 75 000 токенов при бюджете 100 000 (факт 10), `over_budget false`.
- Прецедент того же рода: квик `261016-ffs` (переименование по CQRS в обоих модулях и в документах) — 31 путь в `files_modified` и 10 в `files_deleted`, исполнен одним планом, проверка `261016-ffs-VERIFICATION.md` — `status: passed`, 7/7.
Исполнитель записывает это обоснование в SUMMARY отдельным пунктом решений: числа 23 и 9 (32 пути), причина «одно решение человека для обоих модулей по правилу симметрии», механический характер правок, оценка 75 000 из 100 000, прецедент `261016-ffs`.

**Покрытие описания задачи.**

| Пункт описания | Где |
|---|---|
| (1) порты: пять переездов, интерфейсы и токены `BookRepository`/`BOOK_REPOSITORY`, `BookQueries`/`BOOK_QUERIES`, `LoanRepository`/`LOAN_REPOSITORY`, `LoanQueries`/`LOAN_QUERIES`, `LoanBookQueries`/`LOAN_BOOK_QUERIES`; методы прежние | задача 1 (книги), задача 2 (выдачи), шаги 1 и 2 каждой |
| (2) адаптеры: четыре переезда, классы `MemoryBookRepository`, `MemoryBookQueries`, `MemoryLoanRepository`, `MemoryLoanQueries` | задачи 1 и 2, шаги 1 и 2 |
| (3) поля `bookRepository`, `bookQueries`, `loanRepository`, `loanQueries`, `loanBookQueries`; `book.module.ts`, `loan.module.ts`, `app.module.ts`; параметры фабрик прежние; `api/book.api.ts` без изменений | задачи 1 и 2, шаг 2 |
| (4) `test/smoke.ts`: импорты из `book.queries`, `failingBookQueries`, `overrideProvider(BOOK_QUERIES)`, 83 случая; `test/check-imports.ts` не меняется; 84 файла | задача 1 (шаги 1 и 2), `<verify>` задач 1–2, `<verification>` |
| (5) четыре вида → два, две роли по слою, двадцать пять видов, счёт 4 и 5, итого 58, 84/86 | задача 3 (документы); код — задачи 1–2 |
| (6) `docs/architecture.md` 12, 37, 46, 105–107, 126–130, 143, 150, 197–198, 207–208, 250, 271 | задача 3 шаг 1 (плюс строка 188, факт 6) |
| (7) `nest-library/README.md` 231, 242–243, 247, 254–255, 294; 335 без изменений | задача 3 шаг 2 (плюс строка 52, факт 6) |
| (8) `docs/wire-contract.md` и его §13 не трогать | `<verify>` задачи 3, `<verification>` п. 6 |
| (9) `examples.md` 3, 11, 25, 31, 36, 37, 57 | задача 3 шаг 3 (плюс строка 9, факт 6) |
| (10) `SKILL.md` 17 | задача 3 шаг 4 |
| ведомость `06-REVIEW-DISPOSITION.md` не трогать | все задачи; `<verification>` п. 7 |
| проверки описания | `<verify>` задач и `<verification>` |
</context>

<!-- planner-discipline-allow: Mutation -->
<!-- planner-discipline-allow: PortQuery -->
<!-- planner-discipline-allow: RepositoryQuery -->
<!-- planner-discipline-allow: PORT_MUTATION -->
<!-- planner-discipline-allow: PORT_QUERY -->
<!-- planner-discipline-allow: port-mutation -->
<!-- planner-discipline-allow: port-query -->
<!-- planner-discipline-allow: repository-mutation -->
<!-- planner-discipline-allow: repository-query -->
<!-- planner-discipline-allow: PortMutation -->
<!-- planner-discipline-allow: failingBookPort -->
<!-- planner-discipline-allow: двадцать семь -->
<!-- planner-discipline-allow: двадцати семи -->
<!-- planner-discipline-allow: строго говоря неточно -->
<!-- plan-criteria-allow: R1 - the exact counts 16 and 8 come from grep over private readonly declaration lines; every such line declares exactly one dependency field, so the line count equals the field count; the human set the count-16 check in the task description on 2026-10-16 and the clone dry run (fact 2) gave 16 and 8 -->
<tasks>

<task type="tracer">
  <name>Задача 1 (tracer): книги — порты и адаптеры хранилища переезжают в repository и queries и получают новые имена, сборка и прогон</name>
  <files>nest-library/src/modules/book/application/ports/book.repository.ts, nest-library/src/modules/book/application/ports/book.queries.ts, nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts, nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts, nest-library/src/modules/book/application/commands/create-book.command-handler.ts, nest-library/src/modules/book/application/queries/get-book.query-handler.ts, nest-library/src/modules/book/application/queries/list-books.query-handler.ts, nest-library/src/modules/book/book.module.ts, nest-library/test/smoke.ts</files>
  <precondition>`find nest-library/src -name '*.ts' | wc -l` печатает 84, `find nest-library/src -name '*.port-*.ts' | wc -l` печатает 5, и `git cat-file -e 0f44461` — код 0 (база сравнений).</precondition>
  <action>
Решение человека 2026-10-16 (имена портов и адаптеров по CQRS), пункты (1)–(4) описания для модуля `book` и прогона. Сквозной путь: маршруты `POST /books`, `GET /books/:id`, `GET /books` → контроллер → обработчики → порты книг → адаптеры на памяти; публичный API книг → порт чтения книг → порт выдач «есть ли книга» (`POST /loans`); случай 83 прогона подменяет порт чтения книг по новому токену и ждёт 500 — это доказывает, что сборка Nest разрешает именно новый токен. Все переезды только через `git mv` (факт 3). Каталог модуля ниже — `nest-library/src/modules/book`.

Шаг 0. Если в checkout нет `nest-library/node_modules` — `npm --prefix nest-library ci` (факт 5). Проверить предусловие. Собрать нетронутое дерево и прогнать: `npm --prefix nest-library run build`, `npm --prefix nest-library run smoke` — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`.

Шаг 1 — первый коммит: переезд, только пути (факт 3).
- `git mv` четыре файла: `application/ports/book.port-mutation.ts` → `application/ports/book.repository.ts`; `application/ports/book.port-query.ts` → `application/ports/book.queries.ts`; `infrastructure/persistence/repositories/memory-book.repository-mutation.ts` → `infrastructure/persistence/repositories/memory-book.repository.ts`; `infrastructure/persistence/repositories/memory-book.repository-query.ts` → `infrastructure/persistence/repositories/memory-book.queries.ts`.
- В семи файлах — `application/commands/create-book.command-handler.ts`, `application/queries/get-book.query-handler.ts`, `application/queries/list-books.query-handler.ts`, `book.module.ts`, оба переехавших адаптера и `nest-library/test/smoke.ts` — поменять только окончания путей импорта, остальной текст строк прежний: `ports/book.port-mutation"` → `ports/book.repository"`, `ports/book.port-query"` → `ports/book.queries"`, `repositories/memory-book.repository-mutation"` → `repositories/memory-book.repository"`, `repositories/memory-book.repository-query"` → `repositories/memory-book.queries"`. Проверено на клоне (факт 2): одной командой `sed -i` с этими четырьмя заменами ровно по семи путям. Порты в этом коммите не меняются вовсе; имена интерфейсов, токенов, классов, полей и переменной прогона — прежние.
- `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Коммит (только девять путей модуля книг и прогона, включая прежние пути переездов): `refactor(quick-261016-jhn): book storage ports and adapters move to repository and queries files`.

Шаг 2 — второй коммит: имена (решение человека; поле зависимости — именем своего типа, правило `docs/architecture.md` §6).
- В тех же девяти файлах (четыре новых пути, три обработчика, `book.module.ts`, `nest-library/test/smoke.ts`) заменить имена везде, где они встречаются, по таблице: `BookPortMutation` → `BookRepository` (и в строке `Symbol("…")`); `BOOK_PORT_MUTATION` → `BOOK_REPOSITORY`; `BookPortQuery` → `BookQueries` (и в `Symbol("…")`); `BOOK_PORT_QUERY` → `BOOK_QUERIES`; `MemoryBookRepositoryMutation` → `MemoryBookRepository`; `MemoryBookRepositoryQuery` → `MemoryBookQueries`; поле `bookPortMutation` → `bookRepository`; поле `bookPortQuery` → `bookQueries`; переменная прогона `failingBookPort` → `failingBookQueries`. Проверено на клоне (факт 2): одной командой `sed -i` с этими девятью заменами ровно по девяти путям, порядок замен не важен.
- Итог, который проверяется: `book.repository.ts` — `export interface BookRepository {` и `export const BOOK_REPOSITORY = Symbol("BookRepository");`; `book.queries.ts` — `export interface BookQueries {` и `export const BOOK_QUERIES = Symbol("BookQueries");`; адаптеры — `export class MemoryBookRepository implements BookRepository {` и `export class MemoryBookQueries implements BookQueries {`; обработчик команды — `@Inject(BOOK_REPOSITORY) private readonly bookRepository: BookRepository` и `this.bookRepository.add(`; оба обработчика чтения — `@Inject(BOOK_QUERIES) private readonly bookQueries: BookQueries` и `this.bookQueries.getBook(` / `this.bookQueries.listBooks(`; `book.module.ts` — `{ provide: BOOK_REPOSITORY, useClass: MemoryBookRepository },`, `{ provide: BOOK_QUERIES, useClass: MemoryBookQueries },`, `{ provide: BOOK_API, useFactory: (books: BookQueries): BookApi => books, inject: [BOOK_QUERIES] },` (параметр фабрики `books` прежний); прогон — `import { BOOK_QUERIES } from "../src/modules/book/application/ports/book.queries";`, `import type { BookQueries } from …`, `const failingBookQueries: BookQueries = {`, `.overrideProvider(BOOK_QUERIES)`, `.useValue(failingBookQueries)`; `TOTAL_CASES = 83` и случаи прогона прежние. Методы портов и их подписи, порядок строк, отступы и остальной текст не меняются; `api/book.api.ts` не трогать; комментариев о прежних именах не оставлять.
- `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Коммит: `refactor(quick-261016-jhn): book storage ports and adapters named Repository and Queries`.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 84 files|SMOKE PASSED 83/83|'</automated>
    <automated>test -z "$(find nest-library/src/modules/book -name '*.port-*.ts' -o -name '*.repository-*.ts')"</automated>
    <automated>test "$(find nest-library/src/modules/book -name '*.repository.ts' | wc -l) $(find nest-library/src/modules/book -name '*.queries.ts' | wc -l) $(find nest-library/src -name '*.ts' | wc -l)" = "2 2 84"</automated>
    <automated>test -z "$(grep -rn 'Mutation\|PortQuery\|RepositoryQuery\|PORT_MUTATION\|PORT_QUERY\|port-mutation\|port-query\|repository-mutation\|repository-query\|failingBookPort' nest-library/src/modules/book nest-library/test)"</automated>
    <automated>grep -q 'export const BOOK_REPOSITORY = Symbol("BookRepository");' nest-library/src/modules/book/application/ports/book.repository.ts && grep -q 'export const BOOK_QUERIES = Symbol("BookQueries");' nest-library/src/modules/book/application/ports/book.queries.ts</automated>
    <automated>grep -q 'export class MemoryBookRepository implements BookRepository {' nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts && grep -q 'export class MemoryBookQueries implements BookQueries {' nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts</automated>
    <automated>grep -qF '{ provide: BOOK_API, useFactory: (books: BookQueries): BookApi => books, inject: [BOOK_QUERIES] },' nest-library/src/modules/book/book.module.ts</automated>
    <automated>test "$(grep -rn 'private readonly' nest-library/src/modules/book --include=*.ts | grep -v 'repositories/' | grep -c 'readonly \(bookRepository: BookRepository\|bookQueries: BookQueries\)')" -eq 3</automated>
    <automated>grep -qF '.overrideProvider(BOOK_QUERIES)' nest-library/test/smoke.ts && grep -qF 'const failingBookQueries: BookQueries = {' nest-library/test/smoke.ts && grep -q '^const TOTAL_CASES = 83;$' nest-library/test/smoke.ts</automated>
    <automated>git diff --quiet 0f44461 HEAD -- nest-library/test/check-imports.ts nest-library/src/modules/book/api/book.api.ts</automated>
    <automated>h=$(git log --format=%s 0f44461..HEAD -- nest-library/src/modules/book) || exit 1; test "$(printf '%s\n' "$h" | wc -l)" -eq 2</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/book/application/ports/book.repository.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/book/application/ports/book.port-mutation.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/book/application/ports/book.queries.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/book/application/ports/book.port-query.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-mutation.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts'</automated>
  </verify>
  <done>У книг порт записи `book.repository.ts` (`BookRepository`, `BOOK_REPOSITORY`), порт чтения `book.queries.ts` (`BookQueries`, `BOOK_QUERIES`), адаптеры `MemoryBookRepository` и `MemoryBookQueries`; поля `bookRepository` (1) и `bookQueries` (2); `BOOK_API` привязан к `BOOK_QUERIES`; прогон подменяет `BOOK_QUERIES` значением `failingBookQueries`, 83 случая; прежних имён в модуле книг и в `nest-library/test` нет; сборка и прогон `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83` после каждого из двух коммитов; `git log --follow` ведёт каждый из четырёх файлов к прежнему пути.</done>
</task>

<task type="auto">
  <name>Задача 2: выдачи и сборка — порты и адаптеры хранилища переезжают в repository и queries и получают новые имена</name>
  <files>nest-library/src/modules/loan/application/ports/loan.repository.ts, nest-library/src/modules/loan/application/ports/loan.queries.ts, nest-library/src/modules/loan/application/ports/loan-book.queries.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts, nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts, nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts, nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts, nest-library/src/modules/loan/loan.module.ts, nest-library/src/app.module.ts</files>
  <action>
Решение человека 2026-10-16, пункты (1)–(3) описания для модуля `loan` и сборки, той же формой, что у книг в задаче 1 (симметрия: меняется только предмет). Каталог модуля ниже — `nest-library/src/modules/loan`.

Шаг 1 — первый коммит: переезд, только пути (факт 3).
- `git mv` пять файлов: `application/ports/loan.port-mutation.ts` → `application/ports/loan.repository.ts`; `application/ports/loan.port-query.ts` → `application/ports/loan.queries.ts`; `application/ports/loan-book.port-query.ts` → `application/ports/loan-book.queries.ts`; `infrastructure/persistence/repositories/memory-loan.repository-mutation.ts` → `infrastructure/persistence/repositories/memory-loan.repository.ts`; `infrastructure/persistence/repositories/memory-loan.repository-query.ts` → `infrastructure/persistence/repositories/memory-loan.queries.ts`.
- В семи файлах — `application/commands/create-loan.command-handler.ts`, `application/queries/get-loan.query-handler.ts`, `application/queries/list-loans.query-handler.ts`, `loan.module.ts`, оба переехавших адаптера и `nest-library/src/app.module.ts` — поменять только окончания путей импорта: `ports/loan.port-mutation"` → `ports/loan.repository"`, `ports/loan.port-query"` → `ports/loan.queries"`, `ports/loan-book.port-query"` → `ports/loan-book.queries"`, `repositories/memory-loan.repository-mutation"` → `repositories/memory-loan.repository"`, `repositories/memory-loan.repository-query"` → `repositories/memory-loan.queries"`. Проверено на клоне (факт 2): одной командой `sed -i` с этими пятью заменами ровно по семи путям. Порты в этом коммите не меняются вовсе; имена прежние.
- `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Коммит (только пути модуля выдач и `app.module.ts`, включая прежние пути переездов): `refactor(quick-261016-jhn): loan storage ports and adapters move to repository and queries files`.

Шаг 2 — второй коммит: имена.
- В тех же десяти файлах (пять новых путей, три обработчика, `loan.module.ts`, `nest-library/src/app.module.ts`) заменить имена везде, где они встречаются, по таблице: `LoanPortMutation` → `LoanRepository` (и в `Symbol("…")`); `LOAN_PORT_MUTATION` → `LOAN_REPOSITORY`; `LoanPortQuery` → `LoanQueries` (и в `Symbol("…")`); `LOAN_PORT_QUERY` → `LOAN_QUERIES`; `LoanBookPortQuery` → `LoanBookQueries` (и в `Symbol("…")`); `LOAN_BOOK_PORT_QUERY` → `LOAN_BOOK_QUERIES`; `MemoryLoanRepositoryMutation` → `MemoryLoanRepository`; `MemoryLoanRepositoryQuery` → `MemoryLoanQueries`; поля `loanPortMutation` → `loanRepository`, `loanPortQuery` → `loanQueries`, `loanBookPortQuery` → `loanBookQueries`. Проверено на клоне (факт 2): одной командой `sed -i` с этими одиннадцатью заменами ровно по десяти путям; ни одно прежнее имя не входит подстрокой в другое из этой таблицы.
- Итог, который проверяется: `loan.repository.ts` — `export interface LoanRepository {`, `export const LOAN_REPOSITORY = Symbol("LoanRepository");`; `loan.queries.ts` — `export interface LoanQueries {`, `export const LOAN_QUERIES = Symbol("LoanQueries");`; `loan-book.queries.ts` — `export interface LoanBookQueries {`, `export const LOAN_BOOK_QUERIES = Symbol("LoanBookQueries");`; адаптеры — `export class MemoryLoanRepository implements LoanRepository {`, `export class MemoryLoanQueries implements LoanQueries {`; обработчик команды — три строки конструктора в прежнем порядке `@Inject(LOAN_BOOK_QUERIES) private readonly loanBookQueries: LoanBookQueries,`, `@Inject(LOAN_QUERIES) private readonly loanQueries: LoanQueries,`, `@Inject(LOAN_REPOSITORY) private readonly loanRepository: LoanRepository,` и обращения `this.loanBookQueries.existsById(`, `this.loanQueries.existsByBookId(`, `this.loanRepository.add(`; оба обработчика чтения — `@Inject(LOAN_QUERIES) private readonly loanQueries: LoanQueries` и `this.loanQueries.getLoan(` / `this.loanQueries.listLoans(`; `loan.module.ts` — `{ provide: LOAN_REPOSITORY, useClass: MemoryLoanRepository },`, `{ provide: LOAN_QUERIES, useClass: MemoryLoanQueries },`; `app.module.ts` — `{ provide: LOAN_BOOK_QUERIES, useFactory: (books: BookApi): LoanBookQueries => books, inject: [BOOK_API] },` (параметр фабрики `books` прежний). Приватные методы-шаги (`listLoans` в обработчике списка, `ensureBookExists`, `ensureBookFree`) — не поля, не трогать. Методы портов и их подписи, порядок строк, отступы и остальной текст не меняются; комментариев о прежних именах не оставлять.
- `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Коммит: `refactor(quick-261016-jhn): loan storage ports and adapters named Repository and Queries`.
- После коммита прогнать проверки описания по всему коду (они в `<verify>`); код квика на этом закончен.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 84 files|SMOKE PASSED 83/83|'</automated>
    <automated>test -z "$(find nest-library/src -name '*.port-*.ts' -o -name '*.repository-*.ts')"</automated>
    <automated>test "$(find nest-library/src -name '*.repository.ts' | wc -l) $(find nest-library/src -name '*.queries.ts' | wc -l) $(find nest-library/src -name '*.query.ts' | wc -l) $(find nest-library/src -name '*.ts' | wc -l)" = "4 5 4 84"</automated>
    <automated>test -z "$(grep -rn "Mutation\|PortQuery\|RepositoryQuery\|PORT_MUTATION\|PORT_QUERY\|port-mutation\|port-query\|repository-mutation\|repository-query" nest-library/src nest-library/test)"</automated>
    <automated>test -z "$(grep -rn 'Port\b\|Port[A-Z_]\|port[A-Z]\|PORT_' nest-library/src/modules nest-library/src/app.module.ts nest-library/test/smoke.ts)"</automated>
    <automated>test "$(grep -rn "private readonly" nest-library/src/modules --include=*.ts | grep -v "repositories/" | wc -l)" -eq 16</automated>
    <automated>test "$(grep -rn "private readonly" nest-library/src/modules --include=*.ts | grep -v "repositories/" | grep -c 'readonly \(bookRepository: BookRepository\|bookQueries: BookQueries\|loanRepository: LoanRepository\|loanQueries: LoanQueries\|loanBookQueries: LoanBookQueries\)')" -eq 8</automated>
    <automated>grep -qF 'export const LOAN_BOOK_QUERIES = Symbol("LoanBookQueries");' nest-library/src/modules/loan/application/ports/loan-book.queries.ts && grep -qF 'export const LOAN_REPOSITORY = Symbol("LoanRepository");' nest-library/src/modules/loan/application/ports/loan.repository.ts && grep -qF 'export const LOAN_QUERIES = Symbol("LoanQueries");' nest-library/src/modules/loan/application/ports/loan.queries.ts</automated>
    <automated>grep -qF 'export class MemoryLoanRepository implements LoanRepository {' nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts && grep -qF 'export class MemoryLoanQueries implements LoanQueries {' nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts</automated>
    <automated>grep -qF '{ provide: LOAN_BOOK_QUERIES, useFactory: (books: BookApi): LoanBookQueries => books, inject: [BOOK_API] },' nest-library/src/app.module.ts && grep -qF '{ provide: LOAN_REPOSITORY, useClass: MemoryLoanRepository },' nest-library/src/modules/loan/loan.module.ts</automated>
    <automated>git diff --quiet 0f44461 HEAD -- nest-library/test/check-imports.ts nest-library/src/modules/book/api/book.api.ts nest-library/package.json nest-library/package-lock.json</automated>
    <automated>h=$(git log --format=%s 0f44461..HEAD -- nest-library/src/modules/loan) || exit 1; test "$(printf '%s\n' "$h" | wc -l)" -eq 2</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/loan/application/ports/loan.repository.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/application/ports/loan.port-mutation.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/loan/application/ports/loan.queries.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/application/ports/loan.port-query.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/loan/application/ports/loan-book.queries.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/application/ports/loan-book.port-query.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-mutation.ts'</automated>
    <automated>h=$(git log --follow --name-only --format= -- nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts) || exit 1; printf '%s\n' "$h" | grep -qx 'nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts'</automated>
  </verify>
  <done>У выдач порт записи `loan.repository.ts` (`LoanRepository`, `LOAN_REPOSITORY`), порты чтения `loan.queries.ts` (`LoanQueries`, `LOAN_QUERIES`) и `loan-book.queries.ts` (`LoanBookQueries`, `LOAN_BOOK_QUERIES`), адаптеры `MemoryLoanRepository` и `MemoryLoanQueries`; сборка привязывает `LOAN_BOOK_QUERIES` к `BOOK_API`; во всём коде 4 файла `*.repository.ts`, 5 `*.queries.ts`, 84 файла `.ts`, прежних имён и слова port вне папки `ports/` нет; 16 строк полей зависимостей, из них 8 — пять новых имён; сборка и прогон 83/83 после каждого из двух коммитов; `git log --follow` ведёт каждый из пяти файлов к прежнему пути.</done>
</task>

<task type="auto">
  <name>Задача 3: документы — двадцать пять видов, стороны записи и чтения названы по роли, причина записана</name>
  <files>docs/architecture.md, nest-library/README.md, .claude/skills/symmetry/examples.md, .claude/skills/symmetry/SKILL.md</files>
  <action>
Тем же решением человека 2026-10-16, пункты (5)–(10) описания и места из факта 6. Номера строк — на `0f44461` (факт 9); перед правкой найти место по тексту. В новом и переписанном тексте роли называются «порт записи», «порт чтения», «адаптер» (факт 7); прочие строки документов не трогать. Старые имена видов, интерфейсов и токенов в документах не оставлять ни в каком виде, даже как «прежде называлось» — причина записывается словами (в CQRS два слова; слово mutation лишнее). Проверено на клоне (факт 2): каждая замена ниже находит ровно одно место.

Шаг 1. `docs/architecture.md`.
- Строка 12: «двадцать семь видов, 84 файла» → «двадцать пять видов, 84 файла»; остальной текст строки прежний.
- §1, дерево, строка 37: строка `    ports/             ` + прежние два вида → `    ports/             *.repository.ts  *.queries.ts` (отступ и выравнивание колонки прежние).
- §1, строка 46: строка `      repositories/    ` + прежние два вида → `      repositories/    *.repository.ts  *.queries.ts  (технология в начале имени)`.
- §2, строка 105: в скобках `(useFactory: (books: BookQueries): BookApi => books`, `inject: [BOOK_QUERIES]`)` вместо прежних имён типа и токена; остальное прежнее. Строка 106: `(loan-book.queries.ts)`. Строка 107: `[привязка LOAN_BOOK_QUERIES фабрикой от BOOK_API]` и `((books: BookApi): LoanBookQueries => books)`.
- §3, таблица, строки 126–128: файлы `book.repository.ts` (текст «интерфейс записи, один, лежит в `application`» прежний), `memory-book.repository.ts`, `pg-book.repository.ts`. Строка 130: «То же на чтение: один `book.queries.ts` и по классу на хранилище.»
- §4, строка 143: первое предложение (до слов «Сообщения, которые приходят в приложение») заменить на: «Стороны записи и чтения разделены и названы по роли, как у eshop: порт записи — `*.repository.ts` (`LoanRepository`), порт чтения — `*.queries.ts` (`LoanQueries`), адаптер — файл того же вида с технологией в начале имени (`memory-loan.repository.ts`, `memory-loan.queries.ts`).» Остаток строки («Сообщения, которые приходят в приложение, и их обработчики названы по CQRS (решение 2026-10-16), как в учебнике и в eshop (…):») прежний. Фразы о том, что слова mutation и query в именах портов называют сторону, не остаётся.
- §4, строка 150: всё до слов «Прежде обработчик записи назывался словом GraphQL» заменить на: «Почему порты названы `Repository` и `Queries` (решение 2026-10-16): в CQRS два слова, command и query; слово mutation третье и лишнее, у eshop его нет. У eshop порт записи — `IOrderRepository` (`src/Ordering.Domain/AggregatesModel/OrderAggregate/IOrderRepository.cs:6`), порт чтения — `IOrderQueries` (`src/Ordering.API/Application/Queries/IOrderQueries.cs:3`), адаптер ставит технологию в начало имени — `RedisBasketRepository` к `IBasketRepository` (`src/Basket.API/Repositories/RedisBasketRepository.cs:6`), а сообщения и обработчики рядом называются `CreateOrderCommand` и `CreateOrderCommandHandler`. Слово «порт» осталось только именем папки `application/ports/`.» Хвост строки о GraphQL, Spring и Hibernate прежний, но его конец «теперь `query` называет само сообщение — запрос чтения.» дополнить: «…— запрос чтения, а `queries` — порт чтения, который на такие запросы отвечает.»
- §6, строка 188: «Двадцать семь видов.» → «Двадцать пять видов.» (факт 6).
- §6, «Сторона записи», строки 197–198 (две строки прежних видов записи) → одна строка таблицы: `| *.repository.ts | две роли по слою: в application/ports/ — порт записи, интерфейс и его токен (LoanRepository, LOAN_REPOSITORY); в infrastructure/persistence/repositories/ — адаптер, класс с технологией в начале имени файла (memory-loan.repository.ts, MemoryLoanRepository), как у eshop IOrderRepository и OrderRepository (src/Ordering.Infrastructure/Repositories/OrderRepository.cs:3) |` — имена видов, путей, типов и файлов в обратных кавычках, как в соседних строках.
- §6, «Сторона чтения», строки 207–208 → одна строка: `| *.queries.ts | две роли по слою: в application/ports/ — порт чтения, интерфейс и его токен (LoanQueries, LOAN_QUERIES); в infrastructure/persistence/repositories/ — адаптер, класс с технологией в начале имени файла (memory-loan.queries.ts, MemoryLoanQueries), как у eshop IOrderQueries и OrderQueries (src/Ordering.API/Application/Queries/OrderQueries.cs:3) |` — оформление то же.
- Строка 250 (правило поля зависимости): образец в скобках — `loanRepository: LoanRepository` вместо прежнего; остальное прежнее.
- §8, строка 271: пункт о неточности слова репозитория на стороне чтения удалить целиком (вопрос закрыт этим решением); остальные пункты §8 и абзац «Закрыто фазой 6» прежние.

Шаг 2. `nest-library/README.md`.
- Строка 52 (факт 6): «`existsById` на `loan-book.queries.ts`, `existsByBookId` на `loan.queries.ts`»; остальное прежнее.
- Строка 231: заголовок `## Каталог двадцати пяти видов файлов`.
- «Сторона записи», строки 242–243 → одна строка таблицы с четырьмя колонками: вид `*.repository.ts`; слой `application`, `infrastructure`; «две роли по слою: в `application/ports/` — порт записи, интерфейс и его токен; в `infrastructure/persistence/repositories/` — адаптер, класс с технологией в начале имени файла»; члены — четыре пути `nest-library/src/modules/book/application/ports/book.repository.ts`, `nest-library/src/modules/loan/application/ports/loan.repository.ts`, `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`, `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts`.
- Строка 247: конец второго предложения — «…спрашивает, есть ли книга, через свой узкий порт чтения `loan-book.queries.ts`, поэтому у вида `queries` у выдач на один порт больше; адаптера у этого порта в модуле выдач нет — реализацию даёт сборка из публичного API книг.»
- «Сторона чтения», строки 254–255 → одна строка: вид `*.queries.ts`; слой `application`, `infrastructure`; «две роли по слою: в `application/ports/` — порт чтения, интерфейс и его токен; в `infrastructure/persistence/repositories/` — адаптер, класс с технологией в начале имени файла»; члены — пять путей `nest-library/src/modules/book/application/ports/book.queries.ts`, `nest-library/src/modules/loan/application/ports/loan-book.queries.ts`, `nest-library/src/modules/loan/application/ports/loan.queries.ts`, `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`, `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`.
- Строка 294: «Счёт по видам: `command` 2, `command-handler` 2, `outcome` 2, `repository` 4, `query` 4, `query-handler` 4, `view` 2, `queries` 5, `entity` 2, …» — четыре прежних вида хранилища убраны, остальные виды и «Итого 58 файлов видов.» прежние (сумма 25 видов — 58).
- Строка 335 («Итог: 58 файлов видов + 26 вне каталога = 84 …») не меняется.

Шаг 3. `.claude/skills/symmetry/examples.md`.
- Строка 3: второе предложение → «Код описан на состоянии после квика `261016-jhn` (2026-10-16: порты и адаптеры хранилища названы по CQRS — `Repository` и `Queries`).»
- Строка 9 (факт 6): «спрашивает порт `LoanBookQueries` (`nest-library/src/modules/loan/application/ports/loan-book.queries.ts`)», «читающего порта книг `nest-library/src/modules/book/application/ports/book.queries.ts`», «спрашивает порт `LoanQueries` (`nest-library/src/modules/loan/application/ports/loan.queries.ts`)», «адаптер — `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`»; остальное прежнее.
- Строка 11: «спрашивал пишущий порт выдач, сегодня `LoanRepository`, искателем активной выдачи по книге»; остальное прежнее.
- Таблица пар: строка 25 → `| `repository` (порт) | book.repository.ts | loan.repository.ts |`, строка 31 → `| `queries` (порт) | book.queries.ts | loan.queries.ts |`, строка 36 → `| `repository` (адаптер) | memory-book.repository.ts | memory-loan.repository.ts |`, строка 37 → `| `queries` (адаптер) | memory-book.queries.ts | memory-loan.queries.ts |` — с полными путями от корня, как в соседних строках (`nest-library/src/modules/<m>/application/ports/…`, `nest-library/src/modules/<m>/infrastructure/persistence/repositories/…`); места строк в таблице прежние.
- Строка 57: путь `nest-library/src/modules/loan/application/ports/loan-book.queries.ts`; остальное прежнее.

Шаг 4. `.claude/skills/symmetry/SKILL.md`, строка 17: перечень в скобках — «(`*.queries.ts`, `*.repository.ts`, `*.command-handler.ts`, `*.query-handler.ts` и остальные)».

Шаг 5. `docs/wire-contract.md`, остальные файлы `docs/`, корневой `CLAUDE.md` и ведомость `06-REVIEW-DISPOSITION.md` не трогать. Прогнать проверки `<verify>`. Коммит (ровно четыре пути): `docs(quick-261016-jhn): storage ports and adapters named Repository and Queries - architecture, README, symmetry skill`.
  </action>
  <verify>
    <automated>test -z "$(grep -rn "port-mutation\|port-query\|repository-mutation\|repository-query\|PortMutation\|PortQuery\|PORT_QUERY\|PORT_MUTATION\|двадцать семь\|двадцати семи" docs/architecture.md docs/wire-contract.md nest-library/README.md .claude/skills)"</automated>
    <automated>test -z "$(grep -rni "двадцать семь\|двадцати семи\|RepositoryMutation\|RepositoryQuery\|строго говоря неточно" docs/architecture.md nest-library/README.md .claude/skills)"</automated>
    <automated>test "$(grep -c "IOrderQueries" docs/architecture.md)" -ge 1 && test "$(grep -c "repository.ts" .claude/skills/symmetry/SKILL.md)" -eq 1</automated>
    <automated>grep -q 'в CQRS два слова, command и query' docs/architecture.md && grep -q 'RedisBasketRepository' docs/architecture.md && grep -q 'двадцать пять видов, 84 файла' docs/architecture.md && grep -q '^Двадцать пять видов\.' docs/architecture.md</automated>
    <automated>test "$(grep -c '^| `\*\.repository\.ts` |\|^| `\*\.queries\.ts` |' docs/architecture.md)" -eq 2 && test "$(grep -c '^| `\*\.repository\.ts` |\|^| `\*\.queries\.ts` |' nest-library/README.md)" -eq 2</automated>
    <automated>grep -q '^## Каталог двадцати пяти видов файлов$' nest-library/README.md && grep -q '`repository` 4, `query` 4, `query-handler` 4, `view` 2, `queries` 5,' nest-library/README.md && grep -q 'Итого 58 файлов видов\.' nest-library/README.md && grep -q '^Итог: 58 файлов видов + 26 вне каталога = 84' nest-library/README.md</automated>
    <automated>grep -q '`loanRepository: LoanRepository`' docs/architecture.md && grep -q '261016-jhn' .claude/skills/symmetry/examples.md && grep -q 'сегодня `LoanRepository`' .claude/skills/symmetry/examples.md</automated>
    <automated>git diff --quiet 0f44461 HEAD -- docs/wire-contract.md nest-library/test/check-imports.ts CLAUDE.md .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md</automated>
    <automated>d=$(git diff --name-only 0f44461 HEAD -- docs) || exit 1; test "$d" = "docs/architecture.md"</automated>
  </verify>
  <done>`docs/architecture.md` описывает двадцать пять видов, дерево §1 с `*.repository.ts` и `*.queries.ts` в `ports/` и `repositories/`, связь модулей на `BookQueries`, `BOOK_QUERIES`, `loan-book.queries.ts`, `LOAN_BOOK_QUERIES`, `LoanBookQueries`, таблицу хранилища на `book.repository.ts`, стороны записи и чтения, названные по роли, с причиной (в CQRS два слова, mutation лишнее; eshop `IOrderRepository`, `IOrderQueries`, `RedisBasketRepository`), по строке на `*.repository.ts` и `*.queries.ts` с двумя ролями по слою, образец поля `loanRepository: LoanRepository`, §8 без пункта о слове репозитория; README — каталог двадцати пяти видов, две строки с 4 и 5 путями, счёт `repository` 4, `queries` 5, итого 58, строка 52 на новых именах; пример и скил симметрии на новых именах; прежних имён в четырёх документах и `docs/wire-contract.md` нет; `docs/wire-contract.md`, прочие `docs/`, `CLAUDE.md`, `check-imports.ts` и ведомость фазы 06 не тронуты.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| клиент → `POST /books`, `GET /books(/:id)`, `POST /loans`, `GET /loans(/:id)` | вход с провода проверяют классы запроса и схемы команд и запросов чтения; квик их не трогает (не в `files_modified`), меняет только имена портов, адаптеров, токенов и полей |
| реестр npm → `nest-library/node_modules` | `npm ci` в свежем worktree, пакеты ровно по `package-lock.json` |

## STRIDE Threat Register

ASVS уровень 1, блокирующий порог — high. Нумерация своя у квика, `T-jhn-SC` зарезервирован. Новых маршрутов, входов с провода, пакетов и хранимых данных квик не добавляет.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-jhn-01 | Denial of Service | сборка Nest: `book.module.ts`, `loan.module.ts`, `app.module.ts` (токены и классы адаптеров переименованы; токен без провайдера роняет приложение при старте) | low | mitigate | Сборка и прогон после каждого из четырёх коммитов кода: `tsc` — 0, приложение поднимается, все маршруты отвечают (`SMOKE PASSED 83/83`); случай 83 подменяет `BOOK_QUERIES` и ждёт 500 — подмена по мёртвому токену дала бы 200, то есть прогон доказывает, что сборка разрешает именно новый токен |
| T-jhn-02 | Tampering | проверка входа с провода (классы запроса, схемы команд и запросов чтения, мапперы) | low | accept | Эти файлы квик не меняет — их нет в `files_modified`; случаи отказов прогона (`LENGTH_OUT_OF_RANGE`, `PAGE_SIZE_OUT_OF_BOUNDS`, `NOT_FOUND`, `FAILED_PRECONDITION`) зелёные |
| T-jhn-SC | Tampering | `npm --prefix nest-library ci` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; `package.json` и `package-lock.json` квик не меняет (`git diff --quiet` в `<verify>` задачи 2) |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm --prefix nest-library ci`, если нет `nest-library/node_modules`):
1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 84 files`, последняя `SMOKE PASSED 83/83`.
3. Проверки описания задачи по коду: `find nest-library/src -name '*.port-*.ts' -o -name '*.repository-*.ts'` пуст; `find nest-library/src -name '*.repository.ts'` — 4 файла, `-name '*.queries.ts'` — 5; `grep -rn "Mutation\|PortQuery\|RepositoryQuery\|PORT_MUTATION\|PORT_QUERY\|port-mutation\|port-query\|repository-mutation\|repository-query" nest-library/src nest-library/test` пуст; `grep -rn "private readonly" nest-library/src/modules --include=*.ts | grep -v "repositories/"` — 16 строк, среди них `bookRepository: BookRepository`, `bookQueries: BookQueries`, `loanRepository: LoanRepository`, `loanQueries: LoanQueries`, `loanBookQueries: LoanBookQueries` (8 строк).
4. Проверки описания по документам: `grep -rn "port-mutation\|port-query\|repository-mutation\|repository-query\|PortMutation\|PortQuery\|PORT_QUERY\|PORT_MUTATION\|двадцать семь\|двадцати семи" docs/architecture.md docs/wire-contract.md nest-library/README.md .claude/skills` пуст; `grep -c "IOrderQueries" docs/architecture.md` — не меньше 1; `grep -c "repository.ts" .claude/skills/symmetry/SKILL.md` — 1.
5. Пять коммитов области `quick-261016-jhn` в порядке: книги — переезд; книги — имена; выдачи — переезд; выдачи — имена; документы (4 пути). `git log --follow --name-only --format=` у каждого из девяти новых путей содержит прежний путь — проверки `<verify>` задач 1 и 2.
6. `d=$(git diff --name-only --no-renames 0f44461 HEAD -- nest-library docs .claude/skills CLAUDE.md) || exit 1; printf '%s\n' "$d" | wc -l` — 32 (23 из `files_modified` и 9 из `files_deleted`); `git diff --quiet 0f44461 HEAD -- nest-library/test/check-imports.ts docs/wire-contract.md nest-library/package.json nest-library/package-lock.json` — код 0.
7. `git diff --quiet 0f44461 HEAD -- .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md` — код 0 (ведомость не тронута). Программы проверки прежних квиков могут покраснеть — ожидаемо по описанию, не чинить.
</verification>

<success_criteria>
- Оба модуля называют порты и адаптеры хранилища одной формой по CQRS: порт записи `<m>.repository.ts` (`<M>Repository`), порт чтения `<m>.queries.ts` (`<M>Queries`), у выдач ещё `loan-book.queries.ts`, адаптеры `memory-<m>.repository.ts` и `memory-<m>.queries.ts` (`Memory<M>Repository`, `Memory<M>Queries`); методы прежние; слово port в коде только имя папки `application/ports/`.
- Поля зависимостей названы именем своего типа: `bookRepository`, `bookQueries`, `loanRepository`, `loanQueries`, `loanBookQueries`; всего 16 полей; параметры фабрик и `api/book.api.ts` прежние.
- Сборка — код 0; прогон `IMPORTS PASSED 84 files` и `SMOKE PASSED 83/83` после каждого коммита кода; в прогоне меняются только импорт, имя переменной подмены и токен подмены; `check-imports.ts` не тронут.
- История каждого из девяти переехавших файлов прослеживается `git log --follow` без понижения порога.
- `docs/architecture.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md`, `.claude/skills/symmetry/SKILL.md` описывают двадцать пять видов, две роли вида по слою, новые имена и причину (в CQRS два слова; mutation лишнее; образцы eshop); счёт 58, 84/86 прежний.
- `docs/wire-contract.md` (с §13), прочие файлы `docs/` и ведомость фазы 06 не тронуты.
- В SUMMARY записаны факт 6 (три места сверх описания: README:52, examples.md:9, architecture.md:188), факт 7 (синонимы «пишущий/читающий порт» оставлены, наблюдение для человека) и факт 11 (обоснование объёма: 23 пути в `files_modified` и 9 в `files_deleted` выше порога 15 файлов; одно решение человека для обоих модулей по правилу симметрии, правки механические, оценка 75 000 из 100 000, прецедент `261016-ffs` с 31 + 10 путями).
</success_criteria>

<output>
Create `.planning/quick/261016-jhn-imena-portov-i-adapterov-hranilischa-po-/261016-jhn-SUMMARY.md` when done
</output>
