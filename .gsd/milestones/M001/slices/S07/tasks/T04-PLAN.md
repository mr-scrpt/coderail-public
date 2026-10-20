# T04: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona 04

**Slice:** S07 — **Milestone:** M001
Status: complete

## Description

Модуль `book` по форме, проверенной на выдачах (D-22): статус и списание, журнал книги на запись и на чтение, вопрос соседу «есть и доступна», отказ выдачи списанной книги; затем прогон и `README.md` по готовому коду, статусы документов и примеры скила `symmetry` (D-21: README — последним заданием).

Purpose: второй член у каждой новой формы — команда-переход, условие записи, журнал, маршрут-действие, `id` от клиента; по двум членам потом пишутся спеки видов. Задание 1 — списание и отказ выдачи списанной; задание 2 — журнал книги на чтение и проверка, что журналы двух модулей — один файл с заменой предмета; задание 3 — README, статусы, примеры.
Output: модуль `book` фазы 7, прогон 122/122, машинерия 22/22, README и документы, которые не расходятся с кодом.

## Must-Haves

- [ ] "Книга несёт статус AVAILABLE | WITHDRAWN; POST /books отвечает 201 со status AVAILABLE и пишет событие CREATED в том же блоке transact (D-14, D-16, D-19)"
- [ ] "POST /books/{id}:withdraw отвечает 200 со status WITHDRAWN; повтор — 400 BOOK_ALREADY_WITHDRAWN; несуществующая — 404 BOOK_NOT_FOUND; лишнее поле — 400 VALUE_NOT_ALLOWED; :bogus — 404 ROUTE_NOT_FOUND; GET /books/{id} после списания — WITHDRAWN (D-13, D-16, D-18)"
- [ ] "Выдача списанной книги — 400 Precondition failed BOOK_WITHDRAWN (набор loan), отсутствующей — по-прежнему 404 BOOK_NOT_FOUND: BookApi и LoanBookQueries отвечают existsById и existsAvailableById, app.module.ts связывает их как раньше; проверки создания выдачи идут: выдачи нет → книга есть → доступна → свободна (D-16, решения 1–2 плана 07-01)"
- [ ] "GET /books/{id}/events отдаёт страницу событий CREATED, WITHDRAWN; 404 для несуществующей книги; 400 INVALID_UUID по полю bookId; четырнадцать файлов журнала книги — тот же файл, что у журнала выдачи, с заменой предмета (D-19, D-20)"
- [ ] "README.md описывает готовый код: все 140 файлов .ts, счёт двадцати семи видов (109 файлов видов), одиннадцать маршрутов и 122 случая прогона в порядке вывода; статусы обоих документов — «соответствует с фазы 7»; примеры скила symmetry называют только существующие файлы и новые формы (D-21)"
- [ ] "Прогон 122/122, машинерия 22/22, импорты 137 файлов"

## Files

- `nest-library/src/modules/book/domain/book.entity.ts`
- `nest-library/src/modules/book/domain/book-event.entity.ts`
- `nest-library/src/modules/book/api/book.api.ts`
- `nest-library/src/modules/book/application/constants/book.constant-error-codes.ts`
- `nest-library/src/modules/book/application/constants/book-event.constant-sort-keys.ts`
- `nest-library/src/modules/book/application/ports/book.repository.ts`
- `nest-library/src/modules/book/application/ports/book.queries.ts`
- `nest-library/src/modules/book/application/ports/book-event.repository.ts`
- `nest-library/src/modules/book/application/ports/book-event.queries.ts`
- `nest-library/src/modules/book/application/commands/create-book.command-handler.ts`
- `nest-library/src/modules/book/application/commands/create-book.context.ts`
- `nest-library/src/modules/book/application/commands/book.outcome.ts`
- `nest-library/src/modules/book/application/commands/withdraw-book.command.ts`
- `nest-library/src/modules/book/application/commands/withdraw-book.context.ts`
- `nest-library/src/modules/book/application/commands/withdraw-book.command-handler.ts`
- `nest-library/src/modules/book/application/queries/book.view.ts`
- `nest-library/src/modules/book/application/queries/book-event.view.ts`
- `nest-library/src/modules/book/application/queries/list-book-events.query.ts`
- `nest-library/src/modules/book/application/queries/list-book-events.context.ts`
- `nest-library/src/modules/book/application/queries/list-book-events.query-handler.ts`
- `nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/withdraw-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/book-event.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts`
- `nest-library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts`
- `nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts`
- `nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book-event.mapper-persistence.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts`
- `nest-library/src/modules/book/infrastructure/persistence/constants/memory-book-event.constant-sort-columns.ts`
- `nest-library/src/modules/book/book.module.ts`
- `nest-library/src/modules/loan/application/ports/loan-book.queries.ts`
- `nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts`
- `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts`
- `nest-library/test/smoke.ts`
- `nest-library/test/check-machinery.ts`
- `nest-library/README.md`
- `docs/architecture.md`
- `docs/wire-contract.md`
- `.claude/skills/symmetry/examples.md`
