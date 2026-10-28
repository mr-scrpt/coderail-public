---
id: T01
parent: S07
milestone: M003
key_files:
  - docs/architecture.md
key_decisions:
  - В таблицу уровней §1 добавлены config и postgres: оба существуют как проекты Vitest, без них раскладка неполна
  - Ключ операции у входящих сообщений брокера оставлен в отложенном §8: в коде сделан только HTTP Idempotency-Key
  - Номера процесса убраны во всех четырёх переписанных местах целиком (§1 раскладка, §3, §7, §8), остальной файл оставлен T02
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: docs/architecture.md: §1 «Раскладка проверок» описывает test:memory/pglite/postgres/config и состав test; §3 — три хранилища одной формой (таблица исполнения гарантий и особенности памяти, PGlite, Postgres со ссылками на пакеты); §7 — новый подраздел «Хранилище и Compose» (PERSISTENCE, роли базы, разовый migrate, профили); §8 — адаптер Postgres и ключ операции HTTP перенесены в «Закрыто»

**docs/architecture.md: §1 «Раскладка проверок» описывает test:memory/pglite/postgres/config и состав test; §3 — три хранилища одной формой (таблица исполнения гарантий и особенности памяти, PGlite, Postgres со ссылками на пакеты); §7 — новый подраздел «Хранилище и Compose» (PERSISTENCE, роли базы, разовый migrate, профили); §8 — адаптер Postgres и ключ операции HTTP перенесены в «Закрыто»**

## What Happened

