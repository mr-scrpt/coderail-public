# Codebase Map

Generated: 2026-10-21T09:50:43Z | Files: 471 | Described: 0/471
<!-- gsd:codebase-meta {"generatedAt":"2026-10-21T09:50:43Z","fingerprint":"cecb1a2704dcbca73add913eb34a214d10fcf305","fileCount":471,"truncated":false} -->

### (root)/
- `.gitignore`
- `CLAUDE.md`
- `README.md`

### docs/
- `docs/architecture.md`
- `docs/idempotency.md`
- `docs/milestone-2-brief.md`
- `docs/research.md`
- `docs/spec-format.md`
- `docs/spec-template.md`
- `docs/spike-result.md`
- `docs/tz.md`
- `docs/wire-contract.md`

### nest-library/
- `nest-library/.gitignore`
- `nest-library/package-lock.json`
- `nest-library/package.json`
- `nest-library/README.md`
- `nest-library/tsconfig.json`

### nest-library/src/
- `nest-library/src/app.module.ts`
- `nest-library/src/app.ts`
- `nest-library/src/main.ts`

### nest-library/src/bootstrap/config/
- `nest-library/src/bootstrap/config/app-config.constant-token.ts`
- `nest-library/src/bootstrap/config/app-config.module-config.ts`
- `nest-library/src/bootstrap/config/env.schema-config.ts`
- `nest-library/src/bootstrap/config/server.constant-tuning.ts`

### nest-library/src/modules/book/
- `nest-library/src/modules/book/book.module.ts`

### nest-library/src/modules/book/api/
- `nest-library/src/modules/book/api/book.api.ts`

### nest-library/src/modules/book/application/commands/
- `nest-library/src/modules/book/application/commands/book.outcome.ts`
- `nest-library/src/modules/book/application/commands/create-book.command-handler.ts`
- `nest-library/src/modules/book/application/commands/create-book.command.ts`
- `nest-library/src/modules/book/application/commands/create-book.context.ts`
- `nest-library/src/modules/book/application/commands/withdraw-book.command-handler.ts`
- `nest-library/src/modules/book/application/commands/withdraw-book.command.ts`
- `nest-library/src/modules/book/application/commands/withdraw-book.context.ts`

### nest-library/src/modules/book/application/constants/
- `nest-library/src/modules/book/application/constants/book-event.constant-sort-keys.ts`
- `nest-library/src/modules/book/application/constants/book.constant-error-codes.ts`
- `nest-library/src/modules/book/application/constants/book.constant-sort-keys.ts`

### nest-library/src/modules/book/application/ports/
- `nest-library/src/modules/book/application/ports/book-event.queries.ts`
- `nest-library/src/modules/book/application/ports/book-event.repository.ts`
- `nest-library/src/modules/book/application/ports/book.queries.ts`
- `nest-library/src/modules/book/application/ports/book.repository.ts`

### nest-library/src/modules/book/application/queries/
- `nest-library/src/modules/book/application/queries/book-event.view.ts`
- `nest-library/src/modules/book/application/queries/book.view.ts`
- `nest-library/src/modules/book/application/queries/get-book.context.ts`
- `nest-library/src/modules/book/application/queries/get-book.query-handler.ts`
- `nest-library/src/modules/book/application/queries/get-book.query.ts`
- `nest-library/src/modules/book/application/queries/list-book-events.context.ts`
- `nest-library/src/modules/book/application/queries/list-book-events.query-handler.ts`
- `nest-library/src/modules/book/application/queries/list-book-events.query.ts`
- `nest-library/src/modules/book/application/queries/list-books.context.ts`
- `nest-library/src/modules/book/application/queries/list-books.query-handler.ts`
- `nest-library/src/modules/book/application/queries/list-books.query.ts`

### nest-library/src/modules/book/domain/
- `nest-library/src/modules/book/domain/book-event.entity.ts`
- `nest-library/src/modules/book/domain/book.entity.ts`
- `nest-library/src/modules/book/domain/book.normalizer.ts`

### nest-library/src/modules/book/infrastructure/http/
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`

### nest-library/src/modules/book/infrastructure/http/constants/
- `nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts`

### nest-library/src/modules/book/infrastructure/http/dto/
- `nest-library/src/modules/book/infrastructure/http/dto/book-event.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/dto/withdraw-book.dto-request.ts`

### nest-library/src/modules/book/infrastructure/http/mappers/
- `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts`

### nest-library/src/modules/book/infrastructure/persistence/constants/
- `nest-library/src/modules/book/infrastructure/persistence/constants/memory-book-event.constant-sort-columns.ts`
- `nest-library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts`

### nest-library/src/modules/book/infrastructure/persistence/mappers/
- `nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book-event.mapper-persistence.ts`
- `nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts`

### nest-library/src/modules/book/infrastructure/persistence/records/
- `nest-library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts`
- `nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts`

### nest-library/src/modules/book/infrastructure/persistence/repositories/
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`

### nest-library/src/modules/loan/
- `nest-library/src/modules/loan/loan.module.ts`

