---
id: T03
parent: S05
milestone: M003
key_files:
  - bookhub/packages/core/src/retry.ts
  - bookhub/packages/core/src/error-reasons.ts
  - bookhub/packages/core/src/index.ts
  - bookhub/packages/core/test/unit/retry.test.ts
  - bookhub/packages/persistence/postgres/src/postgres-transaction.ts
  - bookhub/packages/persistence/postgres/src/postgres-persistence.module.ts
  - bookhub/packages/persistence/postgres/src/index.ts
  - bookhub/packages/persistence/postgres/test/postgres/postgres-transaction.test.ts
key_decisions:
  - POSTGRES_RETRY — сразу полная RetryPolicy: к числам плана добавлен isRetryable по RETRYABLE_SQLSTATES, отдельной политики под другим именем нет
  - RETRYABLE_SQLSTATES — ReadonlySet, как UNREACHABLE_CODES и CONNECTION_LOSS_CODES в соседних файлах пакета; наружу не экспортируется
  - retry отклоняет нецелое число попыток (RangeError), а не только attempts < 1
  - Обрыв соединения и ошибки выдачи соединения пулом транзакция не повторяет: повторяются только 40001 и 40P01, как в плане; обрыв внутри запроса уже переводит в UNAVAILABLE postgresRun
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: В ядре — retry/RetryPolicy/RetriesExhaustedError (пауза растёт вдвое до потолка с разбросом ±jitter, без импортов) и причина TRANSACTION_ABORTED; в пакете Postgres — PostgresTransaction (команда SERIALIZABLE с повтором 40001/40P01 по POSTGRES_RETRY и ABORTED после 6 попыток, чтение REPEATABLE READ только на чтение без повтора) и PostgresPersistenceModule той же формы, что у pglite

**В ядре — retry/RetryPolicy/RetriesExhaustedError (пауза растёт вдвое до потолка с разбросом ±jitter, без импортов) и причина TRANSACTION_ABORTED; в пакете Postgres — PostgresTransaction (команда SERIALIZABLE с повтором 40001/40P01 по POSTGRES_RETRY и ABORTED после 6 попыток, чтение REPEATABLE READ только на чтение без повтора) и PostgresPersistenceModule той же формы, что у pglite**

## What Happened

Предусловие проверено: S08 выполнен, у Transaction есть read и write (read внутри write присоединяется, write внутри read — ошибка программы), адаптеры memory и pglite их исполняют.

Ядро: packages/core/src/retry.ts без единого импорта. RetryPolicy { attempts, baseDelayMs, maxDelayMs, jitter, isRetryable }, RetryClock { sleep, random } с системными часами по умолчанию, retry(work, policy, clock?). Пауза перед попыткой n+1 = min(maxDelayMs, baseDelayMs·2^(n−1)) × (1 − jitter + 2·jitter·random()). Неповторяемая ошибка пробрасывается сразу; после последней попытки — RetriesExhaustedError(attempts, cause = последняя ошибка); attempts не целое или меньше 1 — RangeError до первого вызова. Экспорт из index.ts, ERROR_REASONS.TRANSACTION_ABORTED добавлен, в описание пакета core вписан «механизм повтора».

Пакет Postgres: src/postgres-transaction.ts — PostgresTransaction той же формы, что PgliteTransaction (read/write/attempt, кадр через PostgresDb.openFrame/inFrame, err-результат → tx.rollback() → TransactionRollbackError → возврат отказа как есть). Отличия с записанной причиной: KIND_CONFIG write = serializable, read = repeatable read + read only; write снаружи идёт через retry(…, POSTGRES_RETRY), а RetriesExhaustedError переводится в err(AppErrors.aborted("transaction aborted after N attempts", { reason: TRANSACTION_ABORTED, domain })). POSTGRES_RETRY — это RetryPolicy { attempts: 6, baseDelayMs: 100, maxDelayMs: 2000, jitter: 0.2, isRetryable } с источниками Nomulus в комментарии; RETRYABLE_SQLSTATES = {40001, 40P01} (JpaRetries.java:28-33). SQLSTATE берётся из cause у DrizzleQueryError или у самой ошибки pg. Вложенный блок работает в кадре внешнего и не повторяется сам. В комментарии записано правило: при повторе блок выполняется заново, поэтому внутри транзакции — только работа с базой. Проверено чтением кода drizzle (node-postgres/session.js): ошибку отката он глотает и пробрасывает исходную, а соединение после обрыва отдаёт пулу с ошибкой, и пул его выбрасывает — поэтому отказ UNAVAILABLE из postgresRun доходит до вызывающего и при обрыве.

