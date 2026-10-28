# M007: Чистка эталона

**Gathered:** 2026-10-26
**Status:** Ready for planning

## Project Description

Чистка эталона bookhub перед M004: запуск приложения, сборка и конфигурация разрезаются по ответственности (SOLID, GRASP), система запуска уходит в пакеты, а приложение её только конфигурирует; магические строки получают источник истины; маршруты пишутся без ручного экранирования; DTO, импорты и раскладка `infrastructure/persistence/` приводятся к одной форме во всех модулях. Комментарии из кода уже убраны и запрещены правилом `local/no-comments` (быстрая задача 17) — в этом милстоуне их только не нарушать.

## Why This Milestone

Файлы запуска, сборки и конфигурации смешивают роли (`main.ts` разбирает env, проверяет миграции, слушает порт, останавливает процесс и печатает ошибки; `app.ts` форматирует тексты и ветвится цепочкой `instanceof`; над `@Module` в `app.module.ts` лежат карта хранилищ, обобщённая функция и `process.exit`), в коде магические строки статусов в 31 файле, ручное экранирование `\\:` в маршрутах, папки «одним листом». M004 добавит второе приложение и пакеты `contracts`/`messaging` — они должны копировать уже чистую форму, а не нынешнюю.

**Подходы пересматриваются** (слово человека 2026-10-26): «поведение не меняется» — неверная рамка. Подходы меняются там, где референсы показывают, что так правильнее; тесты и эталоны текстов меняются вместе с подходом.

**Как велось обсуждение** (слово человека): каждый вопрос коротко, простыми словами, с примерами решения; перед вопросом — ресерч на референсах (eshop, Nomulus, GitLab, client-go, Vault, spring-data-commons, общие стандарты). eps (`email-platform-services`) — наш собственный проект: только для справки, мнение он не склоняет.

## User-Visible Outcome

### When this milestone is complete, the user can:

- открыть `main.ts` и `migrate.ts` и увидеть только объявление `runApp({ env, module, shutdownTimeoutMs, hooks })`, а хуки запуска — в `app.hooks.ts`;
- запустить приложение на `memory`, `pglite` и `postgres` (`pnpm start:native`, `pnpm start:isolate`, `db:migrate`) с теми же ответами HTTP и понятными текстами отказов с кодом 1;
- добавить вариант хранилища, отказ запуска, статус или маршрут-действие одной строкой в списке/объекте, без новой ветки `if` и без `\\:`;
- найти любой файл модуля по одной схеме: `dto/request|response/`, `persistence/<технология>/<роль>/`, импорты без `../`.

### Entry point / environment

- Entry point: `bookhub/apps/library/src/main.ts`, `migrate.ts`; команды Nx `build lint test`, `pnpm check:all`, `pnpm start:native`, `pnpm start:isolate`
- Environment: local dev (машина и Docker Compose)
- Live dependencies involved: Postgres в Docker

## Completion Class

- Contract complete means: `npx nx run-many -t build lint test` зелёный на трёх хранилищах; модульные тесты пакета запуска (порядок хуков, выбор отказа, выбор хранилища, `appRoot`) и помощника `httpRoutes`; образцы-нарушения новых правил ESLint (`../`, импорт между технологиями) краснеют, ноль нарушений на образце — провал.
- Integration complete means: собранные процессы (`test:config`) отказывают нужным текстом и кодом 1 на неверный env, неприменённые миграции, занятую папку PGlite, недоступный Postgres, отказ роли в миграциях; e2e на трёх хранилищах прежние ответы.
- Operational complete means: `pnpm check:all` зелёный — образ Docker с миграциями через `files`, сервис `migrate` и приложение в профиле `isolate`; остановка по SIGTERM с кодом 0.

## Final Integrated Acceptance

To call this milestone complete, we must prove:

- `pnpm check:all`: база, `build lint test`, образ, запрос к приложению в контейнере — зелёные.
- Запуск без Docker с `PERSISTENCE=postgres` даёт одну строку текста отказа и код 1, без стека Nest (`bufferLogs`).
- В `src` нет `../`, нет строковых статусов вне `*.constant-domain.ts`, нет `\\:`, нет `process.exit` вне пакета запуска; документы и каталог видов не описывают ушедших файлов (`lint:docs` зелёный, поиск по старым именам пуст).

## Architectural Decisions

### 1. Запуск приложения — пакет запуска с хуками

