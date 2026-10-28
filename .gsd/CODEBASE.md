# Codebase Map

Generated: 2026-10-26T08:58:35Z | Files: 500 | Described: 0/500
<!-- gsd:codebase-meta {"generatedAt":"2026-10-26T08:58:35Z","fingerprint":"50d9ad11e25a5f8f96325ed995f3ee81698cbbb5","fileCount":500,"truncated":true} -->
Note: Truncated to first 500 files. Run with higher --max-files to include all.

### (root)/
- `.gitignore`
- `CLAUDE.md`
- `README.md`

### bookhub/
- `bookhub/.dockerignore`
- `bookhub/.env.example`
- `bookhub/.env.isolate.example`
- `bookhub/.env.native.example`
- `bookhub/.gitignore`
- `bookhub/.nxignore`
- `bookhub/compose.yaml`
- `bookhub/Dockerfile`
- `bookhub/eslint.config.mjs`
- `bookhub/nx.json`
- `bookhub/package.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/pnpm-workspace.yaml`
- `bookhub/README.md`
- `bookhub/tsconfig.base.json`

### bookhub/apps/library/
- `bookhub/apps/library/.env.example`
- `bookhub/apps/library/.gitignore`
- `bookhub/apps/library/.remarkrc.mjs`
- `bookhub/apps/library/drizzle.pglite.config.ts`
- `bookhub/apps/library/drizzle.postgres.config.ts`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/README.md`
- `bookhub/apps/library/tsconfig.build.json`
- `bookhub/apps/library/tsconfig.json`
- `bookhub/apps/library/vitest.config.mts`

### bookhub/apps/library/.vitest/json/
- `bookhub/apps/library/.vitest/json/output.json`

### bookhub/apps/library/migrations/pglite/20261024125145_init/
- `bookhub/apps/library/migrations/pglite/20261024125145_init/migration.sql`
- `bookhub/apps/library/migrations/pglite/20261024125145_init/snapshot.json`

### bookhub/apps/library/migrations/pglite/20261025104500_processed_operations/
- `bookhub/apps/library/migrations/pglite/20261025104500_processed_operations/migration.sql`
- `bookhub/apps/library/migrations/pglite/20261025104500_processed_operations/snapshot.json`

### bookhub/apps/library/migrations/postgres/20261024184305_init/
- `bookhub/apps/library/migrations/postgres/20261024184305_init/migration.sql`
- `bookhub/apps/library/migrations/postgres/20261024184305_init/snapshot.json`

### bookhub/apps/library/migrations/postgres/20261025104500_processed_operations/
- `bookhub/apps/library/migrations/postgres/20261025104500_processed_operations/migration.sql`
- `bookhub/apps/library/migrations/postgres/20261025104500_processed_operations/snapshot.json`

### bookhub/apps/library/src/
- `bookhub/apps/library/src/app.module.ts`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/main.ts`
- `bookhub/apps/library/src/migrate.ts`

### bookhub/apps/library/src/bootstrap/config/
- `bookhub/apps/library/src/bootstrap/config/app-config.constant-token.ts`
- `bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts`
- `bookhub/apps/library/src/bootstrap/config/app-identity.constant-tuning.ts`
- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`
- `bookhub/apps/library/src/bootstrap/config/persistence.constant-tuning.ts`
- `bookhub/apps/library/src/bootstrap/config/server.constant-tuning.ts`

### bookhub/apps/library/src/bootstrap/schedule/
- `bookhub/apps/library/src/bootstrap/schedule/operation-keys.task-schedule.ts`
- `bookhub/apps/library/src/bootstrap/schedule/schedule.module-schedule.ts`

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
- `bookhub/apps/library/src/modules/book/application/constants/book.constant-operations.ts`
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
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/pglite-book-event.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/pglite-book.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/postgres-book-event.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/constants/postgres-book.constant-sort-columns.ts`

### bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/memory-book-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/pglite-book-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/pglite-book.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/postgres-book-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/mappers/postgres-book.mapper-persistence.ts`

### bookhub/apps/library/src/modules/book/infrastructure/persistence/records/
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/pglite-book-event.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/pglite-book.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/postgres-book-event.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/postgres-book.record.ts`

### bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book-event.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book-event.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/pglite-book.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/postgres-book-event.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/postgres-book-event.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/postgres-book.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/postgres-book.repository.ts`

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
- `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-operations.ts`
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
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/pglite-loan-event.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/pglite-loan.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/postgres-loan-event.constant-sort-columns.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/constants/postgres-loan.constant-sort-columns.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/pglite-loan-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/pglite-loan.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/postgres-loan-event.mapper-persistence.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/mappers/postgres-loan.mapper-persistence.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/pglite-loan-event.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/pglite-loan.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/postgres-loan-event.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/postgres-loan.record.ts`

### bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan-event.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/pglite-loan.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/postgres-loan-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/postgres-loan-event.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/postgres-loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/postgres-loan.repository.ts`

