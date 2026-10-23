# Codebase Map

Generated: 2026-10-23T15:41:45Z | Files: 500 | Described: 0/500
<!-- gsd:codebase-meta {"generatedAt":"2026-10-23T15:41:45Z","fingerprint":"6148cab08ea2627f58077612c9e44d090aebf448","fileCount":500,"truncated":true} -->
Note: Truncated to first 500 files. Run with higher --max-files to include all.

### (root)/
- `.gitignore`
- `CLAUDE.md`
- `README.md`

### bookhub/
- `bookhub/.gitignore`
- `bookhub/.nxignore`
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
- `bookhub/apps/library/src/bootstrap/config/app-identity.constant-tuning.ts`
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

### bookhub/apps/library/test/
- `bookhub/apps/library/test/check-boundary-cases.ts`
- `bookhub/apps/library/test/check-doc-path-cases.ts`
- `bookhub/apps/library/test/check-doc-paths.ts`
- `bookhub/apps/library/test/check-import-cases.ts`
- `bookhub/apps/library/test/check-imports.ts`
- `bookhub/apps/library/test/check-machinery.ts`
- `bookhub/apps/library/test/check-readme-cases.ts`
- `bookhub/apps/library/test/check-workspace.ts`
- `bookhub/apps/library/test/readme-blocks.ts`
- `bookhub/apps/library/test/smoke.ts`

### bookhub/apps/library/test/boundary-cases/core-persistence-memory/
- `bookhub/apps/library/test/boundary-cases/core-persistence-memory/expected.txt`

### bookhub/apps/library/test/boundary-cases/core-persistence-memory/packages/core/src/
- `bookhub/apps/library/test/boundary-cases/core-persistence-memory/packages/core/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/core-transport-http/
- `bookhub/apps/library/test/boundary-cases/core-transport-http/expected.txt`

### bookhub/apps/library/test/boundary-cases/core-transport-http/packages/core/src/
- `bookhub/apps/library/test/boundary-cases/core-transport-http/packages/core/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/package-identity/
- `bookhub/apps/library/test/boundary-cases/package-identity/expected.txt`

### bookhub/apps/library/test/boundary-cases/package-identity/packages/core/src/
- `bookhub/apps/library/test/boundary-cases/package-identity/packages/core/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/package-identity/packages/persistence/memory/src/
- `bookhub/apps/library/test/boundary-cases/package-identity/packages/persistence/memory/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/package-identity/packages/transport/http/src/
- `bookhub/apps/library/test/boundary-cases/package-identity/packages/transport/http/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/package-library/
- `bookhub/apps/library/test/boundary-cases/package-library/expected.txt`

### bookhub/apps/library/test/boundary-cases/package-library/packages/core/src/
- `bookhub/apps/library/test/boundary-cases/package-library/packages/core/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/package-library/packages/persistence/memory/src/
- `bookhub/apps/library/test/boundary-cases/package-library/packages/persistence/memory/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/package-library/packages/transport/http/src/
- `bookhub/apps/library/test/boundary-cases/package-library/packages/transport/http/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/
- `bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/expected.txt`

### bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/packages/persistence/memory/src/
- `bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/packages/persistence/memory/src/boundary-case.ts`

### bookhub/apps/library/test/boundary-cases/transport-http-persistence-memory/
- `bookhub/apps/library/test/boundary-cases/transport-http-persistence-memory/expected.txt`

### bookhub/apps/library/test/boundary-cases/transport-http-persistence-memory/packages/transport/http/src/
- `bookhub/apps/library/test/boundary-cases/transport-http-persistence-memory/packages/transport/http/src/boundary-case.ts`

### bookhub/apps/library/test/doc-path-cases/anchored/
- `bookhub/apps/library/test/doc-path-cases/anchored/doc.md`
- `bookhub/apps/library/test/doc-path-cases/anchored/expected.txt`

### bookhub/apps/library/test/doc-path-cases/link/
- `bookhub/apps/library/test/doc-path-cases/link/doc.md`
- `bookhub/apps/library/test/doc-path-cases/link/expected.txt`

### bookhub/apps/library/test/doc-path-cases/ts-suffix/
- `bookhub/apps/library/test/doc-path-cases/ts-suffix/doc.md`
- `bookhub/apps/library/test/doc-path-cases/ts-suffix/expected.txt`

### bookhub/apps/library/test/import-cases/adjacent-adapter/
- `bookhub/apps/library/test/import-cases/adjacent-adapter/expected.txt`

### bookhub/apps/library/test/import-cases/adjacent-adapter/modules/book/infrastructure/messaging/
- `bookhub/apps/library/test/import-cases/adjacent-adapter/modules/book/infrastructure/messaging/book.publisher.ts`

