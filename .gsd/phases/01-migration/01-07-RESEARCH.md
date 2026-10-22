# Phase 7: Транзакции, идемпотентность и расширение эталона - Research

**Researched:** 2026-10-19
**Domain:** NestJS 11 + TypeScript 5.9 strict: пайплайн сценария секциями (`accept` / `inspect` / `transact` / `after`), договор транзакции в ядре и честный адаптер в памяти (снимок, очередь, присоединение через `AsyncLocalStorage`), объявленные ограничения и условия записи в `*.record.ts`, `id` от клиента, команды-переходы и маршруты-действия Google AIP-136, журналы событий
**Confidence:** HIGH. Почти всё ниже получено запуском кода на версиях проекта (Node 26.8.2, Nest 11.2.7, express 5.2.1, path-to-regexp 8.4.2, zod 4.6.6, TypeScript 5.9.3) в черновой папке сессии и чтением исходников проекта и референсов. В репозиторий ничего не писалось; сборка шла в черновую папку (`tsc --outDir <scratchpad>/nl-dist`), исходный прогон: `IMPORTS PASSED 92 files`, `SMOKE PASSED 85/85`.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

Всё, что ниже не упомянуто, решено `docs/architecture.md`, `docs/wire-contract.md` и решениями фаз 4–6 (`06-CONTEXT.md` D-01…D-18 остаются в силе, в том числе D-01: «книга уже выдана» → `FAILED_PRECONDITION`, причина `BOOK_ALREADY_LOANED`). Каждое решение ниже принято человеком в обсуждении 2026-10-19 после исследования референсов.

### Пайплайн секциями

- **D-01: Цепочка сценария делится на секции-блоки, у каждой свой набор слов.** Форма:
  ```ts
  return Pipeline.start<ReturnLoanContext>()
    .accept((p) => p
      .normalize((ctx) => this.normalizeCommand(ctx))
      .validate((ctx) => checkSchema(ReturnLoanCommandSchema, ctx.command, LOAN_INVALID_INPUT)))
    .inspect((p) => p
      .load((ctx) => this.takeLoan(ctx))
      .ensure((ctx) => this.ensureActive(ctx)))
    .transact(this.transaction, (p) => p
      .write((ctx) => this.markReturned(ctx))
      .write((ctx) => this.addEvent(ctx)))
    .after((p) => p
      .effect((ctx) => this.notifyMember(ctx)))
    .map((ctx) => this.toOutcome(ctx))
    .run({ command });
  ```
  Секции и роли: `accept` — вход: `normalize` (контекст → контекст, отказать не может), `validate` (вход по схеме, `Result<void>`); `inspect` — проверки и загрузка: `load` (читает, кладёт в контекст, `AppResult<Next>`), `ensure` (проверяет, контекст не меняет, `AppResult<void>`); `transact(порт, блок)` — транзакция: внутри только `write` (пишет, кладёт в контекст, `AppResult<Next>`), закрывающая скобка блока — фиксация; `after` — после фиксации: `effect` (контекст не меняет, **отказать не может по типу**, `Promise<void>`); выход — `map`, `run`. Сценарии чтения — те же слова без `transact`: `accept → inspect(load) → map → run`. Сегодняшнее слово `step` исчезает: становится `load`/`ensure`. Образцы: eshop ставит транзакцию стадией цепочки обработки команды сразу после проверки входа — `LoggingBehavior → ValidatorBehavior → TransactionBehavior → обработчик` (`eshop/src/Ordering.API/Extensions/Extensions.cs:39-41`); GitLab — транзакция блоком `transaction do … end` с откатом по значению ответа (`raise ActiveRecord::Rollback if response.error?`, 17 сервисов, например `gitlab/app/services/authn/personal_access_tokens/create_granular_service.rb:21-35`). Транзакция ролью внутри цепочки шагов ни у кого из референсов не встречается — это своё решение, основание: порядок стадий eshop и то, что цепочка у нас отвечает за порядок. — **Reversibility:** costly — слово в каждом сценарии обоих модулей и в спеках видов `*.command-handler.ts` / `*.query-handler.ts`.
- **D-02: Что держит тип, что держит спека.** Тип: порядок секций (назад нельзя); `write` существует только внутри блока `transact`; `effect` не умеет вернуть ошибку; `accept` и выход обязательны; `inspect`, `transact`, `after` — не больше одной и необязательны (у `create-book` нет `inspect`, у чтений нет `transact`); классы состояний из `pipeline.ts` не экспортируются (решение 2026-10-18 по IN-02 остаётся). Спека вида: у команды `transact` есть всегда, даже на одну запись (eshop оборачивает каждую команду); `load`/`ensure` зовут только порты чтения (свои и порт потребителя к соседу); `write` — только порты записи своей базы; в `after` только то, что не может отказать, всё ненадёжное идёт через событие из `transact` (outbox).
- **D-03: Имена `accept` и `inspect`** — самая точная пара: секция входа заканчивается тем, что вход принят или отвергнут; «осмотр» верен и для `ensure(bookFree)` в команде, и для `load(listLoans)` в чтении (слово `check` для чтений врало бы). Проверено: метод `inspect` на Node 26 печать объектов не перехватывает (`util.inspect` старый обычай не использует).
- **D-04: Чего сознательно нет, добавляется без ломки:** вторая транзакция в одном сценарии (GitLab `app/services/members/update_service.rb:23,43`) — разрешить `transact` после `after`; явный `.commit()` — закрывающая скобка блока его заменяет, место есть; чтение с блокировкой внутри транзакции (Nomulus) — не нужно, пока гарантия в записи; секция сборки сущности до записи — сейчас собирается внутри `write`.

### Транзакция

- **D-05: Договор транзакции живёт в ядре рядом с пайплайном** (`shared/kernel/`, как `Result` и `Page`): «выполни блок записей; при `err` откати и верни `err`; при столкновении повтори только блок `transact`, ограниченно; после попыток верни „прервано“ (`ABORTED`, 409); вложенный `transact` присоединяется к открытой транзакции, а не открывает вторую». Порт несёт свой токен; обработчик получает его через конструктор (`transaction: Transaction`), технология привязывает в модуле технологии (`MemoryPersistenceModule`). Это общая машинерия, не порт модуля. `ABORTED` получает первое употребление ровно по `code.proto`: «клиент должен повторить на более высоком уровне… перезапустить чтение-изменение-запись». Образцы: Nomulus `FlowRunner.java:100-105` (`jpaTransactionManager.transact(…)` вокруг всего потока), `JpaTransactionManagerImpl.java:90,204-209` (6 попыток, вложенная не повторяется), `FlowRunner.java:92-96` (уже в транзакции → присоединиться); eshop `TransactionBehavior.cs:27-30` (`HasActiveTransaction → next()`). — **Reversibility:** costly — сигнатура `transact`, модули, спеки.
- **D-06: Адаптер транзакции в памяти честный: снимок + очередь + присоединение.** Перед блоком — снимок таблиц `MemoryStore`, при `err` — возврат снимка; транзакции идут по одной (очередь): та же гарантия, что строгая изоляция базы «как будто по очереди», столкновений и повторов на памяти не бывает; вложенный блок присоединяется (иначе очередь дала бы взаимную блокировку). Правило «внутри `transact` нет ожиданий внешнего мира» делает очередь безопасной. Снимок без очереди ломается в день, когда внутри транзакции появится настоящее ожидание (диск, сеть), и переделывать пришлось бы только этот адаптер — выше ничего. Файл — рядом с `MemoryStore` в `shared/infrastructure/persistence/memory/`.
- **D-07: Три зоны и правила для базы и соседних служб.** Чтения — до транзакции (`inspect`: своя база и сосед через порт потребителя); записи — внутри (`transact`: только порты записи своей базы, никаких ожиданий внешнего мира — GitLab `doc/development/database/transaction_guidelines.md:95-106`: «в идеале транзакция содержит только обращения к базе; не слать письма, не звать HTTP, не трогать файлы»); эффекты — после фиксации (`after`: письмо, сосед, очередь — eshop публикует события после commit, `TransactionBehavior.cs:52`; GitLab `run_after_commit`, `app/models/concerns/after_commit_queue.rb:11`, 39 сервисов); надёжно — запись события в `transact` и отправка в `after` (outbox: eshop `OrderingIntegrationEventService.cs:40` `SaveEventAsync(evt, GetCurrentTransaction())`). Гарантию состояния держит сама запись (условная запись, ключ — D-09…D-11), поэтому транзакция короткая и изоляция — настройка адаптера базы, гарантии от неё не зависят. Повторяются только сбои базы (Nomulus `JpaRetries.java:27-36`: `40001` serialization_failure, `40P01` deadlock, `55006`, `55P03`, `OptimisticLockException`); нарушение ключа не повторяется — это ответ клиенту; обрыв соединения → `UNAVAILABLE` (503). Соединение транзакции адаптеры берут из асинхронного контекста (`AsyncLocalStorage`; eshop — общий `DbContext` на запрос, Nomulus — `ThreadLocal<TransactionInfo>`, `JpaTransactionManagerImpl.java:111`), параметра у методов портов нет. Распределённых транзакций нет ни у кого из референсов, и у нас не будет.

### Гарантии в записи