**Decision:**
- Новый пакет запуска (рабочее имя `@packages/bootstrap`, `bookhub/packages/bootstrap/`). Точка входа `runApp({ env, module, shutdownTimeoutMs, hooks })`; у разовой задачи (`db:migrate`) вместо `listen` — `work`, после неё процесс завершается.
- Порядок шагов держит пакет: env по схеме → создание Nest (`bufferLogs: true`, `autoFlushLogs: false`, после успешного старта `app.flushLogs()`) → `beforeStart(app)` → `listen` → `afterStart` → на SIGTERM `beforeShutdown`, `app.close()` с таймаутом, `afterShutdown`, код 0 → любой отказ в `onFailure`, код 1.
- Хуки — списками, в отдельном файле приложения `src/app.hooks.ts` (рядом с `app.module.ts`): `SERVER_HOOKS` и `MIGRATE_HOOKS` с `satisfies AppHooks`; ключи необязательны, пустые не пишутся. `main.ts` и `migrate.ts` — только объявление `runApp({ …, hooks: SERVER_HOOKS })`.
- Отказы запуска — обработчики отказа (`defineFailure(ErrorClass, текст)`) в пакетах (`PGLITE_FAILURES`, `POSTGRES_FAILURES`) и в приложении (`LIBRARY_FAILURES`); запускатель ищет `failures.find((f) => f.matches(error))` — «цепочка canHandle»; цепочки `instanceof` и `formatStartupError` нет.
- Проверка миграций — `beforeStart: [requireAppliedMigrations]` через `app.get(MIGRATIONS).pending()` у созданного приложения; отдельного контекста миграций и `logger: false` нет.
- Свои ресурсы пакеты закрывают штатными хуками Nest (`onApplicationShutdown`); хуки плана — только дела приложения с процессом.
- `app.ts` удаляется. Заменяет D097, D098 (env до Nest) и D100 (контекст миграций); тексты отказов и код 1 остаются.
- Скил eps `branching-patterns` переносится в `.claude/skills/` и приспосабливается к проекту.

**Rationale:** система в пакете, приложение её конфигурирует (слово человека, форма eps `packages/foundation/src/bootstrap/` — `run-foundation-app.ts`, `create-foundation-app.ts`, `process-safety-net.ts`); M004 приносит второе приложение. Образцы: Spring Boot `SpringApplicationRunListener` (этапы) и `FailureAnalyzer` (отказ → текст); .NET `StartingAsync/StartedAsync/StoppingAsync/StoppedAsync`; GitLab `lib/gitlab/database/migrations/pending_migrations_check.rb`; eShop `src/Shared/MigrateDbContextExtensions.cs:76-82`; eps `drizzle-shutdown.service.ts`. Прототип 2026-10-26 (Nest той же версии): по умолчанию отказ в `NestFactory.create` печатает `ERROR [ExceptionHandler]` со стеком, свой логгер не помогает; `bufferLogs: true` + `autoFlushLogs: false` дают в stderr только наш текст и код 1; после `flushLogs()` лог `AppErrorFilter` для 500 печатается; отказ в хуке после создания Nest сам не печатает.

**Alternatives Considered:**
- Запуск в `apps/library/src/bootstrap/` и вынос в M004 — файл переехал бы дважды, второе приложение копировало бы.
- Свой второй набор хуков вместо хуков Nest для ресурсов пакетов — два места для одного дела.

### 2. Хранилище в сборке — описание варианта в пакете, выбор в системе

**Decision:**
- Каждый пакет хранилища экспортирует описание варианта `definePersistence({ kind, schema, module })` (`MEMORY_PERSISTENCE`, `PGLITE_PERSISTENCE`, `POSTGRES_PERSISTENCE`): схема своих переменных (`z.object({ PERSISTENCE: z.literal(kind), … })`) и сборка модуля из проверенного env и общих опций.
- Выбор — `selectPersistence(variants, options)` в пакете запуска: `variants.find((v) => v.matches(env))`, неподключённый вид — своя ошибка (`UnknownPersistenceError`). Вариант сам проверяет свою часть env и только потом зовёт `module`, поэтому обобщённая функция TS #30581 не нужна нигде; её копии в `test/contract/support/persistence-variant.ts` и `test/e2e/support/app.ts` уходят — тесты берут тот же выбор.
- Приложение: `bootstrap/persistence/persistence.variants.ts` (рабочее имя) — `LIBRARY_PERSISTENCE = selectPersistence([...], { errorDomain: PROJECT.name, … })`; `app.module.ts` — только сборка, над `@Module` ничего.
- `onLockLost` уходит из опций PGlite: пакет бросает `PgliteLockLostError`, её ловит страховка процесса запускателя (`uncaughtException`) и ведёт путём `onFailure` (`PGLITE_FAILURES`), код 1. `process.exit` — только в запускателе.
- Тип вида хранилища модули `book` и `loan` берут из схемы приложения; карты адаптеров `BOOK_PERSISTENCE`, `LOAN_PERSISTENCE` остаются в модулях.
- Пакетам `persistence-*` разрешается зависеть от пакета запуска (новая связь в `depConstraints`); пакет запуска от хранилищ не зависит.

