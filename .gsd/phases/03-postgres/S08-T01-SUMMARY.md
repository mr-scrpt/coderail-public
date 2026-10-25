---
id: T01
parent: S08
milestone: M003
key_files:
  - bookhub/packages/core/src/pipeline.ts
  - bookhub/packages/core/src/transaction.ts
  - bookhub/packages/core/test/unit/pipeline.test.ts
key_decisions:
  - Состояния блока transact (QueryBlockSteps, CommandBlockChecked, CommandBlockWritten) различаются приватным полем stage: так классы сравниваются номинально, без экспорта; это несущая деталь, без неё блок команды без write проходит transact
  - Повтор кода двух видов вынесен в acceptStep и transactAfter(fn, block, open), где open — transaction.read или transaction.write
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Ядро: Pipeline.query/Pipeline.command вместо start, одна секция transact (load/ensure, у команды затем write) через Transaction.read/write; inspect удалён, правила типа закреплены @ts-expect-error

**Ядро: Pipeline.query/Pipeline.command вместо start, одна секция transact (load/ensure, у команды затем write) через Transaction.read/write; inspect удалён, правила типа закреплены @ts-expect-error**

## What Happened

Сделано по плану T01 (решения D107–D110).

1. transaction.ts: интерфейс Transaction теперь из двух методов, read<T>(work) и write<T>(work); метода run нет, токен TRANSACTION один. Добавлен комментарий из двух строк о смысле: read не меняет данные, read внутри открытой write присоединяется к ней, write внутри read — ошибка программы.

2. pipeline.ts переписан. У класса Pipeline два входа: static query<In>() и static command<In>(); start удалён.
- Цепочка query: QueryStart.accept → QueryAccepted (только transact) → QueryTransacted (только map) → PipelineEnd.run.
- Цепочка command: CommandStart.accept → CommandAccepted (только transact) → CommandTransacted (after и map) → CommandAfter (только map) → run.
- Блок query: QueryBlockStart и QueryBlockSteps, в обоих только load и ensure.
- Блок command: CommandBlockStart (load, ensure, write) → CommandBlockChecked (load, ensure, write) → CommandBlockWritten (только write). transact команды принимает только CommandBlockWritten.
- Состояния блока различаются приватным полем stage. Без него TypeScript по структурной совместимости принимает CommandBlockChecked (блок без write) за CommandBlockWritten. Это проверено пробой: на копии без маркера директива «блок команды без write» становится неиспользованной (TS2578).
- Общие функции: chain, check, acceptStep (accept у обоих видов), transactAfter (fn, block, open). Видимо, query передаёт в open transaction.read, command — transaction.write. Ещё общая mapAfter.
- Блок собирается один раз в transact(), а выполняется при каждом вызове work: `() => block(ctx)`, между вызовами ничего не кэшируется.
- Классы состояний не экспортируются: в dist/src/pipeline.d.ts экспортируется только Pipeline. index.ts не менялся, Pipeline, Transaction и TRANSACTION экспортируются, как раньше.

3. pipeline.test.ts переписан. Подставная ListTransaction реализует read и write, считает вызовы (reads, writes) и пишет журнал: read-open/close, write-open/commit/rollback/retry. write откатывает строки при err и при исключении. Через конструктор (writeAttempts) можно задать повтор блока.

Случаи:
- query transact: один read, ни одного write, журнал read-open, load, ensure, read-close;
- command transact: один write, ни одного read, внутри write идут load, ensure, write в этом порядке;
- отказ ensure внутри transact команды: write-шаг не идёт, строки откачены, after не идёт, ответ BLOCK_REFUSED;
- отказ write: откат, after не идёт;
- исключение в write: откат, after не идёт. Этого случая в плане не было, он проверяет обещанный в плане откат подставной транзакции при исключении;
- after идёт после фиксации;
- повтор блока транзакцией: load, ensure и write выполнены по два раза, строки без дублей;
- правила типа: 8 директив @ts-expect-error.

Пакеты памяти, pglite и приложение до T02/T03 не собираются: они ещё зовут Transaction.run и Pipeline.start. Так и ожидалось по плану.

## Verification

`npx nx run-many -t build lint test -p @packages/core` в bookhub/ зелёный. Отдельный `vitest run --project unit`: 16 тестов прошли (8 на выполнение и 8 на проверку типов), Type Errors: no errors. `tsc -p tsconfig.test.json --noEmit` тоже чистый, то есть каждая @ts-expect-error действительно срабатывает. В pipeline.ts нет `inspect` и `static start`. Проба на временной копии без маркера stage даёт одну TS2578 на случае «блок команды без write», значит маркер нужен и тест это ловит.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test -p @packages/core --skip-nx-cache` | 0 | ✅ pass | 1102ms |
| 2 | `cd bookhub/packages/core && npx tsc -p tsconfig.test.json --noEmit 2>&1 | tail -20` | 0 | ✅ pass | 511ms |
| 3 | `! grep -q 'inspect' bookhub/packages/core/src/pipeline.ts` | 0 | ✅ pass | 2ms |
| 4 | `! grep -q 'static start' bookhub/packages/core/src/pipeline.ts` | 0 | ✅ pass | 2ms |
| 5 | `grep -n '^export' bookhub/packages/core/src/pipeline.ts bookhub/packages/core/src/transaction.ts bookhub/packages/core/dist/src/pipeline.d.ts` | 0 | ✅ pass | 2ms |

## Deviations

В план добавлен случай «pipeline transact exception rolls back and skips after»: в плане сказано, что подставная write откатывает строки при исключении, но отдельного случая на это не было. В остальном работа сделана по плану.

## Known Issues

До T02/T03 не собираются @packages/memory, pglite и apps/library: они используют Transaction.run и Pipeline.start/inspect. Так и ожидалось по плану.

## Files Created/Modified

- `bookhub/packages/core/src/pipeline.ts`
- `bookhub/packages/core/src/transaction.ts`
- `bookhub/packages/core/test/unit/pipeline.test.ts`
<!-- gsd:state-version=567:1 -->
