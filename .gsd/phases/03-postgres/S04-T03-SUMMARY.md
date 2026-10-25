---
id: T03
parent: S04
milestone: M003
key_files:
  - bookhub/packages/persistence/pglite/src/pglite-run.ts
  - bookhub/packages/persistence/pglite/src/pglite-table.ts
  - bookhub/packages/persistence/pglite/src/page-token.ts
  - bookhub/packages/persistence/pglite/src/pglite-db.ts
  - bookhub/packages/persistence/pglite/src/index.ts
  - bookhub/packages/persistence/pglite/test/unit/pglite-table.test.ts
  - bookhub/packages/persistence/pglite/test/unit/pglite-page.test.ts
key_decisions:
  - PgliteTable.update читает строку до записи: после нарушения ограничения транзакция прервана, и violation над { ...текущая, ...patch } иначе не построить; порядок как у MemoryTable.update
  - pgliteRun переводит только ошибки класса 23 с именем ограничения; 23 без имени (not-null) и прочие ошибки пробрасываются
  - pgliteRun не экспортирован из пакета: адаптеры идут через PgliteDb.table
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: Машинерия записи pglite: PgliteDb.table(drizzle-таблица, объявления) → PgliteTable.insert/update, единственный перевод ошибок базы pgliteRun (имя ограничения → объявленная violation, неизвестное → INTERNAL), PgliteDb.readPage с тем же токеном смещения, что у памяти

**Машинерия записи pglite: PgliteDb.table(drizzle-таблица, объявления) → PgliteTable.insert/update, единственный перевод ошибок базы pgliteRun (имя ограничения → объявленная violation, неизвестное → INTERNAL), PgliteDb.readPage с тем же токеном смещения, что у памяти**

## What Happened

Сделано по плану T03 в bookhub/packages/persistence/pglite (форма — MemoryStore.table/MemoryTable и MemoryStore.readPage, навык symmetry).

1. src/pglite-run.ts — pgliteRun(work, record, constraints, errorDomain): единственный catch перевода ошибок базы. DrizzleQueryError, у которого cause.code класса 23 и непустой cause.constraint: имя объявлено (Object.hasOwn) → err(constraints[name].violation(record)); не объявлено → err(AppErrors.internal(`constraint <имя> is not declared`, INTERNAL_ERROR, errorDomain)), текст драйвера в сообщение не попадает. Всё остальное, в том числе 23502 not-null без имени ограничения и синтаксические ошибки, пробрасывается как есть (в 500 их превращает фильтр транспорта).
2. src/pglite-table.ts — PgliteConstraint/PgliteConstraints/PgliteGuard<T,R> (when(table) → SQL, otherwise(record) → AppError), PgliteIdTable (PgTable со столбцом id), PgliteRow<T> = InferSelectModel<T> & {id: string}, класс PgliteTable<T>. insert(record) → insert … returning через pgliteRun. update(id, patch, guard) читает текущую строку по id (её нет → INTERNAL `row <id> of <table> is missing`, как в памяти), затем выполняет update … set patch where id = $id and guard.when(table) returning через pgliteRun над { ...current, ...patch, id }; ноль строк → err(guard.otherwise(current)). Все запросы идут через db.current(). Обобщённые типы строк drizzle над параметром T не сводятся, поэтому запросы строятся над таблицей, приведённой к базовому PgliteIdTable, а результат приводится к PgliteRow<T> (причина записана комментарием).
3. src/page-token.ts — копия формата токена из пакета памяти ({v:1, offset} в base64url, строгий разбор).
4. src/pglite-db.ts — table(table, constraints) и readPage(page, {count, rows}, project): checkPageRequest из ядра → offset = cursor + skip → rows(pageSize, offset) и count() → nextPageToken/totalSize, арифметика как у MemoryStore.readPage. Тип чтения PglitePageRead<R> экспортирован.
5. src/index.ts — экспортированы PgliteTable, PgliteConstraint(s), PgliteGuard, PgliteIdTable, PgliteRow, PglitePageRead. pgliteRun не экспортирован: адаптерам он не нужен, они идут через таблицу.
6. Проверки: test/unit/pglite-table.test.ts — семь случаев memory-store.test.ts, плюс столкновение при update внутри блока PgliteTransaction (объявленная violation, блок откатан), плюс нарушение необъявленного ограничения → INTERNAL, плюс непереводимые ошибки (синтаксис, not-null) бросаются. test/unit/pglite-page.test.ts — шесть случаев readPage со сверкой токена с литералом из encodeOffsetToken памяти.

## Verification

`npx nx run-many -t build lint test:unit -p @packages/persistence-pglite` — все 4 цели зелёные (60+ тестов, ошибок типов нет). `rg -n "catch" bookhub/packages/persistence/pglite/src`: ошибки базы переводит только pglite-run.ts; кроме него — TransactionRollbackError в pglite-transaction.ts и catch, не относящиеся к переводу ошибок базы: разбор токена в page-token.ts (копия из памяти), освобождение блокировки при неудачном открытии в pglite-db.ts и ELOCKED в pglite-lock.ts (оба из T02).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test:unit -p @packages/persistence-pglite` | 0 | ✅ pass | 7184ms |
| 2 | `rg -n "catch" bookhub/packages/persistence/pglite/src` | 0 | ✅ pass | 4ms |

## Deviations

По плану update сначала пишет и только при нуле строк делает второе чтение. Сделано иначе: текущая строка читается до UPDATE … WHERE id AND guard. Причина — факт, записанный в самом плане: после нарушения ограничения внутри транзакции она прервана, и прочитать строку для violation над { ...текущая, ...patch } уже нельзя. Порядок совпадает с MemoryTable.update. Это небольшое местное расхождение, принятое исполнителем без человека (auto-mode); упрощение возможно в будущем через savepoint. Фраза в docs/architecture.md §3 о «втором чтении внутри pgRun» с кодом теперь не совпадает, а в задачу этот файл не входит. Ещё одно отступление: pgliteRun проверяется прямым импортом из src/pglite-run в тесте, потому что в index он не экспортирован. Добавлена проверка столкновения при update внутри блока транзакции, которой в списке плана не было.

## Known Issues

Фразу в docs/architecture.md §3 «"ноль строк у UPDATE … WHERE" различается вторым чтением внутри pgRun» стоит поправить там, где ведётся документация слайса: строка читается до записи, а машинерия называется pgliteRun/PgliteTable. В пакете остались catch, которые не переводят ошибки базы (page-token, pglite-db open, pglite-lock).

## Files Created/Modified

- `bookhub/packages/persistence/pglite/src/pglite-run.ts`
- `bookhub/packages/persistence/pglite/src/pglite-table.ts`
- `bookhub/packages/persistence/pglite/src/page-token.ts`
- `bookhub/packages/persistence/pglite/src/pglite-db.ts`
- `bookhub/packages/persistence/pglite/src/index.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-table.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-page.test.ts`
<!-- gsd:state-version=594:1 -->