**Rationale:** слово человека «это должно идти пакетом». Образцы: Spring Boot — стартер приносит свои настройки и условие включения; eps `PersistenceModule.forRootAsync()`. Прототип 2026-10-26 (zod 4.6.6, TypeScript strict, node16): в пакете нет ни `as`, ни `!`; поле чужого варианта в `module` и неподключённый вид — ошибки компиляции; во время выполнения неподключённый даёт `persistence postgres is not connected`. Общую схему вариантов внутри пакета без приведения не собрать — её собирает приложение (решение 3).

**Alternatives Considered:**
- Перенести карту и функцию в `bootstrap/persistence/` приложения — обход TS остаётся в трёх местах, `process.exit` в колбэке.

### 3. Конфигурация и схемы env — имена переменных у пакетов технологий

**Decision:**
- Имя переменной принадлежит пакету технологии. Правило §7 «пакеты фундамента env не читают, имён переменных приложения не знают» отменяется одним новым решением; пакеты по-прежнему не читают `process.env` — env разбирает запускатель.
- Схемы: `persistence-pglite` — `PGLITE_DATA_DIR`, `persistence-postgres` — `DATABASE_URL`, `persistence-memory` — только `PERSISTENCE: "memory"`, `transport-http` — `HOST` и `PORT` (`HTTP_SERVER_ENV`). Тексты отказов с этими именами — в отказах того же пакета.
- Приложение только склеивает: `bootstrap/config/env.schema-config.ts` — `LIBRARY_ENV = HTTP_SERVER_ENV.and(z.discriminatedUnion("PERSISTENCE", [MEMORY_PERSISTENCE.schema, PGLITE_PERSISTENCE.schema, POSTGRES_PERSISTENCE.schema]))`; функций форматирования в нём нет.
- Удаляются `app-identity.constant-tuning.ts` (`APP` никто не импортирует), `app-config.constant-token.ts` и `app-config.module-config.ts` (хост и порт для `listen` запускатель берёт из env).
- Общий текст «Invalid environment» — в запускателе; текст про неприменённые миграции — у `requireAppliedMigrations`.
- В `bootstrap/config/` остаются `env.schema-config.ts` и `server.constant-tuning.ts`.

**Rationale:** образцы — eps `packages/config/src/infra/database.schema.ts` + `...DatabaseSchema.shape`; Spring Boot — стартер объявляет свои настройки.

**Alternatives Considered:**
- Один общий пакет `@packages/config` со схемами всех технологий — знал бы о каждой технологии, а у нас пакет на технологию.

### 4. Папка миграций от корня приложения

**Decision:**
- Путь строится от корня приложения: корень — папка ближайшего `package.json`, его находит функция пакета запуска (рабочее имя `appRoot(fromDir)`), поднимаясь вверх. Вызывается с папкой файла самого приложения (`appRoot(__dirname)`), не изнутри пакета: из `node_modules` ближайшим был бы `package.json` пакета.
- Папки объявлены один раз: `LIBRARY_MIGRATIONS = { pglite: "migrations/pglite", postgres: "migrations/postgres" }` (место и имя вида — при планировании, вместо `persistence.constant-tuning.ts`). Её берут запуск и оба конфига drizzle-kit (`out`).
- Сборка не копирует `migrations/` в `dist/migrations` (`cpSync` в `build` уходит); `package.json` приложения — `"files": ["dist", "migrations"]`, образ получает папку через `pnpm deploy`.

**Rationale:** Rails/GitLab — пути от корня приложения. Прототип 2026-10-26 (pnpm 12.14.0): `pnpm deploy --prod` с `files: ["dist", "migrations"]` кладёт миграции рядом с `dist/`, без этого — нет; `.dockerignore` папку не исключает.