- **D-08: «Проверил → записал» (находка IN-03): проверка остаётся, гарантия — в записи.** Шаг `ensure(bookFree)` остаётся в `inspect` ради понятной ошибки; гарантию «одна активная выдача на книгу» держит сама запись: `add` адаптера отказывает второй активной выдаче. Так делают все три главных референса: GitLab — `validates … uniqueness` плюс уникальный индекс плюс `rescue ActiveRecord::RecordNotUnique` (`doc/development/sql.md:627-637`: «найти-потом-создать не атомарно, транзакция не спасает»; `app/models/application_record.rb:90-103`); Nomulus — `verifyResourceDoesNotExist` (`DomainCreateFlow.java:263`) плюс частичный уникальный индекс `domain_no_duplicate_active … WHERE deletion_time = END_OF_TIME` (`db/src/main/resources/sql/schema/nomulus.golden.sql:1841`); eshop — `FindAsync` плюс `HasIndex(…).IsUnique()` (`BuyerEntityTypeConfiguration.cs:18-19`). Код ошибки — тот же, что у проверки: `FAILED_PRECONDITION` (400), причина `BOOK_ALREADY_LOANED`; не `ALREADY_EXISTS` (оно про сущность, которую создают, а у выдачи свой `id`), не `ABORTED` (повтор упрётся в то же). Клиент видит одинаковый ответ, как бы ни легли запросы. Отвергнуто: только ключ без проверки (GitLab `lfs/lock_file_service.rb:10-12`) — теряется шаг-предусловие; блокировка в транзакции — пришлось бы блокировать строку книги, а она чужого модуля (§2); версия записи — не для вставки. — **Reversibility:** costly — сигнатуры портов записи обоих модулей.
- **D-09: Порт записи начинает отказывать: `add(entity): Promise<Result<Entity>>`** в обоих модулях (одна форма); у книг отказ — на занятый `id` (`ALREADY_EXISTS`, становится настоящим с D-12). Прецедент «адаптер отдаёт ошибку-значение» уже есть: `listLoans(): Promise<Result<Page<…>>>` и `memory-read.ts`.
- **D-10: Гарантии объявляются, а не кодируются.** `*.record.ts` — место объявлений адаптера о своей таблице: имя таблицы, форма записи, **ограничения** (`{ name: { key: запись → ключ | null, violation: запись → AppError } }`) и **условия записи** (`{ name: { when: запись → boolean, otherwise: запись → AppError } }`). Адаптер руками ничего не проверяет и не ветвится: `insert(record)` → `ok` или объявленная ошибка; `update(id, patch, guard)` → `ok` или объявленная ошибка («обнови, если ещё активна»). Технология исполняет объявления: память — сама (`MemoryStore.table(name, declarations)`, `insert`/`update` возвращают `Result`, ничего не бросают); Postgres — индекс с тем же именем и `UPDATE … WHERE`, нарушение по имени из ошибки драйвера → объявленная `violation`; неизвестное имя → `INTERNAL` (500), обрыв → `UNAVAILABLE` (503). Это не «общий слой хранилища» (§3): технология исполняет ключ так же, как Postgres исполняет `CREATE UNIQUE INDEX`, а форму записи и условие объявляет адаптер; условия строятся каждым адаптером. Образцы: GitLab — 39 мест `rescue RecordNotUnique`, ни одно не сравнивает имена (единственное сравнение текста, `lib/gitlab/ci/pipeline/chain/create.rb:68`, — антипример); Spring Data — перевод ошибок на прокси каждого репозитория (`PersistenceExceptionTranslationRepositoryProxyPostProcessor.java:25-31`), в коде репозитория перевода нет; Kubernetes — закрытый набор причин (`client-go/example_test.go:129-131`); Nomulus и eshop нарушение индекса не переводят (последний рубеж). Пример объявления:
  ```ts
  export const MEMORY_LOAN_CONSTRAINTS = {
    loans_pkey: { key: (r) => r.id, violation: (r) => AppErrors.alreadyExists(`loan ${r.id} already exists`, { reason: LOAN_ERROR_REASONS.LOAN_ALREADY_EXISTS, domain: LOAN_ERROR_DOMAIN }) },
    loans_one_active_per_book: { key: (r) => (r.status === "ACTIVE" ? r.bookId : null), violation: (r) => AppErrors.failedPrecondition(`book ${r.bookId} is already loaned`, { reason: LOAN_ERROR_REASONS.BOOK_ALREADY_LOANED, domain: LOAN_ERROR_DOMAIN }) },
  } as const;
  export const MEMORY_LOAN_GUARDS = {
    active: { when: (r) => r.status === "ACTIVE", otherwise: (r) => AppErrors.failedPrecondition(`loan ${r.id} is already returned`, { reason: LOAN_ERROR_REASONS.LOAN_ALREADY_RETURNED, domain: LOAN_ERROR_DOMAIN }) },
  } as const;
  ```
  — **Reversibility:** costly — форма вида `*.record.ts` и `MemoryStore`.
- **D-11: `throw` — в одном файле на приложение, `catch` — в одном файле на технологию.** Реплаер превращает значение в исключение на выходе в HTTP (контракт §9); зеркально технология превращает исключение чужого драйвера в значение на входе — единственный `catch` технологии в одном файле рядом с ней (например `pgRun(work, translate)` в `shared/infrastructure/persistence/postgres/`); сценарии и адаптеры не знают ни `try/catch`, ни `throw`. Память не бросает — `catch` в проекте пока не появляется; правило записывается в контракт сейчас, чтобы адаптер базы родился по нему. Образцы: GitLab `rescue ActiveRecord::RecordNotUnique → ServiceResponse.error` (`app/services/ci/job_token_scope/add_project_service.rb:19-20`); Spring — перевод на прокси.
- **Раскладка ответственностей по слоям (итог D-08…D-11):**

  | Слой | Делает | Не делает |
  |---|---|---|
  | сущность `*.entity.ts` | форма и что значит «активна» (статус) | — |
  | сценарий, `inspect` → `ensure` | понятную проверку через порт чтения (`existsBy…`) | не гарантирует |
  | сценарий, `transact` → `write` | зовёт порт записи, разворачивает `Result` | не переводит ошибок |
  | порт записи `*.repository.ts` | узкий договор, возвращает `Result` | не знает хранилища |
  | запись `*.record.ts` | таблица, форма записи, объявления ограничений и условий | — |
  | адаптер `memory-*.repository.ts` | сущность ↔ запись, вызов технологии | не проверяет руками, не ветвится |
  | технология `shared/infrastructure/persistence/<tech>/` | исполняет объявления, единственный `catch`, транзакция, повтор, `UNAVAILABLE`/`INTERNAL`/`ABORTED` | не знает сущностей и причин модулей |

### Идемпотентность

- **D-12: Без таблицы ключей запросов. Создание: `id` новой сущности присылает клиент** — один `randomUUID()` на новую сущность, повтор того же создания идёт с тем же `id`. Так Nomulus (имя домена/хоста от клиента, повтор → `OBJECT_EXISTS`, `ResourceFlowUtils.java:129-132`; `clTRID` только пишется в историю и на повтор не проверяется — `Trid.java:41-44`, `HistoryEntry.java:151-157`), Kubernetes (создание по имени → 409 `AlreadyExists`), Google (`{resource}_id` при создании), GitLab (ключа на входе нет; `Idempotency-Key` он лишь отправляет в вебхуках, `web_hook_service.rb:234`; повтор ловит уникальность — `safe_find_or_create_by`). Форма: `create-*.dto-request.ts` получает поле `id` (`@IsString() @IsNotEmpty()` — край проверяет только форму); команда остаётся `.pick` из сущности (`LoanSchema.pick({ id, bookId, memberId })`); маппер перекладывает; `normalize` — `normalizeUuid` (уже есть у `loanNormalizer.id`), `validate` — `z.uuid()`; `randomUUID()` из `create-*` уходит; повтор упирается в объявленное ограничение `<table>_pkey` → `ALREADY_EXISTS` (409), причины `LOAN_ALREADY_EXISTS` / `BOOK_ALREADY_EXISTS`; клиент делает `GET /loans/{id}`. Внутренние сущности (записи журналов) получают `id` от сервера. Отвергнуто: eshop `x-requestid` + таблица `requests` (хранит только факт, на повтор отвечает `true` без тела — `CreateOrderCommandHandler.cs:67-69`; ошибка внутренней команды проглатывается, ключ остаётся — `IdentifiedCommandHandler.cs:48-49,99-101`); AIP-155 `request_id` (поле обязано быть необязательным, ломает «команда — `.pick`»); IETF `Idempotency-Key` (черновик просрочен, нужны хранение ответа, отпечаток тела и 422 вне наших девяти кодов). Берётся только если «повтор обязан вернуть ровно тот же ответ» станет требованием. — **Reversibility:** costly — контракт провода: тело создания требует `id`; решение человека, повторно не гейтить.
- **D-13: Изменение состояния — защита в самой записи, повтор — ошибка.** Возврат: `update(loanId, { status: "RETURNED" }, GUARDS.active)`; повтор → `FAILED_PRECONDITION` (400), причина `LOAN_ALREADY_RETURNED` — по стандарту Google AIP-216 (недопустимый переход → `FAILED_PRECONDITION`) и Nomulus (`DomainDeleteFlow.java:308`); согласуется с D-01 фазы 6. GitLab (`issues/close_service.rb:29`, тихий возврат задачи как есть) — выбор под интерфейс; eshop `SetCancelledStatus` (`Order.cs:142-152`) при повторе заново выпускает событие `OrderCancelled` — не идемпотентность. Тихий успех потребовал бы ветвления «пропустить запись», чего секции не умеют.
- **D-14: Статус перечислением — источник истины; пустых строк и заглушек нет.** `LoanSchema.status: z.enum(["ACTIVE", "RETURNED"])`, `BookSchema.status: z.enum(["AVAILABLE", "WITHDRAWN"])`. Ограничения и условия читаются по статусу (`key: status === "ACTIVE" ? bookId : null`, `when: status === "ACTIVE"`); на Postgres — `CREATE UNIQUE INDEX … WHERE status = 'ACTIVE'` (форма GitLab `add_concurrent_index … where: 'state = 2'`, `doc/development/database/migrations_for_multiple_databases.md:64`). Образцы: eshop `OrderStatus` (`Order.cs:18`), GitLab `state_machine :state_id` (`app/models/issue.rb:346`), AIP-216. Отвергнуто: `returnedAt: ""` (подмена понятия), именованная заглушка `END_INSTANT` Nomulus (`EppResource.java:118,333` — тот же приём, только названный), nullable (у нас необязательных значений нет). Момент события — факт журнала, не поле сущности (D-19).
- **D-15: Продление — вторая форма защиты: «если текущее значение совпало».** Команда `{ id, currentDueAt }`; `inspect`: `ensure(active)` → `LOAN_ALREADY_RETURNED`, `ensure(dueAt совпадает)` → `LOAN_DUE_DATE_MISMATCH` (оба `FAILED_PRECONDITION`, точные причины); `write`: `update(id, { dueAt: новый }, GUARDS.activeWithDueAt(currentDueAt))` — при несовпадении на записи (гонка) → `ABORTED` (409): «перечитай и повтори», по AIP-154 (несовпадение etag → `ABORTED`); Nomulus называет это «проверкой идемпотентности» (`DomainRenewFlow.java:331-335`, `IncorrectCurrentExpirationDateException`). Новый срок = `dueAt + LOAN_PERIOD`.

### Сущности и маршруты