Сначала прочитан код, текст писался по нему: bookhub/apps/library/package.json (scripts и nx.targets.test.dependsOn), nx.json, vitest.config.mts, пакеты persistence/{memory,pglite,postgres}/src, app.module.ts, book.module.ts и loan.module.ts, main.ts, app.ts, migrate.ts, env.schema-config.ts, compose.yaml, docker/postgres/init/01-roles.sh, database-grants.sql, обвязка тестов (test/support/postgres-run.ts, postgres-run-databases.ts), test/config/*.test.ts, records выдач у памяти и Postgres.

§1 «Раскладка проверок»: вводная строка с номерами решений заменена объяснением словами (проверка рядом с кодом, уровень — проект Vitest, хранилище — значение PERSISTENCE у тех же проектов, поэтому договорная и сквозная проверка пишется один раз). В таблицу уровней добавлены config и postgres: оба есть как проекты Vitest. Список проверок пакетов обновлён: unit у core, memory и pglite, у persistence-postgres — test/postgres на живой базе. Задачи Nx: test:pglite (memory://), test:postgres (база прогона: шаблон с правами и миграциями под ролью MIGRATION_DATABASE_URL, копия под ролью приложения DATABASE_URL, нужна `docker compose --profile native up -d`), test:config, состав test как в package.json: test:unit, test:architecture, test:memory, test:pglite, test:postgres, test:config.

§3 переписан. В таблице файлов вместо строки `<tech>-book.repository.ts … когда дойдём` стоят настоящие pglite-book.* и postgres-book.*, выбор адаптеров идёт через карты BOOK_PERSISTENCE и LOAN_PERSISTENCE. Описаны три пакета технологии и токены TRANSACTION, MIGRATIONS и OPERATION_KEYS. Принцип «гарантии объявляет запись, исполняет технология» стоит один раз, за ним объявления (MEMORY_/PGLITE_/POSTGRES_*_CONSTRAINTS и *_GUARDS) и пример выдач для памяти и Postgres. Таблица memory/pglite/postgres по четырём столбцам: ограничение, условие записи, транзакция, ошибка → ответ; повтор при 40001/40P01 через retry и POSTGRES_RETRY, ABORTED TRANSACTION_ABORTED, обрыв соединения → UNAVAILABLE STORAGE_UNAVAILABLE. Дальше общие правила для трёх технологий и списки особенностей каждой со ссылками на файлы пакетов: блокировка PGLITE_DATA_DIR, проверка pending-миграций при старте, пул POSTGRES_POOL, pg_advisory_lock, 42501. Отложенная фраза «различение вторым чтением — отложено (§8)» заменена тем, что есть в коде: строка читается до записи.

§7: в «Общих правилах» срез хранилища уточнён. У «Пакетов фундамента» строка `PostgresPersistenceModule.register({ url })` (M003, S04) заменена настоящими опциями register у PGlite и Postgres. Убраны M004 и S06. Добавлен подраздел «Хранилище и Compose»: discriminatedUnion PERSISTENCE и обязательные переменные; отказ до NestFactory.create текстом z.prettifyError и кодом 1; роли library_migrator, library_app и library_readwrite по 01-roles.sh и database-grants.sql, с причиной словами; разовый migrate с service_completed_successfully; таблица профилей Compose (без профиля, native — postgres-host на 127.0.0.1:5432 после миграций, isolate — 127.0.0.1:3000, debug — library-debug 9229/3001 и netshoot); цели up и down. На `.env` ссылок с путём нет, ссылки только на .env.example.

§8: из отложенного убраны адаптер Postgres и ключ операции. Ключ входящих сообщений брокера остался отложенным, потому что в коде есть только HTTP Idempotency-Key. Пункт «делать ли второй адаптер» закрыт. «Закрыто фазой 6/7» и новое закрытие сведены в один список «Закрыто:» без номеров. В переписанных местах номеров решений, фаз, M/S и путей .gsd/ нет, это проверено скриптом. Расхождений кода с документом по смыслу не найдено. Код, тесты и конфигурация не менялись.

## Verification

lint:docs (remark-validate-links --frail) зелёный. Проверка doc-links проекта architecture зелёная. Grep-условия плана выполнены: нет «когда дойдём» и «встанут в S04»; есть test:pglite, test:config, PGLITE_DATA_DIR, isolate и 40P01. Скрипт по четырём переписанным разделам не нашёл ни D-номеров, ни M/S-номеров, ни «фаз», ни .gsd/, ни «милстоун», ни WR-/«плана 07»: violations 0.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t lint:docs -p @apps/library` | 0 | ✅ pass | 674ms |
| 2 | `cd bookhub/apps/library && npx vitest run --project architecture test/architecture/doc-links.test.ts` | 0 | ✅ pass | 1126ms |
| 3 | `! grep -q 'когда дойдём' docs/architecture.md` | 0 | ✅ pass | 2ms |
| 4 | `! grep -q 'встанут в S04' docs/architecture.md` | 0 | ✅ pass | 2ms |
| 5 | `for t in test:pglite test:config PGLITE_DATA_DIR isolate 40P01; do grep -q "$t" docs/architecture.md || { echo "missing $t"; exit 1; }; done; echo all-present` | 0 | ✅ pass | 4ms |

## Deviations

В §7 поправлены ещё и устаревшие строки за пределами нового подраздела, в тех же границах §7: срез хранилища в «Общих правилах», register пакетов баз в «Пакетах фундамента», M004, S06. В §1 «Раскладка проверок» обновлены таблица уровней и список проверок пакетов. Всё это внутри мест, которые назначены задаче.

## Known Issues

Вне четырёх мест задачи в architecture.md остался устаревший текст. Его не правил: план ограничивает задачу, а T02 чистит только номера. (1) §1, дерево «Раскладка монорепозитория», таблица частей и список файлов в «Пакеты @packages/*»: из пакетов хранилищ указан только @packages/persistence-memory, pglite и postgres нет; в списке файлов ядра нет retry.ts, migrations.ts и operation-keys.ts. (2) §6, «Технология хранения не видна выше своего адаптера», говорит о MemoryPersistenceModule как о единственном и о «втором адаптере» в будущем времени. Это нужно поправить в T02/T06 или отдельным шагом по слову человека.

## Files Created/Modified

- `docs/architecture.md`
<!-- gsd:state-version=646:1 -->