### bookhub/apps/library/test/architecture/
- `bookhub/apps/library/test/architecture/comments.test.ts`
- `bookhub/apps/library/test/architecture/doc-links.test.ts`
- `bookhub/apps/library/test/architecture/layers.test.ts`
- `bookhub/apps/library/test/architecture/test-imports.test.ts`
- `bookhub/apps/library/test/architecture/workspace.test.ts`

### bookhub/apps/library/test/architecture/cases/comments/block/
- `bookhub/apps/library/test/architecture/cases/comments/block/sample.ts`

### bookhub/apps/library/test/architecture/cases/comments/directive/
- `bookhub/apps/library/test/architecture/cases/comments/directive/sample.ts`

### bookhub/apps/library/test/architecture/cases/comments/extensions/
- `bookhub/apps/library/test/architecture/cases/comments/extensions/sample.mjs`
- `bookhub/apps/library/test/architecture/cases/comments/extensions/sample.mts`

### bookhub/apps/library/test/architecture/cases/comments/line/
- `bookhub/apps/library/test/architecture/cases/comments/line/sample.ts`

### bookhub/apps/library/test/architecture/cases/docs/missing-file/
- `bookhub/apps/library/test/architecture/cases/docs/missing-file/doc.md`

### bookhub/apps/library/test/architecture/cases/docs/missing-link/
- `bookhub/apps/library/test/architecture/cases/docs/missing-link/doc.md`

### bookhub/apps/library/test/architecture/cases/docs/missing-ts/
- `bookhub/apps/library/test/architecture/cases/docs/missing-ts/doc.md`

### bookhub/apps/library/test/architecture/cases/layers/adjacent-adapter/src/modules/book/infrastructure/messaging/
- `bookhub/apps/library/test/architecture/cases/layers/adjacent-adapter/src/modules/book/infrastructure/messaging/book.publisher.ts`

### bookhub/apps/library/test/architecture/cases/layers/adjacent-adapter/src/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/architecture/cases/layers/adjacent-adapter/src/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/api/
- `bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/api/book.dto.ts`

### bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/application/
- `bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/domain/
- `bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/api/
- `bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/api/book.dto.ts`

### bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/application/
- `bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/architecture/cases/layers/app-entry/src/
- `bookhub/apps/library/test/architecture/cases/layers/app-entry/src/app.ts`

### bookhub/apps/library/test/architecture/cases/layers/app-entry/src/bootstrap/config/
- `bookhub/apps/library/test/architecture/cases/layers/app-entry/src/bootstrap/config/app-config.ts`

### bookhub/apps/library/test/architecture/cases/layers/app-entry/src/modules/book/
- `bookhub/apps/library/test/architecture/cases/layers/app-entry/src/modules/book/book.module.ts`

### bookhub/apps/library/test/architecture/cases/layers/application/src/bootstrap/config/
- `bookhub/apps/library/test/architecture/cases/layers/application/src/bootstrap/config/app-config.ts`

### bookhub/apps/library/test/architecture/cases/layers/application/src/modules/book/application/
- `bookhub/apps/library/test/architecture/cases/layers/application/src/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/architecture/cases/layers/application/src/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/architecture/cases/layers/application/src/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/book/api/
- `bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/book/api/book.controller.ts`

### bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/book/domain/
- `bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/loan/api/
- `bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/loan/api/loan.controller.ts`

### bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/loan/application/
- `bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/loan/application/create-loan.command-handler.ts`

### bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/application/
- `bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/domain/
- `bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/
- `bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/app.module.ts`

### bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/bootstrap/config/
- `bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/bootstrap/config/app-config.ts`

### bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/architecture/cases/layers/outside-table/src/modules/book/
- `bookhub/apps/library/test/architecture/cases/layers/outside-table/src/modules/book/book.helper.ts`

### bookhub/apps/library/test/architecture/cases/layers/outside-table/src/shared/kernel/
- `bookhub/apps/library/test/architecture/cases/layers/outside-table/src/shared/kernel/result.ts`

### bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/api/
- `bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/api/book.controller.ts`

### bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/application/
- `bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/domain/
- `bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/architecture/cases/layers/project-entry/src/
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/app.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/main.ts`

