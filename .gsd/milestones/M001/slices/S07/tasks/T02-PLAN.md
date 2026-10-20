# T02: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona 02

**Slice:** S07 — **Milestone:** M001
Status: complete

## Description

Машинерия фазы и перевод на неё всего существующего кода (D-22: «машинерия»), с `id` от клиента в обоих модулях (D-12).

Purpose: смена `pipeline.ts`, `MemoryStore.table` и порта записи ломает компиляцию всех шести сценариев и четырёх адаптеров разом (07-RESEARCH.md Pitfall 7), поэтому машинерия и перевод идут одним планом, и каждое задание кончается зелёной сборкой и прогоном. Задание 1 — сквозной срез `type="tracer"`: `POST /books` с `id` от клиента проходит секции `accept → transact`, договор транзакции и объявленный `books_pkey` до 409 на повтор, а остальной код переводится на новые формы механически, без смены поведения. Задание 2 — `id` от клиента у выдач с первой проверкой «такой выдачи ещё нет» и тест машинерии.
Output: ядро секциями, договор транзакции, `MemoryTransaction`, `MemoryStore` с объявлениями, все сценарии и адаптеры на новых формах, `test/check-machinery.ts`, прогон 93/93.

## Must-Haves

- [ ] "Каждый сценарий обоих модулей собран секциями: accept (normalize → validate), у чтений inspect(load), у команд transact(this.transaction, write); слова step нет; двадцать неверных сборок цепочки не компилируются, классы состояний не экспортируются (D-01, D-02)"
- [ ] "Договор Transaction с токеном TRANSACTION живёт в shared/kernel/transaction.ts; MemoryTransaction рядом с MemoryStore откатывает снимок при err и при брошенном исключении, пускает блоки по одному и присоединяет вложенный блок — тест машинерии это доказывает (D-05, D-06)"
- [ ] "MemoryStore.table(name, constraints) отдаёт MemoryTable с insert/update → Result; адаптеры ничего не пишут руками и не ветвятся; *.record.ts объявляют books_pkey и loans_pkey; порты записи отвечают Promise<Result<…>> (D-08…D-10)"
- [ ] "POST /books и POST /loans принимают id от клиента: без id — 400 FIELD_REQUIRED по полю id, неверный id — 400 INVALID_UUID, повтор того же создания — 409 Resource already exists с BOOK_ALREADY_EXISTS / LOAN_ALREADY_EXISTS, первая запись не перезаписана (D-12, Pitfall 1)"
- [ ] "Прежние 84 случая прогона проходят в прежнем порядке (успешные создания шлют id, случаи пустого тела ждут id), прогон 93/93, машинерия 17/17, импорты 94 файла"

## Files

- `nest-library/src/shared/kernel/pipeline.ts`
- `nest-library/src/shared/kernel/transaction.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts`
- `nest-library/src/modules/book/application/commands/create-book.command.ts`
- `nest-library/src/modules/book/application/commands/create-book.command-handler.ts`
- `nest-library/src/modules/book/application/commands/book.outcome.ts`
- `nest-library/src/modules/book/application/constants/book.constant-error-codes.ts`
- `nest-library/src/modules/book/application/ports/book.repository.ts`
- `nest-library/src/modules/book/application/queries/get-book.query-handler.ts`
- `nest-library/src/modules/book/application/queries/list-books.query-handler.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`
- `nest-library/src/modules/loan/application/commands/create-loan.command.ts`
- `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts`
- `nest-library/src/modules/loan/application/commands/loan.outcome.ts`
- `nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts`
- `nest-library/src/modules/loan/application/ports/loan.repository.ts`
- `nest-library/src/modules/loan/application/ports/loan.queries.ts`
- `nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts`
- `nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`
- `nest-library/test/smoke.ts`
- `nest-library/test/check-machinery.ts`
- `nest-library/package.json`
