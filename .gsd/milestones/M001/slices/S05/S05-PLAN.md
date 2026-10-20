# S05: Perestroyka Etalona Pod Soglasovannuyu Arhitekturu

**Goal:** Сквозной срез новой формы: `POST /books` работает от запроса до памяти и обратно, пройдя все слои и все виды файлов пишущей стороны, вместе со сборкой приложения на конфиге из окружения.
**Demo:** Сквозной срез новой формы: `POST /books` работает от запроса до памяти и обратно, пройдя все слои и все виды файлов пишущей стороны, вместе со сборкой приложения на конфиге из окружения.

## Must-Haves


## Files Likely Touched

- `nest-library/package.json`
- `nest-library/package-lock.json`
- `nest-library/src/main.ts`
- `nest-library/src/app.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/bootstrap/config/env.schema-config.ts`
- `nest-library/src/bootstrap/config/app-config.constant-token.ts`
- `nest-library/src/bootstrap/config/app-config.module-config.ts`
- `nest-library/src/bootstrap/config/server.constant-tuning.ts`
- `nest-library/src/modules/book/book.module.ts`
- `nest-library/src/modules/book/domain/book.entity.ts`
- `nest-library/src/modules/book/application/create-book.command.ts`
- `nest-library/src/modules/book/application/created-book.outcome.ts`
- `nest-library/src/modules/book/application/create-book.mutation.ts`
- `nest-library/src/modules/book/application/book.port-mutation.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book-table.constant-token.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts`
- `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/test/smoke.ts`
- `nest-library/src/shared/page.ts`
- `nest-library/src/shared/app-result.ts`
- `nest-library/src/shared/app-error.filter.ts`
- `nest-library/src/modules/book/book.module.ts`
- `nest-library/src/modules/book/application/book.view.ts`
- `nest-library/src/modules/book/application/book.port-query.ts`
- `nest-library/src/modules/book/application/get-book.criteria.ts`
- `nest-library/src/modules/book/application/get-book.query.ts`
- `nest-library/src/modules/book/application/list-books.criteria.ts`
- `nest-library/src/modules/book/application/list-books.query.ts`
- `nest-library/src/modules/book/application/book-sort-key.constant-sort-keys.ts`
- `nest-library/src/modules/book/application/list-books.constant-tuning.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book-sort.constant-sort-columns.ts`
- `nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/test/smoke.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/modules/loan/loan.module.ts`
- `nest-library/src/modules/loan/domain/loan.entity.ts`
- `nest-library/src/modules/loan/application/create-loan.command.ts`
- `nest-library/src/modules/loan/application/created-loan.outcome.ts`
- `nest-library/src/modules/loan/application/create-loan.mutation.ts`
- `nest-library/src/modules/loan/application/loan.port-mutation.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-table.constant-token.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts`
- `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.dto-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.mapper-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `nest-library/test/smoke.ts`
- `nest-library/README.md`
