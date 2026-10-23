# M003: Postgres и ключ операции

**Gathered:** 2026-10-22
**Status:** Ready for planning

## Project Description

В монорепозитории bookhub появляются ещё два хранилища рядом с памятью: Postgres на Drizzle и PGlite на Drizzle. Кроме того, появляется ключ операции (`Idempotency-Key`): повтор той же команды отдаёт сохранённый результат, а не выполняет операцию второй раз. Перед этим пакеты (`@bookhub/core`, `@bookhub/transport-http`, `@bookhub/persistence-memory`) очищаются от знания продукта, чтобы новые пакеты хранилищ не скопировали эти ошибки.

Источники замысла: `docs/milestone-2-brief.md` §1, §7; `docs/idempotency.md` §3–9; решения для M003 в `.gsd/phases/02-bookhub/02-CONTEXT.md`.

## Why This Milestone

Бриф требует, чтобы хранилище подменялось и подмена была проверяема (`docs/architecture.md` §8: второй адаптер). Повторы на границе HTTP пока ничем не закрыты: первый вопрос из `docs/idempotency.md` (повтор той же доставки) находится в статусе «план». M004 (события, outbox/inbox) берёт `claim` и таблицу обработанных операций готовыми, а Postgres нужен ему для Debezium. Поэтому M003 идёт до брокера.

## User-Visible Outcome

### When this milestone is complete, the user can:

- запустить приложение на любом из трёх хранилищ одной переменной: `PERSISTENCE=memory|pglite|postgres` (у postgres ещё `DATABASE_URL`);
- поднять Postgres через `docker compose up -d` в `bookhub/` и запустить приложение на нём обычным процессом;
- выполнить `nx run-many -t build lint test` и получить smoke 125/125 (плюс новые случаи ключа) на каждом из трёх хранилищ;
- отправить команду с `Idempotency-Key`, повторить её и получить тот же ответ без второй записи; отправить тот же ключ с другим телом и получить 400 `OPERATION_KEY_REUSED`; отправить команду без ключа и получить 400 `VALIDATION_FAILED` `FIELD_REQUIRED`.

### Entry point / environment

- Entry point: `nx` и `pnpm` из `bookhub/`, `docker compose` из `bookhub/`, приложение — `node dist/src/main.js` с переменными окружения.
- Environment: local dev.
- Live dependencies involved: Docker (Postgres через Compose и Testcontainers).

## Completion Class

- Contract complete means: smoke на трёх хранилищах зелёный и даёт одинаковые ответы; проверки машинерии каждого пакета хранилища проходят; check-imports и правило границ Nx проходят; миграции Drizzle применяются на чистую базу.
- Integration complete means: приложение поднимается на каждом из трёх хранилищ через одну настройку, и ни сценарии, ни порты об этом не знают; транзакция, ограничения и `claim` работают на настоящем Postgres (Testcontainers).
- Operational complete means: уборка ключей старше 24 часов идёт по расписанию в процессе приложения; без Docker общая команда падает с понятной ошибкой, а не горит зелёным.

## Final Integrated Acceptance

To call this milestone complete, we must prove:

- `nx run-many -t build lint test` при запущенном Docker зелёный: smoke проходит на memory, pglite и postgres, и в каждом прогоне те же ответы;
- повтор команды с тем же `Idempotency-Key` на настоящем Postgres отдаёт сохранённый ответ, и вторая запись не появляется; тот же ключ с другим телом отклоняется;
- после первого шага M003 в пакетах нет имени продукта (`bookhub`) и HTTP-причин в ядре, а smoke даёт те же ответы, что до шага;
- без Docker общая команда падает с понятной ошибкой (это нельзя заменить заглушкой).

## Architectural Decisions

### Первый шаг — пакеты без знания продукта

**Decision:** до пакетов Postgres и PGlite одним шагом исправляются нарушения принципа пакетов:
- A. `APP_ERROR_DOMAIN = "bookhub"` (`packages/core/src/error-reasons.ts:1`) и `ERROR_TYPE_BASE = "urn:bookhub:error"` (`packages/transport/http/src/problem-details.ts:6`) уходят из пакетов: значения передаёт приложение при подключении. Сейчас их берут `memory-store.ts`, `memory-read.ts`, `app-error-filter.ts`, `validation-exception-factory.ts`, `memory-book-event.record.ts`, `memory-loan-event.record.ts`.
- B. HTTP-причины (`MALFORMED_REQUEST`, `ROUTE_NOT_FOUND`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `REQUEST_VALIDATION_FAILED`) переезжают из ядра в `@bookhub/transport-http`.
- C. Предел страницы (`pagination-bounds.ts`) и отказы на плохой запрос страницы (из `memory-read.ts`) переезжают в ядро рядом с `FILTER` и `page.ts`. Устройство токена страницы остаётся своим у каждого пакета хранилища.
- D. `ArrayBodyPipe` и настройка `ValidationPipe`/`AppErrorFilter` (`apps/library/src/app.ts:8-32`, `configureApp`) переезжают в `@bookhub/transport-http`.
- E. Три случая пайплайна из `packages/persistence/memory/test/check-machinery.ts` переезжают в проверки ядра.