- **D-16: Набор D целиком одной фазой.** Модуль `loan`: `id` от клиента; `status`; срок `dueAt` (всегда есть: `issuedAt + LOAN_PERIOD`); команды `return-loan`, `renew-loan`; журнал `LoanEvent { id, loanId, kind: "ISSUED" | "RETURNED" | "RENEWED", occurredAt }`, пишется в том же блоке `transact`, что и запись выдачи (настоящая запись в две таблицы); чтение `GET /loans/{id}/events`. Модуль `book`: `id` от клиента; `status`; команда `withdraw-book`; журнал `BookEvent { id, bookId, kind: "CREATED" | "WITHDRAWN", occurredAt }`; чтение `GET /books/{id}/events`; выдача списанной книги отказывает (`FAILED_PRECONDITION`, причина в наборе `loan`), вопрос соседу через `BookApi` меняется с «есть ли» на «есть и доступна» (имя метода — на исполнение; `app.module.ts` связывает как сегодня). Запретить списание выданной книги нельзя без обратной связи книг с выдачами (кольцо) — записать как ограничение в `architecture.md`, не обходить. Отмена не берётся. Счёт экземпляров новых форм: блок `transact` с двумя записями — 4 (выдача, возврат, продление, списание); запись с условием — 3; «если текущее значение совпало» — 1; команда-переход и маршрут-действие — 3; действие с телом — 1 (продление); журнал — 2; объявленные ограничения — 3 (`books_pkey`, `loans_pkey`, `loans_one_active_per_book`); `id` от клиента — 2. Образцы: Nomulus — по потоку на действие (`DomainCreateFlow`, `DomainRenewFlow`, `DomainDeleteFlow`, …), история пишется вместе с доменом (`DomainCreateFlow.java:441`, `DomainRenewFlow.java:254-256`); eshop — `CancelOrderCommand`/`ShipOrderCommand` и `OrderStatus`; GitLab — `resource_state_events` читаются отдельным маршрутом (`lib/api/resource_state_events.rb:37`). — **Reversibility:** reversible — объём фазы.
- **D-17: Период выдачи — константа модуля.** `LOAN_PERIOD` в `modules/loan/application/constants/loan.constant-tuning.ts`; каталог видов §6 меняется: `*.constant-tuning.ts` разрешён модулям (сейчас сказано «у модулей этого вида нет»). Значение и единица — на исполнение.
- **D-18: Форма маршрутов действий — особый метод Google AIP-136:** `POST /loans/{id}:return`, `POST /loans/{id}:renew`, `POST /books/{id}:withdraw`; дочерние коллекции — через слеш: `GET /loans/{id}/events`. Два разделителя — грамматика: слеш «внутрь» (ресурс, дочерняя коллекция), двоеточие «действие над тем, что слева»; спека вида проверяет «действие — через двоеточие». В `*.constant-routes.ts` путь действия с экранированием: `return: ":id\\:return"`, `events: ":id/events"`. Проверено на express 5 / Nest 11 проекта: четыре пути рядом (`/loans/{id}`, `/loans/{id}/events`, `/loans/{id}:return`, `/loans/{id}:renew` с телом) разбираются маршрутизатором сами, `id` чистый, разбора строк в коде нет; RFC 3986 разрешает `:` в сегменте пути. Отвергнуто: подресурс `/loans/:id/return` (GitLab `…/approve`, Kubernetes `…/eviction`) — вне взятого стандарта, действие неотличимо от дочерней коллекции; eshop `PUT /orders/cancel` с номером в теле — действие без адреса ресурса. — **Reversibility:** costly — пути контракта провода.
- **D-19: Журнал пишется в том же `transact`, что и сущность, и читается.** Запись: порт записи журнала только `add`; `id` записи журнала рождает сервер; виды — те же (`*.entity.ts`, `*.repository.ts`, `*.record.ts`, `*.mapper-persistence.ts`), новых видов нет. Чтение: по форме «дать список» (порт чтения, запрос чтения со страницей, проекция `*.view.ts`, маппер ответа) — та же форма, что у списков книг и выдач. Момент возврата/продления/списания — `occurredAt` записи журнала.
- **D-20: Симметрия — по определению человека:** одинаковые вещи сделаны одинаково (команда-переход, условие записи, журнал, маршрут-действие имеют одну форму в обоих модулях); отсутствие вещи там, где она не нужна, — не нарушение (у книги нет «если текущее значение совпало», у выдачи нет «доступна»).

### Документы и порядок работ

- **D-21: Первое задание — поправить оба документа контракта под решения выше, до кода** (как D-17 фазы 6). `docs/architecture.md`: §4 — порт записи возвращает `Result`, загрузка под команду и условная запись, `existsBy…` — предусловие, не гарантия (находка IN-03); §3/§6 — `*.record.ts` как место объявлений (ограничения, условия), `MemoryStore` исполняет объявления, технология — единственный `catch`; §6 «Правила» — секции пайплайна и их слова, транзакция в ядре, три зоны, раскладка ответственностей по слоям, статус перечислением, `id` от клиента, грамматика маршрутов (слеш/двоеточие), `*.constant-tuning.ts` у модулей; §2 — вопрос соседу «есть и доступна», ограничение про списание выданной книги; §8 — снять «транзакции не входят». `docs/wire-contract.md`: §9 — правило «`throw` в одном файле на приложение, `catch` в одном на технологию»; §11 — строки «перевод ошибки хранилища» и «транзакция» становятся «да», `ABORTED` — первое употребление (повтор исчерпан, несовпадение текущего значения), AIP-136 маршруты действий, AIP-216 переходы, `id` в теле создания, отвергнутые ключи запросов (eshop, AIP-155, IETF) — с причинами; §2 — `ALREADY_EXISTS` получает употребление. `nest-library/README.md` — последним заданием, по готовому коду.
- **D-22: Порядок работ.** Документы → машинерия (`pipeline.ts` секциями; договор транзакции в `shared/kernel`; адаптер в памяти со снимком, очередью, присоединением; `MemoryStore` с объявлениями ограничений и условий, `insert`/`update` → `Result`) → модуль `loan` сквозным срезом (`id` от клиента, `status`, `dueAt`, `LOAN_PERIOD`, возврат, продление, журнал с чтением, маршруты `:return`/`:renew`/`/events`, причины) → модуль `book` по проверенной форме (`id`, `status`, списание, журнал с чтением, `BookApi` «есть и доступна», отказ выдачи списанной) → прогон → README. Число планов — на планирование; каждый запуск исполнителя стоит ≈ 58K токенов контекста, дробить мельче дороже, чем писать целиком.

### Claude's Discretion

- Точные имена: договор транзакции и его токен (`Transaction` / `TRANSACTION` или иное), классы состояний секций в `pipeline.ts`, помощник технологии с единственным `catch` (`pgRun`), метод технологии для объявлений (`table(name, declarations)`), имена ограничений и условий, виды событий журналов, метод `BookApi` «есть и доступна» (с учётом правила `existsBy<Поле>` для проверок наличия), методы портов журналов и чтения журналов, причина отказа выдачи списанной книги (`BOOK_WITHDRAWN` или иная), `LOAN_DUE_DATE_MISMATCH`.
- `LOAN_PERIOD`: значение и единица; способ вычисления `dueAt` (ISO-строки дат, как `issuedAt`).
- Порядок `ensure` в `inspect` каждой команды (например, у создания выдачи: книга есть и доступна → книга свободна).
- Форма запроса чтения журнала (фильтр по `loanId`/`bookId` из пути, страница по общей форме) и проекция.
- Набор случаев прогона. Обязательно покрыть: повтор создания с тем же `id` → 409 `*_ALREADY_EXISTS`; новая выдача занятой книги с новым `id` → 400 `BOOK_ALREADY_LOANED`; возврат → 200 со статусом `RETURNED`; повтор возврата → 400 `LOAN_ALREADY_RETURNED`; продление с верным `currentDueAt` → 200 с новым `dueAt`; продление с устаревшим `currentDueAt` → 400 `LOAN_DUE_DATE_MISMATCH`; продление возвращённой → 400; списание → 200; повтор списания → 400 `BOOK_ALREADY_WITHDRAWN`; выдача списанной книги → 400; выдача после возврата → 201 (ключ частичный); `GET /loans/{id}/events` и `GET /books/{id}/events` со страницей и видами событий; форма ошибок (`application/problem+json`, `type` с причиной); все прежние случаи (85) не ломаются, кроме тех, где меняется контракт (`id` в теле создания — ответ 400 `FIELD_REQUIRED` без него).
- Показ отката в памяти: сценариев, где запись не последняя и следующий шаг отказывает, в наборе нет; снимок и очередь проверяются тестом машинерии в `test/` (на исполнение), не прогоном HTTP.
- Переименование `step` → `load`/`ensure` в существующих сценариях чтения и записи; `existsByBookId` → имя с учётом статуса (`existsActiveByBookId` или через условие) — одно имя на проект.

### Deferred Ideas (OUT OF SCOPE)

- **Мультиарендность и роли** (идея из `email-platform-services` по точечному указанию человека; eps — не аргумент): политика «роль × действие → правило охвата» данными в `application` своим видом; привязка измерений охвата к таблице объявляется в `*.record.ts` рядом с ограничениями; интерпретатор в технологии добавляет условия к чтению и записи; авторизация — `load(authorize)` в `inspect`, охват едет в условиях портов; условная запись «условие + ошибка при нуле строк» — один механизм для «если ещё активна» и «если в моём арендаторе»; коды `FORBIDDEN`/`UNAUTHORIZED` уже есть. **Ограничения на сегодня (записать в `architecture.md`):** `*.record.ts` — место объявлений адаптера; порты принимают объект условий; никаких `if` по ролям и арендаторам в адаптерах.
- **Отмена выдачи** — возврат под другим именем, новой формы не даёт.
- **Запрет списания выданной книги** — требует обратной связи книг с выдачами (кольцо); записывается как ограничение, не обходится.
- **Вторая транзакция в одном сценарии** (GitLab) — разрешить `transact` после `after`, когда понадобится.
- **Явный `.commit()`** — закрывающая скобка блока его заменяет; место есть.
- **Чтение с блокировкой внутри транзакции** (Nomulus) — не нужно, пока гарантия в записи.
- **Секция сборки сущности до записи** — сейчас собирается внутри `write`.
- **Outbox** — запись события в `transact`, отправка в `after`; реализация, когда появится первый внешний получатель.
- **Таблица ключей запросов / `Idempotency-Key`** — если «повтор обязан вернуть тот же ответ» станет требованием (D-12).
- **Адаптер Postgres** — `pgRun` с единственным `catch`, индексы с именами из объявлений, `UPDATE … WHERE` из условий, повтор по кодам `40001`/`40P01`, `AsyncLocalStorage` для соединения.
- **Из фазы 6, остаётся отложенным:** страница на курсоре; язык фильтров AIP-160; подпись закладки; `instance` как след запроса; `localized_message`; DDD; приложение B `docs/tz.md`; WR-01 (`SIGTERM`), IN-01 (регистр фильтра `author`).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| NEXT-01 | Эталон `nest-library`: транзакция, идемпотентность, новые сущности и маршруты (формулировка фазы в ROADMAP; в `REQUIREMENTS.md:49` строка NEXT-01 описана ранней редакцией — «тестовый проект `nest-library` по приложению B и корпус ≥ 25 случаев») | Пайплайн секциями — прототип с восемью отказами компиляции (§ Pattern 1); договор транзакции и адаптер в памяти — прототип снимка/очереди/присоединения/отката при исключении (§ Pattern 2); объявленные ограничения и условия — прототип `MemoryStore`/`MemoryTable` (§ Pattern 3); маршруты-действия — проверены на Nest 11/express 5 (§ Pattern 5); полный перечень новых и меняемых файлов (§ Recommended Project Structure); набор ловушек, ломающих прогон (§ Common Pitfalls) |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

Директивы, которые планировщик обязан соблюсти (корневой `CLAUDE.md`, `.claude/CLAUDE.md`, скилы `symmetry`, `strict-gsd`):

- **Симметрия решений.** Один и тот же вопрос во всех модулях решается одной формой и теми же видами файлов; похожее, но не одинаковое — нарушение; расхождение — только с записанной причиной. Порядок проверки — `.claude/skills/symmetry/SKILL.md`. В этой фазе по D-20: команда-переход, условие записи, журнал, маршрут-действие — одна форма в обоих модулях; отсутствие ненужной вещи — не нарушение.
- **Строго по GSD.** Любое изменение файлов — только внутри команды GSD; шаг сверяется с воркфлоу `.claude/gsd-core/workflows/` и маршрутом `gsd-tools`; отклонение — только по слову человека с записью в SUMMARY.
- **Стек:** TypeScript, Node ≥ 22, точные версии зависимостей; новых пакетов фаза не ставит.
- **Простота:** без обёрток и общих слоёв сверх решённого; `MemoryStore` — технология, не общий слой хранилища (`docs/architecture.md` §3).
- **Без комментариев в исходниках**, сборка строгим `tsc`, `npm run check:imports` и `npm run smoke` зелёные (`06-CONTEXT`/`07-CONTEXT` «Established Patterns»).
- **Аргументы решений** — только скачанные референсы (`/home/mr/Hellkitchen/selfspace/references/`: gitlab, eshop, nomulus, spring-data-commons, client-go, vault) и внешние стандарты; `email-platform-services` — не аргумент.
- **Язык:** обсуждение и документы — русский; имена в коде — английский.