**Alternatives Considered:**
- Поиск по имени пакета через `exports` (как Nomulus `classpath:sql/flyway`, `db/build.gradle:100-104,157`) — тестам хранилищ понадобилась бы сборка приложения.
- От папки запуска (eps `out: './drizzle'`) — ломается при запуске не из папки приложения.

### 5. Закрытые наборы значений домена — вид `*.constant-domain.ts`

**Decision:**
- Шесть стандартных видов постоянных модуля остаются: `*.constant-error-codes.ts`, `*.constant-operations.ts`, `*.constant-sort-keys.ts`, `*.constant-tuning.ts`, `*.constant-routes.ts`, `*.constant-sort-columns.ts` (слово человека: «очень стандартные штуки для модуля», какого-то может не быть).
- Новый вид с общим именем для знания конкретного модуля — `*.constant-domain.ts` в `domain/constants/`: объекты `as const`. У книги `BOOK_STATUSES`, `BOOK_EVENT_KINDS`, у выдачи `LOAN_STATUSES`, `LOAN_EVENT_KINDS`. Суффикс называет вид файла, а не бизнес-цель.
- Источник истины — объект: `status: z.enum(BOOK_STATUSES)`; обработчики, записи, адаптеры берут `BOOK_STATUSES.AVAILABLE`; значения в базе и ответах не меняются. Заменяет запись §6 «Статус — перечисление: `z.enum([...])`».
- Границы — прежние правила ESLint слоёв; чужой модуль `constant-domain` не берёт (§2).
- Имя задачи `"operation-keys-sweep"` — `bootstrap/schedule/schedule.constant-jobs.ts` (`SCHEDULE_JOBS.OPERATION_KEYS_SWEEP`), его берут задача и её тест.

**Rationale:** eShop `OrderStatus.cs` рядом с `Order.cs` (`Order.cs:57,101,125`); Nomulus `model/eppcommon/StatusValue.java`; GitLab `STATE_ID_MAP` (`app/models/concerns/issuable.rb:40`), `ACTIONS` (`app/models/event.rb:15`). Прототип 2026-10-26: zod 4 принимает объект в `z.enum`; drizzle-kit 1.0.0-rc.5 с `` sql`${table.status} = ${LOAN_STATUSES.ACTIVE}` `` в частичном индексе даёт `WHERE "status" = 'ACTIVE'` — новой миграции нет.

**Alternatives Considered:**
- Суффиксы по слою вместо стандартных видов — отвергнуто человеком.
- `BookSchema.shape.status.enum.AVAILABLE` — длинно, записи лезут во внутренности сущности.
- `enum` TypeScript — не обычный объект JavaScript.

### 6. Маршруты шаблоном без экранирования

**Decision:** модуль пишет адрес как в `docs/wire-contract.md` и AIP-136 (`{id}`, двоеточие — действие); перевод делает помощник `httpRoutes` из `@packages/transport-http` (`{id}` → `:id`, `:действие` → `\:`):
```ts
export const BOOK_ROUTES = httpRoutes({
  collection: "books",
  item: "{id}",
  events: "{id}/events",
  withdraw: "{id}:withdraw",
});
```
Вид `*.constant-routes.ts` и место остаются; книги и выдачи (`return`, `renew`) одновременно. Модульный тест пакета: шаблон → точно нынешняя строка. Заменяет запись §6 «двоеточие экранировано для path-to-regexp» (решение 2026-10-16).

**Rationale:** Google `google.api.http` — шаблон `"/v1/{name=books/*}:withdraw"`, код не экранирует; Spring — `@PostMapping("/{id}:withdraw")`. path-to-regexp 8.4.2 (Express 5) считает голое двоеточие параметром.

**Alternatives Considered:**
- `actionPath("withdraw")` без шаблона — адрес не похож на настоящий.

### 7. DTO по папкам запроса и ответа

**Decision:** `infrastructure/http/dto/request/` (`*.dto-request.ts`, классы с проверками) и `dto/response/` (`*.dto-response.ts`, интерфейсы). Суффиксы, формы и `http/mappers/` не меняются.

**Rationale:** GitLab — ответы отдельной папкой `lib/api/entities/`, параметры запроса в эндпоинте.

**Alternatives Considered:**
- Папки по направлению вместе с мапперами — двигает и `mappers/`.

### 8. Импорты без `../`

