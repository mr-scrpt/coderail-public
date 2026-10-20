# S06: Privesti Etalon K Kontraktu Provoda

**Goal:** Первый шаг фазы по порядку, который решил человек (D-18): документы контракта переписываются под решения обсуждения до кода (D-17), затем в `nest-library` добавляются две зависимости, файлы общего слоя переезжают по слоям `shared/kernel` и `shared/infrastructure` (D-16), и появляется та часть общей машинерии, которой не нужен новый `Result`: модель ошибки, наборы причин, тело RFC 9457, фабрика отказа края, токен страницы, предел страницы, хранилище в памяти.
**Demo:** Первый шаг фазы по порядку, который решил человек (D-18): документы контракта переписываются под решения обсуждения до кода (D-17), затем в `nest-library` добавляются две зависимости, файлы общего слоя переезжают по слоям `shared/kernel` и `shared/infrastructure` (D-16), и появляется та часть общей машинерии, которой не нужен новый `Result`: модель ошибки, наборы причин, тело RFC 9457, фабрика отказа края, токен страницы, предел страницы, хранилище в памяти.

## Must-Haves


## Files Likely Touched

- `docs/wire-contract.md`
- `docs/architecture.md`
- `nest-library/package.json`
- `nest-library/package-lock.json`
- `nest-library/src/shared/kernel/app-result.ts`
- `nest-library/src/shared/kernel/pipeline.ts`
- `nest-library/src/shared/kernel/page.ts`
- `nest-library/src/shared/kernel/app-error.ts`
- `nest-library/src/shared/kernel/error-reasons.ts`
- `nest-library/src/shared/kernel/field-reasons.ts`
- `nest-library/src/shared/kernel/sort-direction.ts`
- `nest-library/src/shared/infrastructure/http/app-error-filter.ts`
- `nest-library/src/shared/infrastructure/http/app-error-exception.ts`
- `nest-library/src/shared/infrastructure/http/problem-details.ts`
- `nest-library/src/shared/infrastructure/http/validation-exception-factory.ts`
- `nest-library/src/shared/infrastructure/pagination/page-token.ts`
- `nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts`
- `nest-library/src/app.ts`
- `nest-library/src/modules/book/application/book.port-query.ts`
- `nest-library/src/modules/book/application/create-book.mutation.ts`
- `nest-library/src/modules/book/application/get-book.query.ts`
- `nest-library/src/modules/book/application/list-books.query.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts`
- `nest-library/src/modules/loan/application/create-loan.mutation.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `nest-library/.parked/get-book.query.ts`
- `nest-library/.parked/create-loan.mutation.ts`
- `nest-library/.parked/loan.controller.ts`
- `nest-library/.parked/loan.module.ts`
- `nest-library/src/shared/kernel/app-result.ts`
- `nest-library/src/shared/kernel/pipeline.ts`
- `nest-library/src/shared/kernel/schema-check.ts`
- `nest-library/src/shared/kernel/page.ts`
- `nest-library/src/shared/infrastructure/http/http-replier.ts`
- `nest-library/src/shared/infrastructure/http/app-error-filter.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts`
- `nest-library/src/app.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/modules/book/book.module.ts`
- `nest-library/src/modules/book/domain/book.entity.ts`
- `nest-library/src/modules/book/application/book.constant-error-codes.ts`
- `nest-library/src/modules/book/application/create-book.command.ts`
- `nest-library/src/modules/book/application/create-book.mutation.ts`
- `nest-library/src/modules/book/application/get-book.criteria.ts`
- `nest-library/src/modules/book/application/get-book.query.ts`
- `nest-library/src/modules/book/application/list-books.criteria.ts`
- `nest-library/src/modules/book/application/list-books.query.ts`
- `nest-library/src/modules/book/application/list-books.constant-tuning.ts`
- `nest-library/src/modules/book/application/book.port-query.ts`
- `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts`
- `nest-library/test/smoke.ts`
- `nest-library/.parked/create-loan.mutation.ts`
- `nest-library/.parked/loan.controller.ts`
- `nest-library/.parked/loan.module.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/modules/loan/loan.module.ts`
- `nest-library/src/modules/loan/domain/loan.entity.ts`
- `nest-library/src/modules/loan/application/loan.constant-error-codes.ts`
- `nest-library/src/modules/loan/application/create-loan.command.ts`
- `nest-library/src/modules/loan/application/create-loan.mutation.ts`
- `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts`
- `nest-library/test/smoke.ts`
- `nest-library/README.md`
- `docs/architecture.md`
- `docs/wire-contract.md`