## Summary

Фаза почти целиком решена в обсуждении (D-01…D-22), поэтому исследование отвечало не «что выбрать», а «как это ляжет на код проекта и где оно сломается». Три машинных куска проверены прототипами на версиях проекта: (1) пайплайн секциями — желаемая форма D-01 компилируется, а восемь видов неправильной сборки (запись вне `transact`, `ensure` внутри `transact`, `inspect` после `transact`, `accept` без `validate`, пустая секция, `effect` с ошибкой-значением, `map` без `accept`, второй `transact`) — нет; (2) адаптер транзакции в памяти — снимок с возвратом на месте, очередь, присоединение вложенного блока через `AsyncLocalStorage`, откат и освобождение очереди даже при брошенном исключении — работает без единого `catch`; (3) `MemoryStore` с объявлениями — первичный ключ, частичный ключ «одна активная выдача на книгу» и условная запись отдают объявленные ошибки-значения. Маршруты `POST /loans/{id}:return`, `POST /loans/{id}:renew` (с телом), `GET /loans/{id}/events` и `GET /loans/{id}` уживаются в одном контроллере на Nest 11/express 5 без разбора строк.

Главные находки, которых в CONTEXT нет и которые меняют планы: **повтор создания выдачи с тем же `id` сегодняшним порядком проверок вернёт 400 `BOOK_ALREADY_LOANED`, а не 409 `LOAN_ALREADY_EXISTS`** — проверка «книга свободна» срабатывает раньше записи; нужен первый `ensure` «такой выдачи ещё нет» (ровно так Nomulus: `verifyResourceDoesNotExist` — первая проверка `DomainCreateFlow`). **Вопрос соседу «есть и доступна» одним «да/нет» ломает случай 404 `BOOK_NOT_FOUND`** — нужны два вопроса или один с тремя ответами. **Имя `existsActiveByBookId` по правилам Spring Data значит то же, что `existsByBookId`**: слово между `exists` и `By` разбор Spring игнорирует. **`z.iso.datetime()` принимает `…T10:00:00Z` без миллисекунд**, а `toISOString()` пишет `.000Z` — продление с тем же моментом в другой записи даст ложный `LOAN_DUE_DATE_MISMATCH`. **Маршрут-действие без `@Body()` молча принимает любые поля тела** — против правила «лишние поля — отказ». **`catch` в проекте уже есть** (`page-token.ts:12-14`), формулировка D-11 «catch пока не появляется» фактически неверна, и документам нужна честная запись. Каждая из них разобрана ниже.

Порядок работ D-22 упирается в одну механическую вещь: смена `pipeline.ts`, сигнатуры `MemoryStore.table` и порта записи (`add` → `Result`) ломает компиляцию **всех** существующих сценариев и адаптеров разом. Поэтому план «машинерия» обязан в том же плане перевести шесть существующих сценариев и восемь адаптеров на новые формы, иначе между планами `npm run build` красный.

**Primary recommendation:** четыре плана по D-22 — документы; машинерия плюс перевод всего существующего кода (прогон 85/85 с правками контракта `id`); модуль `loan` сквозным срезом; модуль `book` по проверенной форме плюс README и примеры скила — каждый план заканчивается зелёными `build`, `check:imports`, `smoke`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Порядок секций сценария, место транзакции в цепочке | API / Backend — `shared/kernel/pipeline.ts` | — | D-01/D-02: цепочка отвечает за порядок; тип держит порядок секций |
| Договор транзакции (интерфейс и токен) | API / Backend — `shared/kernel/` | — | D-05: общая машинерия рядом с пайплайном, без Nest и хранилищ |
| Исполнение транзакции: снимок, очередь, присоединение | Database / Storage — `shared/infrastructure/persistence/memory/` | — | D-06: технология, привязка в `MemoryPersistenceModule` |
| Гарантии «ключ свободен», «одна активная выдача», «ещё активна», «срок совпал» | Database / Storage — объявления в `*.record.ts`, исполнение в `MemoryStore` | API / Backend — `ensure` в `inspect` даёт понятную ошибку раньше | D-08/D-10: гарантия в записи, проверка — ради ошибки |
| Перевод исключения драйвера в значение | Database / Storage — один файл на технологию | — | D-11; у памяти исключений нет, файла нет |
| `id` новой сущности | Клиент (вне системы) | API / Backend — край проверяет форму, `validate` проверяет UUID | D-12 |
| Маршруты-действия, разбор пути | API / Backend — контроллер и `*.constant-routes.ts` | Frontend Server (express-маршрутизатор) | D-18; разбор делает маршрутизатор, кода разбора нет |
| Журнал событий: запись | API / Backend — `write` в том же `transact` | Database / Storage — своя таблица модуля | D-16/D-19 |
| Журнал событий: чтение | API / Backend — сценарий чтения | Database / Storage — порт чтения, `readOffsetPage` | D-19: форма «дать список» |
| Вопрос соседу «книга есть и доступна» | API / Backend — `BookApi` владельца и порт потребителя | Сборка — `app.module.ts` | `docs/architecture.md` §2 |

## Standard Stack

### Core

Новых пакетов нет. Всё строится на том, что уже стоит в `nest-library/package.json` (точные версии), и на встроенных модулях Node.

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` | 11.2.7 | контроллер, `@HttpCode(HttpStatus.OK)`, DI, модули | уже в проекте [VERIFIED: nest-library/package.json, `node -e require(...).version` → 11.2.7] |
| express (через platform-express) | 5.2.1 | маршрутизатор, path-to-regexp 8.4.2 | разбирает `:id\\:return` сам [VERIFIED: прогон probe.ts в scratchpad] |
| zod | 4.6.6 | `z.enum`, `z.uuid()`, `z.iso.datetime({ precision: 3 })`, `.pick().extend()` | уже в проекте [VERIFIED: прогон node -e на 4.6.6] |
| class-validator | 0.15.1 | край: `@IsString() @IsNotEmpty()` для `id`, пустой класс тела действия | уже в проекте [VERIFIED: nest-library/package.json] |
| `node:async_hooks` `AsyncLocalStorage` | встроен в Node 26.8.2 (типы — `@types/node` 22.20.5) | присоединение вложенной транзакции без параметра у портов | D-07; проверено прототипом [VERIFIED: прогон store.ts] |
| `node:crypto` `randomUUID` | встроен | `id` записей журналов (сервер), `id` новых сущностей в прогоне (клиент) | уже в проекте |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| очередь на «обещании-освобождении» | `this.tail = turn.then(noop, noop)` | второй вариант тоже работает, но это обработчик отказа обещания — по смыслу `catch`; первый обходится без него (проверено, `grep -c catch` = 0) |
| сравнение `dueAt` строкой при `precision: 3` | сравнение моментов `Date.parse(a) === Date.parse(b)` | сравнение моментов терпит любую запись времени, но требует разбора даты в `ensure` и в условии записи; строгая запись в схеме проще и делает `currentDueAt` эхом, как etag AIP-154 |

**Installation:** ничего не ставится.

## Package Legitimacy Audit

Фаза не ставит внешних пакетов: используются только зависимости, уже закреплённые в `nest-library/package-lock.json`, и встроенные модули Node (`node:async_hooks`, `node:crypto`). Проверка `package-legitimacy check` не запускалась — проверять нечего.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| — | — | — | — | — | — | новых пакетов нет |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
HTTP-запрос
  │  POST /loans {id,bookId,memberId} · POST /loans/{id}:return · POST /loans/{id}:renew {currentDueAt}
  │  GET /loans/{id}/events?pageSize&pageToken&skip&sortKey&sortDir · POST /books/{id}:withdraw …
  ▼
express 5 маршрутизатор (path-to-regexp 8): ':id' | ':id/events' | ':id\:return' | ':id\:renew'
  ▼
ValidationPipe (край: тип, наличие, набор, лишние поля) ── отказ ─▶ AppErrorException ─▶ фильтр ─▶ 400 problem+json
  ▼
контроллер: mapperRequest.toX(params[, body|query]) → handler.execute → httpReplier.reply(result, mapperResponse.toY)
  ▼
Pipeline.start<Ctx>()
  ├─ accept:   normalize (нормализатор домена) → validate (zod-схема)          ── err ─┐
  ├─ inspect:  load (порт чтения своего модуля / порт потребителя → BookApi)       │
  │            ensure (понятная ошибка: NOT_FOUND / FAILED_PRECONDITION / ALREADY_EXISTS) ── err ─┤
  ├─ transact(transaction, …):  ┌────────── MemoryTransaction.run ───────────┐    │
  │                             │ уже внутри (AsyncLocalStorage)? → присоединиться │
  │                             │ иначе: ждать очередь → снимок MemoryStore  │    │
  │                             │   write: порт записи → MemoryTable.insert/update │
  │                             │          (объявленные ограничения и условия)│    │
  │                             │   write: порт записи журнала → insert       │    │
  │                             │ err → вернуть снимок на место, отдать err  ── err ┤
  │                             │ throw → вернуть снимок, освободить очередь │    │
  │                             └─────────────── фиксация ─────────────────────┘    │
  ├─ after:    effect (по типу отказать не может)  [в этой фазе употреблений нет]  │
  └─ map → run                                                                       │
  ▼                                                                                  ▼
Result<Outcome|View> ─▶ HttpReplier: ok → проекция (200/201) · err → единственный throw ─▶ фильтр ─▶ problem+json
```

### Recommended Project Structure

Новые файлы (виды — существующие; новых видов нет; `*.constant-tuning.ts` получает употребление у модуля — правка каталога §6, D-17). Имена — рекомендация в пределах Claude's Discretion; форма имён — по образцу соседних файлов.

