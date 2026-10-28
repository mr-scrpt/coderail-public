---
id: T04
parent: S05
milestone: M003
key_files:
  - bookhub/apps/library/src/bootstrap/config/env.schema-config.ts
  - bookhub/apps/library/src/app.module.ts
  - bookhub/apps/library/src/app.ts
  - bookhub/apps/library/src/modules/book/book.module.ts
  - bookhub/apps/library/src/modules/loan/loan.module.ts
  - bookhub/apps/library/drizzle.postgres.config.ts
  - bookhub/apps/library/migrations/postgres/20261024184305_init/migration.sql
  - bookhub/apps/library/test/contract/support/persistence-variant.ts
  - bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts
key_decisions:
  - DATABASE_URL проверяется z.url({ protocol: /^postgres(ql)?$/ }) — zod 4.6.6 это даёт, как и предусматривал план; текст отказа не повторяет адрес
  - Миграция postgres сгенерирована с --name init, чтобы имя папки было той же формы, что у pglite (<метка>_init); SQL совпадает с pglite побайтно
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: Вариант postgres в приложении: PERSISTENCE=postgres с DATABASE_URL (z.url, протокол postgres/postgresql) в схеме, 20 адаптеров postgres-* по образцу pglite-*, строка postgres во всех картах вариантов, formatDatabaseUnavailable при PostgresUnavailableError, генерация миграций по варианту (drizzle.pglite/postgres.config.ts, db:generate:pglite/postgres) и миграция migrations/postgres/20261024184305_init, совпадающая с pglite по SQL

**Вариант postgres в приложении: PERSISTENCE=postgres с DATABASE_URL (z.url, протокол postgres/postgresql) в схеме, 20 адаптеров postgres-* по образцу pglite-*, строка postgres во всех картах вариантов, formatDatabaseUnavailable при PostgresUnavailableError, генерация миграций по варианту (drizzle.pglite/postgres.config.ts, db:generate:pglite/postgres) и миграция migrations/postgres/20261024184305_init, совпадающая с pglite по SQL**

## What Happened

