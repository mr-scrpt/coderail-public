# T03: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona 03

**Slice:** S07 — **Milestone:** M001
Status: complete

## Description

Модуль `loan` сквозным срезом по D-22: статус и срок выдачи, возврат, продление, журнал событий с чтением, маршруты `:return`, `:renew`, `/events`, новые причины.

Purpose: на выдаче новые формы фазы встречаются впервые по-настоящему — блок `transact` с двумя записями в две таблицы, условная запись, «если текущее значение совпало», команда-переход и маршрут-действие, журнал; план 07-04 повторяет проверенную здесь форму на книгах. Задание 1 — возврат целиком (статус, срок, журнал на запись, условие `active`, частичный ключ); задание 2 — продление и журнал на чтение.
Output: возврат и продление выдачи, журнал выдачи на запись и на чтение, прогон 110/110, машинерия 21/21.

## Must-Haves

- [ ] "Выдача несёт статус ACTIVE | RETURNED и срок dueAt = issuedAt + LOAN_PERIOD (14 суток); POST /loans отвечает 201 со status ACTIVE и dueAt; LOAN_PERIOD лежит в loan.constant-tuning.ts модуля (D-14, D-16, D-17)"
- [ ] "POST /loans/{id}:return отвечает 200 со status RETURNED; повтор — 400 Precondition failed LOAN_ALREADY_RETURNED; несуществующая — 404 LOAN_NOT_FOUND; лишнее поле тела — 400 VALUE_NOT_ALLOWED; неизвестное действие :bogus — 404 ROUTE_NOT_FOUND; после возврата та же книга выдаётся снова — 201 (частичный ключ) (D-13, D-16, D-18)"
- [ ] "POST /loans/{id}:renew с верным currentDueAt отвечает 200 с dueAt на LOAN_PERIOD позже; устаревший currentDueAt — 400 LOAN_DUE_DATE_MISMATCH; возвращённая — 400 LOAN_ALREADY_RETURNED; без currentDueAt — 400 FIELD_REQUIRED; без миллисекунд — 400 INVALID_FORMAT; гонка на записи — ABORTED LOAN_CHANGED_CONCURRENTLY (тест машинерии) (D-15)"
- [ ] "Запись выдачи и запись её журнала (ISSUED, RETURNED, RENEWED) идут в одном блоке transact; GET /loans/{id}/events отдаёт страницу { items, nextPageToken, totalSize } событий в порядке occurredAt, 404 для несуществующей выдачи, 400 INVALID_UUID по полю loanId для неверного id (D-16, D-19)"
- [ ] "Гарантии держит запись: вторая активная выдача книги, возврат возвращённой и продление с устаревшим сроком отказывают объявленными ограничением и условиями на уровне адаптера (тест машинерии 18–21), а не только проверками inspect (D-08, D-10)"
- [ ] "Прогон 110/110, машинерия 21/21, импорты 118 файлов; прежние случаи проходят в прежнем порядке"

## Files

- `nest-library/src/modules/loan/domain/loan.entity.ts`
- `nest-library/src/modules/loan/domain/loan-event.entity.ts`
- `nest-library/src/modules/loan/application/constants/loan.constant-tuning.ts`
- `nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts`
- `nest-library/src/modules/loan/application/constants/loan-event.constant-sort-keys.ts`
- `nest-library/src/modules/loan/application/ports/loan.repository.ts`
- `nest-library/src/modules/loan/application/ports/loan.queries.ts`
- `nest-library/src/modules/loan/application/ports/loan-event.repository.ts`
- `nest-library/src/modules/loan/application/ports/loan-event.queries.ts`
- `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts`
- `nest-library/src/modules/loan/application/commands/create-loan.context.ts`
- `nest-library/src/modules/loan/application/commands/loan.outcome.ts`
- `nest-library/src/modules/loan/application/commands/return-loan.command.ts`
- `nest-library/src/modules/loan/application/commands/return-loan.context.ts`
- `nest-library/src/modules/loan/application/commands/return-loan.command-handler.ts`
- `nest-library/src/modules/loan/application/commands/renew-loan.command.ts`
- `nest-library/src/modules/loan/application/commands/renew-loan.context.ts`
- `nest-library/src/modules/loan/application/commands/renew-loan.command-handler.ts`
- `nest-library/src/modules/loan/application/queries/loan.view.ts`
- `nest-library/src/modules/loan/application/queries/loan-event.view.ts`
- `nest-library/src/modules/loan/application/queries/list-loan-events.query.ts`
- `nest-library/src/modules/loan/application/queries/list-loan-events.context.ts`
- `nest-library/src/modules/loan/application/queries/list-loan-events.query-handler.ts`
- `nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/renew-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/loan-event.dto-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts`
- `nest-library/src/modules/loan/loan.module.ts`
- `nest-library/test/smoke.ts`
- `nest-library/test/check-machinery.ts`
