---
id: T02
parent: S05
milestone: M003
key_files:
  - bookhub/packages/persistence/postgres/package.json
  - bookhub/packages/persistence/postgres/src/postgres-db.ts
  - bookhub/packages/persistence/postgres/src/postgres-run.ts
  - bookhub/packages/persistence/postgres/src/postgres-table.ts
  - bookhub/packages/persistence/postgres/src/postgres-migrations.ts
  - bookhub/packages/persistence/postgres/src/testing/postgres-run-databases.ts
  - bookhub/packages/persistence/postgres/test/postgres/support/database.ts
  - bookhub/packages/persistence/postgres/test/postgres/postgres-table.test.ts
  - bookhub/packages/persistence/postgres/test/postgres/postgres-migrations.test.ts
  - bookhub/packages/persistence/postgres/test/postgres/postgres-page.test.ts
  - bookhub/packages/core/src/error-reasons.ts
  - bookhub/nx.json
  - bookhub/pnpm-lock.yaml
key_decisions:
  - Обрыв соединения распознаётся по классу 08, кодам 57P01–57P03, ECONNRESET, ECONNREFUSED и трём текстам pg без кода; 57P01 добавлен потому, что именно его даёт pg_terminate_backend (проверено на базе)
  - PostgresUnavailableError несёт только код (ECONNREFUSED, ENOTFOUND, ETIMEDOUT, 28P01, 3D000) и не держит cause: текст исходной ошибки содержит адрес
  - PostgresDb.dedicated(work) даёт своё соединение пула для pg_advisory_lock; после ошибки соединение уничтожается
  - PostgresRunDatabases удаляет базы одновременно: каждый DROP DATABASE ждёт контрольной точки сервера, одновременные делят одну
  - Проверки пакета держат одну базу на файл (таблицы, страницы), свежие пустые базы — только для миграций
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: Пакет @packages/persistence-postgres той же формы, что pglite: PostgresDb на pg.Pool с POSTGRES_POOL, PostgresTable и postgresRun (класс 23 по объявлениям, обрыв соединения → UNAVAILABLE STORAGE_UNAVAILABLE), PostgresMigrations под pg_advisory_lock, PostgresUnavailableError без адреса и пароля, подпуть ./testing с PostgresRunDatabases (шаблон, клоны, пустые базы, уборка старше часа); 26 случаев на настоящем Postgres зелёные

**Пакет @packages/persistence-postgres той же формы, что pglite: PostgresDb на pg.Pool с POSTGRES_POOL, PostgresTable и postgresRun (класс 23 по объявлениям, обрыв соединения → UNAVAILABLE STORAGE_UNAVAILABLE), PostgresMigrations под pg_advisory_lock, PostgresUnavailableError без адреса и пароля, подпуть ./testing с PostgresRunDatabases (шаблон, клоны, пустые базы, уборка старше часа); 26 случаев на настоящем Postgres зелёные**

## What Happened

Пакет собран по образцу packages/persistence/pglite (правило симметрии): package.json (scope:persistence, exports . и ./testing, test → test:postgres), tsconfig*, vitest.config.mts с проектом postgres; в nx.json добавлен targetDefault test:postgres той же формы, что test:pglite; в ядро — ERROR_REASONS.STORAGE_UNAVAILABLE. Зависимости pg 8.23.1 и @types/pg 8.23.1 (выпущены 2026-09-30 и 2026-08-17, старше порога minimumReleaseAge; pnpm add прошёл без исключений).

src/postgres-db.ts: POSTGRES_PERSISTENCE_OPTIONS, POSTGRES_DB, PostgresPersistenceOptions {errorDomain, databaseUrl, migrationsFolder}, POSTGRES_POOL {max 40, connectionTimeoutMs 20000, idleTimeoutMs 300000, statementTimeoutMs 15000} с комментарием-источником (Nomulus default-config.yaml:230-238 и GitLab migration_style_guide.md:333 — строки сверены по references/). PostgresDb.open: pg.Pool с этими числами, слушатель pool 'error' (без него Node завершает процесс при падении простаивающего соединения), проверка select 1; ECONNREFUSED/ENOTFOUND/ETIMEDOUT/28P01/3D000 и истёкшее время соединения (pg отдаёт его только текстом) → PostgresUnavailableError(code) с текстом «Postgres is unreachable (<код>)», без адреса, пароля и cause. current/table/readPage/openFrame/inFrame/close — как у PgliteDb, кадр в AsyncLocalStorage; добавлен dedicated(work) — своё соединение пула на время работы (нужно блокировке сеанса), после ошибки соединение уничтожается, а не возвращается в пул. page-token.ts скопирован.

