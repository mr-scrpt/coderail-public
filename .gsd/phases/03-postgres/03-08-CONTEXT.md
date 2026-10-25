---
id: S08
milestone: M003
status: ready
---

# S08: Сценарий на одном снимке — Context

Решения 1–7 приняты в обсуждении 2026-10-24. Шаг вставлен пересмотром дорожной карты при планировании S05 по решению 8 обсуждения S05 («делай как будет эффективнее»); замысел — решение 7 обсуждения S05 («берём как у гугл»: каждый сценарий работает на одном снимке базы). В обсуждении S08 форма заметно поменялась против наброска из S05: секции `inspect` больше нет, вид сценария задаёт вход.

## Goal

Каждый сценарий (команда и чтение) идёт в одной транзакции: вход `Pipeline.command` / `Pipeline.query`, одна секция `transact`, где сначала читают и проверяют (`load`, `ensure`), а потом, только у команды, пишут (`write`); договор `Transaction` получает два метода, `read` и `write`, и memory с pglite исполняют оба; smoke на memory и pglite даёт те же ответы без Docker.

## Why this Slice

Сейчас проверки команды (`inspect`) идут до транзакции, а чтения транзакции не берут совсем. Отсюда ограничение (б) §2 `docs/architecture.md` (списание книги между проверкой и записью выдачи не ловится) и особенность памяти «чтение видит незафиксированную запись» (§3). S05 приносит Postgres с SERIALIZABLE и повтором при 40001/40P01: повтор осмыслен, только если проверки идут внутри того же блока и выполняются заново на свежем снимке, а чтению нужна своя транзакция только на чтение (REPEATABLE READ). Поэтому форма пайплайна и договор транзакции меняются до S05: адаптер Postgres сразу реализует `read` и `write`. S05 и S07 зависят от S08.

## Scope

### In Scope

- **Решение 1. Одна транзакция на сценарий, проверки внутри неё.** В сценарии ровно одна секция с транзакцией. Если нужны две транзакции — это два сценария, связанные событием (outbox в `after`). Оговорка D-04 «вторая транзакция добавляется без ломки» (GitLab `members/update_service.rb:22,43`) снимается записанным решением. Основание: Nomulus оборачивает весь поток одной транзакцией (`flows/FlowRunner.java:92-105`), проверки и запись в одной транзакции (`DomainRenewFlow.java:170,189`); eShop — одна транзакция на команду (`TransactionBehavior.cs`); Вернон, «Implementing Domain-Driven Design», гл. 10 — одна транзакция на сценарий, между ними согласованность через события.
- **Решение 2. Секции и шаги.**
  - Секции идут строго по порядку и не вкладываются: `accept` (первая, обязательна, в базу не ходит) → `transact` (обязательна, единственная секция с транзакцией) → `after` (только у команды, необязательна, после фиксации) → `map` (выход, обязателен) → `run`.
  - Шаги: `normalize` и `validate` — только в `accept` (ровно один `normalize`, затем ровно один `validate`; `validate` смотрит только на вход); `load` и `ensure` — в `transact`, в любом порядке и количестве, зовут порты чтения (свои и порт потребителя к соседу); `write` — только в `transact` команды и только после всех `load`/`ensure`, после первого `write` читать и проверять нельзя (держит тип); `effect` — только в `after`, отказать не может.
  - Шаг не открывает свой пайплайн. Вызов `run` внутри открытой транзакции присоединяется к ней (страховка договора).