```
src/shared/kernel/
  transaction.ts                         # NEW: interface Transaction { run<T>(work) }, TRANSACTION = Symbol(...)
  pipeline.ts                            # CHANGED: секции accept/inspect/transact/after, map, run
src/shared/infrastructure/persistence/memory/
  memory-store.ts                        # CHANGED: table(name, constraints) → MemoryTable; snapshot/restore; типы объявлений
  memory-transaction.ts                  # NEW: MemoryTransaction implements Transaction (снимок, очередь, присоединение)
  memory-persistence.module.ts           # CHANGED: + { provide: TRANSACTION, useClass: MemoryTransaction }, exports
src/modules/loan/
  domain/loan.entity.ts                  # CHANGED: + status z.enum(["ACTIVE","RETURNED"]), dueAt
  domain/loan-event.entity.ts            # NEW: LoanEvent { id, loanId, kind: z.enum([...]), occurredAt }
  application/constants/loan.constant-tuning.ts          # NEW: LOAN_PERIOD
  application/constants/loan.constant-error-codes.ts     # CHANGED: + LOAN_ALREADY_EXISTS, LOAN_ALREADY_RETURNED, LOAN_DUE_DATE_MISMATCH, BOOK_WITHDRAWN (имя — discretion)
  application/constants/loan-event.constant-sort-keys.ts # NEW
  application/ports/loan.repository.ts   # CHANGED: add → Result; + markReturned, renew (имена — discretion)
  application/ports/loan.queries.ts      # CHANGED: + existsById (см. Open Q1), existsByBookId → имя с учётом статуса
  application/ports/loan-book.queries.ts # CHANGED: + вопрос «доступна» (см. Open Q2)
  application/ports/loan-event.repository.ts  # NEW: add → Result
  application/ports/loan-event.queries.ts     # NEW: listLoanEvents → Result<Page<LoanEventView>>
  application/commands/{return-loan,renew-loan}.{command,command-handler,context}.ts  # NEW ×6
  application/commands/create-loan.*     # CHANGED: id в команде, секции, transact с двумя write
  application/commands/loan.outcome.ts   # CHANGED: + status, dueAt; выходы возврата и продления
  application/queries/list-loan-events.{query,query-handler,context}.ts  # NEW ×3
  application/queries/loan-event.view.ts # NEW
  application/queries/loan.view.ts       # CHANGED: + status, dueAt
  infrastructure/http/constants/loan.constant-routes.ts  # CHANGED: + events, return, renew
  infrastructure/http/dto/{return-loan,renew-loan,list-loan-events}.dto-request.ts  # NEW ×3
  infrastructure/http/dto/loan-event.dto-response.ts     # NEW
  infrastructure/http/dto/create-loan.dto-request.ts     # CHANGED: + id первым полем
  infrastructure/http/dto/loan.dto-response.ts           # CHANGED: + status, dueAt
  infrastructure/http/mappers/loan.mapper-{request,response}.ts  # CHANGED: новые методы to…
  infrastructure/http/loan.controller.ts # CHANGED: три маршрута
  infrastructure/persistence/records/memory-loan.record.ts        # CHANGED: + status, dueAt, MEMORY_LOAN_CONSTRAINTS, MEMORY_LOAN_GUARDS
  infrastructure/persistence/records/memory-loan-event.record.ts  # NEW
  infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts  # NEW
  infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts        # CHANGED: + toLoan(record)
  infrastructure/persistence/repositories/memory-loan-event.{repository,queries}.ts  # NEW ×2
  infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts    # NEW
  loan.module.ts                         # CHANGED: привязки портов журнала, обработчики
src/modules/book/  — зеркально: status z.enum(["AVAILABLE","WITHDRAWN"]); withdraw-book.{command,command-handler,context};
  book-event.entity.ts, book-event.* (порты, запрос, проекция, ключи, запись, маппер, адаптеры, колонки);
  withdraw-book.dto-request.ts, list-book-events.dto-request.ts, book-event.dto-response.ts; BookApi «есть и доступна»
src/app.module.ts                        # CHANGED только если меняется форма фабрики LOAN_BOOK_QUERIES
test/smoke.ts                            # CHANGED: id в телах создания, failingBookQueries под новый BookQueries, новые случаи, TOTAL_CASES
test/<машинерия>.ts                      # NEW: снимок, очередь, присоединение, откат (имя — discretion; подключить в npm-скрипт)
```

Счёт: ≈ 3 новых общих файла, ≈ 24 новых в `loan`, ≈ 20 новых в `book`, ≈ 35 меняемых, плюс документы. Порог «больше 15 файлов на план» сработает на каждом плане кода — по памяти проекта на D-18 фазы 6 этот блокер ложный, но планировщику стоит заранее назвать причину в плане.

### Pattern 1: Пайплайн секциями — классы состояний и построители секций

**What:** внешние состояния (`Start → Accepted → Inspected → Transacted → After → End`) пускают только допустимые следующие секции; каждая секция строится колбэком над своим построителем, у которого есть только слова своей секции. Каждый класс содержит приватный член — в TypeScript классы структурны, без приватного члена `InspectStart` и `InspectSteps` с одинаковым набором методов были бы взаимозаменяемы, и «пустая секция» скомпилировалась бы.
**When to use:** все сценарии обоих модулей (6 существующих + 4 команды + 2 чтения журналов).
**Example (прототип, компилируется на tsc 5.9.3 проекта; восемь неправильных сборок дают `TS2339`/`TS2741`/`TS2322`):**

```typescript
// Source: прототип scratchpad/probe/probe.ts, проверен `tsc -p . --noEmit`
type Fn<A, B> = (ctx: A) => AppResult<B>;

export class Pipeline {
  static start<In>(): PipelineStart<In> { return new PipelineStart<In>(); }
}

class PipelineStart<In> {
  private readonly kind = "start";
  accept(build: (p: AcceptStart<In>) => AcceptDone<In>): PipelineAccepted<In, In> {
    return new PipelineAccepted<In, In>(build(new AcceptStart<In>()).fn);
  }
}

class PipelineAccepted<In, Cur> {
  constructor(private readonly fn: Fn<In, Cur>) {}
  inspect<Next>(build: (p: InspectStart<Cur>) => InspectSteps<Cur, Next>): PipelineInspected<In, Next> { /* chain */ }
  transact<Next>(transaction: Transaction, build: (p: TransactStart<Cur>) => TransactSteps<Cur, Next>): PipelineTransacted<In, Next> { /* chain(fn, (c) => transaction.run(() => block(c))) */ }
  map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> { /* … */ }
}
// PipelineInspected: transact, map;  PipelineTransacted: after, map;  PipelineAfter: map;  PipelineEnd: run

class InspectStart<Cur> {
  private readonly kind = "inspect-start";
  load<Next>(fn: Fn<Cur, Next>): InspectSteps<Cur, Next> { /* … */ }
  ensure(fn: (ctx: Cur) => AppResult<void>): InspectSteps<Cur, Cur> { /* ok(ctx) или err */ }
}
class TransactStart<Cur> {
  private readonly kind = "transact-start";
  write<Next>(fn: Fn<Cur, Next>): TransactSteps<Cur, Next> { /* … */ }
}
class AfterStart<Cur> {
  private readonly kind = "after-start";
  effect(fn: (ctx: Cur) => Promise<void>): AfterSteps<Cur> { /* … */ }
}
```

Важно для реализации: `transact` зовёт `transaction.run(() => block(ctx))` — весь блок записей одним вызовом договора; `ensure` возвращает тот же контекст (`InspectSteps<In, Cur>`), `load` и `write` — новый. Сценарий чтения: `accept → inspect(load) → map → run` — проверено (`readOnly` в прототипе).

### Pattern 2: Договор транзакции в ядре и адаптер в памяти

**What:** ядро держит только интерфейс и токен; адаптер — снимок `MemoryStore`, очередь, присоединение вложенного блока по `AsyncLocalStorage`, возврат снимка при `err` и при брошенном исключении (`try/finally`, без `catch`).
**Example (прототип проверен: откат по `err` вернул `1:ACTIVE` без вставки `3`; порядок очереди `A start | A end | B start | B end | C nested`; брошенное исключение дошло до вызывающего, строка `9` откатилась, следующая транзакция прошла):**

```typescript
// Source: scratchpad/probe/store.ts (прототип), форма D-05/D-06
// shared/kernel/transaction.ts
export interface Transaction {
  run<T>(work: () => AppResult<T>): AppResult<T>;
}
export const TRANSACTION = Symbol("Transaction");

// shared/infrastructure/persistence/memory/memory-transaction.ts
@Injectable()
export class MemoryTransaction implements Transaction {
  private readonly scope = new AsyncLocalStorage<true>();
  private tail: Promise<void> = Promise.resolve();

  constructor(@Inject(MEMORY_STORE) private readonly memoryStore: MemoryStore) {}

  run<T>(work: () => AppResult<T>): AppResult<T> {
    if (this.scope.getStore() === true) {
      return work();
    }
    const previous = this.tail;
    let release: () => void = () => undefined;
    this.tail = new Promise<void>((resolve) => { release = resolve; });
    return previous.then(() => this.scope.run(true, () => this.attempt(work, release)));
  }

  private async attempt<T>(work: () => AppResult<T>, release: () => void): AppResult<T> {
    const saved = this.memoryStore.snapshot();
    let settled = false;
    try {
      const result = await work();
      if (!result.ok) {
        this.memoryStore.restore(saved);
      }
      settled = true;
      return result;
    } finally {
      if (!settled) {
        this.memoryStore.restore(saved);
      }
      release();
    }
  }
}
```

Повтора в адаптере памяти нет и не нужно: очередь исключает столкновения, а код повтора, который никогда не исполнится, — мёртвая форма. Правило повтора (только блок `transact`, только сбои базы, после попыток — `ABORTED`) записывается в договор и в `docs/architecture.md` для будущего адаптера базы (D-05, D-07). Привязка: `MemoryPersistenceModule` — `{ provide: TRANSACTION, useClass: MemoryTransaction }` и `exports: [MEMORY_STORE, TRANSACTION]`. Модуль статический и импортируется обоими модулями предмета — экземпляр один (проверено: `same instance: true` для статического модуля, импортированного статическим и динамическим модулем), значит очередь и снимок общие на приложение.

### Pattern 3: Объявленные ограничения и условия — `MemoryStore.table(name, constraints)`

**What:** технология исполняет объявления адаптера; адаптер не проверяет руками. Таблица — ручка `MemoryTable<R>` над той же `Map`: `get`, `values`, `insert(record): Result<R>`, `update(id, patch, guard): Result<R>`.
**Example (прототип проверен: повтор ключа → `ALREADY_EXISTS`; вторая активная по той же книге → `FAILED_PRECONDITION`):**

```typescript
// Source: scratchpad/probe/store.ts (прототип), форма D-10
export interface MemoryConstraint<R> { key: (record: R) => string | null; violation: (record: R) => AppError; }
export interface MemoryGuard<R> { when: (record: R) => boolean; otherwise: (record: R) => AppError; }

export class MemoryTable<R extends { id: string }> {
  constructor(private readonly rows: Map<string, R>, private readonly constraints: Readonly<Record<string, MemoryConstraint<R>>>) {}
  insert(record: R): Result<R> { /* нарушенное ограничение → err(violation(record)); иначе rows.set */ }
  update(id: string, patch: Partial<R>, guard: MemoryGuard<R>): Result<R> {
    /* нет строки или !guard.when(current) → err(guard.otherwise(...));
       next = { ...current, ...patch } — НОВЫЙ объект, не правка на месте;
       ограничения проверяются на next, исключая саму строку */
  }
}

export class MemoryStore {
  private readonly tables = new Map<string, Map<string, unknown>>();
  table<R extends { id: string }>(name: string, constraints: Readonly<Record<string, MemoryConstraint<R>>>): MemoryTable<R> { /* … */ }
  snapshot(): Map<string, Map<string, unknown>> { /* копия каждой Map */ }
  restore(saved: Map<string, Map<string, unknown>>): void { /* clear() и заполнение НА МЕСТЕ */ }
}
```

Три правила реализации, без которых откат ломается: (1) `restore` чистит и заполняет те же объекты `Map` — адаптеры держат ручку таблицы с конструктора, замена `Map` оставила бы их на старой; (2) `update` создаёт новый объект записи — снимок поверхностный; (3) оба адаптера одной таблицы (`*.repository.ts` и `*.queries.ts`) берут таблицу с одними и теми же объявлениями из `*.record.ts`, иначе порядок создания провайдеров Nest решал бы, чьи объявления действуют. Нет строки при `update` — та же ошибка `otherwise`: так ведёт себя `UPDATE … WHERE` на Postgres (ноль строк), как и записано в deferred «условие + ошибка при нуле строк» [ASSUMED: перенос семантики нуля строк на память — рекомендация].

