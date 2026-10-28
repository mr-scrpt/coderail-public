# M007: Чистка эталона

**Vision:** Эталон bookhub перед M004 приходит к одной чистой форме: запуск, сборка и конфигурация разрезаны по ответственности, система запуска живёт в пакете @packages/bootstrap, а приложение её только конфигурирует (runApp + app.hooks.ts); варианты хранилища и имена переменных принадлежат пакетам технологий; папка миграций строится от корня приложения; статусы, виды событий, имя задачи и маршруты имеют один источник истины; DTO, импорты и infrastructure/persistence/ разложены по одной схеме в обоих модулях. Ответы HTTP, значения в базе и на проводе не меняются; подходы меняются там, где референсы показывают, что так правильнее, а тесты, эталоны текстов и документы меняются вместе с подходом.

## Success Criteria

- main.ts и migrate.ts — только объявление runApp({ env, module, shutdownTimeoutMs, hooks }); хуки — в src/app.hooks.ts; app.ts нет; в src нет process.exit и цепочек instanceof.
- Собранные main.js и migrate.js на неверный env, неприменённые миграции, занятую или потерянную папку PGlite, недоступный Postgres и отказ роли в миграциях печатают одну строку нашего текста без стека Nest и выходят с кодом 1; SIGTERM — код 0.
- Над @Module в app.module.ts ничего нет; вариант хранилища выбирается selectPersistence из описаний пакетов; копий обхода TS #30581 в тестах нет; схемы env — в пакетах технологий, приложение их только склеивает.
- Миграции берутся от корня приложения (appRoot + LIBRARY_MIGRATIONS), сборка их не копирует, образ получает их через files и pnpm deploy.
- Строк статусов и видов событий вне *.constant-domain.ts нет; маршруты пишутся шаблоном через httpRoutes без \\:; drizzle-kit generate не даёт новых миграций.
- В src нет ../; DTO лежат в dto/request и dto/response; persistence — в persistence/<технология>/<роль>/; правила ESLint (../, импорт между технологиями) краснеют на образцах.
- docs/architecture.md, wire-contract.md, idempotency.md, README, Dockerfile и скил symmetry описывают новую форму; lint:docs зелёный; поиск по старым именам файлов пуст.
- npx nx run-many -t build lint test на трёх хранилищах и pnpm check:all зелёные.

## Slices

- [ ] **S01: Пакет запуска: runApp, хуки и отказы** `risk:high` `depends:[]`
  > After this: test:config на собранных main.js и migrate.js: неверный env, неприменённые миграции, занятая папка PGlite, недоступный Postgres, отказ роли в миграциях — одна строка текста в stderr без стека Nest и код 1; SIGTERM — код 0. main.ts и migrate.ts — только runApp({ … hooks: SERVER_HOOKS|MIGRATE_HOOKS }); rg 'process.exit|instanceof' apps/library/src пуст; unit пакета запуска (порядок хуков, выбор отказа, страховка процесса, потеря блокировки PGlite) зелёный.

- [ ] **S02: Импорты без ..-и правило ESLint** `risk:medium` `depends:[S01]`
  > After this: rg 'from "\.\./' в src приложений и пакетов пуст; test:architecture: новый образец-нарушение ../ краснеет с точным сообщением, прежние образцы слоёв (cross-module, adjacent-adapter, domain → application) краснеют с алиасами; npx nx run-many -t build lint test зелёный.

- [ ] **S03: Хранилище и env пакетами технологий** `risk:high` `depends:[S01,S02]`
  > After this: Над @Module в app.module.ts ничего; unit selectPersistence: вариант выбирается, неподключённый вид — UnknownPersistenceError с текстом «persistence postgres is not connected»; test:memory, test:pglite, test:postgres — прежние ответы через тот же выбор, что в приложении; копий обхода TS #30581 в test/ нет; test:config: PERSISTENCE=postgres без базы — одна строка и код 1; pnpm start:native отвечает как прежде.

