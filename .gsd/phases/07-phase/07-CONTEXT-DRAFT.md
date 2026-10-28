# M007: Чистка эталона

**Status:** Draft — обсуждение идёт по одному вопросу в чате (2026-10-26). Вопросы 1–8 решены, вопрос 9 открыт.

## Зачем

Перед событиями (M004) эталон bookhub должен быть декларативным, расширяемым и с разделённой ответственностью (SOLID, GRASP): файлы запуска, сборки и конфигурации смешивают роли, в коде магические строки, ручное экранирование маршрутов, раскладки папок «одним листом». M004 добавит второе приложение и пакеты `contracts`/`messaging`, они должны копировать уже чистую форму.

## Подходы пересматриваются

Слово человека 2026-10-26: «поведение не меняется» — неверная рамка. Подходы меняются там, где референсы показывают, что так правильнее; тесты и эталоны текстов меняются вместе с подходом. Приёмка — `npx nx run-many -t build lint test` на трёх хранилищах и `pnpm check:all` зелёные.

## Как ведётся обсуждение (слово человека 2026-10-26)

Каждый вопрос — коротко, простыми словами, без лишней терминологии, с примерами решения; перед вопросом — ресерч на референсах (eshop, Nomulus, GitLab, client-go, Vault, spring-data-commons, общие стандарты). eps — наш собственный проект: смотреть только для справки, мнение он не склоняет.

## Документы правятся вместе с кодом (слово человека 2026-10-26: «не забудь исправить доку»)

Каждое решение милстоуна входит в слайс вместе с правкой документов, которые описывают старую форму; слайс не закрыт, пока документ описывает старое. Места старой формы на 2026-10-26:

- `docs/architecture.md` §7 «Уровни» (строки ~501–507: паспорт `APP` в `app-identity.constant-tuning.ts`, «одна zod-схема» в `env.schema-config.ts`, `app-config.module-config.ts` как единственное место чтения `process.env`, `SERVER_CONFIG`; правило «Пакеты фундамента … env не читают, имён переменных приложения не знают», `onLockLost`, `PERSISTENCE_MIGRATIONS`);
- `docs/architecture.md` §7 «Хранилище и Compose» (строки ~520–521: `persistenceSchema`, карта `PERSISTENCE_MODULES` в `app.module.ts`, «Отказ настройки — до старта Nest», `formatStartupError` в `app.ts`);
- `docs/architecture.md` §1 (таблица слоёв называет `app.ts`; таблица меток Nx — новый пакет запуска и связь `persistence-*` → пакет запуска), §3 (PGlite: потеря блокировки, `main.ts` спрашивает `pending`; путь миграций), §6 «Сборка» (виды `*.constant-token.ts`, `*.constant-tuning.ts` с паспортом `APP`);
- `bookhub/apps/library/README.md` (строка ~41 «по одной на поле схемы `env.schema-config`», ~244–245 описания `app.ts` и `app.module.ts` с `AppConfigModule`);
- `bookhub/README.md`, `docs/idempotency.md`, `docs/wire-contract.md`, `bookhub/Dockerfile` (строка о миграциях в `dist/migrations`) — там, где названы перенесённые файлы; ссылки проверяет `lint:docs`.

## Решено

### 1. Запуск приложения (решено человеком 2026-10-26)

