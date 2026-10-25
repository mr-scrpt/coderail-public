---
id: T02
parent: S06
milestone: M003
key_files:
  - bookhub/packages/persistence/memory/src/memory-operation-keys.ts
  - bookhub/packages/persistence/memory/test/unit/memory-operation-keys.test.ts
  - bookhub/packages/persistence/memory/src/memory-store.ts
  - bookhub/packages/persistence/memory/src/memory-transaction.ts
  - bookhub/packages/persistence/memory/src/memory-persistence.module.ts
  - bookhub/packages/persistence/memory/src/index.ts
  - bookhub/packages/persistence/memory/package.json
key_decisions:
  - Граница срока: строка жива, пока claimedAt > now − ttlMs; за 1 мс до конца срока — replayed, ровно в claimedAt + ttlMs ключ просрочен, sweep удаляет claimedAt ≤ now − ttlMs (одна граница для claim и sweep; T03 повторяет её на pglite и postgres)
  - MemoryTable.put(record): Result<R> перезаписывает строку по id и всё же проверяет объявленные ограничения против остальных строк — та же форма, что у insert, а не запись в обход ограничений
  - complete идёт через существующий MemoryTable.update со сторожем «тот же отпечаток» (otherwise — operationKeyReused), а не новым методом; пропавшая строка даёт штатный INTERNAL update
  - sweep при err от write бросает исключение, а не возвращает 0: молчаливый ноль скрыл бы сбой уборки
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: В пакет памяти добавлен MemoryOperationKeys (claim/complete/sweep над таблицей processed_operations в MemoryStore, откат вместе с блоком write), у MemoryTable появились put и remove, у MemoryTransaction — writing(); модуль выдаёт и экспортирует OPERATION_KEYS; 11 проверок

**В пакет памяти добавлен MemoryOperationKeys (claim/complete/sweep над таблицей processed_operations в MemoryStore, откат вместе с блоком write), у MemoryTable появились put и remove, у MemoryTransaction — writing(); модуль выдаёт и экспортирует OPERATION_KEYS; 11 проверок**

## What Happened

Первая реализация договора OperationKeys из T01. Новый класс `MemoryOperationKeys` (`src/memory-operation-keys.ts`) берёт через @Inject `MEMORY_STORE`, `MEMORY_PERSISTENCE_OPTIONS` и `TRANSACTION`, тип последнего — `MemoryTransaction`. Значит, у сценариев и у ключей операций один экземпляр транзакции. Строки `{ id, operation, operationKey, fingerprint, outcome, claimedAt }` лежат в `memoryStore.table("processed_operations", {})`, `id` = operation + "\u0000" + key. Таблица живёт в MemoryStore, поэтому её покрывают снимок и откат блока write: отказ или исключение в блоке откатывают и claim (это проверено тестами).

Как работают методы:
- `claim`: живая строка с тем же отпечатком даёт `replayed` с `structuredClone(outcome)`; с другим отпечатком — `err(operationKeyReused(claim, errorDomain))`; иначе через `put` пишется новая строка (claimedAt = new Date(), outcome null) и возвращается `claimed`.
- `complete`: идёт через существующий `MemoryTable.update` со сторожем «тот же отпечаток» и пишет `structuredClone(outcome)`. Пропавшая строка даёт штатную ошибку INTERNAL метода update.
- `sweep`: своим `transaction.write` удаляет непрожившие строки (claimedAt ≤ now − ttlMs) и возвращает их число. Блок не возвращает err; если когда-нибудь вернёт, sweep бросит исключение, а не вернёт молча 0.
- Время берётся только из `new Date()`.

Правило срока: строка жива, пока `claimedAt > now − ttlMs`. За 1 мс до конца срока ключ ещё отдаёт replayed, ровно в момент claimedAt + ttlMs он уже просрочен. Та же граница у sweep (≤), это записано в комментарии к `isLive`.

Изменения в других файлах:
- `MemoryTable` (`memory-store.ts`): `put(record): Result<R>` — перезапись по id с проверкой ограничений против остальных строк (форма insert), и `remove(id): boolean`.
- `MemoryTransaction`: публичный `writing(): boolean` по `openFrame()?.kind === "write"`.
- `MemoryPersistenceModule.register`: провайдер `{ provide: OPERATION_KEYS, useClass: MemoryOperationKeys }`, OPERATION_KEYS в exports рядом с TRANSACTION и MIGRATIONS.
- `index.ts` экспортирует `MemoryOperationKeys`.
- В описание package.json добавлена «таблица обработанных операций».

Пакет не тянет bookhub и @nestjs/schedule; прежние проверки пакета не изменены и проходят.

Тест `test/unit/memory-operation-keys.test.ts`: сборка через `new` (как в memory-transaction.test.ts), время через `vi.useFakeTimers({ toFake: ["Date"] })` и `vi.setSystemTime`. 11 случаев: все 10 из плана и проверка того, что модуль выдаёт и экспортирует OPERATION_KEYS. @nestjs/testing в пакете нет, поэтому эта проверка смотрит на DynamicModule из register.

## Verification

`cd bookhub && pnpm nx run-many -t build lint test:unit -p @packages/core @packages/persistence-memory --skip-nx-cache` — 6 задач успешны, exit 0. Прямой прогон `vitest run --project unit` в пакете памяти: 8 файлов (прогон и проверка типов), 60 тестов, ошибок типов нет. Подробный вывод показывает все 11 новых случаев зелёными в обоих режимах. eslint и tsc -b пакета чистые. grep по apps/: новых символов там нет, конфликтов провайдеров нет.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && pnpm nx run-many -t build lint test:unit -p @packages/core @packages/persistence-memory --skip-nx-cache` | 0 | ✅ pass | 1435ms |

## Deviations

По плану claim и complete вне write бросают `new Error("claim outside write transaction")`. Сделано так: claim бросает этот текст, complete бросает "complete outside write transaction" — с именем своего метода, по образцу "write inside read transaction". Человек этого не указывал; это местная мелкая поправка исполнителя ради понятной ошибки. Пункт плана о границе («ровно на границе строка ещё живая») расходится с записанным в том же пункте правилом claimedAt > now − ttlMs. Выбрано правило, и случай проверяет обе стороны: за 1 мс до конца срока строка жива, ровно в конце просрочена. Проверку того, что модуль выдаёт OPERATION_KEYS, план отдельно не называл; она добавлена 11-м случаем.

## Known Issues

Нет.

## Files Created/Modified

- `bookhub/packages/persistence/memory/src/memory-operation-keys.ts`
- `bookhub/packages/persistence/memory/test/unit/memory-operation-keys.test.ts`
- `bookhub/packages/persistence/memory/src/memory-store.ts`
- `bookhub/packages/persistence/memory/src/memory-transaction.ts`
- `bookhub/packages/persistence/memory/src/memory-persistence.module.ts`
- `bookhub/packages/persistence/memory/src/index.ts`
- `bookhub/packages/persistence/memory/package.json`
<!-- gsd:state-version=594:1 -->