### Pattern 4: Порт записи и адаптер — переход как метод порта, условие — в адаптере

Порт живёт в `application` и не может ссылаться на объявления из `infrastructure`, поэтому условие выбирает адаптер, а порт называет переход:

```typescript
// application/ports/loan.repository.ts (имена методов — discretion)
export interface LoanRepository {
  add(loan: Loan): Promise<Result<Loan>>;
  markReturned(id: string): Promise<Result<Loan>>;
  renew(id: string, currentDueAt: string, dueAt: string): Promise<Result<Loan>>;
}

// infrastructure/persistence/repositories/memory-loan.repository.ts
async markReturned(id: string): Promise<Result<Loan>> {
  const updated = this.table.update(id, { status: "RETURNED" }, MEMORY_LOAN_GUARDS.active);
  return updated.ok ? ok(memoryLoanMapperPersistence.toLoan(updated.value)) : updated;
}
```

Маппер записи получает направление «запись → сущность» (`toLoan`), потому что адаптер его теперь зовёт («только те направления, которые адаптер зовёт», §6). У книги — `add`, `markWithdrawn` (или `withdraw`) по той же форме; у журналов — только `add`.

### Pattern 5: Маршруты-действия AIP-136 в Nest 11

```typescript
// infrastructure/http/constants/loan.constant-routes.ts
export const LOAN_ROUTES = {
  collection: "loans",
  item: ":id",
  events: ":id/events",
  return: ":id\\:return",
  renew: ":id\\:renew",
} as const;

// infrastructure/http/loan.controller.ts
@Post(LOAN_ROUTES.return)
@HttpCode(HttpStatus.OK)
async return(@Param() dto: ReturnLoanDtoRequest, @Body() body: ReturnLoanBodyDtoRequest): Promise<LoanDtoResponse> { … }
```

Проверено на Nest 11.2.7/express 5.2.1: `GET /loans/{id}` → `get`, `GET /loans/{id}/events` → `events`, `POST /loans/{id}:return` → `return` с чистым `id`, `POST /loans/{id}:renew` с телом → `renew`; `POST /loans/{id}:bogus` → 404; `POST /loans/{id}%3Areturn` → 404 (маршрутизатор сравнивает сырой путь); `GET /loans/{id}:return` попадает в `get` с `id = "<uuid>:return"` → схема даст 400 `INVALID_UUID`; `POST /loans/a:b:return` → `return` с `id = "a:b"` → 400 `INVALID_UUID`. Nest по умолчанию отвечает на `@Post` кодом 201 — действию нужен `@HttpCode(HttpStatus.OK)`, D-18 и прогон ждут 200.

### Anti-Patterns to Avoid

- **Проверка «есть ли такая выдача» только ключом при `ensure(bookFree)` раньше записи:** повтор создания получит «книга занята» вместо «уже создано» (Pitfall 1).
- **Замена `Map` при откате:** ручки таблиц у адаптеров останутся на старых объектах (Pattern 3).
- **Правка записи на месте (`record.status = …`):** поверхностный снимок её не вернёт.
- **Повтор в адаптере памяти «на будущее»:** мёртвый код, столкновений нет.
- **`catch` ради освобождения очереди:** достаточно `try/finally` и обещания-освобождения.
- **Сравнение имён ограничений в адаптере или сценарии** (`if (error.constraint === "loans_pkey")`): D-10, антипример GitLab `lib/gitlab/ci/pipeline/chain/create.rb:68`.
- **`existsByIdAndStatus(id, "AVAILABLE")` в `BookApi`:** выдачам пришлось бы знать словарь статусов книги — против «типы API свои» (§2).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Разбор `:return`/`:renew` из пути | свой разбор строки `id` | path-to-regexp 8 в express 5: `":id\\:return"` | маршрутизатор отдаёт чистый `id`, неверный глагол — 404 (проверено) |
| Код 200 у действия | ручной `res.status(200)` | `@HttpCode(HttpStatus.OK)` | без доступа к `res`, без магического числа |
| Признак «уже в транзакции» | параметр `tx` у каждого метода порта | `AsyncLocalStorage` | D-07; так Nomulus (`ThreadLocal`) и eshop (`DbContext` на запрос) |
| Отказ лишних полей тела действия | ручная проверка `Object.keys(body)` | пустой класс `*.dto-request.ts` на `@Body()` + глобальные `whitelist`/`forbidNonWhitelisted` | проверено: `{}` и пустое тело → 200, `{"extra":1}` → 400 `property extra should not exist` |
| Формат момента `currentDueAt` | своё регулярное выражение | `z.iso.datetime({ precision: 3 })` | отказ даёт `invalid_format` → уже размеченная причина `INVALID_FORMAT` |
| Набор статусов | строковые константы рядом | `z.enum([...])` в сущности; `LoanSchema.shape.status.enum.ACTIVE` | zod 4.6.6 отдаёт `{ ACTIVE: "ACTIVE", RETURNED: "RETURNED" }` (проверено) |
| Срез и закладка страницы журнала | свой срез | `readOffsetPage` | та же форма «дать список» (D-19) |

**Key insight:** всё, что выглядит как «надо разобрать / проверить / запомнить», в проекте уже есть машинерией или делается библиотекой; новым кодом остаются только секции пайплайна, договор транзакции и исполнение объявлений.

## Common Pitfalls

### Pitfall 1: Повтор создания выдачи с тем же `id` получает 400 вместо 409
**What goes wrong:** клиент повторяет `POST /loans` с тем же `id` после обрыва; `inspect` сегодняшнего порядка (книга есть → книга свободна) видит первую, уже созданную активную выдачу и отвечает 400 `BOOK_ALREADY_LOANED`; до записи и ограничения `loans_pkey` дело не доходит. Обязательный случай прогона «повтор создания с тем же `id` → 409 `*_ALREADY_EXISTS`» падает.
**Why it happens:** понятная проверка состояния стоит раньше гарантии ключа и отвечает на другой вопрос.
**How to avoid:** первым `ensure` в `inspect` создания выдачи — «выдачи с таким `id` ещё нет» через `LoanQueries.existsById` → `ALREADY_EXISTS` (409), причина `LOAN_ALREADY_EXISTS`; дальше «книга есть» → «книга доступна» → «книга свободна». Образец ровно этот: Nomulus `DomainCreateFlow.java:263` — `verifyResourceDoesNotExist` первой проверкой, а `ResourceFlowUtils.java:129-132` различает «уже есть у этого же клиента» (`ResourceAlreadyExistsForThisClientException`) — случай повтора [VERIFIED: references/nomulus, прочитано sed -n]. У книги `inspect` нет (D-02), повтор упирается в `books_pkey` и сразу даёт 409 — отсутствие проверки у книги не асимметрия (D-20), но это надо записать причиной.
**Warning signs:** случай прогона «повтор создания выдачи» ждёт 409, получает 400.

### Pitfall 2: «Есть и доступна» одним «да/нет» теряет 404
**What goes wrong:** если `BookApi.existsById` заменить одним методом «есть и доступна», отсутствующая и списанная книга дают один ответ; случай прогона `POST /loans missing book 404` (`BOOK_NOT_FOUND`) ломается, а CONTEXT требует, чтобы прежние 85 случаев не ломались, кроме смены контракта.
**How to avoid:** см. Open Question 2 — два вопроса (`existsById` остаётся, плюс вопрос доступности) или один `load` с проекцией.

### Pitfall 3: `existsActiveByBookId` по Spring Data значит `existsByBookId`
**What goes wrong:** `docs/architecture.md` §4 строит имя `existsBy<Поле>` по Spring Data. У Spring разбор имени — `^(find|…|exists|delete|remove)((\p{Lu}.*?))??By`: всё между `exists` и `By` — свободное «подлежащее», значимы в нём только `Distinct`, `First`/`Top`; слово `Active` игнорируется, и предикат — только `BookId` [VERIFIED: spring-data-commons PartTree.java:61-67, 295-305]. Spring-правильное имя — `existsByBookIdAndStatus(bookId, status)`.
**How to avoid:** выбрать одно имя на проект осознанно (Open Question 3) и записать в §4, на что оно опирается.

### Pitfall 4: `currentDueAt` без миллисекунд даёт ложное «срок не совпал»
**What goes wrong:** `toISOString()` пишет `2026-11-02T10:00:00.000Z`; `z.iso.datetime()` принимает и `2026-11-02T10:00:00Z` [VERIFIED: zod 4.6.6, node -e]; строковое сравнение в `ensure` и в условии записи скажет «не совпало» про тот же момент → 400 `LOAN_DUE_DATE_MISMATCH`.
**How to avoid:** `dueAt: z.iso.datetime({ precision: 3 })` в сущности (тогда `currentDueAt` — эхо полученного значения, как etag) — отказ `invalid_format` → `INVALID_FORMAT` [VERIFIED: node -e]. Нормализацию разбором даты делать нельзя: `normalize` идёт до `validate`, а `new Date("garbage").toISOString()` бросает `RangeError` [VERIFIED: node -e].

### Pitfall 5: Действие без `@Body()` принимает любые поля тела
**What goes wrong:** `POST /loans/{id}:return` с телом `{"extra":1}` отвечает 200 — проверка лишних полей работает только на классе, который стоит на `@Body()` [VERIFIED: probe.ts]. Контракт: «лишние поля — отказ, а не молчаливое обрезание» (`docs/wire-contract.md` §5).
**How to avoid:** у `:return` и `:withdraw` на `@Body()` пустой класс тела; пустое тело и `{}` проходят, `{"extra":1}` → 400 `VALUE_NOT_ALLOWED` [VERIFIED: probe.ts]. AIP-136: «The body clause … should be "*"» — тело у действия по стандарту есть [CITED: google.aip.dev/136]. Форма файлов — Open Question 5.

### Pitfall 6: Поле `id` первым в теле создания сдвигает ожидания прогона
**What goes wrong:** ошибки края идут в порядке объявления свойств класса (проверено: `["id should not be empty","bookId …","memberId …"]`), фабрика отказа берёт первую. Случаи `POST /books empty body 400` (ждёт поле `title`), `POST /loans empty body 400` (`bookId`), `POST /books wrong types 400` (`title` `WRONG_TYPE`), `POST /loans wrong types 400` (`memberId` `WRONG_TYPE`) поменяют поле на `id`.
**How to avoid:** в существующие случаи добавить `id` (они продолжают проверять своё), отдельным случаем — «нет `id` → 400 `FIELD_REQUIRED` по полю `id`». Во все успешные `POST /books` и `POST /loans` прогона — `id: randomUUID()`.

### Pitfall 7: Смена машинерии ломает компиляцию всего проекта разом
**What goes wrong:** убрать `step`, поменять `MemoryStore.table` и `add` → `Result` — значит сломать все шесть сценариев, четыре адаптера, порты и `failingBookQueries` прогона (`test/smoke.ts:239-243` реализует интерфейс `BookQueries` целиком, новый метод порта — ошибка компиляции).
**How to avoid:** план «машинерия» переводит в том же плане весь существующий код на секции, `MemoryTable` и `Result`; прогон в конце плана зелёный. Каждый следующий план тоже кончается зелёным прогоном и обновлённым `TOTAL_CASES`.