**Decision:** внутри приложения файл из той же папки — `./`, остальное — `@apps/<приложение>/<путь внутри src>`, как в тестах. ESLint запрещает `../` (`no-restricted-imports` в `appImports`), образец-нарушение в `test/architecture/cases/`. Около 380 импортов `src` (137 — `../../../`). Два `../` в `packages/persistence/postgres/src/testing/postgres-run-databases.ts` — форма выбирается при планировании, правило общее. Заменяет запись §1 «Имена и алиасы»: «Внутри слоёв `src/` остаются относительные пути».

**Rationale:** Go (client-go, Vault), Java (Nomulus), C# (eShop) — полное имя от корня проекта; после решения 9 папки глубже. Прототип 2026-10-26 (API ESLint, `lintText`): импорт `@apps/library/...` проверка слоёв видит — `domain` → `application` своего модуля, `cross-module`, `adjacent-adapter` ловятся, свой домен из `application` — без нарушений.

**Alternatives Considered:**
- Относительные пути внутри проекта (руководство Google по TypeScript) — `../` удлиняются. eps смешивает алиасы и `../` в одном файле — так не делать.

### 9. Раскладка `infrastructure/persistence/` — сначала технология, внутри роли

**Decision:** `infrastructure/persistence/memory|pglite|postgres/` с папками `records/`, `mappers/`, `repositories/`, `constants/`. Приставка технологии в имени файла сохраняется (слово человека): `persistence/memory/records/memory-book.record.ts`, `MemoryBookRecord`. Новое правило ESLint: технология модуля не берёт файлы другой технологии того же модуля (образец-нарушение в `cases/layers/`). Карты адаптеров и `schema` конфигов drizzle-kit получают новые пути. Та же форма — у брокеров M004 (`infrastructure/messaging/<технология>/`).

**Rationale:** Spring Data — модуль на технологию, роли внутри; eShop — одна технология на проект хранилища, роли папками (`Ordering.Infrastructure/Repositories/`, `EntityConfigurations/`, `Migrations/`); наши пакеты `packages/persistence/memory|pglite|postgres`.

**Alternatives Considered:**
- Технология без подпапок ролей — снова длинный лист.
- Роль сверху, технология внутри — технология разбросана по четырём папкам.

---

See `.gsd/DECISIONS.md` for the full append-only register. Каждое отменённое решение (D097, D098, D100, §7 «пакеты не знают имён переменных», §6 статусы и маршруты, §1 «Имена и алиасы») записывается одним новым решением при планировании или исполнении.

## Error Handling Strategy

- Все отказы процесса идут одним путём: запускатель ловит исключение старта, `work`, хуков и страховки процесса (`uncaughtException`, `unhandledRejection`), находит первый подходящий обработчик (`failures.find`), печатает его текст в stderr и выходит с кодом 1; без подходящего — ошибка как есть.
- Отказы до `listen` не печатают стек Nest (`bufferLogs: true`, `autoFlushLogs: false`); после успешного старта логи сбрасываются и идут как обычно.
- Тексты отказов прежние по смыслу (неприменённые миграции, занятая/потерянная папка PGlite, недоступный Postgres, отказ роли в миграциях, неверный env); эталоны snapshot переезжают к своим владельцам (пакетам и запускателю).
- SIGTERM: `beforeShutdown` → `app.close()` с таймаутом `SERVER.shutdownTimeoutMs` → `afterShutdown` → код 0; истёк таймаут — код 1.
- `process.exit` есть только в пакете запуска.

## Risks and Unknowns

- Около 380 импортов переписываются и десятки файлов persistence переезжают — шаблоны элементов `boundaries`, образцы `test/architecture/cases/`, конфиги drizzle-kit и карты адаптеров двигаются вместе; ноль нарушений на образце — провал.
- Пакет запуска — новая метка Nx и связь `persistence-*` → пакет запуска; ошибка в `depConstraints` даст круг или молчаливый пропуск правила.
- Отказ в `onModuleInit` пакета (`PgliteDb.open`) должен по-прежнему давать только наш текст — проверить `test:config` при переходе на `bufferLogs`.
- Смена тестовой обвязки (`persistence-variant.ts`, `e2e/support/app.ts`) на общий выбор хранилища затрагивает все уровни contract и e2e на трёх хранилищах.
- Ошибки `app.close()` в тестах при недоступном Postgres (замечание приёмки M003) — можно взять в слайс запуска.

## Existing Codebase / Prior Art