postgres-table.ts — копия pglite-table.ts с переименованием (diff пуст). postgres-run.ts — копия pglite-run.ts плюс ветка UNAVAILABLE: isConnectionLoss смотрит на DrizzleQueryError.cause или саму ошибку (ошибку выдачи соединения drizzle не оборачивает): класс 08, 57P01–57P03, ECONNRESET, ECONNREFUSED и три текста pg без кода (Connection terminated unexpectedly; Client has encountered a connection error…; Cannot use a pool after calling end…). 40001/40P01 не ловятся. Коды выяснены экспериментом на настоящей базе: pg_terminate_backend своего соединения даёт 57P01, а не класс 08.

postgres-migrations.ts: pending — как у pglite (readMigrationFiles + to_regclass); apply — на dedicated-соединении под pg_advisory_lock(MIGRATION_LOCK_KEY::bigint), pending пересчитывается под блокировкой, migrate из drizzle-orm/node-postgres/migrator на drizzle({client}), разблокировка в finally.

src/testing/postgres-run-databases.ts: PostgresRunDatabases.open({adminUrl, adminVariable, prefix, prepareSql, migrationsFolder}) проверяет префикс (≤30 символов, имя базы ≤63 байт), удаляет базы <prefix>_<метка>_… старше часа (DROP DATABASE IF EXISTS … WITH (FORCE)), создаёт шаблон <prefix>_<epochMs>_<random>_tpl, выполняет в нём prepareSql и миграции через PostgresMigrations своим пулом и закрывает его; clone(url) — CREATE DATABASE … TEMPLATE, empty(url) — prepareSql без миграций, close() удаляет все базы прогона. Недоступный adminUrl → «Postgres at <adminVariable> is unreachable — start it: docker compose --profile native up -d». Удаления идут одновременно (Promise.all).

По ходу найдено и исправлено: (1) clone() не записывал базу в список прогона — клоны оставались после close(); (2) медленный close: замер показал, что каждый DROP DATABASE ждёт контрольной точки сервера (pg_stat_activity: wait_event CheckpointStart/CheckpointDone, чекпойнтер в DataFileSync), а её цена — объём новых баз (~7,5 МБ каждая). Последовательные удаления ~30 баз превышали hookTimeout 10 с и statement_timeout 15 с. Решение: удаления одновременно (одна контрольная точка на волну) и меньше баз в проверках пакета — одна пустая база на файл таблиц (случай пересоздаёт таблицу rows), один клон на файл страниц (случаи только читают), свежие пустые базы только в проверках миграций. Прогон теперь ~6–7 с, стабилен дважды подряд, хвостов баз нет (проверено запросом к pg_database). Хвосты моих ранних упавших прогонов удалены вручную через psql на локальной базе compose.

Проверки test/postgres/ (support/database.ts поверх PostgresRunDatabases с префиксом persistence_postgres_test и фикстурными миграциями; без MIGRATION_DATABASE_URL — ошибка, не пропуск): 26 случаев (vitest показывает 52 — вторые записи от typecheck, как у pglite).

## Verification