- [ ] **S04: Миграции от корня приложения и образ** `risk:medium` `depends:[S03]`
  > After this: pnpm check:all зелёный: образ собран через pnpm deploy с migrations рядом с dist, сервис migrate применяет миграции, приложение в профиле isolate отвечает; rg 'cpSync|\.\./\.\./\.\./migrations' пуст; unit appRoot зелёный; db:generate:pglite и db:generate:postgres печатают «No schema changes».

- [ ] **S05: Один источник истины для статусов, событий, задачи и маршрутов** `risk:low` `depends:[S02]`
  > After this: rg строк статусов и видов событий в src вне *.constant-domain.ts пуст; rg '\\\\:' в modules пуст; unit httpRoutes: шаблон «{id}:withdraw» → точно «:id\\:withdraw» (и return, renew); e2e на трёх хранилищах прежние ответы; db:generate:* — «No schema changes».

- [ ] **S06: Раскладка модуля: dto по направлению, persistence по технологии и итоговая приёмка** `risk:medium` `depends:[S04,S05]`
  > After this: Дерево обоих модулей на новой раскладке; test:architecture: образец-нарушение импорта memory → pglite в cases/layers краснеет; db:generate:* — «No schema changes» с новыми путями schema; npx nx run-many -t build lint test и pnpm check:all зелёные; rg по старым путям и именам файлов в src, test и docs пуст.

## Boundary Map

| Граница | Кто даёт | Кто берёт | Слайс |
|---|---|---|---|
| `runApp({ env, module, shutdownTimeoutMs, hooks })`, `AppHooks`, режим `work` | `@packages/bootstrap` | `apps/library/src/main.ts`, `migrate.ts`, `app.hooks.ts` | S01 |
| `defineFailure(ErrorClass, текст)`, `PGLITE_FAILURES`, `POSTGRES_FAILURES`, `LIBRARY_FAILURES` | пакеты хранилищ, приложение | запускатель (`failures.find`) | S01 |
| `requireAppliedMigrations` (хук `beforeStart`, `app.get(MIGRATIONS).pending()`) | `@packages/bootstrap` + `@packages/core` (`MIGRATIONS`) | `SERVER_HOOKS` | S01 |
| `PgliteLockLostError` → страховка процесса → `onFailure`, код 1 | `@packages/persistence-pglite` | запускатель | S01 |
| `no-restricted-imports` против `../` | `bookhub/eslint.config.mjs` | все `src` приложений и пакетов | S02 |
| `definePersistence({ kind, schema, module })`, `selectPersistence(variants, options)`, `UnknownPersistenceError` | пакеты `persistence-*` / `@packages/bootstrap` | `bootstrap/persistence/library.constant-persistence.ts`, `test/contract`, `test/e2e` | S03 |
| `HTTP_SERVER_ENV`, схемы `PGLITE_DATA_DIR`, `DATABASE_URL` | пакеты технологий | `bootstrap/config/env.schema-config.ts` (`LIBRARY_ENV`) | S03 |
| `appRoot(fromDir)`, `LIBRARY_MIGRATIONS` | `@packages/bootstrap` / приложение | запуск, `drizzle.*.config.ts`, `files` в `package.json`, `Dockerfile` | S04 |
| `BOOK_STATUSES`, `BOOK_EVENT_KINDS`, `LOAN_STATUSES`, `LOAN_EVENT_KINDS`, `SCHEDULE_JOBS` | `*.constant-domain.ts`, `schedule.constant-jobs.ts` | сущности, обработчики, записи, адаптеры, задача уборки | S05 |
| `httpRoutes({...})` (`{id}` → `:id`, `:действие` → `\:`) | `@packages/transport-http` | `*.constant-routes.ts` книг и выдач | S05 |
| `dto/request/`, `dto/response/`, `persistence/<технология>/<роль>/`, правило ESLint «технология не берёт другую технологию» | модули, `eslint.config.mjs` | карты адаптеров, `schema` drizzle-kit, M004 (`infrastructure/messaging/<технология>/`) | S06 |
<!-- gsd:state-version=695:1 -->