### Pitfall 8: `catch` в проекте уже есть
**What goes wrong:** D-11 говорит «память не бросает — `catch` в проекте пока не появляется». Фактически: `src/shared/infrastructure/pagination/page-token.ts:12-14` — `try { parsed = JSON.parse(…) } catch { return undefined; }`; плюс `main.ts:19` `bootstrap().catch(...)` и метод `catch(exception, host)` фильтра [VERIFIED: page-token.ts прочитан Read; grep по src]. Если записать правило «`catch` — один файл на технологию» без оговорки, первый же проверяющий найдёт нарушение в коде фазы 6.
**How to avoid:** задание документов (D-21) называет этот случай честно — `JSON.parse` бросает по природе, и разбор закладки — та же граница «исключение чужого кода → значение» на технологии страницы — или правило формулируется так, чтобы его покрыть; решать человеку, если формулировка меняет смысл D-11 (Open Question 6). **RESOLVED** 2026-10-19: формулировка «`catch` только на границе с чужим кодом, по одному файлу на технологию» подтверждена человеком как тот же смысл D-11 (`07-01-PLAN.md`, решение 6; Open Question 6).

### Pitfall 9: Гонка «списали книгу ↔ выдали книгу» между модулями
**What goes wrong:** `inspect` выдачи спросил у книг «доступна» вне транзакции; списание успело зафиксироваться до записи выдачи → выдача списанной книги. Ограничением в записи это не закрыть: таблица книг чужая (§2).
**How to avoid:** записать в `docs/architecture.md` рядом с ограничением «запрет списания выданной книги» как известное ограничение той же природы (обратной связи модулей нет). Не обходить.

### Pitfall 10: Грязное чтение у памяти вне транзакции
**What goes wrong:** очередь сериализует только блоки `transact`; чтение другого запроса (его `inspect`) может выполниться между двумя `write` чужого блока и увидеть незафиксированную запись, которая потом откатится. У Postgres по умолчанию такого нет.
**How to avoid:** гарантии от этого не зависят — условия и ограничения проверяются внутри очереди (D-07: «гарантию держит запись»); записать как свойство адаптера памяти в описании технологии, тестом машинерии не доказывать обратное.

### Pitfall 11: Одно «сейчас» на сценарий
**What goes wrong:** `issuedAt` выдачи и `occurredAt` события `ISSUED` из двух вызовов `new Date()` могут разойтись на миллисекунду.
**How to avoid:** событие берёт момент из уже записанной сущности (`ctx.loan.issuedAt`) или момент один раз кладётся в контекст.

### Pitfall 12: Счёт и список случаев прогона в README
**What goes wrong:** `nest-library/README.md` перечисляет все 85 случаев по номерам (строки 131…231) и счёт видов; `test/smoke.ts` проверяет `TOTAL_CASES = 85` [VERIFIED: smoke.ts:11 прочитан Read]. Новые случаи, вставленные в середину, сдвинут и номера, и проверки счёта списков (`GET /loans 200` ждёт `totalSize === 3`).
**How to avoid:** новые случаи — в конец `libraryCases` на своих книгах и выдачах; README — последним заданием по готовому коду (D-21).

## Code Examples

### Сценарий возврата (форма D-01 на портах проекта)

```typescript
// Source: форма D-01 (07-CONTEXT.md:24-40) + прототип пайплайна; имена методов — discretion
async execute(command: ReturnLoanCommand): AppResult<ReturnedLoanOutcome> {
  return Pipeline.start<ReturnLoanContext>()
    .accept((p) => p
      .normalize((ctx) => this.normalizeCommand(ctx))
      .validate((ctx) => checkSchema(ReturnLoanCommandSchema, ctx.command, LOAN_INVALID_INPUT)))
    .inspect((p) => p
      .load((ctx) => this.takeLoan(ctx))
      .ensure((ctx) => this.ensureActive(ctx)))
    .transact(this.transaction, (p) => p
      .write((ctx) => this.markReturned(ctx))
      .write((ctx) => this.addEvent(ctx)))
    .map((ctx) => this.toOutcome(ctx))
    .run({ command });
}

private async takeLoan(ctx: ReturnLoanContext): AppResult<TakenLoanContext> {
  const view = await this.loanQueries.getLoan({ id: ctx.command.id });
  return view ? ok({ ...ctx, loan: view }) : err(AppErrors.notFound(`loan ${ctx.command.id} not found`, { reason: LOAN_ERROR_REASONS.LOAN_NOT_FOUND, domain: LOAN_ERROR_DOMAIN }));
}
```

`load` зовёт порт чтения (D-02: «`load`/`ensure` зовут только порты чтения»), поэтому загрузка под команду идёт через `LoanQueries.getLoan`, а `LoanView` получает `status` и `dueAt`. Поле зависимости — `transaction: Transaction`, `loanEventRepository: LoanEventRepository` (правило имён §6).

### Объявления выдачи

```typescript
// Source: 07-CONTEXT.md:57-65 (D-10), дополнено условием продления D-15
export const MEMORY_LOAN_TABLE = "loans";
export const MEMORY_LOAN_CONSTRAINTS = {
  loans_pkey: { key: (r: MemoryLoanRecord) => r.id, violation: (r: MemoryLoanRecord) => AppErrors.alreadyExists(`loan ${r.id} already exists`, { reason: LOAN_ERROR_REASONS.LOAN_ALREADY_EXISTS, domain: LOAN_ERROR_DOMAIN }) },
  loans_one_active_per_book: { key: (r: MemoryLoanRecord) => (r.status === "ACTIVE" ? r.bookId : null), violation: (r: MemoryLoanRecord) => AppErrors.failedPrecondition(`book ${r.bookId} is already loaned`, { reason: LOAN_ERROR_REASONS.BOOK_ALREADY_LOANED, domain: LOAN_ERROR_DOMAIN }) },
} as const;
export const MEMORY_LOAN_GUARDS = {
  active: { when: (r: MemoryLoanRecord) => r.status === "ACTIVE", otherwise: (r: MemoryLoanRecord) => AppErrors.failedPrecondition(`loan ${r.id} is already returned`, { reason: LOAN_ERROR_REASONS.LOAN_ALREADY_RETURNED, domain: LOAN_ERROR_DOMAIN }) },
  activeWithDueAt: (currentDueAt: string) => ({ when: (r: MemoryLoanRecord) => r.status === "ACTIVE" && r.dueAt === currentDueAt, otherwise: (r: MemoryLoanRecord) => AppErrors.aborted(`loan ${r.id} changed, re-read and retry`, { reason: /* discretion */ "…", domain: LOAN_ERROR_DOMAIN }) }),
} as const;
```

`LOAN_ALREADY_EXISTS`, `LOAN_ALREADY_RETURNED` и причина `ABORTED` продления — новые ключи `LOAN_ERROR_REASONS` (сегодня там `LOAN_INVALID`, `LOAN_NOT_FOUND`, `BOOK_NOT_FOUND`, `BOOK_ALREADY_LOANED` [VERIFIED: loan.constant-error-codes.ts:5-10 прочитан Read]); строковый литерал причины вне файла набора запрещён (`docs/wire-contract.md` §6), поэтому `"…"` выше — место под новый ключ, а не литерал. Условие продления при `ABORTED` скажет «перечитай» и про гонку возврата — по `code.proto` это верно: «Use ABORTED if the client should retry at a higher level … restart a read-modify-write sequence» [CITED: googleapis code.proto].

### Команда продления — первая не чистая `.pick`

```typescript
// Source: проверено node -e на zod 4.6.6 (pick+extend → success)
export const RenewLoanCommandSchema = LoanSchema.pick({ id: true }).extend({ currentDueAt: LoanSchema.shape.dueAt });
```

`currentDueAt` — не поле сущности; правило §6 «схема из полей сущности (`.pick`)» допускает свою схему, «когда форма на проводе расходится с правилами сущности» (Nomulus `DomainCommand`). Правило поля берётся у сущности (`LoanSchema.shape.dueAt`), так что двух правил одного поля нет. Записать причину в `docs/architecture.md`.

### Период выдачи

```typescript
// application/constants/loan.constant-tuning.ts — по образцу SERVER.shutdownTimeoutMs (server.constant-tuning.ts)
export const LOAN_PERIOD = { durationMs: 1_209_600_000 } as const;   // 14 суток [ASSUMED: значение]
// dueAt = new Date(Date.parse(issuedAt) + LOAN_PERIOD.durationMs).toISOString()
```

Миллисекунды в UTC — без календарной арифметики и перехода на летнее время; единица в имени поля, как у `shutdownTimeoutMs`.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `step` на все роли после `validate` | секции `accept`/`inspect`/`transact`/`after` | эта фаза (D-01) | меняются все 6 сценариев, §6 и README |
| `add(entity): Promise<Entity>`, `Map.set` | `add(entity): Promise<Result<Entity>>`, `MemoryTable.insert` с объявлениями | эта фаза (D-09, D-10) | все адаптеры записи |
| `randomUUID()` в обработчике создания | `id` от клиента в теле | эта фаза (D-12) | контракт провода, прогон |
| `docs/wire-contract.md` §11: «перевод ошибки хранилища — нет», «транзакция» не входит | «да» | эта фаза (D-21) | документы |
| AIP-133: `{resource}_id` — поле запроса, не ресурса («must exist on the request message, not the resource itself»), на HTTP — параметр строки запроса | у нас `id` в теле создания (D-12, решено) | — | при записи §11 назвать это отличие формы от AIP-133 честно [CITED: google.aip.dev/133] |

**Deprecated/outdated:** `PipelineSteps.step`; `MemoryStore.table<R>(name): Map<string, R>`; ветка `existsByBookId` без статуса.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `update` на отсутствующую строку отдаёт `guard.otherwise`, как ноль строк `UPDATE … WHERE` | Pattern 3 | недостижимо в сценариях фазы (удалений нет, `load` раньше), но формулировка в документе может разойтись с будущим адаптером |
| A2 | `LOAN_PERIOD` = 14 суток в миллисекундах | Code Examples | только значение `dueAt` в ответах и прогоне |
| A3 | Таблицы журналов без объявленных ограничений (счёт D-16 — три ограничения), повтор серверного `randomUUID` пренебрежим | Pattern 3 | при совпадении `id` запись журнала перезапишется молча |
| A4 | Чтение журнала несуществующей выдачи/книги → 404 через `ensure` «есть» (AIP-132 про отсутствующего родителя молчит, отсылает к AIP-193) | Open Q4 | иначе — пустая страница 200; выбор формы ответа |
| A5 | Ключи сортировки журнала `occurredAt` (и, возможно, `kind`) | Recommended Structure | только набор `sortKey` журнала |

## Open Questions (RESOLVED)

Все семь вопросов закрыты при планировании (2026-10-19) решениями 1–7 раздела «Решения, принятые при планировании» в `07-01-PLAN.md`; текст вопросов ниже оставлен как запись исследования, решение — в строке **RESOLVED** под каждым.

