---
id: T05
parent: S05
milestone: M003
key_files:
  - bookhub/apps/library/test/support/postgres-run.ts
  - bookhub/apps/library/test/contract/support/persistence-variant.ts
  - bookhub/apps/library/test/e2e/support/app.ts
  - bookhub/apps/library/test/config/support/process.ts
  - bookhub/apps/library/test/config/support/database.ts
  - bookhub/apps/library/test/config/main.test.ts
  - bookhub/apps/library/test/config/migrate.test.ts
  - bookhub/apps/library/test/config/postgres-roles.test.ts
  - bookhub/apps/library/package.json
  - bookhub/packages/persistence/postgres/src/postgres-migrations.ts
  - bookhub/apps/library/src/app.ts
  - bookhub/apps/library/src/bootstrap/config/env.schema-config.ts
  - bookhub/eslint.config.mjs
  - bookhub/apps/library/test/architecture/layers.test.ts
key_decisions:
  - D111: подпуть @packages/*/testing открыт только apps/*/test/** (кроме cases); общая обвязка лежит в test/support/postgres-run.ts
  - D112: 42501 при миграциях превращается в PostgresMigrationsDeniedError, приложение печатает formatMigrationsDenied без стека
  - Жизненный цикл баз прогона: ленивая инициализация в support и afterAll верхнего уровня модуля; globalSetup не годится — clone из него в воркеры не передать
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T05: test:postgres гоняет contract и e2e на клонах шаблона прогона library_test_* под ролью приложения (240 случаев, как у memory и pglite); test:config получил 6 случаев postgres и проверку прав library_app; db:migrate под ролью приложения отказывает текстом formatMigrationsDenied без стека; при недоступном MIGRATION_DATABASE_URL прогон красный

**test:postgres гоняет contract и e2e на клонах шаблона прогона library_test_* под ролью приложения (240 случаев, как у memory и pglite); test:config получил 6 случаев postgres и проверку прав library_app; db:migrate под ролью приложения отказывает текстом formatMigrationsDenied без стека; при недоступном MIGRATION_DATABASE_URL прогон красный**

## What Happened

Общая обвязка прогона — bookhub/apps/library/test/support/postgres-run.ts. Узкая zod-схема читает DATABASE_URL и MIGRATION_DATABASE_URL (z.url с протоколом postgres/postgresql, без значений по умолчанию). runDatabases() лениво открывает PostgresRunDatabases с параметрами: префикс library_test, prepareSql — текст docker/postgres/database-grants.sql, миграции PERSISTENCE_MIGRATIONS.postgres, adminUrl — MIGRATION_DATABASE_URL. sameDatabase() даёт адрес той же базы под другой ролью, closeBeforeDrop() закрывает соединения до удаления баз. afterAll верхнего уровня модуля закрывает соединения и удаляет базы прогона.

Жизненный цикл: выбрана ленивая инициализация в support с уборкой в afterAll. globalSetup не подходит: он живёт в главном процессе, экземпляр PostgresRunDatabases с методом clone из него в воркеры не передать. vitest изолирует модули каждого файла, поэтому шаблон с миграциями получается один на файл тестов, а не один на проект. Если ни один тест файла базу не просил, memory и pglite её не трогают.

Общий файл лежит в test/support/, а не в каждом уровне: обвязка нужна трём уровням (contract, e2e, config), три копии нарушили бы симметрию и проверку дублей. Правила test-imports такой файл допускают, test:architecture зелёный.

contract/support/persistence-variant.ts, строка postgres: clone(env.DATABASE_URL), затем PostgresDb.open; закрытие пула регистрируется через closeBeforeDrop. Каждый вызов createPersistence() получает новую базу.

e2e/support/app.ts: карта RUN_ENV_VARIANTS по PersistenceKind. memory и pglite возвращают env как есть, postgres — env с DATABASE_URL клона. startApp и startAppWith идут через неё, комментарий об источнике переменных поправлен. Приложение закрывают сами тесты в afterAll блоков describe, а они выполняются раньше afterAll файла.

package.json: test:postgres = "PERSISTENCE=postgres vitest run --project contract --project e2e"; test:postgres добавлен в dependsOn задачи test.

test:config:
- support/process.ts: localMigrations(kind) читает dist/migrations/<kind>; комментарий envOf уточнён — адреса и пароли родителя не протекают.
- Новый support/database.ts: emptyDatabase() возвращает пустую базу прогона с правами и без миграций, сразу под двумя ролями; closedPortUrl() даёт адрес на закрытый порт с паролем-маркером.
- migrate.test.ts: применение на пустой базе под ролью миграций и повтор с «No pending migrations»; отказ под ролью приложения — точный текст formatMigrationsDenied с «permission denied for database <имя>», без стека; закрытый порт — ровно formatDatabaseUnavailable, без пароля.
- main.test.ts: pending — formatPendingMigrations(localMigrations("postgres")); после db:migrate под ролью миграций main под ролью приложения отвечает 404 на /nope и по SIGTERM выходит с кодом 0; закрытый порт — ровно formatDatabaseUnavailable, без пароля.
- postgres-roles.test.ts: под library_app на клоне CREATE TABLE и DROP TABLE books отклоняются с cause.code 42501, INSERT и SELECT на books проходят.

Сверка числа случаев: test:memory, test:pglite и test:postgres — по 240 случаев в 14 файлах (7 файлов тестов и 7 проверок типов), все зелёные. test:config — 35 случаев. Ожидания smoke не менялись. После прогона в pg_database нет баз library_test_%.

## Verification

Каждая проверка запускалась отдельным вызовом gsd_exec через env -C bookhub.
- build и lint @apps/library — зелёные.
- test:postgres — 240/240.
- test:config, test:memory, test:pglite — зелёные: 35, 240 и 240 случаев.
- test:postgres с MIGRATION_DATABASE_URL=postgres://nobody:nothing@127.0.0.1:1/none красный: 9 упавших случаев с текстом «Postgres at MIGRATION_DATABASE_URL is unreachable — start it: docker compose --profile native up -d», пароля в выводе нет. Под `!` команда даёт код 0.
- select count(*) from pg_database where datname like 'library_test_%' — 0.
- lint, test:unit, test:architecture и test:postgres для @apps/library и @packages/persistence-postgres — зелёные: пакет — 78 случаев, unit — 41, architecture — 105.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `env -C bookhub npx nx run-many -t build lint -p @apps/library --skip-nx-cache` | 0 | ✅ pass | 1715ms |
| 2 | `env -C bookhub npx nx run @apps/library:test:postgres --skip-nx-cache` | 0 | ✅ pass | 3064ms |
| 3 | `env -C bookhub npx nx run-many -t test:config test:memory test:pglite -p @apps/library --skip-nx-cache` | 0 | ✅ pass | 22322ms |
| 4 | `! env -C bookhub MIGRATION_DATABASE_URL=postgres://nobody:nothing@127.0.0.1:1/none npx nx run @apps/library:test:postgres --skip-nx-cache` | 0 | ✅ pass | 2247ms |
| 5 | `env -C bookhub docker compose exec -T postgres psql -U postgres -tAc "select count(*) from pg_database where datname like 'library_test_%'"` | 0 | ✅ pass | 61ms |
| 6 | `env -C bookhub npx nx run-many -t lint test:unit test:architecture test:postgres -p @apps/library @packages/persistence-postgres --skip-nx-cache` | 0 | ✅ pass | 12256ms |

## Deviations

Человека не было, поэтому три отступления сделаны исполнителем автономно и записаны решениями.

1. Требование плана «db:migrate под ролью приложения — код 1, permission denied, без стека» нельзя выполнить одними файлами тестов: migrate.ts печатал DrizzleQueryError со стеком. Добавлен известный отказ той же формы, что у PostgresUnavailableError (D112): PostgresMigrationsDeniedError в packages/persistence/postgres/src/postgres-migrations.ts (экспорт из index.ts), formatMigrationsDenied в env.schema-config.ts, ветка в formatStartupError в app.ts, случай в env.schema-config.test.ts и snapshot migrations-denied.txt.

2. Правило ESLint project-entry запрещало подпуть @packages/persistence-postgres/testing, которым тесты должны пользоваться по D104. В bookhub/eslint.config.mjs подпуть testing открыт только для apps/*/test/** без cases (D111). Запрет для src показан новым образцом test/architecture/cases/layers/project-entry/src/main.ts, ожидание добавлено в layers.test.ts. Этот импорт в src даёт ещё и boundaries/no-unknown-dependencies.

3. Общая обвязка лежит в test/support/postgres-run.ts, конфигу добавлен файл test/config/support/database.ts. Карта в e2e/support/app.ts записана формой соседнего contract/support/persistence-variant.ts (отображаемый тип по Extract<Env, {PERSISTENCE: K}> и обобщённая функция выбора), а не через satisfies Record<…>: того требует правило симметрии.

## Known Issues

В docs/architecture.md:170 ещё написано, что test:pglite и test:postgres «встанут в S04 и S05». В документах нет исключения подпути testing для тестов (D111) и отказа formatMigrationsDenied (D112). Документы по плану правит следующая задача шага, здесь их не трогали.

Случай PostgresMigrationsDeniedError проверен только сквозным test:config на настоящей базе. В тестах пакета случая нет: ему нужна роль без CREATE, а обвязка пакета работает только с ролью миграций.

Шаблон прогона создаётся один на файл тестов, а не один на проект vitest: модули файлов изолированы. Это стоит около 0,2 с на файл.

## Files Created/Modified

- `bookhub/apps/library/test/support/postgres-run.ts`
- `bookhub/apps/library/test/contract/support/persistence-variant.ts`
- `bookhub/apps/library/test/e2e/support/app.ts`
- `bookhub/apps/library/test/config/support/process.ts`
- `bookhub/apps/library/test/config/support/database.ts`
- `bookhub/apps/library/test/config/main.test.ts`
- `bookhub/apps/library/test/config/migrate.test.ts`
- `bookhub/apps/library/test/config/postgres-roles.test.ts`
- `bookhub/apps/library/package.json`
- `bookhub/packages/persistence/postgres/src/postgres-migrations.ts`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`
- `bookhub/eslint.config.mjs`
- `bookhub/apps/library/test/architecture/layers.test.ts`
<!-- gsd:state-version=543:1 -->