- Новый пакет запуска (рабочее имя `@packages/bootstrap`, `bookhub/packages/bootstrap/`) по образцу eps `packages/foundation/src/bootstrap/` (`run-foundation-app.ts`, `create-foundation-app.ts`, `process-safety-net.ts`). Точка входа `runApp({ env, module, shutdownTimeoutMs, hooks })`; у разовой задачи (`db:migrate`) вместо `listen` — `work`, после неё процесс завершается.
- Порядок шагов держит пакет: env по схеме → создание Nest (`bufferLogs: true`, `autoFlushLogs: false`, после успешного старта `app.flushLogs()`) → `beforeStart(app)` → `listen` → `afterStart` → на SIGTERM `beforeShutdown`, `app.close()` с таймаутом, `afterShutdown`, код 0 → любой отказ в `onFailure`, код 1.
- Хуки — списками, в отдельном файле приложения `src/app.hooks.ts` (рядом с `app.module.ts`): `SERVER_HOOKS` и `MIGRATE_HOOKS` с `satisfies AppHooks`; ключи необязательны, пустые не пишутся. `main.ts` и `migrate.ts` — только объявление `runApp({ …, hooks: SERVER_HOOKS })`.
- Отказы запуска — обработчики отказа (`defineFailure(ErrorClass, текст)`) в пакетах (`PGLITE_FAILURES`, `POSTGRES_FAILURES`) и в приложении (`LIBRARY_FAILURES`); запускатель ищет `failures.find((f) => f.matches(error))` — образец «цепочка canHandle» скила ветвлений; цепочки `instanceof` и `formatStartupError` нет. Образец — Spring Boot `FailureAnalyzer`.
- Проверка миграций — `beforeStart: [requireAppliedMigrations]` через `app.get(MIGRATIONS).pending()` у созданного приложения (образец GitLab `pending_migrations_check.rb`, eShop `MigrateDbContextExtensions.cs:76-82`); отдельного контекста миграций и `logger: false` нет.
- Свои ресурсы пакеты закрывают штатными хуками Nest (`onApplicationShutdown`), как eps `drizzle-shutdown.service.ts`; хуки плана — только дела приложения с процессом.
- `app.ts` удаляется. Заменяет решения D097, D098 (env до Nest) и D100 (контекст миграций); тексты отказов и код 1 остаются.
- Прототип 2026-10-26 (Nest той же версии, во временной папке): по умолчанию отказ в `NestFactory.create` печатает `ERROR [ExceptionHandler]` со стеком; свой логгер не помогает; `bufferLogs: true` + `autoFlushLogs: false` дают в stderr только наш текст и код 1; после `flushLogs()` лог `AppErrorFilter` для 500 печатается; отказ в хуке после создания Nest сам не печатает.
- Скил eps `branching-patterns` переносится в `.claude/skills/` и приспосабливается к проекту.

### 2. Хранилище в сборке (решено человеком 2026-10-26: «это должно идти пакетом»)

- Каждый пакет хранилища экспортирует описание варианта `definePersistence({ kind, schema, module })` (`MEMORY_PERSISTENCE`, `PGLITE_PERSISTENCE`, `POSTGRES_PERSISTENCE`): схема своих переменных (`z.object({ PERSISTENCE: z.literal(kind), … })`) и сборка модуля из уже проверенного env и общих опций.
- Выбор — `selectPersistence(variants, options)` в пакете запуска: `variants.find((v) => v.matches(env))` (цепочка canHandle), неподключённый вид — своя ошибка (`UnknownPersistenceError`). Вариант сам проверяет свою часть env (`schema.parse`) и только потом зовёт `module`, поэтому обобщённая функция TS #30581 не нужна нигде, и её копии в `test/contract/support/persistence-variant.ts` и `test/e2e/support/app.ts` уходят — тесты берут тот же выбор.
- Прототип 2026-10-26 (zod 4.6.6, TypeScript strict, node16): в пакете нет ни `as`, ни `!`; поле чужого варианта в `module` — ошибка компиляции; тип вида выводится из схемы env, неподключённый вид — ошибка компиляции; во время выполнения выбирается нужный вариант, неподключённый даёт `persistence postgres is not connected`. Общую схему вариантов внутри пакета без приведения не собрать: `z.discriminatedUnion("PERSISTENCE", […])` собирает приложение из схем пакетов (вопрос 3).
- Приложение: `bootstrap/persistence/persistence.variants.ts` (рабочее имя) — `LIBRARY_PERSISTENCE = selectPersistence([...], { errorDomain: PROJECT.name, … })`; `app.module.ts` — только сборка (`LIBRARY_PERSISTENCE.module(env)` в `imports`), над `@Module` ничего.
- `onLockLost` уходит из опций PGlite: пакет бросает `PgliteLockLostError`, её ловит страховка процесса запускателя (как `installProcessSafetyNet` eps на `uncaughtException`) и ведёт обычным путём `onFailure` (`PGLITE_FAILURES`), код 1. `process.exit` — только в запускателе.
- Тип вида хранилища модули `book` и `loan` берут из схемы приложения, карты адаптеров (`BOOK_PERSISTENCE`, `LOAN_PERSISTENCE`) остаются в модулях.
- Пакетам `persistence-*` разрешается зависеть от пакета запуска (новая связь в `depConstraints`); пакет запуска от хранилищ не зависит, круга нет.