Ответы клиенту не меняются, smoke 125/125 с тем же набором случаев.

**Rationale:** принцип человека: пакеты — фундамент без знания продукта; проверка — «завтра другое приложение копирует core и работает». Новые пакеты хранилищ строятся по образцу пакета памяти, поэтому чинить нужно до них, иначе ошибки скопируются ещё дважды.

**Alternatives Considered:**

- Отдельный милстоун позже — исправлять пришлось бы в трёх пакетах, а не в одном.

### Принцип пакетов

**Decision:** пакеты (`core` и технологические) содержат общие механизмы, общие ситуации ошибок и договоры, но ничего продуктового. Приложение само решает, как ими пользоваться; модули делают свои реализации в своём домене. Продуктовое (`loans_one_active_per_book` → `BOOK_ALREADY_LOANED`, причины модулей) остаётся в модулях. Классифицируются (каталог видов, `docs/architecture.md` §6) только файлы приложения; файлы пакетов вне каталога, так и задумано.

**Rationale:** человек: пакеты нужны для симметрии решений и общих подходов; проект — полигон для спек coderail и должен быть симметричен и архитектурно продуман.

**Alternatives Considered:**

- Отдельный пакет настроек, из которого читает каждый — нарушает §7 «переменные окружения читаются в одном месте».

### Доступ к SQL-базе — Drizzle 1.0

**Decision:** `drizzle-orm` и `drizzle-kit` версии `1.0.0-rc.5`, закреплены точно; переход на 1.0.0 после выхода. Схема — `pgTable` с именованными ограничениями (`primaryKey({ name })`, `uniqueIndex("loans_one_active_per_book").on(...).where(...)`); запросы — построитель Drizzle; миграции — `drizzle-kit generate` (папка на миграцию, проверка коммутативности веток) и `migrate`.

**Rationale:** человек: «используем инструмент, не строим свои костыли, ничего не выдумываем». Начать на 1.0 — не переделывать миграции и запросы при переходе.

**Alternatives Considered:**

- Драйвер `pg` и свой SQL из объявлений `*.record.ts` (набросок `pgRun` в `docs/architecture.md` §8) — свой построитель и свой запускатель миграций; отменено.
- Kysely — типы таблиц описываются второй раз.
- Drizzle 0.45.4 — гарантированная переделка при переходе на 1.0.
- Свой запускатель SQL-миграций, node-pg-migrate, «без миграций» — отвергнуты в пользу `drizzle-kit`.

### Три хранилища — три независимые ветки

**Decision:** варианты `memory` (своё `MemoryStore`), `postgres` (Drizzle + драйвер pg) и `pglite` (Drizzle + PGlite, Postgres внутри процесса). Три самодостаточных пакета `@bookhub/persistence-memory`, `@bookhub/persistence-postgres`, `@bookhub/persistence-pglite`, каждый зависит только от `@bookhub/core`; общего пакета `persistence-drizzle` нет, общий по смыслу код (транзакция поверх Drizzle, разбор ошибки базы) повторяется в каждом. В каждом модуле три набора хранения (`memory-*`, `postgres-*`, `pglite-*`: records, mappers, repositories, queries, constants), у каждого своё подключение из своего пакета (`MEMORY_STORE`, `POSTGRES_DB`, `PGLITE_DB`). У postgres и pglite свои схемы Drizzle и свои истории миграций. Имена ограничений одинаковы во всех наборах (`loans_pkey`, `loans_one_active_per_book`, `books_pkey`, ...) — это контракт ошибок. Перевод нарушения ограничения в ошибку модуля — в каждом наборе свой; продуктовые причины берутся из `application/constants` модуля. Сценарий видит только `TRANSACTION` из ядра; каждый пакет регистрирует свою транзакцию. Правило Nx «хранилища зависят только от core и друг о друге не знают» не меняется.

