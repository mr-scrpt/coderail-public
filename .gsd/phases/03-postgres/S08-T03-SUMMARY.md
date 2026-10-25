---
id: T03
parent: S08
milestone: M003
key_files:
  - bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts
  - bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts
  - bookhub/apps/library/src/modules/book/application/queries/get-book.query-handler.ts
  - bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query-handler.ts
  - bookhub/apps/library/test/unit/modules/loan/application/commands/create-loan.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/book/application/commands/withdraw-book.command-handler.test.ts
key_decisions:
  - В unit-тестах команд два помощника одной формы во всех файлах с проверками: expectNoTransaction() — отказ на accept, до transact (write и read не вызваны); expectNoWrite() — отказ ensure/load внутри транзакции записи (write один раз, read ни разу); в обоих порты записи не вызваны
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: Все 11 обработчиков book и loan переведены на Pipeline.command/Pipeline.query: проверки команд перенесены в начало блока transact (транзакция записи), чтения идут в своей транзакции только на чтение, транзакция в конструкторе стоит первой; unit-тесты команд проверяют transaction.write/read

**Все 11 обработчиков book и loan переведены на Pipeline.command/Pipeline.query: проверки команд перенесены в начало блока transact (транзакция записи), чтения идут в своей транзакции только на чтение, транзакция в конструкторе стоит первой; unit-тесты команд проверяют transaction.write/read**

## What Happened

Команды (create-book, withdraw-book, create-loan, renew-loan, return-loan): Pipeline.start → Pipeline.command; шаги из .inspect перенесены в начало блока .transact(this.transaction, …) в прежнем порядке, следом идут write; секций inspect и after нет. В конструкторе @Inject(TRANSACTION) теперь стоит первым, за ним порты чтения, потом порты записи (D107). Приватные методы шагов и контексты не менялись.

Чтения (get-book, list-books, list-book-events, get-loan, list-loans, list-loan-events): Pipeline.start → Pipeline.query; .inspect → .transact(this.transaction, …) с теми же шагами (у get/list один load, отдельной формы нет). В конструктор первой зависимостью добавлена транзакция, в импорты из @packages/core — TRANSACTION и тип Transaction.

Unit-тесты команд: mock<Transaction> исполняет и write, и read; порядок аргументов в new …Handler(transaction, …) поправлен. expectNoWrite() по плану теперь означает отказ внутри транзакции: write вызван ровно один раз, read ни разу, порты записи не вызваны. Отказ на accept (VALIDATION_FAILED) случается до transact, и там write не вызывается, поэтому для таких случаев добавлен второй помощник expectNoTransaction(): write и read не вызваны, порты записи не вызваны. В create-book помощника не было и сейчас нет — там проверка встроена прямо в тест (write и read не вызваны). В успешных случаях write вызван один раз, read ни разу. Ожидаемые ответы (code, reason) не менялись. Unit-тестов обработчиков чтения не заводили (пункт 4 плана).

Поиск Pipeline.start, inspect( и transaction.run в apps/library/src и apps/library/test ничего не нашёл. Файлы test/e2e и test/contract не менялись, а smoke на memory и pglite (test:memory, test:pglite) зелёный, то есть ответы те же.

## Verification

nx run-many -t build lint test:unit test:architecture test:memory test:pglite test:config -p @apps/library: зелёный, 13 задач, прогон с --skip-nx-cache. grep остатков старой формы пуст. git diff по test/e2e и test/contract пуст.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test:unit test:architecture test:memory test:pglite test:config -p @apps/library --skip-nx-cache` | 0 | ✅ pass | 21347ms |
| 2 | `! grep -rqE 'Pipeline\.start|inspect\(|transaction\.run' bookhub/apps/library/src bookhub/apps/library/test` | 0 | ✅ pass | 3ms |
| 3 | `git diff --quiet HEAD -- bookhub/apps/library/test/e2e bookhub/apps/library/test/contract` | 0 | ✅ pass | 2ms |

## Deviations

Помощника expectNoTransaction() в плане нет. Он нужен потому, что отказ на accept происходит до transact и write там не вызывается, а expectNoWrite() по плану требует ровно один вызов write. Ожидаемые ответы не менялись.

## Known Issues

none

## Files Created/Modified

- `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/book/application/queries/get-book.query-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query-handler.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/create-loan.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/book/application/commands/withdraw-book.command-handler.test.ts`
<!-- gsd:state-version=594:1 -->
