# Phase 7: Транзакции, идемпотентность и расширение эталона - Context

**Gathered:** 2026-10-19
**Status:** Ready for planning

<domain>
## Phase Boundary

`nest-library/` получает заготовку настоящего бэкенда: транзакция как часть сценария, гарантии в самой записи, защита от повтора запроса, и новые сценарии, на которых всё это нужно по-настоящему. Набор взят «как можно полнее» (решение человека): машинерия (пайплайн секциями, договор транзакции, объявленные ограничения хранилища), `id` от клиента при создании в обоих модулях, у выдачи — возврат и продление со сроком `dueAt`, у книги — списание, журналы событий у обоих модулей с маршрутами чтения. Решения записываются в `docs/architecture.md` и `docs/wire-contract.md` первым заданием фазы, до кода. Аргументы — только из скачанных референсов (GitLab, eshop, Nomulus; spring-data-commons, client-go — дополнительно) и внешних стандартов (Google AIP, `google/rpc/code.proto`, RFC); `email-platform-services` — не аргумент (по точечному указанию человека из него взята только идея охвата, см. deferred).

Каждая новая форма решения встречается в коде не меньше двух раз (счёт — D-16): так решение отличается от случайности. Симметрия по определению человека: одинаковые вещи сделаны одинаково; отсутствие вещи там, где она не нужна, нарушением не считается.

**Не входит:** второй адаптер хранилища (Postgres); DDD (значения-объекты, агрегаты, доменные события); отмена выдачи (возврат под другим именем); мультиарендность и роли (см. deferred, ограничения на сегодня записаны); таблица ключей запросов; outbox как реализация (место под него есть); запрет списания выданной книги (требует обратной связи модулей — записано как ограничение).

</domain>

<decisions>
## Implementation Decisions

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

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Контракт (источник формы)
- `docs/architecture.md` — весь документ; §2 связи между модулями (`BookApi`, порт потребителя), §3 хранилище (`MemoryStore`, форма записи у адаптера, запрет общего слоя хранилища), §4 чтение и запись (порт записи узкий, `existsBy…`), §6 каталог видов и общие правила (роли шагов, край/смысл, нормализация, `*.constant-routes.ts`), §8 нерешённое. Правится первым заданием (D-21).
- `docs/wire-contract.md` — §2 девять кодов, §3 тело ошибки, §5 ступени проверок, §6 причины, §7–§8 список и страница, §9 путь ошибки и единственный `throw`, §11 что берём/откладываем (строки «транзакция», «перевод ошибки хранилища» меняются), §12 имена общих файлов. Правится первым заданием (D-21).

### Решения прежних фаз, которые остаются в силе
- `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-CONTEXT.md` — D-01 (`FAILED_PRECONDITION` для «уже выдана»), D-05…D-07 (роли шагов → теперь секции, D-01 этой фазы), D-08 (схема — сущность), D-10 (край — четыре проверки), D-11 (необязательных значений нет), D-14 (порт списка возвращает `Result<Page>`), D-15/D-16 (`MemoryStore`, структура `shared/`).
- `.planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-CONTEXT.md` — семь заблокированных решений архитектуры.
- `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md` (раздел IN-03) и `06-REVIEW-DISPOSITION.md` — откуда выросла область 2.