### 3. Конфигурация и схемы env (решено человеком 2026-10-26: «первый вариант», «не забудь исправить доку»)

- Имя переменной принадлежит пакету технологии (образцы: eps `packages/config/src/infra/database.schema.ts` + `...DatabaseSchema.shape` в приложении; Spring Boot — стартер объявляет свои настройки). Правило §7 `docs/architecture.md` «пакеты фундамента env не читают, имён переменных приложения не знают» отменяется одним новым решением; пакеты по-прежнему не читают `process.env` сами — env разбирает запускатель.
- Схемы по пакетам технологий: `persistence-pglite` — `PGLITE_DATA_DIR`, `persistence-postgres` — `DATABASE_URL`, `persistence-memory` — только `PERSISTENCE: "memory"`, `transport-http` — `HOST` и `PORT` (`HTTP_SERVER_ENV`, как `GrpcSchema` eps). Тексты отказов с именами этих переменных — в отказах того же пакета (`PGLITE_FAILURES`, `POSTGRES_FAILURES`).
- Приложение только склеивает куски: `bootstrap/config/env.schema-config.ts` — `LIBRARY_ENV = HTTP_SERVER_ENV.and(z.discriminatedUnion("PERSISTENCE", [MEMORY_PERSISTENCE.schema, PGLITE_PERSISTENCE.schema, POSTGRES_PERSISTENCE.schema]))`; функций форматирования в нём нет.
- Удаляются: `app-identity.constant-tuning.ts` (`APP` никто не импортирует), `app-config.constant-token.ts` и `app-config.module-config.ts` (`SERVER_CONFIG`, `AppConfigModule` — хост и порт для `listen` запускатель берёт из env, разобранного схемой `transport-http`).
- Общий текст «Invalid environment» — в запускателе; текст про неприменённые миграции — у проверки `requireAppliedMigrations`.
- В `bootstrap/config/` остаются `env.schema-config.ts` (склейка) и `server.constant-tuning.ts`; `persistence.constant-tuning.ts` заменяется по решению 4.
- Отвергнуто: один общий пакет `@packages/config` со схемами всех технологий (как eps буквально) — знал бы о каждой технологии сразу, а у нас пакет на технологию.
- Документы: §7 «Уровни» и «Хранилище и Compose», таблица видов §6, README приложения — переписываются в том же слайсе.

### 4. Папка миграций от корня приложения (решено человеком 2026-10-26: «берём»)