### bookhub/apps/library/test/architecture/cases/layers/project-entry/src/bootstrap/config/
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/bootstrap/config/app-config.ts`

### bookhub/apps/library/test/architecture/cases/layers/project-entry/src/modules/book/
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/modules/book/book.module.ts`

### bookhub/apps/library/test/architecture/cases/layers/project-entry/src/modules/book/domain/
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/api/
- `bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/api/book.controller.ts`

### bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/application/
- `bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/domain/
- `bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/architecture/cases/layers/unresolved/src/modules/book/application/
- `bookhub/apps/library/test/architecture/cases/layers/unresolved/src/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/architecture/cases/layers/unresolved/src/modules/book/domain/
- `bookhub/apps/library/test/architecture/cases/layers/unresolved/src/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/architecture/cases/workspace/core-persistence-memory/packages/core/src/
- `bookhub/apps/library/test/architecture/cases/workspace/core-persistence-memory/packages/core/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/core-transport-http/packages/core/src/
- `bookhub/apps/library/test/architecture/cases/workspace/core-transport-http/packages/core/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/core/src/
- `bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/core/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/persistence/memory/src/
- `bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/persistence/memory/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/transport/http/src/
- `bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/transport/http/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/core/src/
- `bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/core/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/persistence/memory/src/
- `bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/persistence/memory/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/transport/http/src/
- `bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/transport/http/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/persistence-memory-transport-http/packages/persistence/memory/src/
- `bookhub/apps/library/test/architecture/cases/workspace/persistence-memory-transport-http/packages/persistence/memory/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/cases/workspace/transport-http-persistence-memory/packages/transport/http/src/
- `bookhub/apps/library/test/architecture/cases/workspace/transport-http-persistence-memory/packages/transport/http/src/boundary-case.ts`

### bookhub/apps/library/test/architecture/support/
- `bookhub/apps/library/test/architecture/support/eslint.ts`

### bookhub/apps/library/test/config/
- `bookhub/apps/library/test/config/main.test.ts`
- `bookhub/apps/library/test/config/migrate.test.ts`
- `bookhub/apps/library/test/config/postgres-roles.test.ts`

### bookhub/apps/library/test/config/support/
- `bookhub/apps/library/test/config/support/database.ts`
- `bookhub/apps/library/test/config/support/process.ts`

### bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book-event.repository.test.ts`
- `bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book.repository.test.ts`

### bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/
- `bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan-event.repository.test.ts`
- `bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan.repository.test.ts`

### bookhub/apps/library/test/contract/support/
- `bookhub/apps/library/test/contract/support/persistence-variant.ts`

### bookhub/apps/library/test/e2e/
- `bookhub/apps/library/test/e2e/app.test.ts`
- `bookhub/apps/library/test/e2e/book.test.ts`
- `bookhub/apps/library/test/e2e/loan.test.ts`

### bookhub/apps/library/test/e2e/support/
- `bookhub/apps/library/test/e2e/support/app.ts`
- `bookhub/apps/library/test/e2e/support/command.ts`
- `bookhub/apps/library/test/e2e/support/problem.ts`

### bookhub/apps/library/test/support/
- `bookhub/apps/library/test/support/postgres-run.ts`

### bookhub/apps/library/test/unit/
- `bookhub/apps/library/test/unit/app.test.ts`

### bookhub/apps/library/test/unit/__snapshots__/app/
- `bookhub/apps/library/test/unit/__snapshots__/app/pending-migrations.txt`

### bookhub/apps/library/test/unit/bootstrap/config/
- `bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts`

### bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/data-dir-in-use.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/data-dir-lock-lost.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/database-unavailable.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/invalid-port.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/migrations-denied.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-host.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-persistence.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/pglite-without-data-dir.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/postgres-with-foreign-database-url.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/postgres-without-database-url.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/unknown-persistence.txt`

### bookhub/apps/library/test/unit/bootstrap/schedule/
- `bookhub/apps/library/test/unit/bootstrap/schedule/operation-keys.task-schedule.test.ts`

### bookhub/apps/library/test/unit/modules/book/application/commands/
- `bookhub/apps/library/test/unit/modules/book/application/commands/create-book.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/book/application/commands/withdraw-book.command-handler.test.ts`

### bookhub/apps/library/test/unit/modules/book/domain/
- `bookhub/apps/library/test/unit/modules/book/domain/book.entity.test.ts`

