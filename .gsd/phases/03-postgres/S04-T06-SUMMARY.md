---
id: T06
parent: S04
milestone: M003
key_files:
  - bookhub/apps/library/src/migrate.ts
  - bookhub/apps/library/src/main.ts
  - bookhub/apps/library/src/app.ts
  - bookhub/apps/library/src/bootstrap/config/env.schema-config.ts
  - bookhub/apps/library/package.json
  - bookhub/nx.json
  - bookhub/apps/library/.env.example
  - bookhub/apps/library/.gitignore
  - bookhub/apps/library/test/config/main.test.ts
  - bookhub/apps/library/test/config/migrate.test.ts
  - bookhub/apps/library/test/config/support/process.ts
  - bookhub/apps/library/test/unit/app.test.ts
  - bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/data-dir-in-use.txt
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/data-dir-lock-lost.txt
  - bookhub/apps/library/test/unit/__snapshots__/app/pending-migrations.txt
key_decisions:
  - createApp задаёт logger: new ConsoleLogger() явно: logger: false контекста миграций (D100) глобально выключает статический логгер Nest, и без этого AppErrorFilter молча терял бы 500
  - Проверка pending в main.ts — функция pendingMigrations с close в finally: папка освобождается и при отказе pending()
  - Помощники проверок собранного процесса вынесены в test/config/support/process.ts — та же форма, что test/e2e/support/app.ts
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T06: Задача db:migrate (src/migrate.ts через createMigrationsContext — standalone-контекст модуля технологии из той же карты), проверка pending в main.ts до NestFactory.create с текстом formatPendingMigrations и кодом 1, текст блокировки formatDataDirInUse через formatStartupError, эталоны текстов и проверки собранного процесса (миграции, отставшая база, SIGTERM-освобождение, второй процесс, перехват папки после SIGKILL)

**Задача db:migrate (src/migrate.ts через createMigrationsContext — standalone-контекст модуля технологии из той же карты), проверка pending в main.ts до NestFactory.create с текстом formatPendingMigrations и кодом 1, текст блокировки formatDataDirInUse через formatStartupError, эталоны текстов и проверки собранного процесса (миграции, отставшая база, SIGTERM-освобождение, второй процесс, перехват папки после SIGKILL)**

## What Happened

Сделано по плану T06 (пути от bookhub/apps/library/):
1. env.schema-config.ts — formatDataDirInUse(dataDir) рядом с formatDataDirLockLost.
2. src/app.ts — createApp с abortOnError: false; createMigrationsContext(env: PersistenceEnv) = NestFactory.createApplicationContext(persistenceModule(env), { logger: false, abortOnError: false }); formatPendingMigrations; formatStartupError (PgliteDataDirInUseError → formatDataDirInUse(error.dataDir), иначе undefined).
3. src/main.ts — после схемы pendingMigrations(env): открыть контекст, MIGRATIONS.pending(), close в finally (папка освобождается); непустой список → console.error(formatPendingMigrations), exit 1, NestFactory.create не вызывается; дальше bootstrap как раньше. В общем catch печатается formatStartupError(error) ?? error, код 1.
4. src/migrate.ts — persistenceSchema.safeParse(process.env) → formatEnvError/1; иначе контекст → apply() → close; stdout «Applied migrations: …» или «No pending migrations»; ошибки — formatStartupError, код 1.
5. package.json script db:migrate (node --env-file-if-exists=.env dist/src/migrate.js), nx.json targetDefaults db:migrate { dependsOn: [build], cache: false }; в test не входит. `npx nx run @apps/library:"db:migrate"` на пустой папке печатает «Applied migrations: 20261024125145_init».
6. .env.example — закомментированный PGLITE_DATA_DIR=./.data/pglite с пояснением; .gitignore — .data/.
7. Эталоны: data-dir-in-use.txt, data-dir-lock-lost.txt (env.schema-config.test.ts), test/unit/app.test.ts → test/unit/__snapshots__/app/pending-migrations.txt.
8. test/config/migrate.test.ts (2 случая) и новые 4 случая в test/config/main.test.ts; общие помощники (envOf, freePort, statusOf, runSync, spawnApp, tempDataDir с mkdtemp, localMigrations через readMigrationFiles по dist/migrations/pglite, cleanup) вынесены в test/config/support/process.ts по образцу test/e2e/support. Прежние случаи main.test.ts сохранили те же проверки, поменялись только вызовы помощников.
9. `npx nx run-many -t build lint test` из bookhub/ зелёный.

Находка: опция logger: false у контекста миграций через Logger.overrideLogger(false) выключает статический логгер Nest на весь процесс, а NestFactory.create без опции logger его не восстанавливает. Тогда AppErrorFilter перестал бы писать в лог неизвестные ошибки (500), а пропали бы и логи запуска. Поэтому createApp задаёт logger: new ConsoleLogger() явно; вручную проверено, что логи Nest приложения на месте (MEM119/L014).

## Verification

Unit-эталоны созданы и сверены (test:unit). test:config: 9 случаев в main.test.ts и migrate.test.ts зелёные; перехват папки после SIGKILL прошёл за ~11.5 с при пороге staleMs 10 с + 5 с запаса. Цель `nx run @apps/library:"db:migrate"` применяет миграцию на пустую папку. Общая приёмка `npx nx run-many -t build lint test` (test:unit, test:architecture, test:memory, test:pglite, test:config) — код 0, Type Errors: no errors.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run @apps/library:test:config --output-style=static` | 0 | ✅ pass | 18084ms |
| 2 | `cd bookhub && npx nx run-many -t build lint test --output-style=static` | 0 | ✅ pass | 25116ms |

## Deviations

1) createApp: план задаёт опции { abortOnError: false }; добавлено logger: new ConsoleLogger(). Иначе logger: false у createMigrationsContext, который main.ts открывает первым, выключил бы статический логгер Nest на весь процесс: пропали бы логи запуска и логи AppErrorFilter о 500. Решение исполнителя без слова человека (автономный режим, человека нет) как правка локального несоответствия. Откатить — убрать опцию logger, но тогда лог 500 замолчит.
2) Добавлен файл test/config/support/process.ts, которого нет в списке файлов плана: общие помощники двух файлов проверок. Прежние случаи main.test.ts переведены на эти помощники, их проверки не изменились.

## Known Issues

Документы устарели относительно кода (план T06 их не включал, поэтому не правились): apps/library/README.md и docs/architecture.md:463 называют единственным местом чтения process.env app-config.module-config.ts — теперь это main.ts и migrate.ts (main.ts читал process.env и раньше); README.md:131 перечисляет три границы catch — добавилась migrate.ts; таблица docs/architecture.md:118 и README.md:45/213 не упоминают migrate.ts и db:migrate. Нужна отдельная правка документов через GSD.

## Files Created/Modified

- `bookhub/apps/library/src/migrate.ts`
- `bookhub/apps/library/src/main.ts`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`
- `bookhub/apps/library/package.json`
- `bookhub/nx.json`
- `bookhub/apps/library/.env.example`
- `bookhub/apps/library/.gitignore`
- `bookhub/apps/library/test/config/main.test.ts`
- `bookhub/apps/library/test/config/migrate.test.ts`
- `bookhub/apps/library/test/config/support/process.ts`
- `bookhub/apps/library/test/unit/app.test.ts`
- `bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/data-dir-in-use.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/data-dir-lock-lost.txt`
- `bookhub/apps/library/test/unit/__snapshots__/app/pending-migrations.txt`
<!-- gsd:state-version=646:1 -->
