---
id: T04
parent: S04
milestone: M003
key_files:
  - bookhub/apps/library/package.json
  - bookhub/apps/library/tsconfig.build.json
  - bookhub/apps/library/drizzle.config.ts
  - bookhub/apps/library/migrations/pglite/20261024125145_init/migration.sql
  - bookhub/apps/library/migrations/pglite/20261024125145_init/snapshot.json
  - bookhub/nx.json
  - bookhub/pnpm-lock.yaml
  - bookhub/apps/library/src/bootstrap/config/env.schema-config.ts
  - bookhub/apps/library/src/bootstrap/config/persistence.constant-tuning.ts
  - bookhub/apps/library/src/app.module.ts
  - bookhub/apps/library/src/modules/book/book.module.ts
  - bookhub/apps/library/src/modules/loan/loan.module.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/records/pglite-book.record.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/records/pglite-book-event.record.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/pglite-loan.record.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/pglite-loan-event.record.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/pglite-book.mapper-persistence.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/pglite-book-event.mapper-persistence.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/pglite-loan.mapper-persistence.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/pglite-loan-event.mapper-persistence.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/pglite-book.constant-sort-columns.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/pglite-book-event.constant-sort-columns.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/pglite-loan.constant-sort-columns.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/pglite-loan-event.constant-sort-columns.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book.repository.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book.queries.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book-event.repository.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book-event.queries.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan.repository.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan.queries.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan-event.repository.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan-event.queries.ts
  - bookhub/apps/library/test/contract/support/persistence-variant.ts
  - bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book.repository.test.ts
  - bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book-event.repository.test.ts
  - bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan.repository.test.ts
  - bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan-event.repository.test.ts
  - bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-persistence.txt
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/unknown-persistence.txt
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/pglite-without-data-dir.txt
  - bookhub/packages/persistence/pglite/src/index.ts
  - bookhub/packages/persistence/pglite/src/pglite-db.ts
  - bookhub/packages/persistence/pglite/src/pglite-table.ts
  - bookhub/packages/persistence/pglite/tsconfig.json
  - bookhub/packages/persistence/pglite/tsconfig.test.json
  - bookhub/packages/persistence/pglite/vitest.config.mts