- **Решения 4–5. Вход с видом сценария, одна секция `transact`, договор `read`/`write`.**
  - Вход `Pipeline.query<Ctx>()` и `Pipeline.command<Ctx>()` вместо `Pipeline.start()`; секции `inspect` больше нет. Транзакция передаётся аргументом секции: `.transact(this.transaction, (p) => …)` и в чтении, и в команде — где начинается транзакция, видно в коде.
  - `query`: внутри `transact` только `load` и `ensure`; секции `after` нет; тип не даёт написать `write` и `after`.
  - `command`: `load`/`ensure`, затем один или несколько `write`; `after` необязательна; без `transact` до `map` не дойти — правило «у команды `transact` есть всегда» переходит из спеки вида в тип.
  - Договор `Transaction` в `@packages/core` (`transaction.ts`): два метода, `read(work)` и `write(work)`; `transact` в `query` зовёт `read`, в `command` — `write`. `read` внутри открытой `write` присоединяется к ней; `write` внутри `read` — ошибка программы (исключение), а не тихое присоединение.
  - Смысл вида: `query` данных не меняет (повтор клиентом безопасен всегда), `command` меняет (повтор — только с `Idempotency-Key`, S06). По виду адаптер выбирает транзакцию; на Postgres (S05) `read` — REPEATABLE READ, только чтение, без повтора; `write` — SERIALIZABLE с повтором до 6 попыток и `ABORTED` в конце. Образец: Nomulus — вид `TransactionalFlow` (`flows/TransactionalFlow.java:23`) и транзакция чтения с иной изоляцией `replicaTm().transact(TRANSACTION_REPEATABLE_READ, …)` (`CheckApiAction.java:112`); eShop — команды через конвейер с транзакцией, чтения отдельными `OrderQueries`.
  - Отвергнуто: «транзакция открывается раньше `transact` сама» (неявно), вид по наличию `transact` после `inspect` (неявно), `inspect` с транзакцией чтения рядом с `transact` (два места про транзакцию путают), флаг `run(work, { readOnly })` (флаг можно забыть, ветвление в адаптере), два токена `TRANSACTION`/`READ_TRANSACTION` (реплики нет, YAGNI; при нужде `read` адаптера уйдёт в реплику поверх этой формы).
- **Решение 3. Условия записи (guards) остаются.** `active`, `activeWithDueAt`, `available` и прочие условия в `*.record.ts` memory и pglite не трогаются: это страховка, не зависящая от уровня изоляции. Ответы клиенту, smoke и contract-тесты (`loan.repository.test.ts:71`, `LOAN_CHANGED_CONCURRENTLY`) не меняются.
- **Решение 6. Чтение в памяти встаёт в общую очередь с записями.** `MemoryTransaction.read` идёт через ту же очередь, что `write`, без отката; чтение видит только зафиксированное. Пометка «чтение видит незафиксированную запись» уходит из §3. У pglite одно соединение; `read` открывает транзакцию с пометкой «только чтение».
- **Правка кода.**
  - `bookhub/packages/core/src/pipeline.ts` — два входа, одна секция `transact` с шагами `load`/`ensure`/`write`, типы состояний по решениям 2 и 4–5.
  - `bookhub/packages/core/src/transaction.ts` — договор `read`/`write`.
  - `bookhub/packages/persistence/memory/src/memory-transaction.ts` — `read` и `write` в одной очереди, присоединение `read` к `write`, исключение на `write` внутри `read`.
  - `bookhub/packages/persistence/pglite/src/pglite-transaction.ts` — `read` в транзакции только на чтение, `write` как сейчас.
  - Все 11 обработчиков `bookhub/apps/library/src/modules/{book,loan}/application/{commands,queries}/*.{command,query}-handler.ts`: вход `command`/`query`; у команд `withdraw-book`, `create-loan`, `renew-loan`, `return-loan` шаги из `inspect` переезжают в `transact`; обработчики чтения получают `TRANSACTION` через конструктор.
  - Unit-тесты обработчиков: подставная транзакция с методами `read` и `write`.
- **Решение 7. Доказательства.**
  - Ядро, `bookhub/packages/core/test/unit/pipeline.test.ts`: `transact` в `query` зовёт `read`, в `command` — `write`, других транзакций сценарий не открывает; `load` и `ensure` выполняются внутри транзакции (подставная транзакция записывает порядок вызовов); если транзакция выполняет блок второй раз, `load`, `ensure` и `write` идут заново; правила типа через `@ts-expect-error` (проверка типов Vitest уже включена): в `query` нет `write` и `after`, в `command` после `write` нет `load`/`ensure`, `command` без `transact` не доходит до `map`.
  - Память: `read` и `write` в одной очереди; чтение не видит незафиксированную запись соседнего блока; `read` внутри `write` присоединяется; `write` внутри `read` бросает исключение.
  - PGlite: `read` открывает транзакцию только на чтение, попытку записи в ней база отвергает.
  - Smoke на memory и pglite — те же 125 случаев с теми же ответами; contract-тесты без изменений; `nx run-many -t build lint test` зелёный без Docker.
  - Отдельного теста на гонку «списание между проверкой и выдачей» нет: на памяти он зависел бы от порядка запросов; сторону базы покажет тест повтора при 40001 в S05.
