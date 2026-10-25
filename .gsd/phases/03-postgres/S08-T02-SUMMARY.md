---
id: T02
parent: S08
milestone: M003
key_files:
  - bookhub/packages/persistence/memory/src/memory-transaction.ts
  - bookhub/packages/persistence/pglite/src/pglite-transaction.ts
  - bookhub/packages/persistence/pglite/src/pglite-db.ts
  - bookhub/packages/persistence/memory/test/unit/memory-transaction.test.ts
  - bookhub/packages/persistence/pglite/test/unit/pglite-transaction.test.ts
  - bookhub/packages/persistence/pglite/test/unit/pglite-table.test.ts
key_decisions:
  - Вид кадра в обоих адаптерах — поле kind: "read" | "write" (MemoryFrame и PgliteFrame); ошибка программы — throw new Error("write inside read transaction") с одним текстом в обоих адаптерах
  - PGlite: один attempt(kind, work) с KIND_CONFIG (read → accessMode "read only", write → {}); при err read откатывается той же формой, что write
  - Память: одна приватная enqueue(kind, work) для очереди и кадра; снимок и откат — только в attempt у write
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: Адаптеры MemoryTransaction и PgliteTransaction исполняют договор Transaction { read; write }: память ставит read в общую очередь без снимка, PGlite открывает read как транзакцию «read only»; write внутри read бросает «write inside read transaction»; метода run нет

**Адаптеры MemoryTransaction и PgliteTransaction исполняют договор Transaction { read; write }: память ставит read в общую очередь без снимка, PGlite открывает read как транзакцию «read only»; write внутри read бросает «write inside read transaction»; метода run нет**

## What Happened

Память (memory-transaction.ts): кадр AsyncLocalStorage стал MemoryFrame { kind: "read" | "write"; open }. Очередь вынесена в одну приватную enqueue(kind, work): она ставит блок за tail, открывает кадр и в finally закрывает его (open = false) и делает release. write: внутри открытого кадра read — throw new Error("write inside read transaction"); внутри открытого write — присоединяется (work()); иначе enqueue("write", () => attempt(work)), где attempt снимает снимок и восстанавливает его при err и при исключении (как прежний run, без работы с кадром и очередью). read: внутри любого открытого кадра — присоединяется; иначе enqueue("read", work), без снимка и отката. Порядок восстановление → закрытие кадра → release сохранён: finally у attempt срабатывает раньше finally у enqueue.

PGlite: у PgliteFrame (pglite-db.ts) появилось поле kind с тем же именем и типом, что в памяти. В pglite-transaction.ts read и write устроены так же, как в памяти, тот же текст Error; один attempt(kind, work) передаёт в db.root.transaction конфиг из KIND_CONFIG: read → { accessMode: "read only" }, write → {}. Пустой конфиг в drizzle 1.0.0-rc.5 SQL не даёт: setTransaction собирает chunks, они пустые, snapshot не строка. При err откатывается и read — форма общая с write, второй копии кода нет: у транзакции только на чтение откат и фиксация равнозначны. Комментарий о мьютексе PGlite сохранён.

Тесты: прежние 6 случаев в обоих файлах переведены на write и переименованы в «transaction write …». Вызов в pglite-table.test.ts («table update clash inside a block…») тоже переведён на write. Новые случаи в памяти: read и write идут одной очередью; read видит запись соседнего write только после фиксации, а после err не видит её вовсе; read внутри write присоединяется и видит строку блока; write внутри read бросает исключение, строки нет, очередь свободна. Новые случаи в PGlite: read открывает транзакцию только на чтение — вставку отвергает сама база (DrizzleQueryError с cause.code 25006 read_only_sql_transaction), строки нет, очередь свободна; read видит зафиксированные строки; read внутри write присоединяется; write внутри read бросает исключение, строки нет, очередь свободна. Других вызовов .run( транзакции в packages/persistence/*/src и */test не осталось; оставшиеся .run — это AsyncLocalStorage.run.

По ходу: первая версия теста read-only проверяла текст «read-only transaction». Он не прошёл: drizzle оборачивает ошибку базы в «Failed query: …», а текст базы кладёт в cause. Проверка заменена на SQLSTATE в cause — так она точнее.

## Verification

Из bookhub/ `npx nx run-many -t build lint test -p @packages/persistence-memory,@packages/persistence-pglite` прошёл с кодом 0 (build, lint, typecheck, unit; в pglite-transaction.test.ts 10 случаев). Отдельные grep подтвердили, что run<T> нет ни в memory-transaction.ts, ни в pglite-transaction.ts.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test -p @packages/persistence-memory,@packages/persistence-pglite` | 0 | pass | 8036ms |
| 2 | `! grep -q 'run<T>' bookhub/packages/persistence/memory/src/memory-transaction.ts` | 0 | pass | 2ms |
| 3 | `! grep -q 'run<T>' bookhub/packages/persistence/pglite/src/pglite-transaction.ts` | 0 | pass | 2ms |

## Deviations

По шагу 6 вызов транзакции переведён и в pglite-table.test.ts — файла нет в списке Files, но шаг 6 требует перевести все вызовы в packages/persistence/*/test. Других отступлений нет.

## Known Issues

В apps/library обработчики команд и их unit-тесты всё ещё зовут transaction.run. По плану их переводит T03, поэтому сборка @apps/library до T03 ожидаемо красная.

## Files Created/Modified

- `bookhub/packages/persistence/memory/src/memory-transaction.ts`
- `bookhub/packages/persistence/pglite/src/pglite-transaction.ts`
- `bookhub/packages/persistence/pglite/src/pglite-db.ts`
- `bookhub/packages/persistence/memory/test/unit/memory-transaction.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-transaction.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-table.test.ts`
<!-- gsd:state-version=615:1 -->