- Путь к миграциям строится от корня приложения, как в Rails (`<корень>/db/migrate`): корень — папка ближайшего `package.json`, его находит функция пакета запуска (рабочее имя `appRoot(fromDir)`), поднимаясь от переданной папки вверх; жёсткой глубины `../../../` нет. Вызывается с папкой файла самого приложения (`appRoot(__dirname)` в файле приложения), а не изнутри пакета: из `node_modules` ближайшим был бы `package.json` пакета.
- Папки миграций объявлены один раз относительно корня: `LIBRARY_MIGRATIONS = { pglite: "migrations/pglite", postgres: "migrations/postgres" }` (место и имя вида — при планировании, вместо `persistence.constant-tuning.ts`). Эту постоянную берут и запуск, и оба конфига drizzle-kit (`drizzle.pglite.config.ts`, `drizzle.postgres.config.ts`, `out`), второго источника пути нет.
- Сборка больше не копирует `migrations/` в `dist/migrations` (команда `cpSync` в `build` приложения уходит); в `package.json` приложения `"files": ["dist", "migrations"]`, образ Docker получает папку через `pnpm deploy`. Путь одинаков из `src`, из `dist` и в контейнере: `<корень>/migrations/<вид>`.
- Прототип 2026-10-26 (pnpm 12.14.0, временная рабочая область): `pnpm --filter <app> deploy --prod` с `files: ["dist", "migrations"]` кладёт `migrations/pglite/<метка>/migration.sql` рядом с `dist/`; без `migrations` в `files` папки в результате нет. `.dockerignore` папку `migrations` не исключает.
- Образцы: Rails/GitLab — пути от корня приложения; Nomulus — миграции внутри собранного архива, поиск по имени `classpath:sql/flyway` (`db/build.gradle:100-104,157`); eShop — миграции скомпилированы в сборку (`Ordering.Infrastructure/Migrations/*.cs`). Отвергнуто: поиск по имени пакета через `exports` (тестам хранилищ понадобилась бы сборка приложения); путь от папки запуска, как eps `out: './drizzle'` (ломается при запуске не из папки приложения).
- Документы: §3 и §7 `docs/architecture.md` (`PERSISTENCE_MIGRATIONS`, «Сборка копирует migrations/»), строка о миграциях в `bookhub/Dockerfile`, README приложения.

### 5. Закрытые наборы значений домена (решено человеком 2026-10-26: «хорошо»)

- Шесть стандартных видов постоянных модуля остаются как есть: `*.constant-error-codes.ts`, `*.constant-operations.ts`, `*.constant-sort-keys.ts`, `*.constant-tuning.ts`, `*.constant-routes.ts`, `*.constant-sort-columns.ts` — это вопросы, которые есть у любого модуля (слово человека: «очень стандартные штуки для модуля», какого-то может не быть).
- Новый вид с общим именем для знания конкретного модуля — `*.constant-domain.ts` в `domain/constants/`: закрытые наборы значений домена объектами `as const`. У книги `BOOK_STATUSES` и `BOOK_EVENT_KINDS`, у выдачи `LOAN_STATUSES` и `LOAN_EVENT_KINDS`; в другом модуле там будет своё или ничего. Суффикс называет вид файла, а не бизнес-цель.
- Источник истины — этот объект: сущность `status: z.enum(BOOK_STATUSES)` (zod 4 принимает объект, список значений тот же — проверено), обработчики, записи и адаптеры берут `BOOK_STATUSES.AVAILABLE`, а не строку; значения в базе и в ответах не меняются. Заменяет запись §6 «Статус — перечисление: `z.enum([...])` в сущности».
- Границы — прежние правила ESLint слоёв: `constant-domain` берут domain, application и infrastructure своего модуля; чужой модуль его не берёт (словарь статусов книги не протекает в выдачи, §2).
- Имя задачи расписания `"operation-keys-sweep"` — стандартный вид приложения `bootstrap/schedule/schedule.constant-jobs.ts` (`SCHEDULE_JOBS.OPERATION_KEYS_SWEEP`), а не экспорт из файла задачи; его берут задача и её тест.
- Прототип 2026-10-26 (drizzle-kit 1.0.0-rc.5): `uniqueIndex(...).where(sql`${table.status} = ${LOAN_STATUSES.ACTIVE}`)` даёт в миграции `WHERE "status" = 'ACTIVE'` — тот же текст, что сейчас; `sql.raw` не нужен, новой миграции нет.
- Образцы: eShop `OrderStatus.cs` рядом с `Order.cs`, обращение `OrderStatus.Paid` (`Order.cs:57,101,125`); Nomulus `model/eppcommon/StatusValue.java`; GitLab `STATE_ID_MAP` (`app/models/concerns/issuable.rb:40`) и `ACTIONS` (`app/models/event.rb:15`); для справки eps — вид `constant-domain` в `domain/*/constants`. Отвергнуто: брать значения из схемы `BookSchema.shape.status.enum.AVAILABLE` (длинно, записи лезут во внутренности сущности); `enum` TypeScript (не обычный объект JavaScript).
- Документы: §6 «Домен, хранение, словари» и правило «Статус — перечисление» §6, §3 (условия и ключи `status === "ACTIVE"`), примеры в `docs/architecture.md` §3 (`MEMORY_LOAN_CONSTRAINTS`, `POSTGRES_LOAN_TABLE`).