- **Документы** (без них проверки ссылок и описание разойдутся с кодом):
  - `docs/architecture.md` §4 — два входа вместо `Pipeline.start()` (D-02), секции `inspect` нет (D-03), одна транзакция на сценарий (D-04), две зоны вместо трёх (D-07: транзакция — чтения, проверки, записи; `after` — эффекты), договор `read`/`write`; §3 — чтение памяти в очереди; §2 — ограничение (б) закрыто; §6 — виды обработчиков команды и чтения.
  - `bookhub/apps/library/README.md`, `docs/idempotency.md`, `.claude/skills/symmetry/examples.md` — упоминания `inspect` и `Pipeline.start()` под новую форму; спека вида обработчика, если она описывает секции.
  - Изменения D-02, D-03, D-04 и D-07 записываются отдельными решениями при планировании (`gsd_decision_save`).

### Out of Scope

- Адаптер транзакции Postgres, повтор 40001/40P01, механизм `retry` в ядре — S05.
- Снятие или ослабление условий записи (решение 3) — отвергнуто.
- Реплика базы для чтения, второй токен транзакции — отвергнуто (YAGNI).
- Вторая транзакция в одном сценарии — отвергнуто (решение 1).
- Тест гонки на памяти — отвергнут (решение 7).
- Ключ операции (`Idempotency-Key`) — S06.
- Docker и Postgres — S08 проверяется без Docker.

## Constraints

- Набор случаев smoke и ответы не меняются (125 случаев на memory и pglite).
- Симметрия (`.claude/skills/symmetry/SKILL.md`): все 11 обработчиков одной формы по виду; адаптеры memory и pglite реализуют `read`/`write` одинаково по договору; изменение формы — одним записанным решением везде.
- Пакеты — фундамент без знания продукта (решение милстоуна 11): договор и пайплайн в ядре без технологий.
- Внутри `transact` только работа с базой: блок может выполниться заново (повтор S05), ожиданий внешнего мира в нём нет (GitLab `doc/development/database/transaction_guidelines.md:95-106`).
- Классы состояний пайплайна не экспортируются: собрать цепочку в обход входа нельзя (решение 2026-10-18 по IN-02 в силе).
- Задачи с двоеточием запускать как `nx run-many -t test:pglite -p @apps/library` или `nx run @apps/library:"test:pglite"`.
- Скептик (память проекта): решения сверять с референсами (Nomulus, eShop, GitLab), признанными книгами; не StackOverflow.

## Integration Points

### Consumes

- `bookhub/packages/core/src/pipeline.ts`, `bookhub/packages/core/src/transaction.ts` — текущие пайплайн и договор, правятся.
- `bookhub/packages/persistence/memory/src/memory-transaction.ts`, `bookhub/packages/persistence/pglite/src/pglite-transaction.ts` — адаптеры транзакции.
- Обработчики book и loan (`application/commands/*.command-handler.ts`, `application/queries/*.query-handler.ts`) и их unit-тесты.
- `docs/architecture.md` §2, §3, §4, §6; `bookhub/apps/library/README.md`; `docs/idempotency.md`; `.claude/skills/symmetry/examples.md`.

### Produces

- Пайплайн с входами `Pipeline.command` / `Pipeline.query` и одной секцией `transact`.
- Договор `Transaction { read; write }` — адаптер Postgres в S05 реализует его (`read` REPEATABLE READ только чтение, `write` SERIALIZABLE с повтором).
- Записанные решения, меняющие D-02, D-03, D-04, D-07.
- Проверки ядра, memory и pglite по решению 7.

## Open Questions

- План S05 уже записан под прежний набросок (транзакция команды охватывает `inspect`, у чтения отдельная транзакция) — после S08 сверить задачи S05 (транзакция Postgres, обвязка) с договором `read`/`write` и при расхождении поправить план S05 (replan) до его выполнения.
- Как pglite открывает транзакцию только на чтение — сейчас думаю: опция `accessMode: "read only"` у `transaction` drizzle-orm для pg-диалекта; сверить с типами `drizzle-orm` 1.0.0-rc.5 при планировании.
- Имя внутреннего типа секции и шагов в `pipeline.ts` (общий построитель `transact` для двух входов или два набора классов) — решается в плане по критерию «тип держит правила решения 2 и 4–5».
- Шаги `load`/`ensure` в `transact` чтения, где проверок нет (`get-book`, `list-books`), — секция из одного `load`; отдельной формы не вводить.
<!-- gsd:state-version=607:1 -->