**Rationale:** человек: проект показывает развязку кода — всё за интерфейсами, реализации внедряются через DI; «изолировать, а не переплетать, даже если многое общее»; «не цепляться за одинаковость». `docs/architecture.md` §3: один контракт на сторону, по реализации на хранилище.

**Alternatives Considered:**

- Память заменить Drizzle на PGlite — ломает развязку; отвергнуто человеком.
- Общий контракт хранилища под репозиториями (`this.persistence.write(...)`) — свой язык запросов, своя ORM, анти-паттерн обобщённого репозитория (§3).
- Один пакет postgres с двумя модулями подключения; общий пакет `persistence-drizzle` — переплетение.
- Общие репозитории postgres/pglite («семья») через сторонний `TransactionHost` — отменено человеком.

### Выбор хранилища без ветвлений

**Decision:** вариант выбирается один на всё приложение. Приложение держит карту `PERSISTENCE = { memory: MemoryPersistenceModule, postgres: PostgresPersistenceModule, pglite: PglitePersistenceModule }` и не перечисляет модули предметной области. Каждый модуль держит свою карту `{ memory, postgres, pglite } satisfies Record<PersistenceKind, Type>` с модулями привязок своих портов; новый вариант не соберётся, пока каждый модуль не даст набор. Модули получают вариант через `register` (как `LoanModule.register` уже получает книги, `app.module.ts`); `BookModule` тоже переходит на `register`. Приложение собирается как `AppModule.register(...)`.

**Rationale:** человек отверг тернарники `useClass: kind === ...` и таблицу «вариант × модуль» в приложении: при 50 модулях она разрастается. Образцы: Spring `@Profile`, Nest `forRoot`/`forFeature`, eshop `Program.cs`.

**Alternatives Considered:**

- Смешивать технологии между модулями — согласованность и одна транзакция не гарантируются.

### Конфигурация окружения

**Decision:** правило `docs/architecture.md` §7 без изменений. В одну zod-схему добавляются `PERSISTENCE` и `DATABASE_URL`, без `optional`: `z.discriminatedUnion("PERSISTENCE", ...)`, у `postgres` `DATABASE_URL` обязателен. Схема проверяется один раз до `NestFactory.create`; результат идёт в `AppModule.register(...)` и в токены. Пакеты хранилищ `process.env` не читают: `PostgresPersistenceModule.register({ url })`.

**Rationale:** вариант нужен до построения графа Nest; одно место чтения сохраняется. Так в Nest принято для модулей баз данных (`TypeOrmModule.forRootAsync`).

### Ключ операции

**Decision:** D082 подтверждён целиком: ключ обязателен для каждой команды (без него 400 `VALIDATION_FAILED` `FIELD_REQUIRED`); тот же ключ с другим телом — 400 `FAILED_PRECONDITION` `OPERATION_KEY_REUSED` (отпечаток — хеш команды после `normalize`); только UUID (`z.uuid()`); область — вид операции + ключ. Заголовок — `Idempotency-Key`. Край переводит заголовок в `operationKey` команды; `claim` — первая роль внутри `transact` (`docs/idempotency.md` §3); повтор отдаёт сохранённый результат блока, `err` откатывает `claim`.

**Rationale:** `docs/idempotency.md` §7–8; имя заголовка — IETF и Stripe, клиенты его знают.

**Alternatives Considered:**

- `Operation-Key`, `x-requestid` (eshop) — нестандартные имена.

### Срок и уборка ключей

**Decision:** договор `OperationKeys` в ядре (`claim(scope, key, fingerprint)`, `purgeExpired(before)`, токен `OPERATION_KEYS`) и срок 24 часа в ядре рядом с ним; три реализации — по одной в каждом пакете хранилища со своей таблицей (у postgres и pglite — своя миграция). `claim` считает ключ старше 24 часов отсутствующим, поэтому правильность не зависит от уборки. Уборка — одна задача по расписанию в процессе приложения: `@Interval` из `@nestjs/schedule`, период в `*.constant-tuning.ts` приложения (раз в час); вызывает только договор. Несколько экземпляров — повтор удаления безвреден; блокировка планировщика — Redis в M006.

**Rationale:** форма та же, что у транзакции: договор в ядре, реализации в пакетах. Образцы: Stripe (ключ после 24 часов не учитывается), eshop `GracePeriodManagerService : BackgroundService` (`eshop/src/OrderProcessor/Services/GracePeriodManagerService.cs:7-35`).

**Alternatives Considered:**

- Отдельный воркер, системный крон, `pg_cron` — не достанут память и PGlite.
- Только уборка без проверки даты — ответ зависит от времени последней уборки.
- Только проверка даты — таблица растёт бесконечно.