### 6. Маршруты шаблоном без экранирования (решено человеком 2026-10-26: «берём»)

- Модуль пишет адрес так же, как он записан в `docs/wire-contract.md` и у Google AIP-136: параметр в фигурных скобках, двоеточие — действие. Перевод в синтаксис маршрутизатора делает общий помощник `httpRoutes` из `@packages/transport-http`: `{id}` → `:id`, двоеточие действия → `\:` (path-to-regexp 8.4.2 в Express 5 считает голое двоеточие началом параметра).
  ```ts
  export const BOOK_ROUTES = httpRoutes({
    collection: "books",
    item: "{id}",
    events: "{id}/events",
    withdraw: "{id}:withdraw",
  });
  ```
- Вид файла `*.constant-routes.ts` и его место остаются; меняется только запись путей, у книг и выдач одновременно (`return`, `renew` у выдач). Ручного `\\:` в модулях нет. Помощник проверяет модульный тест пакета (вход шаблона → строка маршрутизатора, точное равенство с нынешними строками), ответы HTTP прежние — их держат e2e.
- Образцы: Google `google.api.http` — шаблон `"/v1/{name=books/*}:withdraw"`, в маршрут его переводит шлюз, код не экранирует; Spring — двоеточие в пути обычный символ (`@PostMapping("/{id}:withdraw")`). В eShop и Nomulus действий через двоеточие нет. Отвергнуто: конструктор без шаблона `actionPath("withdraw")` (адрес в файле не похож на настоящий); оставить как есть (против замечания человека).
- Заменяет запись §6 о `*.constant-routes.ts` («двоеточие экранировано для path-to-regexp», решение 2026-10-16) и примеры `return: ":id\\:return"` в §6 «Грамматика маршрутов».
- Документы: §6 строка `*.constant-routes.ts` и правило «Грамматика маршрутов», таблица в `docs/wire-contract.md` (раздел «где что живёт» — помощник `httpRoutes` в `transport-http`).

### 7. DTO по папкам запроса и ответа (решено человеком 2026-10-26: «да»)

- `infrastructure/http/dto/` у каждого модуля делится на две папки: `dto/request/` (`*.dto-request.ts` — классы с проверками формы) и `dto/response/` (`*.dto-response.ts` — интерфейсы ответа). Суффиксы, формы и папка `http/mappers/` не меняются.
- Образцы: GitLab — формы ответа отдельной папкой `lib/api/entities/`, параметры запроса в самом эндпоинте (`params do` в `lib/api/issues.rb`); eShop держит модели одной папкой (`Catalog.API/Model/`) — не взято. Отвергнуто: папки по направлению вместе с мапперами (`http/request/` с маппером запроса) — двигает и `mappers/`.
- Документы и правила: §1 (раскладка модуля, строки `dto/`), §6 HTTP, таблица пар `.claude/skills/symmetry/examples.md` (пути `dto/`), образцы слоёв ESLint, если шаблоны элементов завязаны на папку.

### 8. Импорты без `../` (решено человеком 2026-10-26: «берём»)