- `bookhub/apps/library/src/main.ts`, `migrate.ts`, `app.ts` — запуск, разбор env, контекст миграций, `formatStartupError` с цепочкой `instanceof` по `PgliteDataDirInUseError`, `PostgresUnavailableError`, `PostgresMigrationsDeniedError`.
- `bookhub/apps/library/src/app.module.ts` — `PERSISTENCE_MODULES`, `persistenceModuleOf<K>` (TS #30581), `onLockLost` с `process.exit`.
- `bookhub/apps/library/src/bootstrap/config/` — `app-config.constant-token.ts`, `app-config.module-config.ts`, `app-identity.constant-tuning.ts` (никем не импортируется), `env.schema-config.ts` (схемы и пять функций текста), `persistence.constant-tuning.ts` (`join(__dirname, "../../../migrations/…")`), `server.constant-tuning.ts`.
- `bookhub/apps/library/src/bootstrap/schedule/operation-keys.task-schedule.ts` — `OPERATION_KEYS_SWEEP_INTERVAL = "operation-keys-sweep"`, его берёт тест.
- `bookhub/apps/library/package.json` — `build` копирует `migrations` в `dist/migrations`, `"files": ["dist"]`; `drizzle.pglite.config.ts`, `drizzle.postgres.config.ts` — `out: "./migrations/<вид>"`.
- Статусы и виды событий строками в 31 файле обоих модулей (сущности `z.enum([...])`, записи, адаптеры, обработчики, частичный индекс `` sql`${table.status} = 'ACTIVE'` ``).
- `modules/*/infrastructure/http/constants/*.constant-routes.ts` — `":id\\:withdraw"`, `":id\\:return"`, `":id\\:renew"`.
- `modules/*/infrastructure/http/dto/` — запросы и ответы одним листом; `modules/*/infrastructure/persistence/{constants,mappers,records,repositories}/` — технология только приставкой.
- `bookhub/eslint.config.mjs` — правила слоёв `boundaries`, `appImports`, `local/no-comments`; `bookhub/tsconfig.base.json` — алиас `@apps/library/*`.
- Справка: eps `packages/foundation/src/bootstrap/run-foundation-app.ts`, `process-safety-net.ts`, `.claude/skills/branching-patterns/`.

## Relevant Requirements

- R004 — хранилища через `PERSISTENCE` сохраняются и выбираются декларативно (описания вариантов в пакетах).
- R006 — запуск на любом хранилище одной переменной и понятные отказы запуска сохраняются в новой форме.

## Scope

### In Scope

- Пакет запуска, `app.hooks.ts`, обработчики отказов в пакетах и приложении, удаление `app.ts`; перенос и адаптация скила `branching-patterns` в `.claude/skills/`.
- Описания вариантов хранилища в пакетах, `selectPersistence`, чистый `app.module.ts`, `PgliteLockLostError` вместо `onLockLost`.
- Схемы env в пакетах технологий, склейка в приложении, удаление `APP`, `SERVER_CONFIG`, `AppConfigModule`.
- Миграции от корня приложения, `files` вместо копирования в `dist`.
- `*.constant-domain.ts` у книг и выдач, `schedule.constant-jobs.ts`.
- `httpRoutes` и шаблоны маршрутов.
- `dto/request/`, `dto/response/`.
- Импорты без `../` и правило ESLint.
- `persistence/<технология>/<роль>/` и правило ESLint о технологиях.
- **Документы и правила вместе с кодом** (слово человека «не забудь исправить доку»): каждый слайс правит места старой формы — `docs/architecture.md` §1 (таблица слоёв с `app.ts`, раскладка модуля, «Имена и алиасы», таблица меток Nx), §3 (PGlite: потеря блокировки, `pending`, путь миграций, примеры с `status === "ACTIVE"`), §6 (каталог видов, «Статус — перечисление», `*.constant-routes.ts`, «Грамматика маршрутов», `*.repository.ts`/`*.queries.ts`), §7 («Уровни», «Хранилище и Compose», правило о пакетах фундамента); `docs/wire-contract.md` (где что живёт), `docs/idempotency.md`, `bookhub/README.md`, `bookhub/apps/library/README.md`, `bookhub/Dockerfile`, `.claude/skills/symmetry/examples.md`. Слайс не закрыт, пока документ описывает старое; ссылки ловит `lint:docs`.
- **Каталог видов и правила без противоречий** (слово человека): в каждом слайсе, который убирает или добавляет вид файла, ушедшие виды удаляются из правил, новые вносятся предварительной строкой. Уже расходится: в каталоге §6 нет `*.task-schedule.ts`, `*.module-schedule.ts`, `*.constant-operations.ts` — вносятся в первом слайсе. Уходят `*.module-config.ts`, `*.constant-token.ts`, `app.ts`, `persistence.constant-tuning.ts`; приходят `app.hooks.ts`, файл выбора хранилища, `LIBRARY_FAILURES`, постоянная папок миграций, `*.constant-domain.ts`, `*.constant-jobs.ts`. GSD-знание L014 (про `logger: false` в `app.ts`) устаревает вместе с `app.ts`. Окончательная формулировка каждого правила — отдельный проход после конца проекта.

### Out of Scope / Non-Goals

- Новые хранилища, брокеры, второе приложение (M004+).
- Наблюдаемость, CI.
- Окончательная редакция правил видов файлов.

## Technical Constraints

- `CLAUDE.md`: симметрия решений (одна форма во всех модулях и пакетах), строго по GSD, без комментариев — причины решений в `docs/architecture.md`.
- Модули `book` и `loan` меняются одновременно.
- Значения на проводе и в базе не меняются; новых миграций схемы нет.
- TypeScript strict без `as`/`!` в новых пакетных функциях выбора (проверено прототипом).
- Nx 24, ESLint 10, zod 4.6.6, drizzle-orm/kit 1.0.0-rc.5, Nest 11, Express 5 (path-to-regexp 8.4.2), pnpm 12.14.0.

## Integration Points

- Nx и ESLint (`eslint.config.mjs`, `depConstraints`, `boundaries`) — новая метка пакета запуска, новые правила, сдвиг шаблонов элементов.
- drizzle-kit — конфиги берут общую постоянную папок миграций и новые пути записей.
- Docker Compose и `Dockerfile` — миграции в образе через `pnpm deploy` и `files`.
- Postgres в Docker — `test:postgres`, `test:config`, `check:all`.

## Testing Requirements

- Unit пакета запуска: порядок хуков, код выхода, выбор отказа, страховка процесса, `appRoot`, `selectPersistence` (вариант, неподключённый вид).
- Unit `httpRoutes`: точное равенство с нынешними строками маршрутизатора.
- `test:architecture`: образцы-нарушения `../` и импорта между технологиями; все образцы слоёв на новой раскладке.
- `test:memory`, `test:pglite`, `test:postgres`: contract и e2e на общем выборе хранилища, прежние ответы.
- `test:config`: отказы собранных `main.js` и `migrate.js` — только текст и код 1, без стека; SIGTERM — код 0.
- `lint:docs` и `lint` (`local/no-comments`) зелёные.

## Acceptance Criteria

- Запуск: `main.ts`/`migrate.ts` — только `runApp`; `app.ts` нет; в `src` нет `instanceof`-цепочек и `process.exit`; `test:config` зелёный.
- Хранилище: над `@Module` в `app.module.ts` ничего; копий TS #30581 в тестах нет; потеря блокировки PGlite — код 1 через `PGLITE_FAILURES`.
- Env: схемы в пакетах, `env.schema-config.ts` только склеивает; удалённые файлы нигде не упомянуты.
- Миграции: нет `../../../` и `cpSync`; `pnpm check:all` зелёный с миграциями в образе.
- Постоянные: строк статусов и видов событий вне `*.constant-domain.ts` нет; миграции не изменились.
- Маршруты: `\\:` в модулях нет; e2e прежние.
- DTO: `dto/request/` и `dto/response/` у обоих модулей.
- Импорты: `../` в `src` нет, правило ESLint и образец краснеют.
- Persistence: `persistence/<технология>/<роль>/` у обоих модулей, правило между технологиями и образец.
- Документы и каталог видов совпадают с кодом в каждом слайсе.
- Итог: `npx nx run-many -t build lint test` на трёх хранилищах и `pnpm check:all` зелёные.

## Open Questions

- Имена новых видов файлов (выбор хранилища, отказы приложения, постоянная папок миграций) и имя пакета запуска — фиксируются при планировании.
- Форма для двух `../` в `postgres-run-databases.ts` — при планировании.
- Деление на слайсы — при планировании; ошибки `app.close()` в тестах без Postgres — по возможности в слайс запуска.
<!-- gsd:state-version=675:1 -->