### bookhub/apps/library/test/import-cases/adjacent-adapter/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/import-cases/adjacent-adapter/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/import-cases/api/
- `bookhub/apps/library/test/import-cases/api/expected.txt`

### bookhub/apps/library/test/import-cases/api-only-from-module/
- `bookhub/apps/library/test/import-cases/api-only-from-module/expected.txt`

### bookhub/apps/library/test/import-cases/api-only-from-module/modules/book/api/
- `bookhub/apps/library/test/import-cases/api-only-from-module/modules/book/api/book.dto.ts`

### bookhub/apps/library/test/import-cases/api-only-from-module/modules/book/application/
- `bookhub/apps/library/test/import-cases/api-only-from-module/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/import-cases/api-only-from-module/modules/book/domain/
- `bookhub/apps/library/test/import-cases/api-only-from-module/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/import-cases/api-only-from-module/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/import-cases/api-only-from-module/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/import-cases/api/modules/book/api/
- `bookhub/apps/library/test/import-cases/api/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/import-cases/api/modules/book/api/book.dto.ts`

### bookhub/apps/library/test/import-cases/api/modules/book/application/
- `bookhub/apps/library/test/import-cases/api/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/import-cases/application/
- `bookhub/apps/library/test/import-cases/application/expected.txt`

### bookhub/apps/library/test/import-cases/application/bootstrap/config/
- `bookhub/apps/library/test/import-cases/application/bootstrap/config/app-config.ts`

### bookhub/apps/library/test/import-cases/application/modules/book/application/
- `bookhub/apps/library/test/import-cases/application/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/import-cases/application/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/import-cases/application/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/import-cases/cross-module/
- `bookhub/apps/library/test/import-cases/cross-module/expected.txt`

### bookhub/apps/library/test/import-cases/cross-module/modules/book/api/
- `bookhub/apps/library/test/import-cases/cross-module/modules/book/api/book.controller.ts`

### bookhub/apps/library/test/import-cases/cross-module/modules/book/domain/
- `bookhub/apps/library/test/import-cases/cross-module/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/import-cases/cross-module/modules/loan/api/
- `bookhub/apps/library/test/import-cases/cross-module/modules/loan/api/loan.controller.ts`

### bookhub/apps/library/test/import-cases/cross-module/modules/loan/application/
- `bookhub/apps/library/test/import-cases/cross-module/modules/loan/application/create-loan.command-handler.ts`

### bookhub/apps/library/test/import-cases/domain/
- `bookhub/apps/library/test/import-cases/domain/expected.txt`

### bookhub/apps/library/test/import-cases/domain/modules/book/application/
- `bookhub/apps/library/test/import-cases/domain/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/import-cases/domain/modules/book/domain/
- `bookhub/apps/library/test/import-cases/domain/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/import-cases/domain/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/import-cases/domain/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/import-cases/infrastructure/
- `bookhub/apps/library/test/import-cases/infrastructure/app.module.ts`
- `bookhub/apps/library/test/import-cases/infrastructure/expected.txt`

### bookhub/apps/library/test/import-cases/infrastructure/bootstrap/config/
- `bookhub/apps/library/test/import-cases/infrastructure/bootstrap/config/app-config.ts`

### bookhub/apps/library/test/import-cases/infrastructure/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/import-cases/infrastructure/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/import-cases/outside-table/
- `bookhub/apps/library/test/import-cases/outside-table/expected.txt`

### bookhub/apps/library/test/import-cases/outside-table/modules/book/
- `bookhub/apps/library/test/import-cases/outside-table/modules/book/book.helper.ts`

### bookhub/apps/library/test/import-cases/outside-table/shared/kernel/
- `bookhub/apps/library/test/import-cases/outside-table/shared/kernel/result.ts`

### bookhub/apps/library/test/import-cases/package/
- `bookhub/apps/library/test/import-cases/package/expected.txt`

### bookhub/apps/library/test/import-cases/package/modules/book/api/
- `bookhub/apps/library/test/import-cases/package/modules/book/api/book.controller.ts`

### bookhub/apps/library/test/import-cases/package/modules/book/application/
- `bookhub/apps/library/test/import-cases/package/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/import-cases/package/modules/book/domain/
- `bookhub/apps/library/test/import-cases/package/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/import-cases/project-entry/
- `bookhub/apps/library/test/import-cases/project-entry/app.ts`
- `bookhub/apps/library/test/import-cases/project-entry/expected.txt`

### bookhub/apps/library/test/import-cases/project-entry/bootstrap/config/
- `bookhub/apps/library/test/import-cases/project-entry/bootstrap/config/app-config.ts`

### bookhub/apps/library/test/import-cases/project-entry/modules/book/
- `bookhub/apps/library/test/import-cases/project-entry/modules/book/book.module.ts`

### bookhub/apps/library/test/import-cases/project-entry/modules/book/domain/
- `bookhub/apps/library/test/import-cases/project-entry/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/import-cases/project-package/
- `bookhub/apps/library/test/import-cases/project-package/expected.txt`