### bookhub/apps/library/test/unit/modules/loan/application/commands/
- `bookhub/apps/library/test/unit/modules/loan/application/commands/create-loan.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/renew-loan.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/return-loan.command-handler.test.ts`

### bookhub/apps/library/test/unit/modules/loan/domain/
- `bookhub/apps/library/test/unit/modules/loan/domain/loan.entity.test.ts`

### bookhub/eslint-rules/
- `bookhub/eslint-rules/no-comments.mjs`

### bookhub/infra/postgres/
- `bookhub/infra/postgres/database-grants.sql`

### bookhub/infra/postgres/init/
- `bookhub/infra/postgres/init/01-roles.sh`

### bookhub/packages/core/
- `bookhub/packages/core/package.json`
- `bookhub/packages/core/tsconfig.json`
- `bookhub/packages/core/tsconfig.test.json`
- `bookhub/packages/core/vitest.config.mts`

### bookhub/packages/core/src/
- `bookhub/packages/core/src/app-error.ts`
- `bookhub/packages/core/src/app-result.ts`
- `bookhub/packages/core/src/error-reasons.ts`
- `bookhub/packages/core/src/field-reasons.ts`
- `bookhub/packages/core/src/filter-bounds.ts`
- `bookhub/packages/core/src/index.ts`
- `bookhub/packages/core/src/migrations.ts`
- `bookhub/packages/core/src/operation-keys.ts`
- `bookhub/packages/core/src/page-request-check.ts`
- `bookhub/packages/core/src/page.ts`
- `bookhub/packages/core/src/pagination-bounds.ts`
- `bookhub/packages/core/src/pipeline.ts`
- `bookhub/packages/core/src/retry.ts`
- `bookhub/packages/core/src/schema-check.ts`
- `bookhub/packages/core/src/sort-direction.ts`
- `bookhub/packages/core/src/text-normalization.ts`
- `bookhub/packages/core/src/transaction.ts`

### bookhub/packages/core/test/unit/
- `bookhub/packages/core/test/unit/operation-keys.test.ts`
- `bookhub/packages/core/test/unit/pipeline.test.ts`
- `bookhub/packages/core/test/unit/retry.test.ts`

### bookhub/packages/identity/
- `bookhub/packages/identity/package.json`
- `bookhub/packages/identity/tsconfig.json`

### bookhub/packages/identity/src/
- `bookhub/packages/identity/src/index.ts`
- `bookhub/packages/identity/src/project-identity.ts`

### bookhub/packages/persistence/memory/
- `bookhub/packages/persistence/memory/package.json`
- `bookhub/packages/persistence/memory/tsconfig.json`
- `bookhub/packages/persistence/memory/tsconfig.test.json`
- `bookhub/packages/persistence/memory/vitest.config.mts`

### bookhub/packages/persistence/memory/src/
- `bookhub/packages/persistence/memory/src/index.ts`
- `bookhub/packages/persistence/memory/src/memory-migrations.ts`
- `bookhub/packages/persistence/memory/src/memory-operation-keys.ts`
- `bookhub/packages/persistence/memory/src/memory-persistence.module.ts`
- `bookhub/packages/persistence/memory/src/memory-store.ts`
- `bookhub/packages/persistence/memory/src/memory-transaction.ts`
- `bookhub/packages/persistence/memory/src/page-token.ts`

### bookhub/packages/persistence/memory/test/unit/
- `bookhub/packages/persistence/memory/test/unit/memory-migrations.test.ts`
- `bookhub/packages/persistence/memory/test/unit/memory-operation-keys.test.ts`
- `bookhub/packages/persistence/memory/test/unit/memory-store.test.ts`
- `bookhub/packages/persistence/memory/test/unit/memory-transaction.test.ts`

### bookhub/packages/persistence/pglite/
- `bookhub/packages/persistence/pglite/package.json`
- `bookhub/packages/persistence/pglite/tsconfig.json`
- `bookhub/packages/persistence/pglite/tsconfig.test.json`
- `bookhub/packages/persistence/pglite/vitest.config.mts`

### bookhub/packages/persistence/pglite/src/
- `bookhub/packages/persistence/pglite/src/index.ts`
- `bookhub/packages/persistence/pglite/src/page-token.ts`
- `bookhub/packages/persistence/pglite/src/pglite-db.ts`
- `bookhub/packages/persistence/pglite/src/pglite-lock.ts`
- `bookhub/packages/persistence/pglite/src/pglite-migrations.ts`
- `bookhub/packages/persistence/pglite/src/pglite-operation-keys.table.ts`
- `bookhub/packages/persistence/pglite/src/pglite-operation-keys.ts`
- `bookhub/packages/persistence/pglite/src/pglite-persistence.module.ts`
- `bookhub/packages/persistence/pglite/src/pglite-run.ts`
- `bookhub/packages/persistence/pglite/src/pglite-table.ts`
- `bookhub/packages/persistence/pglite/src/pglite-transaction.ts`