### nest-library/src/modules/loan/application/commands/
- `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts`
- `nest-library/src/modules/loan/application/commands/create-loan.command.ts`
- `nest-library/src/modules/loan/application/commands/create-loan.context.ts`
- `nest-library/src/modules/loan/application/commands/loan.outcome.ts`
- `nest-library/src/modules/loan/application/commands/renew-loan.command-handler.ts`
- `nest-library/src/modules/loan/application/commands/renew-loan.command.ts`
- `nest-library/src/modules/loan/application/commands/renew-loan.context.ts`
- `nest-library/src/modules/loan/application/commands/return-loan.command-handler.ts`
- `nest-library/src/modules/loan/application/commands/return-loan.command.ts`
- `nest-library/src/modules/loan/application/commands/return-loan.context.ts`

### nest-library/src/modules/loan/application/constants/
- `nest-library/src/modules/loan/application/constants/loan-event.constant-sort-keys.ts`
- `nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts`
- `nest-library/src/modules/loan/application/constants/loan.constant-sort-keys.ts`
- `nest-library/src/modules/loan/application/constants/loan.constant-tuning.ts`

### nest-library/src/modules/loan/application/ports/
- `nest-library/src/modules/loan/application/ports/loan-book.queries.ts`
- `nest-library/src/modules/loan/application/ports/loan-event.queries.ts`
- `nest-library/src/modules/loan/application/ports/loan-event.repository.ts`
- `nest-library/src/modules/loan/application/ports/loan.queries.ts`
- `nest-library/src/modules/loan/application/ports/loan.repository.ts`

### nest-library/src/modules/loan/application/queries/
- `nest-library/src/modules/loan/application/queries/get-loan.context.ts`
- `nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts`
- `nest-library/src/modules/loan/application/queries/get-loan.query.ts`
- `nest-library/src/modules/loan/application/queries/list-loan-events.context.ts`
- `nest-library/src/modules/loan/application/queries/list-loan-events.query-handler.ts`
- `nest-library/src/modules/loan/application/queries/list-loan-events.query.ts`
- `nest-library/src/modules/loan/application/queries/list-loans.context.ts`
- `nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts`
- `nest-library/src/modules/loan/application/queries/list-loans.query.ts`
- `nest-library/src/modules/loan/application/queries/loan-event.view.ts`
- `nest-library/src/modules/loan/application/queries/loan.view.ts`

### nest-library/src/modules/loan/domain/
- `nest-library/src/modules/loan/domain/loan-event.entity.ts`
- `nest-library/src/modules/loan/domain/loan.entity.ts`
- `nest-library/src/modules/loan/domain/loan.normalizer.ts`

### nest-library/src/modules/loan/infrastructure/http/
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`

### nest-library/src/modules/loan/infrastructure/http/constants/
- `nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts`

### nest-library/src/modules/loan/infrastructure/http/dto/
- `nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/get-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/loan-event.dto-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/renew-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts`

### nest-library/src/modules/loan/infrastructure/http/mappers/
- `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts`

### nest-library/src/modules/loan/infrastructure/persistence/constants/
- `nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts`

### nest-library/src/modules/loan/infrastructure/persistence/mappers/
- `nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts`

### nest-library/src/modules/loan/infrastructure/persistence/records/
- `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts`

### nest-library/src/modules/loan/infrastructure/persistence/repositories/
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts`

### nest-library/src/shared/infrastructure/http/
- `nest-library/src/shared/infrastructure/http/app-error-exception.ts`
- `nest-library/src/shared/infrastructure/http/app-error-filter.ts`
- `nest-library/src/shared/infrastructure/http/canonical-integer.ts`
- `nest-library/src/shared/infrastructure/http/http-replier.ts`
- `nest-library/src/shared/infrastructure/http/problem-details.ts`
- `nest-library/src/shared/infrastructure/http/validation-exception-factory.ts`

### nest-library/src/shared/infrastructure/pagination/
- `nest-library/src/shared/infrastructure/pagination/page-token.ts`
- `nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts`

### nest-library/src/shared/infrastructure/persistence/memory/
- `nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts`

### nest-library/src/shared/kernel/
- `nest-library/src/shared/kernel/app-error.ts`
- `nest-library/src/shared/kernel/app-result.ts`
- `nest-library/src/shared/kernel/error-reasons.ts`
- `nest-library/src/shared/kernel/field-reasons.ts`
- `nest-library/src/shared/kernel/filter-bounds.ts`
- `nest-library/src/shared/kernel/page.ts`
- `nest-library/src/shared/kernel/pipeline.ts`
- `nest-library/src/shared/kernel/schema-check.ts`
- `nest-library/src/shared/kernel/sort-direction.ts`
- `nest-library/src/shared/kernel/text-normalization.ts`
- `nest-library/src/shared/kernel/transaction.ts`

### nest-library/test/
- `nest-library/test/check-imports.ts`
- `nest-library/test/check-machinery.ts`
- `nest-library/test/smoke.ts`

### spike/
- `spike/controller.md`
- `spike/dto.md`
- `spike/entity.md`
- `spike/expected.json`
- `spike/package-lock.json`
- `spike/package.json`
- `spike/repository.md`
- `spike/run.ts`
- `spike/service.md`
- `spike/verdicts.ts`

### spike/files/
- *(255 files: 255 .ts)*

### spike/results/
- *(47 files: 39 .md, 8 .json)*

### spike/review/
- `spike/review/service.checks.ru.md`
- `spike/review/service.ru.md`