- Внутри приложения файл из той же папки подключается через `./`, всё остальное — по имени `@apps/<приложение>/<путь внутри src>`, тем же алиасом, что уже берут тесты: `src` и `test` пишут одинаково. Подъёмов `../` нет; ESLint запрещает их правилом (`no-restricted-imports`, шаблон `../*` в общем блоке `appImports`), образец-нарушение рядом с прочими в `test/architecture/cases/`. Переписываются около 380 импортов `src` (137 из них — `../../../`).
- Пакеты: в `src` пакетов `../` два, оба в `packages/persistence/postgres/src/testing/postgres-run-databases.ts`; форма для них (своё имя пакета или раскладка без подпапки) выбирается при планировании, правило «без `../`» общее.
- Прототип 2026-10-26 (API ESLint, `lintText` на путях настоящего `src`, файлы не менялись): импорт по имени `@apps/library/...` проверка слоёв видит и с нынешними настройками — резолвер TypeScript раскрывает путь, файл считается своим: `domain` → `application` своего модуля — нарушение `domain`, `application` выдач → домен книг — `cross-module`, `http` → `persistence` своего модуля — `adjacent-adapter`, `application` → свой домен — без нарушений. Тот же итог без `@apps/*` во `flag-as-external`.
- Образцы: Go (client-go, Vault), Java (Nomulus), C# (eShop) подключают файл полным именем от корня проекта, путей `../` в этих языках нет; руководство Google по TypeScript советует относительные пути внутри проекта — не взято: после решения 9 папки станут глубже. Для справки eps смешивает алиасы и `../` в одном файле (20 файлов `apps/identity`) — так не делать.
- Заменяет запись §1 «Имена и алиасы»: «Внутри слоёв `src/` остаются относительные пути, их направление держит ESLint».
- Документы и правила: §1 «Имена и алиасы» и таблица правил слоёв (новая строка о `../`), README приложения, если там описаны импорты.

### Каталог видов и правила без противоречий (слово человека 2026-10-26)

- Правила, где перечислены файлы: каталог видов `docs/architecture.md` §6 (27 видов), таблица разрешённых импортов §1 (строка `bootstrap/`, `app.ts`, `main.ts`, `*.module.ts`), таблица пар `.claude/skills/symmetry/examples.md`, README приложения; GSD-знание L014 (про `logger: false` в `app.ts`) устаревает вместе с `app.ts`.
- В каждом слайсе, который убирает или добавляет вид файла, в том же слайсе: удалить из правил ушедшие виды и внести новые предварительной строкой. Окончательная формулировка каждого правила — отдельный проход после конца проекта; сейчас цель — чтобы правила не противоречили коду.
- Уже расходится (факт 2026-10-26): в каталоге §6 нет `*.task-schedule.ts`, `*.module-schedule.ts`, `*.constant-operations.ts`, хотя файлы есть в коде — вносятся в первом же слайсе.
- По решениям 1–6 уходят: `*.module-config.ts`, `*.constant-token.ts` (единственный пользователь — `SERVER_CONFIG`), `app.ts` из таблицы §1, `persistence.constant-tuning.ts`. Приходят: `app.hooks.ts` (хуки запуска), файл выбора хранилища приложения, отказы запуска приложения (`LIBRARY_FAILURES`), постоянная папок миграций, `*.constant-domain.ts`, `*.constant-jobs.ts`; имена видов фиксируются при планировании. Пакет запуска — строка в таблице пакетов §1 и метка в `depConstraints`.

## Открытые вопросы

9. Раскладка `infrastructure/persistence/`: технология папкой или роли, не одним листом.

## Ограничения

- `CLAUDE.md`: симметрия решений, строго по GSD, без комментариев.
- Каждое отменённое решение — одно новое решение и правка `docs/architecture.md`, `docs/wire-contract.md` там, где описана старая форма.
- Проверки ESLint слоёв и образцы `test/architecture/cases/` двигаются вместе с раскладкой.
- Модули `book` и `loan` меняются одновременно.

## Зависимости

После M003 (завершён). M004 зависит от M007.

## Вне объёма

Новые хранилища и брокеры, наблюдаемость. Ошибки `app.close()` в тестах при недоступном Postgres — можно взять в слайс запуска.
<!-- gsd:state-version=675:1 -->