### bookhub/packages/persistence/pglite/test/unit/
- `bookhub/packages/persistence/pglite/test/unit/pglite-lock.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-migrations.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-operation-keys.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-page.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-table.test.ts`
- `bookhub/packages/persistence/pglite/test/unit/pglite-transaction.test.ts`

### bookhub/packages/persistence/pglite/test/unit/fixtures/migrations/20261024000000_rows/
- `bookhub/packages/persistence/pglite/test/unit/fixtures/migrations/20261024000000_rows/migration.sql`

### bookhub/packages/persistence/pglite/test/unit/fixtures/migrations/20261024000001_rows_note/
- `bookhub/packages/persistence/pglite/test/unit/fixtures/migrations/20261024000001_rows_note/migration.sql`

### bookhub/packages/persistence/postgres/
- `bookhub/packages/persistence/postgres/package.json`
- `bookhub/packages/persistence/postgres/tsconfig.json`
- `bookhub/packages/persistence/postgres/tsconfig.test.json`
- `bookhub/packages/persistence/postgres/vitest.config.mts`

### bookhub/packages/persistence/postgres/src/
- `bookhub/packages/persistence/postgres/src/index.ts`
- `bookhub/packages/persistence/postgres/src/page-token.ts`
- `bookhub/packages/persistence/postgres/src/postgres-db.ts`
- `bookhub/packages/persistence/postgres/src/postgres-migrations.ts`
- `bookhub/packages/persistence/postgres/src/postgres-operation-keys.table.ts`
- `bookhub/packages/persistence/postgres/src/postgres-operation-keys.ts`
- `bookhub/packages/persistence/postgres/src/postgres-persistence.module.ts`
- `bookhub/packages/persistence/postgres/src/postgres-run.ts`
- `bookhub/packages/persistence/postgres/src/postgres-table.ts`
- `bookhub/packages/persistence/postgres/src/postgres-transaction.ts`

### bookhub/packages/persistence/postgres/src/testing/
- `bookhub/packages/persistence/postgres/src/testing/index.ts`
- `bookhub/packages/persistence/postgres/src/testing/postgres-run-databases.ts`

### bookhub/packages/persistence/postgres/test/postgres/
- `bookhub/packages/persistence/postgres/test/postgres/postgres-migrations.test.ts`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-operation-keys.test.ts`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-page.test.ts`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-table.test.ts`
- `bookhub/packages/persistence/postgres/test/postgres/postgres-transaction.test.ts`

### bookhub/packages/persistence/postgres/test/postgres/fixtures/migrations/20261024000000_rows/
- `bookhub/packages/persistence/postgres/test/postgres/fixtures/migrations/20261024000000_rows/migration.sql`

### bookhub/packages/persistence/postgres/test/postgres/fixtures/migrations/20261024000001_rows_note/
- `bookhub/packages/persistence/postgres/test/postgres/fixtures/migrations/20261024000001_rows_note/migration.sql`

### bookhub/packages/persistence/postgres/test/postgres/support/
- `bookhub/packages/persistence/postgres/test/postgres/support/database.ts`

### bookhub/packages/transport/http/
- `bookhub/packages/transport/http/package.json`
- `bookhub/packages/transport/http/tsconfig.json`

### bookhub/packages/transport/http/src/
- `bookhub/packages/transport/http/src/app-error-exception.ts`
- `bookhub/packages/transport/http/src/app-error-filter.ts`
- `bookhub/packages/transport/http/src/array-body-pipe.ts`
- `bookhub/packages/transport/http/src/canonical-integer.ts`
- `bookhub/packages/transport/http/src/http-reasons.ts`
- `bookhub/packages/transport/http/src/http-replier.ts`
- `bookhub/packages/transport/http/src/http-transport.module.ts`
- `bookhub/packages/transport/http/src/index.ts`
- `bookhub/packages/transport/http/src/operation-key-header.ts`
- `bookhub/packages/transport/http/src/problem-details.ts`
- `bookhub/packages/transport/http/src/validation-exception-factory.ts`

### bookhub/scripts/
- `bookhub/scripts/check-env.sh`
- `bookhub/scripts/check-idempotency.sh`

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

### spike/files/
- *(77 files: 77 .ts)*