На поднятой базе (docker compose --profile native up -d --wait, обе службы healthy): nx run-many build lint для @packages/persistence-postgres и @packages/core — зелёно; nx test:postgres — 26 случаев зелёные (3 файла), дважды подряд перед итоговым прогоном; в src пакета нет process.env, APP_ERROR_DOMAIN и urn:bookhub; после прогона в pg_database нет баз persistence_postgres_*. Регрессия от смены lockfile (drizzle-orm теперь резолвится с peer pg): build + test:unit для @packages/persistence-pglite и @apps/library — 100 и 70 случаев зелёные.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint -p @packages/persistence-postgres @packages/core --output-style=static 2>&1 | tail -30` | 0 | pass | 914ms |
| 2 | `cd bookhub && npx nx run-many -t build test:unit -p @packages/persistence-pglite @apps/library --output-style=static 2>&1 | grep -E "Test Files|Tests |Successfully|Failed|failed" | head -20` | 0 | pass | 9356ms |
| 3 | `cd bookhub && npx nx run @packages/persistence-postgres:"test:postgres" --output-style=static` | 0 | pass | 7810ms |
| 4 | `cd bookhub && ! grep -rqE 'process\.env|APP_ERROR_DOMAIN|urn:bookhub' packages/persistence/postgres/src` | 0 | pass | 2ms |
| 5 | `docker compose -f bookhub/compose.yaml exec -T postgres psql -U postgres -d library -Atc "select count(*) = 0 from pg_database where datname like 'persistence_postgres%'" | grep -qx t` | 0 | pass | 59ms |

## Deviations

Мелкие уточнения по месту, без изменения договора: (1) в перевод обрыва соединения кроме класса 08, ECONNRESET и ECONNREFUSED вошли 57P01–57P03 и тексты pg без кода — без них не проходит собственный случай плана (pg_terminate_backend даёт 57P01); (2) в PostgresDb добавлен метод dedicated(work) — в плане его нет по имени, но apply «на отдельном клиенте пула» иначе не сделать; (3) у PostgresRunDatabases.open есть поле adminVariable — план требует, чтобы имя переменной передавал вызывающий; prepareSql — текст SQL, файл читает вызывающий; (4) проверки таблиц и страниц используют одну базу на файл, а не базу на случай (как memory:// у pglite): каждый DROP DATABASE ждёт контрольной точки, и при ~30 базах прогон падал по таймаутам; (5) случай pglite «update clash inside a block rolls the block back» не перенесён — ему нужна PostgresTransaction, она появится в T03; (6) добавлены случаи «неверный пароль» и «уборка баз старше часа».

## Known Issues

(1) Для T04/T05: правило eslint PACKAGE_ENTRY (group @packages/*/**, no-restricted-imports в bookhub/eslint.config.mjs) запретит импорт @packages/persistence-postgres/testing из приложения — нужно исключение для подпути ./testing. (2) Для T05: каждый DROP DATABASE в Postgres ждёт контрольной точки (~1 с на этой машине); если каждый startApp получит свой клон, закрывать базы прогона нужно одновременно (так и сделано в close()), иначе прогон упрётся в таймауты. (3) statement_timeout 15 с действует и на соединение миграций: ожидание pg_advisory_lock за долгим чужим apply или миграция дольше 15 с упадёт с 57014. GitLab (migration_style_guide.md:333) снимает таймаут для таких миграций; менять это — отдельное решение. (4) Ошибка соединения в запросах, не обёрнутых в postgresRun (чтение строки в update, readPage), пока бросается, а не переводится в UNAVAILABLE; isConnectionLoss экспортирован из postgres-run.ts, чтобы транзакция T03 переводила такие ошибки на своей границе.

## Files Created/Modified

- `bookhub/packages/persistence/postgres/package.json`
- `bookhub/packages/persistence/postgres/src/postgres-db.ts`
- `bookhub/packages/persistence/postgres/src/postgres-run.ts`
- `bookhub/packages/persistence/postgres/src/postgres-table.ts`
- `bookhub/packages/persistence/postgres/src/postgres-migrations.ts`
- `bookhub/packages/persistence/postgres/src/testing/postgres-run-databases.ts`
- `bookhub/packages/persistence/postgres/test/postgres/support/database.ts`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-table.test.ts`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-migrations.test.ts`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-page.test.ts`
- `bookhub/packages/core/src/error-reasons.ts`
- `bookhub/nx.json`
- `bookhub/pnpm-lock.yaml`
<!-- gsd:state-version=594:1 -->
