---
id: T01
parent: S01
milestone: M003
key_files:
  - bookhub/apps/library/package.json
  - bookhub/apps/library/README.md
  - bookhub/apps/library/src/app.ts
  - bookhub/apps/library/src/modules/book/application/commands/create-book.command-handler.ts
  - bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts
  - bookhub/apps/library/src/modules/book/application/constants/book.constant-error-codes.ts
  - bookhub/apps/library/src/modules/book/application/ports/book-event.queries.ts
  - bookhub/apps/library/src/modules/book/application/ports/book-event.repository.ts
  - bookhub/apps/library/src/modules/book/application/ports/book.queries.ts
  - bookhub/apps/library/src/modules/book/application/ports/book.repository.ts
  - bookhub/apps/library/src/modules/book/application/queries/get-book.query-handler.ts
  - bookhub/apps/library/src/modules/book/application/queries/list-book-events.context.ts
  - bookhub/apps/library/src/modules/book/application/queries/list-book-events.query-handler.ts
  - bookhub/apps/library/src/modules/book/application/queries/list-book-events.query.ts
  - bookhub/apps/library/src/modules/book/application/queries/list-books.context.ts
  - bookhub/apps/library/src/modules/book/application/queries/list-books.query-handler.ts
  - bookhub/apps/library/src/modules/book/application/queries/list-books.query.ts
  - bookhub/apps/library/src/modules/book/book.module.ts
  - bookhub/apps/library/src/modules/book/domain/book.normalizer.ts
  - bookhub/apps/library/src/modules/book/infrastructure/http/book.controller.ts
  - bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts
  - bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts
  - bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts
  - bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts
  - bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command-handler.ts
  - bookhub/apps/library/src/modules/loan/application/commands/return-loan.command-handler.ts
  - bookhub/apps/library/src/modules/loan/application/constants/loan.constant-error-codes.ts
  - bookhub/apps/library/src/modules/loan/application/ports/loan-event.queries.ts
  - bookhub/apps/library/src/modules/loan/application/ports/loan-event.repository.ts
  - bookhub/apps/library/src/modules/loan/application/ports/loan.queries.ts
  - bookhub/apps/library/src/modules/loan/application/ports/loan.repository.ts
  - bookhub/apps/library/src/modules/loan/application/queries/get-loan.query-handler.ts
  - bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.context.ts
  - bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query-handler.ts
  - bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query.ts
  - bookhub/apps/library/src/modules/loan/application/queries/list-loans.context.ts
  - bookhub/apps/library/src/modules/loan/application/queries/list-loans.query-handler.ts
  - bookhub/apps/library/src/modules/loan/application/queries/list-loans.query.ts
  - bookhub/apps/library/src/modules/loan/domain/loan.normalizer.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/http/loan.controller.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts
  - bookhub/apps/library/src/modules/loan/loan.module.ts
  - bookhub/apps/library/test/boundary-cases/core-persistence-memory/expected.txt
  - bookhub/apps/library/test/boundary-cases/core-persistence-memory/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/core-transport-http/expected.txt
  - bookhub/apps/library/test/boundary-cases/core-transport-http/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/package-library/expected.txt
  - bookhub/apps/library/test/boundary-cases/package-library/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/package-library/packages/persistence/memory/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/package-library/packages/transport/http/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/expected.txt
  - bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/packages/persistence/memory/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/transport-http-persistence-memory/expected.txt
  - bookhub/apps/library/test/boundary-cases/transport-http-persistence-memory/packages/transport/http/src/boundary-case.ts
  - bookhub/apps/library/test/check-import-cases.ts
  - bookhub/apps/library/test/check-imports.ts
  - bookhub/apps/library/test/check-machinery.ts
  - bookhub/apps/library/test/check-workspace.ts
  - bookhub/apps/library/test/import-cases/bookhub-entry/app.ts
  - bookhub/apps/library/test/import-cases/bookhub-entry/bootstrap/config/app-config.ts
  - bookhub/apps/library/test/import-cases/bookhub-entry/expected.txt
  - bookhub/apps/library/test/import-cases/bookhub-entry/modules/book/book.module.ts
  - bookhub/apps/library/test/import-cases/bookhub-entry/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/import-cases/bookhub-package/expected.txt
  - bookhub/apps/library/test/import-cases/bookhub-package/modules/book/api/book.controller.ts
  - bookhub/apps/library/test/import-cases/bookhub-package/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/import-cases/bookhub-package/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/import-cases/bookhub-package/modules/book/infrastructure/persistence/memory-book.repository.ts
  - bookhub/apps/library/test/import-cases/project-entry/app.ts
  - bookhub/apps/library/test/import-cases/project-entry/bootstrap/config/app-config.ts
  - bookhub/apps/library/test/import-cases/project-entry/expected.txt
  - bookhub/apps/library/test/import-cases/project-entry/modules/book/book.module.ts
  - bookhub/apps/library/test/import-cases/project-entry/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/import-cases/project-package/expected.txt
  - bookhub/apps/library/test/import-cases/project-package/modules/book/api/book.controller.ts
  - bookhub/apps/library/test/import-cases/project-package/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/import-cases/project-package/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/import-cases/project-package/modules/book/infrastructure/persistence/memory-book.repository.ts
  - bookhub/packages/core/package.json
  - bookhub/packages/persistence/memory/package.json
  - bookhub/packages/persistence/memory/src/memory-persistence.module.ts
  - bookhub/packages/persistence/memory/src/memory-read.ts
  - bookhub/packages/persistence/memory/src/memory-store.ts
  - bookhub/packages/persistence/memory/src/memory-transaction.ts
  - bookhub/packages/persistence/memory/test/check-machinery.ts
  - bookhub/packages/transport/http/package.json
  - bookhub/packages/transport/http/src/app-error-exception.ts
  - bookhub/packages/transport/http/src/app-error-filter.ts
  - bookhub/packages/transport/http/src/http-replier.ts
  - bookhub/packages/transport/http/src/problem-details.ts
  - bookhub/packages/transport/http/src/validation-exception-factory.ts
  - bookhub/pnpm-lock.yaml
  - bookhub/README.md
  - .claude/skills/symmetry/examples.md
  - .claude/skills/symmetry/SKILL.md
  - docs/architecture.md
  - docs/idempotency.md
  - docs/wire-contract.md