key_decisions:
  - Выбор хранилища — строка в карте, типизированной отображаемым типом { [K in PersistenceKind]: (env: Extract<PersistenceEnv, {PERSISTENCE: K}>) => DynamicModule }, вызов через обобщённую функцию <K extends PersistenceKind> (обход TS #30581)
  - Детерминированный порядок как у памяти: книги и выдачи — ORDER BY столбец dir, seq ASC; журналы — ORDER BY столбец dir, seq dir
  - В пакет pglite добавлен тип PgliteInsertRow: seq заполняет база (generated always as identity), при вставке его не передают
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: Вариант pglite в приложении: таблицы Drizzle в pglite-*.record.ts, первая миграция drizzle-kit (20261024125145_init), 8 адаптеров pglite-* в book и loan, строки pglite в картах BOOK_PERSISTENCE/LOAN_PERSISTENCE/PERSISTENCE_MODULES, persistenceModule(env), contract-тесты проходят на pglite (memory://)

**Вариант pglite в приложении: таблицы Drizzle в pglite-*.record.ts, первая миграция drizzle-kit (20261024125145_init), 8 адаптеров pglite-* в book и loan, строки pglite в картах BOOK_PERSISTENCE/LOAN_PERSISTENCE/PERSISTENCE_MODULES, persistenceModule(env), contract-тесты проходят на pglite (memory://)**

## What Happened

Все 11 пунктов плана выполнены (прошлая попытка закрылась на credential-cooldown до записи итога; реализация не переделывалась, проверки повторены).

1. Зависимости приложения: @packages/persistence-pglite workspace:*, drizzle-orm 1.0.0-rc.5, devDependencies drizzle-kit 1.0.0-rc.5; tsconfig.build.json ссылается на пакет pglite. В bookhub/node_modules/.pnpm один экземпляр drizzle-orm@1.0.0-rc.5_@electric-sql+pglite@0.5.11_zod@4.6.6, отдельно добавлять @electric-sql/pglite не понадобилось.
2. env.schema-config.ts: вариант { PERSISTENCE: "pglite", PGLITE_DATA_DIR: string.min(1) }, export type PersistenceEnv и formatDataDirLockLost(dataDir).
3. Тест схемы окружения: неизвестный вариант теперь sqlite, добавлен случай «pglite without PGLITE_DATA_DIR», вариант pglite проверяется и в «keeps only the known settings». Эталоны missing-persistence.txt и unknown-persistence.txt обновлены (Expected 'memory' | 'pglite'), появился pglite-without-data-dir.txt (→ at PGLITE_DATA_DIR).
4. persistence.constant-tuning.ts: PERSISTENCE_MIGRATIONS.pglite = join(__dirname, "../../../migrations/pglite"). Под Vitest __dirname доступен. build после tsc -b копирует migrations в dist/migrations через node -e cpSync.
5. Таблицы Drizzle books, book_events, loans, loan_events с seq (generatedAlwaysAsIdentity), timestamptz(3) в режиме date и частичным уникальным индексом loans_one_active_per_book (WHERE status = 'ACTIVE'). Ограничения books_pkey, book_events_pkey, loans_pkey, loans_one_active_per_book и loan_events_pkey переводятся так же, как в memory-*.record.ts. Условия записи: книга available; выдача active и activeWithDueAt.
6–8. Добавлены 4 маппера (seq наружу не выходит, даты в ISO), 4 карты столбцов сортировки (satisfies Record<SortKey, PgColumn>) и 8 адаптеров на @Inject(PGLITE_DB). Запись идёт через db.table(...).insert/update. Чтение — через db.current() и db.readPage. Поиск через strpos(lower()), сортировка с добивкой по seq: у книг и выдач по возрастанию, у журналов в направлении сортировки.
9. drizzle.config.ts, скрипт db:generate и targetDefaults db:generate в nx.json (dependsOn ^build, cache false). Сгенерирована миграция migrations/pglite/20261024125145_init (migration.sql, snapshot.json). Четыре таблицы с "id" uuid PRIMARY KEY получают имена <таблица>_pkey; CREATE UNIQUE INDEX "loans_one_active_per_book" ON "loans" ("book_id") WHERE "status" = 'ACTIVE'. Повторный generate печатает «No schema changes, nothing to migrate».
10. Строки pglite стоят в BOOK_PERSISTENCE, LOAN_PERSISTENCE и PERSISTENCE_MODULES (app.module.ts). Карта типизирована отображаемым типом по PersistenceKind с Extract<PersistenceEnv, …>; export function persistenceModule(env: PersistenceEnv) вызывает строку через обобщённую функцию. AppModule.register зовёт persistenceModule.
11. test/contract/support/persistence-variant.ts: строка pglite (PgliteDb.open → PgliteMigrations.apply → адаптеры), createPersistence стал асинхронным; в четырёх contract-тестах createPersistence() заменён на await createPersistence().

main.ts, app.ts, e2e, test:pglite и db:migrate (T05, T06) не тронуты.

## Verification

build, lint, test:unit (95), test:memory (240) и test:architecture (41) приложения зелёные. Contract на pglite (PERSISTENCE=pglite PGLITE_DATA_DIR=memory://) — 8 файлов, 18 тестов, тот же набор случаев, что на memory, ошибок типов нет. build, lint и test:unit пакета @packages/persistence-pglite зелёные. В SQL миграции проверены имена ограничений, повторный drizzle-kit generate изменений не нашёл.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `env -C bookhub npx nx run-many -t build lint test:unit test:memory test:architecture -p @apps/library --output-style=static` | 0 | pass | 3428ms |
| 2 | `env -C bookhub npx nx run-many -t build lint test:unit -p @packages/persistence-pglite --output-style=static` | 0 | pass | 7514ms |
| 3 | `env -C bookhub/apps/library PERSISTENCE=pglite PGLITE_DATA_DIR=memory:// npx vitest run --project contract` | 0 | pass | 4622ms |

## Deviations

1) В пакет @packages/persistence-pglite (src/index.ts, pglite-db.ts, pglite-table.ts) добавлен тип PgliteInsertRow. Столбец seq — generated always as identity: его заполняет база, и передавать его при вставке нельзя, а PgliteTable.insert принимал полную строку $inferSelect. Решение исполнителя, без него типы адаптеров не сходились. 2) Файлы tsconfig.json, tsconfig.test.json и vitest.config.mts пакета pglite появились в T02, но в коммит не попали; здесь они внесены в keyFiles, чтобы их закоммитить. Сами файлы не менялись.

## Known Issues

Нет. test:pglite, db:migrate, main.ts/app.ts и e2e на pglite — задачи T05/T06.

## Files Created/Modified

- `bookhub/apps/library/package.json`
- `bookhub/apps/library/tsconfig.build.json`
- `bookhub/apps/library/drizzle.config.ts`
- `bookhub/apps/library/migrations/pglite/20261024125145_init/migration.sql`
- `bookhub/apps/library/migrations/pglite/20261024125145_init/snapshot.json`
- `bookhub/nx.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`
- `bookhub/apps/library/src/bootstrap/config/persistence.constant-tuning.ts`
- `bookhub/apps/library/src/app.module.ts`
- `bookhub/apps/library/src/modules/book/book.module.ts`
- `bookhub/apps/library/src/modules/loan/loan.module.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/pglite-book.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/pglite-book-event.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/pglite-loan.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/pglite-loan-event.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/pglite-book.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/pglite-book-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/pglite-loan.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/pglite-loan-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/pglite-book.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/pglite-book-event.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/pglite-loan.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/pglite-loan-event.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book-event.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan-event.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan-event.queries.ts`
- `bookhub/apps/library/test/contract/support/persistence-variant.ts`
- `bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book.repository.test.ts`
- `bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book-event.repository.test.ts`
- `bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan.repository.test.ts`
- `bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan-event.repository.test.ts`
- `bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-persistence.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/unknown-persistence.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/pglite-without-data-dir.txt`
- `bookhub/packages/persistence/pglite/src/index.ts`
- `bookhub/packages/persistence/pglite/src/pglite-db.ts`
- `bookhub/packages/persistence/pglite/src/pglite-table.ts`
- `bookhub/packages/persistence/pglite/tsconfig.json`
- `bookhub/packages/persistence/pglite/tsconfig.test.json`
- `bookhub/packages/persistence/pglite/vitest.config.mts`
<!-- gsd:state-version=567:1 -->
