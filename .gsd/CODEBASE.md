# Codebase Map

Generated: 2026-10-21T15:50:32Z | Files: 473 | Described: 0/473
<!-- gsd:codebase-meta {"generatedAt":"2026-10-21T15:50:32Z","fingerprint":"feff61265cf96e2c2a642a218183655bfba4279c","fileCount":473,"truncated":false} -->

### (root)/
- `.gitignore`
- `CLAUDE.md`
- `README.md`

### bookhub/
- `bookhub/package.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/pnpm-workspace.yaml`

### bookhub/apps/library/
- `bookhub/apps/library/.gitignore`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/README.md`
- `bookhub/apps/library/tsconfig.json`

### bookhub/apps/library/src/
- `bookhub/apps/library/src/app.module.ts`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/main.ts`

### bookhub/apps/library/src/bootstrap/config/
- `bookhub/apps/library/src/bootstrap/config/app-config.constant-token.ts`
- `bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts`
- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`
- `bookhub/apps/library/src/bootstrap/config/server.constant-tuning.ts`

### bookhub/apps/library/src/modules/book/
- `bookhub/apps/library/src/modules/book/book.module.ts`

### bookhub/apps/library/src/modules/book/api/
- `bookhub/apps/library/src/modules/book/api/book.api.ts`

### bookhub/apps/library/src/modules/book/application/commands/
- `bookhub/apps/library/src/modules/book/application/commands/book.outcome.ts`
- `bookhub/apps/library/src/modules/book/application/commands/create-book.command-handler.ts`
- `bookhub/apps/library/src/modules/book/application/commands/create-book.command.ts`
- `bookhub/apps/library/src/modules/book/application/commands/create-book.context.ts`
- `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts`
- `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command.ts`
- `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.context.ts`

### bookhub/apps/library/src/modules/book/application/constants/
- `bookhub/apps/library/src/modules/book/application/constants/book-event.constant-sort-keys.ts`
- `bookhub/apps/library/src/modules/book/application/constants/book.constant-error-codes.ts`
- `bookhub/apps/library/src/modules/book/application/constants/book.constant-sort-keys.ts`

### bookhub/apps/library/src/modules/book/application/ports/
- `bookhub/apps/library/src/modules/book/application/ports/book-event.queries.ts`
- `bookhub/apps/library/src/modules/book/application/ports/book-event.repository.ts`
- `bookhub/apps/library/src/modules/book/application/ports/book.queries.ts`
- `bookhub/apps/library/src/modules/book/application/ports/book.repository.ts`

### bookhub/apps/library/src/modules/book/application/queries/
- `bookhub/apps/library/src/modules/book/application/queries/book-event.view.ts`
- `bookhub/apps/library/src/modules/book/application/queries/book.view.ts`
- `bookhub/apps/library/src/modules/book/application/queries/get-book.context.ts`
- `bookhub/apps/library/src/modules/book/application/queries/get-book.query-handler.ts`
- `bookhub/apps/library/src/modules/book/application/queries/get-book.query.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-book-events.context.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-book-events.query-handler.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-book-events.query.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-books.context.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-books.query-handler.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-books.query.ts`

### bookhub/apps/library/src/modules/book/domain/
- `bookhub/apps/library/src/modules/book/domain/book-event.entity.ts`
- `bookhub/apps/library/src/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/src/modules/book/domain/book.normalizer.ts`

### bookhub/apps/library/src/modules/book/infrastructure/http/
- `bookhub/apps/library/src/modules/book/infrastructure/http/book.controller.ts`

### bookhub/apps/library/src/modules/book/infrastructure/http/constants/
- `bookhub/apps/library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts`

### bookhub/apps/library/src/modules/book/infrastructure/http/dto/
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/book-event.dto-response.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/book.dto-response.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/get-book.dto-request.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/withdraw-book.dto-request.ts`

### bookhub/apps/library/src/modules/book/infrastructure/http/mappers/
- `bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts`

### bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/memory-book-event.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/memory-book.constant-sort-columns.ts`

### bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/memory-book-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts`

### bookhub/apps/library/src/modules/book/infrastructure/persistence/records/
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts`

### bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`