### bookhub/apps/library/test/import-cases/project-package/modules/book/api/
- `bookhub/apps/library/test/import-cases/project-package/modules/book/api/book.controller.ts`

### bookhub/apps/library/test/import-cases/project-package/modules/book/application/
- `bookhub/apps/library/test/import-cases/project-package/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/import-cases/project-package/modules/book/domain/
- `bookhub/apps/library/test/import-cases/project-package/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/import-cases/project-package/modules/book/infrastructure/persistence/
- `bookhub/apps/library/test/import-cases/project-package/modules/book/infrastructure/persistence/memory-book.repository.ts`

### bookhub/apps/library/test/import-cases/unresolved/
- `bookhub/apps/library/test/import-cases/unresolved/expected.txt`

### bookhub/apps/library/test/import-cases/unresolved/modules/book/application/
- `bookhub/apps/library/test/import-cases/unresolved/modules/book/application/create-book.command-handler.ts`

### bookhub/apps/library/test/import-cases/unresolved/modules/book/domain/
- `bookhub/apps/library/test/import-cases/unresolved/modules/book/domain/book.entity.ts`

### bookhub/apps/library/test/readme-cases/kind-missing/
- `bookhub/apps/library/test/readme-cases/kind-missing/expected.txt`
- `bookhub/apps/library/test/readme-cases/kind-missing/README.md`

### bookhub/apps/library/test/readme-cases/stale/
- `bookhub/apps/library/test/readme-cases/stale/expected.txt`
- `bookhub/apps/library/test/readme-cases/stale/README.md`

### bookhub/apps/library/test/readme-cases/unclosed/
- `bookhub/apps/library/test/readme-cases/unclosed/expected.txt`
- `bookhub/apps/library/test/readme-cases/unclosed/README.md`

### bookhub/apps/library/test/readme-cases/unknown/
- `bookhub/apps/library/test/readme-cases/unknown/expected.txt`
- `bookhub/apps/library/test/readme-cases/unknown/README.md`

### bookhub/packages/core/
- `bookhub/packages/core/package.json`
- `bookhub/packages/core/tsconfig.json`

### bookhub/packages/core/src/
- `bookhub/packages/core/src/app-error.ts`
- `bookhub/packages/core/src/app-result.ts`
- `bookhub/packages/core/src/error-reasons.ts`
- `bookhub/packages/core/src/field-reasons.ts`
- `bookhub/packages/core/src/filter-bounds.ts`
- `bookhub/packages/core/src/index.ts`
- `bookhub/packages/core/src/page-request-check.ts`
- `bookhub/packages/core/src/page.ts`
- `bookhub/packages/core/src/pagination-bounds.ts`
- `bookhub/packages/core/src/pipeline.ts`
- `bookhub/packages/core/src/schema-check.ts`
- `bookhub/packages/core/src/sort-direction.ts`
- `bookhub/packages/core/src/text-normalization.ts`
- `bookhub/packages/core/src/transaction.ts`

### bookhub/packages/core/test/
- `bookhub/packages/core/test/check-pipeline.ts`

### bookhub/packages/identity/
- `bookhub/packages/identity/package.json`
- `bookhub/packages/identity/tsconfig.json`

### bookhub/packages/identity/src/
- `bookhub/packages/identity/src/index.ts`
- `bookhub/packages/identity/src/project-identity.ts`

### bookhub/packages/persistence/memory/
- `bookhub/packages/persistence/memory/package.json`
- `bookhub/packages/persistence/memory/tsconfig.json`

### bookhub/packages/persistence/memory/src/
- `bookhub/packages/persistence/memory/src/index.ts`
- `bookhub/packages/persistence/memory/src/memory-persistence.module.ts`
- `bookhub/packages/persistence/memory/src/memory-store.ts`
- `bookhub/packages/persistence/memory/src/memory-transaction.ts`
- `bookhub/packages/persistence/memory/src/page-token.ts`

### bookhub/packages/persistence/memory/test/
- `bookhub/packages/persistence/memory/test/check-machinery.ts`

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
- `bookhub/packages/transport/http/src/problem-details.ts`
- `bookhub/packages/transport/http/src/validation-exception-factory.ts`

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
- *(225 files: 225 .ts)*
