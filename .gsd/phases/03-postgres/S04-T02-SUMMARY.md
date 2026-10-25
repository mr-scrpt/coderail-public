---
id: T02
parent: S04
milestone: M003
key_files:
  - bookhub/packages/persistence/pglite/package.json
  - bookhub/packages/persistence/pglite/src/pglite-db.ts
  - bookhub/packages/persistence/pglite/src/pglite-lock.ts
  - bookhub/packages/persistence/pglite/src/pglite-transaction.ts
  - bookhub/packages/persistence/pglite/src/pglite-migrations.ts
  - bookhub/packages/persistence/pglite/src/pglite-persistence.module.ts
  - bookhub/packages/persistence/pglite/src/index.ts
  - bookhub/packages/persistence/pglite/test/unit/pglite-transaction.test.ts
  - bookhub/packages/persistence/pglite/test/unit/pglite-migrations.test.ts
  - bookhub/packages/persistence/pglite/test/unit/pglite-lock.test.ts
  - bookhub/packages/persistence/pglite/test/unit/fixtures/migrations/20261024000000_rows/migration.sql
  - bookhub/packages/persistence/pglite/test/unit/fixtures/migrations/20261024000001_rows_note/migration.sql
  - bookhub/pnpm-lock.yaml
key_decisions:
  - Закрытие базы на app.close() — OnApplicationShutdown в PglitePersistenceModule: идёт после onModuleDestroy остальных модулей
  - Транзакция PGlite без своей очереди: блоки упорядочивает мьютекс транзакций PGlite (тест очереди и отложенной работы проходит)
  - PgliteDb отдаёт root (корневой drizzle) для мигратора; изнутри блока запросы — только через current()
  - После потери блокировки (ECOMPROMISED) close не вызывает release: proper-lockfile её уже не держит
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: Пакет @packages/persistence-pglite: PgliteDb (PGlite+drizzle, AsyncLocalStorage-кадр, блокировка папки proper-lockfile, memory:// без блокировки), PgliteTransaction с откатом при err/исключении, PgliteMigrations на миграторе drizzle-orm, PglitePersistenceModule.register (global, TRANSACTION/MIGRATIONS/PGLITE_DB, закрытие на app.close())

**Пакет @packages/persistence-pglite: PgliteDb (PGlite+drizzle, AsyncLocalStorage-кадр, блокировка папки proper-lockfile, memory:// без блокировки), PgliteTransaction с откатом при err/исключении, PgliteMigrations на миграторе drizzle-orm, PglitePersistenceModule.register (global, TRANSACTION/MIGRATIONS/PGLITE_DB, закрытие на app.close())**

## What Happened

Пакет собран по образцу packages/persistence/memory: package.json (зависимости @electric-sql/pglite 0.5.11, drizzle-orm 1.0.0-rc.5, proper-lockfile 4.1.2, dev @types/proper-lockfile 4.1.4 — последняя 4.1.x; все версии точные), tsconfig.json/tsconfig.test.json/vitest.config.mts — копии памяти. pnpm install прошёл без отказов по minimumReleaseAge и без вопросов о сборке, поэтому pnpm-workspace.yaml не менялся; в node_modules/.pnpm один экземпляр drizzle-orm@1.0.0-rc.5 (с peer pglite 0.5.11).

src/pglite-lock.ts: PGLITE_LOCK {staleMs 10000, updateMs 2000}, PgliteDataDirInUseError(dataDir), acquireDataDirLock — нормализует путь через resolve (чтобы хвостовой слэш не превращал `<dir>/` в `<dir>/.lock`), создаёт родителя, lock с retries 0, realpath false, lockfilePath `<dir>.lock`, onCompromised → onLost; ELOCKED → PgliteDataDirInUseError.
src/pglite-db.ts: токены PGLITE_PERSISTENCE_OPTIONS, PGLITE_DB и тип опций (по P001 — в файле класса); PgliteDb.open: для пути — блокировка, затем PGlite + waitReady + drizzle({client}); memory:// без блокировки; при сбое открытия блокировка освобождается. current() отдаёт tx открытого кадра или root; openFrame()/inFrame() — кадр AsyncLocalStorage; close() идемпотентен (хранит промис), закрывает PGlite и освобождает блокировку; после потери блокировки освобождение не вызывается (proper-lockfile её уже не держит), а onLockLost получает dataDir.
src/pglite-transaction.ts: открытый кадр → work() присоединяется; иначе root.transaction с кадром {tx, open:true}, !ok → tx.rollback(), снаружи ловится только TransactionRollbackError с сохранённым err, остальное пробрасывается; frame.open=false в finally. Своя очередь не понадобилась — тест очереди проходит на мьютексе PGlite.
src/pglite-migrations.ts: pending = readMigrationFiles минус имена из drizzle.__drizzle_migrations, на пустой базе to_regclass → null → все pending; apply = pending → migrate(root) → отдаёт применённые имена; отката нет.
src/pglite-persistence.module.ts: register → global DynamicModule, провайдеры опций, PGLITE_DB фабрикой, TRANSACTION, MIGRATIONS; exports PGLITE_DB, TRANSACTION, MIGRATIONS; модуль реализует OnApplicationShutdown и закрывает базу (выбран этот хук, а не OnModuleDestroy: он идёт после onModuleDestroy остальных модулей, и те ещё могут пользоваться базой).
Проверки: шесть случаев транзакции зеркально memory-transaction.test.ts на настоящем PGlite memory://; три случая миграций на fixtures (две миграции, вторая добавляет столбец note; база «с первой» — через временную папку только с первой миграцией); шесть случаев блокировки/открытия.

Сверх плана добавлены: экспорт PgliteDb.root (корневой drizzle — нужен мигратору, которому нужен PgliteDatabase, а не транзакция), тип PgliteExecutor и DataDirLockOptions, и проверка «сбой открытия освобождает блокировку» (папка данных — обычный файл).

## Verification

cd bookhub && npx nx run-many -t build lint test:unit -p @packages/persistence-pglite — exit 0 (build core+pglite, lint, 15 проверок unit + typecheck без ошибок). В node_modules/.pnpm один экземпляр drizzle-orm@1.0.0-rc.5.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test:unit -p @packages/persistence-pglite` | 0 | ✅ pass | 6604ms |
| 2 | `ls bookhub/node_modules/.pnpm | grep -c "^drizzle-orm@1.0.0-rc.5"` | 0 | ✅ pass (1 экземпляр) | 3ms |

## Deviations

Сверх плана (мелкие локальные дополнения, не меняющие договор): экспорт PgliteDb.root, типов PgliteExecutor и DataDirLockOptions; проверка «сбой открытия освобождает блокировку»; путь блокировки нормализуется через path.resolve. pnpm-workspace.yaml не менялся — исключения не понадобились.

## Known Issues

Нет. Перевод ошибок базы (DrizzleQueryError → INTERNAL / именованные ограничения), вставка, обновление и страница — в T03 по плану.

## Files Created/Modified

- `bookhub/packages/persistence/pglite/package.json`
- `bookhub/packages/persistence/pglite/src/pglite-db.ts`
- `bookhub/packages/persistence/pglite/src/pglite-lock.ts`
- `bookhub/packages/persistence/pglite/src/pglite-transaction.ts`
- `bookhub/packages/persistence/pglite/src/pglite-migrations.ts`
- `bookhub/packages/persistence/pglite/src/pglite-persistence.module.ts`
- `bookhub/packages/persistence/pglite/src/index.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-transaction.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-migrations.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-lock.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/fixtures/migrations/20261024000000_rows/migration.sql`
- `bookhub/packages/persistence/pglite/test/unit/fixtures/migrations/20261024000001_rows_note/migration.sql`
- `bookhub/pnpm-lock.yaml`
<!-- gsd:state-version=567:1 -->