### bookhub/apps/library/src/modules/loan/
- `bookhub/apps/library/src/modules/loan/loan.module.ts`

### bookhub/apps/library/src/modules/loan/application/commands/
- `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/create-loan.context.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/loan.outcome.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.context.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/return-loan.context.ts`

### bookhub/apps/library/src/modules/loan/application/constants/
- `bookhub/apps/library/src/modules/loan/application/constants/loan-event.constant-sort-keys.ts`
- `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-error-codes.ts`
- `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-sort-keys.ts`
- `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-tuning.ts`

### bookhub/apps/library/src/modules/loan/application/ports/
- `bookhub/apps/library/src/modules/loan/application/ports/loan-book.queries.ts`
- `bookhub/apps/library/src/modules/loan/application/ports/loan-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/application/ports/loan-event.repository.ts`
- `bookhub/apps/library/src/modules/loan/application/ports/loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/application/ports/loan.repository.ts`

### bookhub/apps/library/src/modules/loan/application/queries/
- `bookhub/apps/library/src/modules/loan/application/queries/get-loan.context.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/get-loan.query-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/get-loan.query.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.context.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loans.context.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loans.query-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loans.query.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/loan-event.view.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/loan.view.ts`

### bookhub/apps/library/src/modules/loan/domain/
- `bookhub/apps/library/src/modules/loan/domain/loan-event.entity.ts`
- `bookhub/apps/library/src/modules/loan/domain/loan.entity.ts`
- `bookhub/apps/library/src/modules/loan/domain/loan.normalizer.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/http/
- `bookhub/apps/library/src/modules/loan/infrastructure/http/loan.controller.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/http/constants/
- `bookhub/apps/library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/http/dto/
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/get-loan.dto-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/loan-event.dto-response.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/renew-loan.dto-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/
- `bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/memory-loan.constant-sort-columns.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts`

### bookhub/apps/library/src/shared/infrastructure/http/
- `bookhub/apps/library/src/shared/infrastructure/http/app-error-exception.ts`
- `bookhub/apps/library/src/shared/infrastructure/http/app-error-filter.ts`
- `bookhub/apps/library/src/shared/infrastructure/http/canonical-integer.ts`
- `bookhub/apps/library/src/shared/infrastructure/http/http-replier.ts`
- `bookhub/apps/library/src/shared/infrastructure/http/problem-details.ts`
- `bookhub/apps/library/src/shared/infrastructure/http/validation-exception-factory.ts`

### bookhub/apps/library/src/shared/infrastructure/pagination/
- `bookhub/apps/library/src/shared/infrastructure/pagination/page-token.ts`
- `bookhub/apps/library/src/shared/infrastructure/pagination/pagination-bounds.ts`

### bookhub/apps/library/src/shared/infrastructure/persistence/memory/
- `bookhub/apps/library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts`
- `bookhub/apps/library/src/shared/infrastructure/persistence/memory/memory-read.ts`
- `bookhub/apps/library/src/shared/infrastructure/persistence/memory/memory-store.ts`
- `bookhub/apps/library/src/shared/infrastructure/persistence/memory/memory-transaction.ts`

### bookhub/apps/library/src/shared/kernel/
- `bookhub/apps/library/src/shared/kernel/app-error.ts`
- `bookhub/apps/library/src/shared/kernel/app-result.ts`
- `bookhub/apps/library/src/shared/kernel/error-reasons.ts`
- `bookhub/apps/library/src/shared/kernel/field-reasons.ts`
- `bookhub/apps/library/src/shared/kernel/filter-bounds.ts`
- `bookhub/apps/library/src/shared/kernel/page.ts`
- `bookhub/apps/library/src/shared/kernel/pipeline.ts`
- `bookhub/apps/library/src/shared/kernel/schema-check.ts`
- `bookhub/apps/library/src/shared/kernel/sort-direction.ts`
- `bookhub/apps/library/src/shared/kernel/text-normalization.ts`
- `bookhub/apps/library/src/shared/kernel/transaction.ts`

### bookhub/apps/library/test/
- `bookhub/apps/library/test/check-imports.ts`
- `bookhub/apps/library/test/check-machinery.ts`
- `bookhub/apps/library/test/smoke.ts`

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
