---
id: T03
parent: S06
milestone: M003
key_files:
  - bookhub/packages/persistence/pglite/src/pglite-operation-keys.table.ts
  - bookhub/packages/persistence/pglite/src/pglite-operation-keys.ts
  - bookhub/packages/persistence/pglite/src/pglite-persistence.module.ts
  - bookhub/packages/persistence/pglite/src/index.ts
  - bookhub/packages/persistence/pglite/package.json
  - bookhub/packages/persistence/pglite/test/unit/pglite-operation-keys.test.ts
  - bookhub/packages/persistence/postgres/src/postgres-operation-keys.table.ts
  - bookhub/packages/persistence/postgres/src/postgres-operation-keys.ts
  - bookhub/packages/persistence/postgres/src/postgres-persistence.module.ts
  - bookhub/packages/persistence/postgres/src/index.ts
  - bookhub/packages/persistence/postgres/package.json
  - bookhub/packages/persistence/postgres/test/postgres/postgres-operation-keys.test.ts
  - bookhub/apps/library/drizzle.pglite.config.ts
  - bookhub/apps/library/drizzle.postgres.config.ts
  - bookhub/apps/library/migrations/pglite/20261025104500_processed_operations/migration.sql
  - bookhub/apps/library/migrations/pglite/20261025104500_processed_operations/snapshot.json
  - bookhub/apps/library/migrations/postgres/20261025104500_processed_operations/migration.sql
  - bookhub/apps/library/migrations/postgres/20261025104500_processed_operations/snapshot.json
key_decisions:
  - complete на pglite и postgres отказывает так же, как в памяти: строки нет — INTERNAL_ERROR, отпечаток другой — OPERATION_KEY_REUSED; строка читается до update
  - Одновременный claim одного ключа на Postgres проходит через 40001 и повтор PostgresTransaction; 23505 в опыте не появился и в replayed не переводится (D114)
  - drizzle-kit приложения читает файл таблицы прямо из src пакета через массив schema; реэкспорт не нужен
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: В пакеты pglite и postgres добавлены таблица processed_operations (PK processed_operations_pkey по operation+operation_key) и PgliteOperationKeys/PostgresOperationKeys той же формы, что MemoryOperationKeys; модули выдают OPERATION_KEYS; приложение получило миграции 20261025104500_processed_operations для pglite и postgres; 11 проверок на pglite, 12 на postgres, включая одновременный claim

**В пакеты pglite и postgres добавлены таблица processed_operations (PK processed_operations_pkey по operation+operation_key) и PgliteOperationKeys/PostgresOperationKeys той же формы, что MemoryOperationKeys; модули выдают OPERATION_KEYS; приложение получило миграции 20261025104500_processed_operations для pglite и postgres; 11 проверок на pglite, 12 на postgres, включая одновременный claim**

## What Happened

Сделано по плану T03, форма повторяет MemoryOperationKeys из T02 (навык symmetry: тот же вопрос в соседнем пакете решён той же формой).

pglite: `pglite-operation-keys.table.ts` импортирует только drizzle-orm/pg-core и задаёт PGLITE_OPERATION_KEYS_TABLE (operation text, operation_key text, fingerprint text, outcome jsonb, claimed_at timestamp(3) with time zone, PK processed_operations_pkey). `pglite-operation-keys.ts` — PgliteOperationKeys(PGLITE_DB, TRANSACTION): если кадр не write, claim и complete бросают «claim/complete outside write transaction». claim сначала делает select по (operation, operation_key): живая строка (claimedAt > now − ttlMs, та же граница, что в памяти) с тем же отпечатком даёт replayed с outcome, с другим — err(operationKeyReused(claim, db.errorDomain)); иначе insert … on conflict (operation, operation_key) do update set fingerprint, outcome = null, claimed_at → claimed. complete ведёт себя как в памяти: строки нет — INTERNAL_ERROR, отпечаток другой — OPERATION_KEY_REUSED, иначе update outcome. sweep своей transaction.write удаляет строки с claimed_at ≤ now − ttlMs и возвращает их число; при err блока бросает Error. Время берётся из JS (new Date / Date.now), не из now() базы. Модуль выдаёт и экспортирует OPERATION_KEYS, index экспортирует PgliteOperationKeys и PGLITE_OPERATION_KEYS_TABLE, в описание package.json добавлено «таблица обработанных операций».

postgres: те же файлы с префиксом Postgres (POSTGRES_OPERATION_KEYS_TABLE, PostgresOperationKeys, модуль, index, package.json). В комментарии записано, почему чтение идёт до вставки: при одновременной вставке SERIALIZABLE отдаёт 40001, и PostgresTransaction повторяет блок.