### Проверки — одна общая команда, задачи по вариантам

**Decision:** `nx run-many -t build lint test` наверху. У приложения `test` состоит из `test:memory`, `test:pglite`, `test:postgres`: один и тот же smoke, три прогона. У каждого пакета хранилища своя проверка машинерии (у postgres — на настоящей базе через Testcontainers). Каждую задачу можно запустить отдельно (`nx run library:test:pglite`). Без Docker общая команда падает с понятной ошибкой и зелёным не горит. Точные имена задач — план.

**Rationale:** smoke одинаковый намеренно — только он доказывает взаимозаменяемость (бриф §1). Отдельная команда для Postgres дала бы зелёный результат без проверки кода Postgres. Согласуется с решением S03 M002: `test` = все проверки части.

### Docker Compose — только Postgres

**Decision:** `bookhub/compose.yaml` с одной службой Postgres, образ закреплён точной версией; тот же образ берёт Testcontainers. Приложение запускается обычным процессом. Брокер — M004, Redis — M006.

**Alternatives Considered:**

- Приложение в контейнере — Dockerfile и поставка в отдельном милстоуне после M006.
- Без Compose — нельзя посмотреть приложение на Postgres руками.

## Error Handling Strategy

Модель ошибок не меняется: `google.rpc.Status` + RFC 9457, коды те же; новая причина — `OPERATION_KEY_REUSED` (`FAILED_PRECONDITION`, 400). Нарушение ограничения базы распознаётся по имени ограничения и переводится в объявленную ошибку модуля; неизвестное имя → `INTERNAL` (500), обрыв соединения → `UNAVAILABLE` (503) (`docs/architecture.md` §3). `catch` технологии — только на границе с чужим кодом, один файл на технологию. Повтор блока при конфликте транзакций (`40001`/`40P01`) — в адаптере транзакции пакета postgres, не в пайплайне; у памяти и PGlite конфликтов нет. Транзакция откатывается и при `err`, и при исключении. Без Docker проверки Postgres падают явно.

## Risks and Unknowns

- Drizzle `1.0.0-rc.5` — предварительная версия, интерфейс может слегка поменяться до 1.0.0; риск ограничен точным закреплением.
- Как каждый пакет передаёт текущую транзакцию своим репозиториям (свой `AsyncLocalStorage`, как у `MemoryTransaction`, или `@nestjs-cls/transactional` внутри пакета) — ресерч.
- Откат транзакции Drizzle при `err` (Drizzle откатывает по исключению) — ресерч.
- Повтор при `40001`/`40P01` — ни Drizzle, ни nestjs-cls не повторяют; у PGlite одно соединение, конфликт проверяется только на Postgres — ресерч.
- Где лежит имя ограничения в `DrizzleQueryError` 1.0.0-rc.5 (возможно, в цепочке `cause`) — ресерч.
- PGlite `@electric-sql/pglite` 0.5.11, ещё не 1.0.
- Ключ обязателен — меняются все маршруты команд и все команды в smoke.
- Три набора хранения в каждом модуле и две истории миграций с почти одинаковым SQL — цена изоляции, принята человеком.

## Existing Codebase / Prior Art

- `bookhub/packages/core/src/transaction.ts` — договор `Transaction`, асинхронный; Drizzle ложится без смены ядра.
- `bookhub/packages/persistence/memory/src/` — `memory-store.ts`, `memory-transaction.ts`, `memory-read.ts`, `page-token.ts`, `pagination-bounds.ts`, `memory-persistence.module.ts`; образец для новых пакетов.
- `bookhub/apps/library/src/modules/*/infrastructure/persistence/` — наборы `memory-*`; рядом встанут `postgres-*`, `pglite-*`.
- `bookhub/apps/library/src/app.module.ts` — `LoanModule.register` как образец передачи привязок снаружи.
- `bookhub/apps/library/src/app.ts`, `bootstrap/config/` — `configureApp`, `createApp`, `envSchema`.
- `bookhub/apps/library/test/check-imports.ts` — запреты пакетов по слоям (`APPLICATION_FORBIDDEN_PACKAGES`); добавить `drizzle-orm`, `pg`, `@electric-sql/pglite`.
- `docs/architecture.md` §3 (хранилище), §7 (конфигурация), §8 (набросок адаптера Postgres — переписать); `docs/idempotency.md` §3–9; `docs/wire-contract.md` (новая причина, заголовок).

## Relevant Requirements

- Требования под M003 заводит планирование милстоуна: три хранилища, ключ операции, пакеты без знания продукта, проверки на всех вариантах.