src/postgres-persistence.module.ts — PostgresPersistenceModule.register(options): global, провайдеры POSTGRES_PERSISTENCE_OPTIONS, POSTGRES_DB (PostgresDb.open), TRANSACTION → PostgresTransaction, MIGRATIONS → PostgresMigrations, экспорты [POSTGRES_DB, TRANSACTION, MIGRATIONS]; пул закрывается в onApplicationShutdown. В index.ts экспортированы PostgresPersistenceModule, POSTGRES_RETRY, PostgresTransaction.

Проверки: core/test/unit/retry.test.ts (7 случаев с подменёнными sleep и random) и persistence/postgres/test/postgres/postgres-transaction.test.ts (13 случаев на настоящем Postgres, своя пустая база прогона из обвязки T02). Настоящий 40001 получен write skew: две SERIALIZABLE-транзакции читают всю таблицу, сводятся барьером и дописывают каждая свою строку — счётчики попыток [1, 2], обе строки на месте; 5 повторных прогонов стабильны. Постоянный 40001 даёт ровно 6 попыток и ABORTED TRANSACTION_ABORTED за ~3,6 с (таймаут случая 10 с, пауза POSTGRES_RETRY не подменяется).

## Verification

Проверки плана выполнены по одной: build, lint и test:unit у @packages/core (exit 0, 7 новых случаев retry зелёные); build и lint у @packages/persistence-postgres (exit 0); test:postgres у @packages/persistence-postgres (exit 0, 13 новых случаев транзакции и прежние 26 зелёные, всего 78 с проверкой типов). Отдельно: write skew и вложенный блок прогнаны 5 раз подряд — стабильно; build и lint у @apps/library после изменения ядра — exit 0. В retry.ts нет ни одного import.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test:unit -p @packages/core` | 0 | ✅ pass | 1204ms |
| 2 | `cd bookhub && npx nx run-many -t build lint -p @packages/persistence-postgres` | 0 | ✅ pass | 400ms |
| 3 | `cd bookhub && npx nx run @packages/persistence-postgres:"test:postgres"` | 0 | ✅ pass | 8624ms |
| 4 | `cd bookhub && npx nx run-many -t build lint -p @apps/library` | 0 | ✅ pass | 2814ms |

## Deviations

Небольшие отступления, в смысле решений плана не меняющие: (1) в описание @packages/core в package.json добавлены слова «механизм повтора» — в описании перечисляется содержимое пакета; (2) сверх перечня плана добавлены пять проверок транзакции на образцах pglite и для Q5: уровень изоляции serializable у write, снимок REPEATABLE READ у read, read внутри write, write внутри read, обрыв соединения внутри write → UNAVAILABLE без повтора, после чего пул восстанавливается.

## Known Issues

Ошибка соединения вне запроса — выдача соединения пулом (ECONNREFUSED или «timeout exceeded when trying to connect»), BEGIN или COMMIT на оборванном соединении — из write и read выбрасывается как есть, а не превращается в err UNAVAILABLE; у pglite такого случая нет. Если ошибка случилась на COMMIT, неизвестно, зафиксировалась ли транзакция, поэтому выбрасывать её честнее, чем отдавать повторяемый 503. В docs/architecture.md правило «внутри транзакции — только работа с базой» и форма повтора пока не записаны — это файлы не этой задачи.

## Files Created/Modified

- `bookhub/packages/core/src/retry.ts`
- `bookhub/packages/core/src/error-reasons.ts`
- `bookhub/packages/core/src/index.ts`
- `bookhub/packages/core/test/unit/retry.test.ts`
- `bookhub/packages/persistence/postgres/src/postgres-transaction.ts`
- `bookhub/packages/persistence/postgres/src/postgres-persistence.module.ts`
- `bookhub/packages/persistence/postgres/src/index.ts`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-transaction.test.ts`
<!-- gsd:state-version=615:1 -->