Опыт с одновременной вставкой: вторая write, взявшая снимок до фиксации первой, получила 40001 и повторила блок (secondCalls = 2). При повторе она увидела строку первой и вернула replayed с её итогом, строка в таблице одна. Кода 23505 не было, перевода 23505 в replayed нет: вставка не обёрнута в перевод ошибок, и 23505 упал бы проверкой.

Миграции приложения: в drizzle.pglite.config.ts и drizzle.postgres.config.ts поле schema стало массивом (прежний шаблон records плюс файл таблицы из пакета). drizzle-kit прочёл файл пакета напрямую, реэкспорт в apps/library не понадобился. `db:generate:pglite --name processed_operations` и `db:generate:postgres --name processed_operations` создали migrations/{pglite,postgres}/20261025104500_processed_operations/ с migration.sql и snapshot.json. SQL на двух хранилищах одинаковый, прежние миграции не менялись. У столбцов первичного ключа drizzle-kit не пишет NOT NULL: его даёт PRIMARY KEY. Файл прав database-grants.sql не менялся. Проверка на клоне базы прогона после миграций и файла прав: владелец таблицы library_migrator, у library_readwrite есть SELECT/INSERT/UPDATE/DELETE, TRUNCATE нет.

Проверки: pglite-operation-keys.test.ts и postgres-operation-keys.test.ts повторяют случаи и имена it из memory-operation-keys.test.ts, включая случай модуля. Таблицу создаёт SQL в тесте, в комментарии сказано, что он повторяет миграцию приложения. Postgres-проверка идёт на базе прогона (openRunDatabases + empty, как в postgres-transaction.test.ts) и добавляет случай одновременного claim с барьером. Время подменяется через vi.useFakeTimers({ toFake: ["Date"] }) и vi.setSystemTime, таймеры pg не трогаются. В случае replayed время в итоге — строка ISO, потому что jsonb хранит только JSON.

## Verification

Сборка, lint и проверки пакетов pglite (92) и postgres (102) зелёные. У приложения test:postgres и test:pglite дали 240/240, test:config — 36/36, все цели шли вживую. В test:config случаи «main refuses … with pending migrations» и «main starts … after db:migrate» прошли с новыми миграциями на pglite и postgres. Отдельный скрипт проверил права роли приложения на processed_operations после миграций.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && pnpm nx run-many -t build lint test -p @packages/persistence-pglite @packages/persistence-postgres --output-style=static` | 0 | ✅ pass | 9923ms |
| 2 | `cd bookhub && pnpm nx run-many -t test:pglite test:postgres test:config -p @apps/library --output-style=static` | 0 | ✅ pass | 24360ms |
| 3 | `cd bookhub/apps/library && node --env-file=../../.env --input-type=module -e "<проверка has_table_privilege library_readwrite на processed_operations в клоне базы прогона с миграциями приложения и database-grants.sql>"` | 0 | ✅ pass | 336ms |

## Deviations

Нет. Мелкое уточнение: в случае replayed проверок pglite/postgres время в итоге задано строкой ISO, а не Date, как в проверке памяти: jsonb хранит только JSON.

## Known Issues

Итог на базах проходит через jsonb, а в памяти — через structuredClone. Поэтому Date в итоге на pglite/postgres вернётся строкой, а в памяти — Date, и порядок ключей объекта jsonb может поменять. Для T04: в complete передавать готовый к JSON ответ (статус и тело после сериализации), тогда повтор совпадёт по смыслу на трёх хранилищах. Индекса по claimed_at для sweep нет.

## Files Created/Modified

- `bookhub/packages/persistence/pglite/src/pglite-operation-keys.table.ts`
- `bookhub/packages/persistence/pglite/src/pglite-operation-keys.ts`
- `bookhub/packages/persistence/pglite/src/pglite-persistence.module.ts`
- `bookhub/packages/persistence/pglite/src/index.ts`
- `bookhub/packages/persistence/pglite/package.json`
- `bookhub/packages/persistence/pglite/test/unit/pglite-operation-keys.test.ts`
- `bookhub/packages/persistence/postgres/src/postgres-operation-keys.table.ts`
- `bookhub/packages/persistence/postgres/src/postgres-operation-keys.ts`
- `bookhub/packages/persistence/postgres/src/postgres-persistence.module.ts`
- `bookhub/packages/persistence/postgres/src/index.ts`
- `bookhub/packages/persistence/postgres/package.json`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-operation-keys.test.ts`
- `bookhub/apps/library/drizzle.pglite.config.ts`
- `bookhub/apps/library/drizzle.postgres.config.ts`
- `bookhub/apps/library/migrations/pglite/20261025104500_processed_operations/migration.sql`
- `bookhub/apps/library/migrations/pglite/20261025104500_processed_operations/snapshot.json`
- `bookhub/apps/library/migrations/postgres/20261025104500_processed_operations/migration.sql`
- `bookhub/apps/library/migrations/postgres/20261025104500_processed_operations/snapshot.json`
<!-- gsd:state-version=615:1 -->