## Scope

### In Scope

- Первый шаг: пакеты без знания продукта (A–E).
- Пакеты `@bookhub/persistence-postgres` и `@bookhub/persistence-pglite`; схемы и миграции Drizzle; наборы хранения `postgres-*` и `pglite-*` в модулях book и loan.
- Выбор хранилища через `PERSISTENCE` и карты в приложении и модулях; `BookModule.register`.
- Ключ операции: заголовок, `operationKey`, роль `claim`, договор `OperationKeys` и три реализации, уборка по расписанию.
- Docker Compose с Postgres; Testcontainers; задачи Nx по вариантам.
- Обновление `docs/architecture.md`, `docs/idempotency.md`, `docs/wire-contract.md`, README.

### Out of Scope / Non-Goals

- Брокер, outbox/inbox, `apps/notifications`, `packages/contracts` (M004–M005).
- Redis, блокировка планировщика, бронирования (M006).
- HTTP-клиент для исходящих вызовов (повторы, circuit breaker) — появится с первым исходящим вызовом; образец машинерии — eps.
- Dockerfile приложения, CI, наблюдаемость.
- Классификация файлов пакетов.

## Technical Constraints

- TypeScript, Node ≥ 22, точные версии зависимостей.
- Сквозные правила: `docs/architecture.md`, `docs/wire-contract.md`, `docs/idempotency.md`; симметрия — `CLAUDE.md` и `.claude/skills/symmetry/SKILL.md`; изменения — только внутри работы GSD.
- Правило Nx: пакеты хранилищ зависят только от `core` и друг о друге не знают.
- Переменные окружения читаются в одном месте приложения.
- Выбор по референсам (GitLab, eshop, Nomulus, Vault) и принятым стандартам; email-platform — не референс.

## Integration Points

- Drizzle ORM / drizzle-kit 1.0.0-rc.5 — схема, запросы, миграции.
- Драйвер `pg` и Postgres (образ в Compose и Testcontainers).
- PGlite — Postgres внутри процесса.
- `@nestjs/schedule` — уборка ключей.
- Testcontainers — проверки пакета postgres и прогон smoke на Postgres.
- Nx — задачи `test:*` по вариантам.

## Testing Requirements

- Smoke (125 случаев плюс новые случаи ключа: повтор, другое тело, без ключа) на memory, pglite и postgres с одинаковыми ответами.
- Проверка машинерии в каждом пакете хранилища: ограничения, условия записи, транзакция (откат при `err` и исключении), `OperationKeys` (claim, повтор, занятый ключ, срок, уборка); у postgres — на настоящей базе.
- Случаи пайплайна — в проверках ядра.
- check-imports запрещает `drizzle-orm`, `pg`, `@electric-sql/pglite` слоям domain, application, api, с постоянными примерами нарушений.
- Первый шаг: smoke тот же до и после, поиск `bookhub` в `packages/` пуст.
- Без Docker общая команда падает с понятной ошибкой.

## Acceptance Criteria

Предложение порядка шагов (окончательно решает планирование):

1. **Пакеты без знания продукта.** A–E. Критерий: smoke 125/125 с тем же набором случаев, в `packages/` нет `bookhub`, в ядре нет HTTP-причин, проверки пайплайна в ядре.
2. **Выбор хранилища.** `PERSISTENCE` в схеме, карты в приложении и модулях, `BookModule.register`, задачи Nx по вариантам. Критерий: smoke на memory через новый выбор.
3. **PGlite.** Пакет, схема, миграции, наборы `pglite-*`. Критерий: smoke на pglite, машинерия пакета.
4. **Postgres.** Пакет, Compose, Testcontainers, наборы `postgres-*`, повтор при конфликте. Критерий: smoke на postgres, машинерия на настоящей базе, без Docker — понятная ошибка.
5. **Ключ операции.** Заголовок, `claim`, `OperationKeys` в трёх пакетах, уборка, новая причина. Критерий: случаи повтора на трёх хранилищах.
6. **Документы.** architecture §3/§7/§8, idempotency, wire-contract, README.

## Open Questions

- Передача текущей транзакции репозиториям и откат при `err` — ресерч выбирает между своим `AsyncLocalStorage` и `@nestjs-cls/transactional` внутри пакета.
- Число повторов и паузы при `40001`/`40P01` — ресерч.
- Имя ограничения в `DrizzleQueryError` — ресерч.
- Где хранится сохранённый результат блока для повтора (форма сериализации) — ресерч и план.
<!-- gsd:state-version=273:1 -->