Схема: в persistenceSchema третий вариант `{ PERSISTENCE: "postgres", DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }) }` — zod 4.6.6 поддерживает протокол регулярным выражением (проверено: postgres:// и postgresql:// проходят, http://, пустая строка и мусор отклоняются). Добавлена formatDatabaseUnavailable(variable) с текстом из плана.

Адаптеры: 20 файлов postgres-* (по 10 на модуль: record, mapper, constant-sort-columns, repository, queries для сущности и её журнала) — копии pglite-* с заменой pglite/Pglite/PGLITE → postgres/Postgres/POSTGRES; после замены ни одного упоминания pglite в них нет. Таблицы и имена ограничений те же (books_pkey, book_events_pkey, loans_pkey, loans_one_active_per_book, loan_events_pkey). Типы берутся из @packages/persistence-postgres (PostgresConstraints, PostgresGuard, PostgresInsertRow, PostgresTable, POSTGRES_DB, PostgresDb), из pglite ничего не импортируется. API PostgresDb (current, table, readPage) совпадает с PgliteDb один в один — проверено по сигнатурам.

Карты: BOOK_PERSISTENCE, LOAN_PERSISTENCE, PERSISTENCE_MODULES (PostgresPersistenceModule.register с errorDomain, databaseUrl, migrationsFolder), PERSISTENCE_MIGRATIONS.postgres, PERSISTENCE_VARIANTS в test/contract/support/persistence-variant.ts (PostgresDb.open по env.DATABASE_URL и шесть адаптеров; свежую базу на вызов пишет T05). formatStartupError: PostgresUnavailableError → formatDatabaseUnavailable("DATABASE_URL"); PostgresDb.open проверяет соединение `select 1` сразу, поэтому отказ виден при старте.

Миграции: drizzle.config.ts переименован в drizzle.pglite.config.ts, добавлен drizzle.postgres.config.ts; скрипты db:generate:pglite и db:generate:postgres, в nx.json targetDefaults — оба той же формы, что прежний db:generate. Первый запуск через Nx дал случайное имя папки; я удалил её и сгенерировал заново с `--name init`, чтобы имя было той же формы, что у pglite (20261024125145_init). migration.sql совпадает с pglite побайтно (diff пуст), snapshot.json совпадает за вычетом id/prevIds. Повторный запуск обеих генераций — «No schema changes». Сборка кладёт обе папки в dist/migrations.

Зависимости: @packages/persistence-postgres workspace:* в package.json, ссылка в tsconfig.build.json, pnpm install --offline обновил lockfile (связь с пакетом; у drizzle-orm остался один набор peer-зависимостей вместо двух). В .env.example — закомментированная строка про DATABASE_URL из bookhub/.env (D103).

Тесты схемы: строка postgres в «keeps only the known settings», случаи «postgres without DATABASE_URL» и «postgres with a DATABASE_URL of another protocol», текст «database unavailable». Эталоны обновлены `vitest -u` и проверены глазами: в missing-persistence.txt и unknown-persistence.txt изменилось только перечисление (`'memory' | 'pglite' | 'postgres'`); новые тексты — «Invalid input: expected string, received undefined → at DATABASE_URL», «Invalid URL → at DATABASE_URL» (адрес в текст не попадает) и строка formatDatabaseUnavailable.

Шаг 8 (поиск pglite): строка postgres добавлена во все карты src и в contract-вариант. Не тронуты, с причиной: test/e2e/support/app.ts (комментарий и карта env), test/config/support/process.ts (жёсткий путь pglite), test/config/main.test.ts и migrate.test.ts — всё это есть в списке файлов T05 и его шагах 3 и 5; docs/architecture.md:170 (test:postgres) — задачу вводит T05; §464 уже называет DATABASE_URL; тексты PGLITE_DATA_DIR и тесты блокировки папки относятся только к pglite (это другой вопрос, не перечисление вариантов). В README приложения и bookhub перечислений вариантов и db:generate нет.

Ручная проверка без Docker: main с PERSISTENCE=postgres и DATABASE_URL на закрытый порт 127.0.0.1:1 завершился с кодом 1, в stderr ровно «Postgres at DATABASE_URL is unreachable — start it: docker compose --profile native up -d», без стека и пароля.

## Verification

Без кэша Nx: build, lint (вместе с lint:docs), test:unit (104 случая), test:memory (240), test:pglite (240), test:architecture (41) приложения зелёные. Обе генерации drizzle-kit печатают «No schema changes». diff migration.sql postgres и pglite пуст. Эталоны схемы проверены глазами. main на закрытом порту даёт код 1 и текст formatDatabaseUnavailable.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub exec nx run-many -t build lint test:unit test:memory test:pglite test:architecture -p @apps/library --output-style=static --skip-nx-cache` | 0 | ✅ pass | 6681ms |
| 2 | `pnpm -C bookhub/apps/library exec drizzle-kit generate --config drizzle.postgres.config.ts` | 0 | ✅ pass | 210ms |
| 3 | `pnpm -C bookhub/apps/library exec drizzle-kit generate --config drizzle.pglite.config.ts` | 0 | ✅ pass | 212ms |

## Deviations

1) Добавлен случай «postgres with a DATABASE_URL of another protocol» и эталон postgres-with-foreign-database-url.txt, которых нет в списке файлов: проверка протокола, которую ввёл план, иначе ничем не покрыта. 2) Первая генерация через Nx дала случайное имя папки (real_outlaw_kid); я удалил её и повторил генерацию с --name init, чтобы имя было той же формы, что у pglite. 3) Переименование drizzle.config.ts я сделал через `git mv`, поэтому оно уже лежит в индексе как rename (коммита нет). Остальное по плану.

## Known Issues

Строка postgres в persistence-variant.ts пока открывает базу по DATABASE_URL как есть, без своей базы прогона и без миграций: это тело пишет T05. Сам вариант postgres на настоящей базе здесь не прогонялся — по плану Docker в этой задаче не нужен; smoke на Postgres — T05.

## Files Created/Modified

- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`
- `bookhub/apps/library/src/app.module.ts`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/modules/book/book.module.ts`
- `bookhub/apps/library/src/modules/loan/loan.module.ts`
- `bookhub/apps/library/drizzle.postgres.config.ts`
- `bookhub/apps/library/migrations/postgres/20261024184305_init/migration.sql`
- `bookhub/apps/library/test/contract/support/persistence-variant.ts`
- `bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts`
<!-- gsd:state-version=646:1 -->