### Референсы (код, по которому сверены решения; `email-platform-services` — не аргумент)
Корень: `/home/mr/Hellkitchen/selfspace/references/`.
- eshop: `src/Ordering.API/Extensions/Extensions.cs:39-41` (порядок стадий), `src/Ordering.API/Application/Behaviors/TransactionBehavior.cs:27-52`, `src/Ordering.Infrastructure/OrderingContext.cs:68,83-86`, `src/Ordering.API/Application/Commands/IdentifiedCommandHandler.cs:41-49,99-101`, `src/Ordering.Infrastructure/Idempotency/RequestManager.cs:23-36`, `src/Ordering.API/Application/IntegrationEvents/OrderingIntegrationEventService.cs:36-40`, `src/Ordering.Domain/AggregatesModel/OrderAggregate/Order.cs:14-18,142-152`, `IOrderRepository.cs:8-12`, `src/Ordering.Infrastructure/EntityConfigurations/BuyerEntityTypeConfiguration.cs:18-19`.
- Nomulus: `core/src/main/java/google/registry/flows/FlowRunner.java:92-119`, `persistence/transaction/JpaTransactionManagerImpl.java:90,111,204-209,291-297`, `persistence/JpaRetries.java:27-36`, `config/files/default-config.yaml:216-225`, `flows/domain/DomainCreateFlow.java:263,441`, `flows/domain/DomainRenewFlow.java:254-256,331-335`, `flows/domain/DomainDeleteFlow.java:275,308`, `flows/ResourceFlowUtils.java:123-132`, `model/EppResource.java:118,333`, `model/eppcommon/Trid.java:41-44`, `model/reporting/HistoryEntry.java:151-157`, `db/src/main/resources/sql/schema/nomulus.golden.sql:1841`.
- GitLab: `doc/development/sql.md:627-637,726-728`, `doc/development/database/transaction_guidelines.md:95-106`, `doc/development/database/adding_database_indexes.md:290-291`, `doc/development/database/migrations_for_multiple_databases.md:64`, `app/models/application_record.rb:55-59,90-103,115`, `app/models/concerns/after_commit_queue.rb:11`, `app/services/authn/personal_access_tokens/create_granular_service.rb:21-35`, `app/services/members/update_service.rb:23,43`, `app/services/ci/job_token_scope/add_project_service.rb:19-20`, `app/services/lfs/lock_file_service.rb:10-12`, `app/services/issues/close_service.rb:29`, `app/models/issue.rb:346,361,371`, `app/services/web_hook_service.rb:234`, `lib/api/resource_state_events.rb:37`, `lib/api/merge_requests.rb:894,954`, `lib/gitlab/ci/pipeline/chain/create.rb:68` (антипример).
- spring-data-commons: `src/main/java/org/springframework/data/repository/core/support/PersistenceExceptionTranslationRepositoryProxyPostProcessor.java:25-31`, `TransactionalRepositoryProxyPostProcessor.java:38-40`, `src/main/java/org/springframework/data/annotation/Version.java:26`.
- client-go: `example_test.go:129-131` (закрытый набор причин); пакета `util/retry` в скачанной копии нет.

### Внешние стандарты
- Google AIP-136 Custom methods — https://google.aip.dev/136 ; AIP-154 Resource freshness (etag → `ABORTED`) — https://google.aip.dev/154 ; AIP-155 Request identification — https://google.aip.dev/155 (отвергнут) ; AIP-216 States — https://google.aip.dev/216 ; AIP-133 Create (`{resource}_id`) — https://google.aip.dev/133.
- `google/rpc/code.proto` — https://raw.githubusercontent.com/googleapis/googleapis/master/google/rpc/code.proto (`ABORTED`, `FAILED_PRECONDITION`, `ALREADY_EXISTS`).
- RFC 3986 §3.3 (двоеточие в сегменте пути); IETF draft-ietf-httpapi-idempotency-key-header-07 (отвергнут, просрочен).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `nest-library/src/shared/kernel/pipeline.ts` — четыре состояния (`PipelineStart → PipelineNormalized → PipelineSteps → PipelineEnd`) становятся секциями D-01: `accept`, `inspect`, `transact`, `after`, выход; `step` → `load`/`ensure`; `write` только в блоке `transact`.
- `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts` — единственный `new Map()`; получает объявления (`table(name, declarations)`), `insert`/`update` с `Result`, снимок/восстановление для транзакции.
- `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts` — прецедент «машинерия адаптера отдаёт `err(AppErrors…)`».
- `nest-library/src/shared/kernel/app-error.ts` — `AppErrors.alreadyExists`, `.aborted`, `.unavailable` уже есть, не употреблялись.
- `nest-library/src/shared/kernel/text-normalization.ts` — `normalizeUuid` для `id` от клиента; `loan.normalizer.ts` уже имеет `id: normalizeUuid`.
- `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts` — образец цепочки: два чтения (`ensureBookExists`, `ensureBookFree`) и одна запись — уже форма «`inspect` → `transact`».
- `nest-library/src/modules/*/infrastructure/http/constants/*.constant-routes.ts` — `{ collection, item } as const`; добавляются `events`, `return`, `renew`, `withdraw` с экранированием.
- `nest-library/src/modules/*/application/constants/*.constant-error-codes.ts` — наборы причин; добавляются `LOAN_ALREADY_EXISTS`, `LOAN_ALREADY_RETURNED`, `LOAN_DUE_DATE_MISMATCH`, `BOOK_ALREADY_EXISTS`, `BOOK_ALREADY_WITHDRAWN`, причина отказа выдачи списанной книги.
- `nest-library/test/smoke.ts` — `checkProblem(name, reply, { status, title, reason, instance })`, `TOTAL_CASES = 85`; `test/check-imports.ts` — правило импортов (договор транзакции в `shared/kernel` проходит как `application → shared/kernel`).