1. **Первый `ensure` создания выдачи — «такой выдачи ещё нет».**
   - What we know: без него повтор с тем же `id` даёт 400 вместо 409 (Pitfall 1); Nomulus ставит эту проверку первой.
   - What's unclear: CONTEXT её не называет; нужен новый метод `LoanQueries.existsById` (форма та же, `existsBy<Поле>`).
   - Recommendation: добавить у выдачи; у книги не добавлять (D-02: «у `create-book` нет `inspect`»), записать причину различия.
   - **RESOLVED** (`07-01-PLAN.md`, решение 1): по рекомендации — у выдачи первая проверка `ensureLoanAbsent` через `LoanQueries.existsById` → 409 `LOAN_ALREADY_EXISTS`, дальше «книга есть» → «книга доступна» → «книга свободна»; у книги `inspect` нет (D-02), повтор упирается в `books_pkey` → 409; различие записывается причиной (D-20).
2. **Вопрос соседу «есть и доступна».**
   - What we know: одно «да/нет» ломает 404 `BOOK_NOT_FOUND` (Pitfall 2); D-16 оставляет имя на исполнение; выдачи не должны знать словарь статусов книги.
   - Options: (а) `BookApi` = `existsById` + второй вопрос доступности, два `ensure` подряд → 404, затем 400 `BOOK_WITHDRAWN`; (б) один `load` с проекцией API `{ id, available }` и два `ensure` по контексту.
   - Recommendation: (а) — та же третья форма метода порта чтения, без новой формы; имя второго метода — вместе с вопросом 3.
   - **RESOLVED** (`07-01-PLAN.md`, решение 2): вариант (а) — `BookApi.existsById` остаётся (404 `BOOK_NOT_FOUND`), добавляется `existsAvailableById` (400 `BOOK_WITHDRAWN`); порт потребителя `LoanBookQueries` повторяет обе сигнатуры, статус книги в выдачи не протекает.
3. **Имя проверки наличия с учётом статуса — одно на проект.**
   - What we know: `existsActiveByBookId` / `existsAvailableById` по Spring Data значат то же, что без слова (Pitfall 3); Spring-правильно — `existsByBookIdAndStatus(bookId, status)`, но для `BookApi` это протащило бы статус книги в выдачи.
   - Recommendation: вынести человеку одним вопросом с этим фактом; внутри модуля Spring-форма честна (`existsByBookIdAndStatus`), через границу модулей — вопрос по смыслу.
   - **RESOLVED** (`07-01-PLAN.md`, решение 3): имя — в пределах «Claude's Discretion» 07-CONTEXT.md («`existsByBookId` → имя с учётом статуса (`existsActiveByBookId` или через условие) — одно имя на проект»), отдельный вопрос человеку не выносится. Одна форма на проект — слово состояния между `exists` и `By`: `existsActiveByBookId` (выдачи), `existsAvailableById` (книги); расхождение со Spring Data (`PartTree.java:61-67`: слово между `exists` и `By` разбором игнорируется) и причина отказа от `existsBy<Поле>And<Поле>` (словарь статусов книги протёк бы в выдачи) записываются в документы планом 07-01.
4. **Чтение журнала у несуществующего родителя:** 404 (`ensure` «есть» в `inspect`) или пустая страница. Рекомендация — 404, как `GET /loans/{id}`, и это даёт сценарию чтения `inspect` с `ensure` + `load`.
   - **RESOLVED** (`07-01-PLAN.md`, решение 4): 404 (`LOAN_NOT_FOUND` / `BOOK_NOT_FOUND`) — `ensure` «есть» в `inspect`, затем `load` страницы; закрывает и допущение A4.
5. **Форма файлов края у маршрутов с двумя источниками** (путь + тело у `:renew`, путь + строка запроса у `/events`, путь + пустое тело у `:return`/`:withdraw`): два класса в одном `*.dto-request.ts` по вопросу или переиспользование `get-*.dto-request.ts` для пути. Маппер запроса в любом случае принимает оба и собирает одну команду/запрос. Рекомендация — один файл на вопрос с двумя классами (вход на вопрос, §6); решение записать в §6 как форму для всех четырёх случаев сразу.
   - **RESOLVED** (`07-01-PLAN.md`, решение 5): по рекомендации — один файл края на вопрос с двумя классами `<Вопрос>PathDtoRequest` (путь) и `<Вопрос>DtoRequest` (тело или строка запроса); у `:return` и `:withdraw` класс тела пустой, чтобы лишние поля тела отвергались (Pitfall 5); маппер запроса принимает оба и собирает одну команду.
6. **Формулировка правила `catch` (D-11) при уже существующем `catch` в `page-token.ts`** (Pitfall 8) — оговорка в тексте или перенос; если меняет смысл D-11 — к человеку.
   - **RESOLVED** (`07-01-PLAN.md`, решение 6; прочтение подтверждено человеком, владельцем D-11, 2026-10-19): `catch` живёт только на границе с чужим кодом, который бросает по природе, — по одному файлу на технологию: сегодня `page-token.ts` (`JSON.parse` закладки), позже `pgRun` у Postgres; `.catch` у `bootstrap()` в `main.ts` и метод `catch` фильтра Nest (`ExceptionFilter`) — не блоки правила; сценарии и адаптеры не знают `try`/`catch`/`throw`. Смысл D-11 не меняется, D-11 не переоткрывается; слова человека: «обёртка своя, но смысл тот же сохраняем».
7. **Секция `after` без единого употребления в фазе.** D-01/D-02 её закрепили, но ни один сценарий фазы эффекта не имеет (уведомлений и outbox нет). Каждая новая форма по D-16 должна встречаться дважды; `after` — ноль. Рекомендация — реализовать в `pipeline.ts` (тип закреплён решением) и покрыть тестом машинерии; спросить человека, не считать ли её мёртвой формой до первого употребления.
   - **RESOLVED** (`07-01-PLAN.md`, решение 7; закреплено D-01/D-02): секция `after` остаётся в ядре `pipeline.ts` и покрывается тестом машинерии (план 07-02); это секция ядра, а не мёртвая форма сценария — как `inspect` у сценария без проверок. Вопрос человеку не выносится: тип секций закреплён решениями D-01/D-02.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | сборка, прогон, `AsyncLocalStorage` | ✓ | 26.8.2 | — |
| `nest-library/node_modules` | сборка и прогон | ✓ | lock фазы 6 | — |
| TypeScript | строгая сборка | ✓ | 5.9.3 | — |
| Сеть/внешние службы | — | не нужны | — | — |

Исходное состояние проверено сборкой в черновую папку: `IMPORTS PASSED 92 files`, `SMOKE PASSED 85/85`.

**Missing dependencies with no fallback:** нет.
**Missing dependencies with fallback:** нет.

## Security Domain

`security_enforcement: true`, уровень ASVS 1, блок на `high`.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | нет в проекте (deferred) |
| V3 Session Management | no | — |
| V4 Access Control | no (сознательно) | мультиарендность и роли — deferred; ограничения записаны в `architecture.md` |
| V5 Input Validation | yes | край `class-validator` (форма, лишние поля, в том числе пустой класс тела действия), `zod` в `validate` (UUID `id`, `precision: 3` у моментов, `z.enum` статусов) |
| V7 Error Handling | yes | `problem+json`, `INTERNAL` без текста исключения; брошенное в `transact` исключение откатывает снимок и уходит в фильтр как 500 |
| V11 Business Logic | yes | гонки «проверил → записал» закрыты в записи (ключи, условия); повторы — `id` от клиента; переходы — условной записью |

### Known Threat Patterns for NestJS + память

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Гонка двух выдач одной книги (TOCTOU) | Tampering | частичный ключ `loans_one_active_per_book` внутри очереди транзакций |
| Двойной возврат/продление при повторе | Tampering | условие записи `active` / `activeWithDueAt` → 400 / 409 |
| Повтор создания после обрыва | Repudiation/Tampering | `id` от клиента + `*_pkey` → 409, клиент делает `GET` |
| Захват предсказуемого `id` (например нулевой UUID `00000000-…`, его `z.uuid()` принимает [VERIFIED: node -e]) | Spoofing | UUID ничьих прав не даёт; ужесточение до `z.uuidv4()` ломает случаи прогона с нулевым UUID как «отсутствующим» (`smoke.ts:13-14`) — не делать без решения человека |
| Раскрытие существования `id` ответом 409 | Information Disclosure | AIP-133: без прав → `PERMISSION_DENIED` [CITED: google.aip.dev/133]; прав пока нет — записать вместе с deferred про роли |
| Долгий блок `transact` держит очередь всего приложения | Denial of Service | правило «внутри `transact` нет ожиданий внешнего мира» (D-07, GitLab `transaction_guidelines.md:95-106`) |
| Выдача книги, списанной между `inspect` и записью | Tampering | известное ограничение без обратной связи модулей (Pitfall 9) |

## Sources

### Primary (HIGH confidence)
- Код проекта, прочитан в этой сессии: `nest-library/src/shared/kernel/{pipeline,app-error,app-result,…}.ts`, `shared/infrastructure/persistence/memory/*.ts`, `shared/infrastructure/pagination/page-token.ts`, `shared/infrastructure/http/*.ts`, все файлы `modules/loan`, ключевые `modules/book`, `app.module.ts`, `test/smoke.ts`, `test/check-imports.ts`, `package.json`, `tsconfig.json`; `docs/architecture.md`, `docs/wire-contract.md`; `.claude/skills/symmetry/*`.
- Прототипы в черновой папке сессии (`scratchpad/probe/`): `probe.ts` (маршруты Nest 11, порядок ошибок края, пустой класс тела, `AsyncLocalStorage`), `probe.ts`+`bad.ts` (типы секций), `store.ts` (объявления, снимок, очередь, присоединение, исключение), `single.ts` (один экземпляр статического модуля); `node -e` по zod 4.6.6.
- Референсы: Nomulus `FlowRunner.java:92-119`, `DomainCreateFlow.java:255-270`, `ResourceFlowUtils.java:120-135`, `DomainRenewFlow.java:325-337`; eshop `TransactionBehavior.cs:20-60`; GitLab `doc/development/sql.md:627-640`, `doc/development/database/transaction_guidelines.md:93-106`, `app/services/authn/personal_access_tokens/create_granular_service.rb:19-36`; spring-data-commons `PartTree.java:55-80,290-310`.

### Secondary (MEDIUM confidence)
- нет.

### Tertiary (LOW confidence по шкале `classify-confidence --provider webfetch`)
- Google AIP-136, AIP-132, AIP-133, AIP-154, AIP-216 (WebFetch google.aip.dev) и `google/rpc/code.proto` (WebFetch raw.githubusercontent.com) — первоисточники стандартов, но сняты пересказом WebFetch без второй сверки; цитаты в тексте помечены `[CITED]`, на них не опирается ни одно решение сверх уже принятых человеком D-12, D-13, D-15, D-18.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — новых пакетов нет, версии сняты с установленных модулей.
- Architecture: HIGH — три машинных куска и маршруты проверены прототипами на версиях проекта; имена — discretion.
- Pitfalls: HIGH — каждая воспроизведена запуском или найдена чтением кода/прогона; A1–A5 помечены.

**Research date:** 2026-10-19
**Valid until:** 2026-11-18 (стек закреплён точными версиями; меняется только при правке lock-файла)
<!-- gsd:state-version=271:1 -->