key_decisions:
  - Переименование сделано одной механической заменой строки `@bookhub/` → `@project/` и именами правил project-package/project-entry (D093); смысл, значения, ответы клиенту (urn:bookhub:error, "bookhub") и раскладка папок не тронуты
  - Префикс временного каталога `bookhub-graph-` в check-workspace.ts оставлен: это не имя пакета и не входит в задачу
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Части рабочей области переименованы @bookhub/* → @project/* (манифесты, импорты, примеры-нарушения, правила check-imports project-package/project-entry, документы, lockfile, README) без изменения логики и ответов: smoke 125/125 и машинерия 9/9 и 16/16 совпадают с эталоном HEAD построчно

**Части рабочей области переименованы @bookhub/* → @project/* (манифесты, импорты, примеры-нарушения, правила check-imports project-package/project-entry, документы, lockfile, README) без изменения логики и ответов: smoke 125/125 и машинерия 9/9 и 16/16 совпадают с эталоном HEAD построчно**

## What Happened

Восстановление: прежняя попытка прервана как stale-worker. Блокировка .gsd/auto.lock принадлежит живому текущему процессу gsd (pid 43254), других воркеров нет, рабочее дерево bookhub/ без частичных правок. gsd_task_recovery_resume отклонил действие типа repair (он принимает только abort и remediate), поэтому задача начата с начала плана.

Шаг 0. Эталон: git archive HEAD bookhub во временную папку ~/.cache/coderail-t01/before. /tmp не подошёл: это tmpfs, и pnpm --offline смотрит там в другое хранилище пакетов. В эталоне выполнены install --offline --frozen-lockfile и nx build, снят smoke-before.log: SMOKE PASSED 125/125.
Шаги 1–6. Замена `@bookhub/` → `@project/` sed'ом во всех файлах, где её нашёл rg по bookhub, docs и .claude, кроме lockfile: четыре package.json, около 50 .ts в apps/library/src, packages/*/src, тесты, деревья import-cases и boundary-cases, expected.txt, docs, README, навыки. Корневой bookhub/package.json ("name": "bookhub") не затронут: в нём нет `@bookhub/`. Через git mv переименованы каталоги import-cases/bookhub-package → project-package и bookhub-entry → project-entry. Имена правил bookhub-package/bookhub-entry → project-package/project-entry заменены в check-imports.ts, check-import-cases.ts (RULES), expected.txt и docs/architecture.md. В check-imports.ts переименованы BOOKHUB_SCOPE/CORE/ADAPTER_PREFIXES → PROJECT_* и bookhubViolates → projectViolates (D093). Ключи EDGES/TAGS/CACHE в check-workspace.ts сменились той же заменой. Строки Nx в boundary-cases/*/expected.txt совпали с живым прогоном: check:boundaries:cases зелёный в test.
Шаг 7. pnpm -C bookhub install --offline переписал lockfile (11 строк). Ссылки node_modules/@project/* появились, выполнен nx reset. Пустые каталоги node_modules/@bookhub (git их не отслеживает) удалены.
Шаг 8. Выполнены build и readme:generate для @project/library: 65 блоков в 2 файлах. Первый вызов readme:generate закончился ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL, его вывод был обрезан, причину установить не удалось. Повторный вызов прошёл (README BLOCKS WRITTEN), и check:readme в полном test зелёный.
Шаг 9. Общая команда на рабочем дереве зелёная. Дерево будущего коммита собрано так: временный GIT_INDEX_FILE, read-tree HEAD, add -A по всем keyFiles (включая старые пути bookhub-*), write-tree, затем git archive bookhub docs .claude. Первая сверка выгрузила только bookhub/, и check:docs:paths упал на отсутствии docs/ и .claude/; это ошибка сверки, а не изменения. После выгрузки трёх каталогов install --frozen-lockfile и nx run-many -t build lint test --skip-nx-cache зелёные. 126 строк SMOKE совпали с эталоном построчно (diff пуст). В smoke.js строк MACHINERY нет, их печатают отдельные dist/test/check-machinery.js приложения и persistence-memory. Они сняты на эталоне и на дереве коммита, 27 строк совпали построчно: MACHINERY PASSED 9/9 и 16/16.
Шаг 10. Временный индекс и папки удалены.

## Verification

Verify-команда плана выполнена по частям, отдельными вызовами gsd_exec, все с кодом 0: install --frozen-lockfile --offline, nx run-many -t build lint test --skip-nx-cache, ! rg -q '@bookhub/' по bookhub/docs/.claude, оба project-*/expected.txt на месте, каталогов bookhub-* нет, имя @project/core в package.json. Дополнительно, составными скриптами (gsd_exec 9389dda6 и 667a1c57, в таблицу доказательств не внесены, потому что составные): на дереве коммита, выгруженном через временный индекс, полный build lint test зелёный, а строки SMOKE (126) и MACHINERY (27) совпадают с эталоном HEAD построчно.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub install --frozen-lockfile --offline` | 0 | pass | 23ms |
| 2 | `pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache` | 0 | pass | 4390ms |
| 3 | `! rg -q '@bookhub/' bookhub docs .claude` | 0 | pass | 5ms |
| 4 | `test -f bookhub/apps/library/test/import-cases/project-package/expected.txt` | 0 | pass | 1ms |
| 5 | `test -f bookhub/apps/library/test/import-cases/project-entry/expected.txt` | 0 | pass | 1ms |
| 6 | `! test -e bookhub/apps/library/test/import-cases/bookhub-package` | 0 | pass | 2ms |
| 7 | `! test -e bookhub/apps/library/test/import-cases/bookhub-entry` | 0 | pass | 1ms |
| 8 | `grep -q '"name": "@project/core"' bookhub/packages/core/package.json` | 0 | pass | 1ms |

## Deviations

Две правки вне списка Files плана: docs/idempotency.md (1 вхождение) и .claude/skills/symmetry/SKILL.md (1 вхождение) тоже содержали `@bookhub/`. Их требуют шаг 2 плана («найти всё: rg -l '@bookhub' bookhub docs .claude») и условие Done when (rg пуст по docs и .claude), поэтому это не отступление по смыслу. Сверку MACHINERY пришлось снять запуском check-machinery.js приложения и persistence-memory: smoke.js таких строк не печатает. Временная папка — ~/.cache/coderail-t01 вместо /tmp: /tmp это tmpfs, и pnpm --offline не находит там хранилище.

## Known Issues

Первый вызов `readme:generate` сразу после build завершился ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL, причина в обрезанном выводе не видна. Повторный вызов прошёл, и check:readme в полном прогоне зелёный. Если ошибка повторится в следующих задачах, снять полный вывод.

## Files Created/Modified

- `bookhub/apps/library/package.json`
- `bookhub/apps/library/README.md`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/modules/book/application/commands/create-book.command-handler.ts`
- `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts`
- `bookhub/apps/library/src/modules/book/application/constants/book.constant-error-codes.ts`
- `bookhub/apps/library/src/modules/book/application/ports/book-event.queries.ts`
- `bookhub/apps/library/src/modules/book/application/ports/book-event.repository.ts`
- `bookhub/apps/library/src/modules/book/application/ports/book.queries.ts`
- `bookhub/apps/library/src/modules/book/application/ports/book.repository.ts`
- `bookhub/apps/library/src/modules/book/application/queries/get-book.query-handler.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-book-events.context.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-book-events.query-handler.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-book-events.query.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-books.context.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-books.query-handler.ts`
- `bookhub/apps/library/src/modules/book/application/queries/list-books.query.ts`
- `bookhub/apps/library/src/modules/book/book.module.ts`
- `bookhub/apps/library/src/modules/book/domain/book.normalizer.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/book.controller.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/dto/list-books.dto-request.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-error-codes.ts`
- `bookhub/apps/library/src/modules/loan/application/ports/loan-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/application/ports/loan-event.repository.ts`
- `bookhub/apps/library/src/modules/loan/application/ports/loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/application/ports/loan.repository.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/get-loan.query-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.context.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loan-events.query.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loans.context.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loans.query-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/queries/list-loans.query.ts`
- `bookhub/apps/library/src/modules/loan/domain/loan.normalizer.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/dto/list-loans.dto-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts`
- `bookhub/apps/library/src/modules/loan/loan.module.ts`
- `bookhub/apps/library/test/boundary-cases/core-persistence-memory/expected.txt`
- `bookhub/apps/library/test/boundary-cases/core-persistence-memory/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/core-transport-http/expected.txt`
- `bookhub/apps/library/test/boundary-cases/core-transport-http/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/package-library/expected.txt`
- `bookhub/apps/library/test/boundary-cases/package-library/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/package-library/packages/persistence/memory/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/package-library/packages/transport/http/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/expected.txt`
- `bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/packages/persistence/memory/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/transport-http-persistence-memory/expected.txt`
- `bookhub/apps/library/test/boundary-cases/transport-http-persistence-memory/packages/transport/http/src/boundary-case.ts`
- `bookhub/apps/library/test/check-import-cases.ts`
- `bookhub/apps/library/test/check-imports.ts`
- `bookhub/apps/library/test/check-machinery.ts`
- `bookhub/apps/library/test/check-workspace.ts`
- `bookhub/apps/library/test/import-cases/bookhub-entry/app.ts`
- `bookhub/apps/library/test/import-cases/bookhub-entry/bootstrap/config/app-config.ts`
- `bookhub/apps/library/test/import-cases/bookhub-entry/expected.txt`
- `bookhub/apps/library/test/import-cases/bookhub-entry/modules/book/book.module.ts`
- `bookhub/apps/library/test/import-cases/bookhub-entry/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/import-cases/bookhub-package/expected.txt`
- `bookhub/apps/library/test/import-cases/bookhub-package/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/import-cases/bookhub-package/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/import-cases/bookhub-package/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/import-cases/bookhub-package/modules/book/infrastructure/persistence/memory-book.repository.ts`
- `bookhub/apps/library/test/import-cases/project-entry/app.ts`
- `bookhub/apps/library/test/import-cases/project-entry/bootstrap/config/app-config.ts`
- `bookhub/apps/library/test/import-cases/project-entry/expected.txt`
- `bookhub/apps/library/test/import-cases/project-entry/modules/book/book.module.ts`
- `bookhub/apps/library/test/import-cases/project-entry/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/import-cases/project-package/expected.txt`
- `bookhub/apps/library/test/import-cases/project-package/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/import-cases/project-package/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/import-cases/project-package/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/import-cases/project-package/modules/book/infrastructure/persistence/memory-book.repository.ts`
- `bookhub/packages/core/package.json`
- `bookhub/packages/persistence/memory/package.json`
- `bookhub/packages/persistence/memory/src/memory-persistence.module.ts`
- `bookhub/packages/persistence/memory/src/memory-read.ts`
- `bookhub/packages/persistence/memory/src/memory-store.ts`
- `bookhub/packages/persistence/memory/src/memory-transaction.ts`
- `bookhub/packages/persistence/memory/test/check-machinery.ts`
- `bookhub/packages/transport/http/package.json`
- `bookhub/packages/transport/http/src/app-error-exception.ts`
- `bookhub/packages/transport/http/src/app-error-filter.ts`
- `bookhub/packages/transport/http/src/http-replier.ts`
- `bookhub/packages/transport/http/src/problem-details.ts`
- `bookhub/packages/transport/http/src/validation-exception-factory.ts`
- `bookhub/pnpm-lock.yaml`
- `bookhub/README.md`
- `.claude/skills/symmetry/examples.md`
- `.claude/skills/symmetry/SKILL.md`
- `docs/architecture.md`
- `docs/idempotency.md`
- `docs/wire-contract.md`
<!-- gsd:state-version=299:1 -->