### Established Patterns
- Ошибка — значение `Result`; `throw` только в реплаере; расширяется зеркальным правилом `catch` (D-11).
- Порт несёт свой токен; адаптер `@Inject(TOKEN)`; привязка `{ provide, useClass }` в модуле; технология рождается в `MemoryPersistenceModule` и выдаётся по токену — договор транзакции привязывается там же.
- Вид файла — часть имени через точку; общие файлы без вида; новых видов не появляется (журналы — те же виды; `*.constant-tuning.ts` у модулей — изменение каталога, не новый вид).
- Край проверяет только форму; `normalize` → `validate` по схеме; смысл — внутри.
- Прогон `npm run smoke`, сборка строгим `tsc`, `npm run check:imports`, точные версии зависимостей, без комментариев в исходниках.

### Integration Points
- `nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts` — провайдер адаптера транзакции и токена.
- `book.module.ts`, `loan.module.ts` — ничего нового, кроме привязок портов журналов; обработчики получают `transaction` по токену.
- `nest-library/src/app.module.ts` — связь `LOAN_BOOK_QUERIES ← BOOK_API` с новым вопросом «есть и доступна».
- `nest-library/src/modules/book/api/book.api.ts` — форма вопроса меняется (D-16).
- `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md` (если там есть примеры затронутых форм).

</code_context>

<specifics>
## Specific Ideas

- Слова человека, которыми мерить решения: «система должна быть сразу спроектирована под будущие задачи, чтобы завтра не упереться и не переделывать»; «транзакция органически выглядит именно в пайплайне, он отвечает за последовательность и логику шагов»; «весь пайплайн делим на логические секции»; «симметрия — одинаковые вещи одинаково, отсутствие ненужной вещи — не нарушение»; «нужно несколько вариантов, чтобы проверить и устаканить решения»; «делаем как можно полнее»; «раз взяли стандарт — следуем ему»; «пустые строки — костыль»; «ветвление по именам ограничений плохо поддерживается»; «главное — правильно разложить ответственности по слоям».
- Клиент: один `randomUUID()` на новую сущность, держать до ответа, при обрыве повторять с тем же `id`.
- Договор транзакции и «три зоны» рассчитаны на базу и соседние службы заранее: внутри `transact` только записи своей базы; перенос на Postgres меняет только адаптеры и технологию.
- Пример объявлений ограничений и условий — D-10; пример цепочки — D-01; маршруты — D-18.

</specifics>

<deferred>
## Deferred Ideas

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

</deferred>

---

*Phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona*
*Context gathered: 2026-10-19*
