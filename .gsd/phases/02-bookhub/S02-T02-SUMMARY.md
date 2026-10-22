---
id: T02
parent: S02
milestone: M002
key_files:
  - bookhub/packages/transport/http/package.json
  - bookhub/packages/transport/http/tsconfig.json
  - bookhub/packages/transport/http/src/index.ts
  - bookhub/packages/transport/http/src/app-error-exception.ts
  - bookhub/packages/transport/http/src/app-error-filter.ts
  - bookhub/packages/transport/http/src/canonical-integer.ts
  - bookhub/packages/transport/http/src/http-replier.ts
  - bookhub/packages/transport/http/src/problem-details.ts
  - bookhub/packages/transport/http/src/validation-exception-factory.ts
  - bookhub/packages/persistence/memory/package.json
  - bookhub/packages/persistence/memory/tsconfig.json
  - bookhub/packages/persistence/memory/src/index.ts
  - bookhub/packages/persistence/memory/src/memory-persistence.module.ts
  - bookhub/packages/persistence/memory/src/memory-read.ts
  - bookhub/packages/persistence/memory/src/memory-store.ts
  - bookhub/packages/persistence/memory/src/memory-transaction.ts
  - bookhub/packages/persistence/memory/src/page-token.ts
  - bookhub/packages/persistence/memory/src/pagination-bounds.ts
  - bookhub/pnpm-lock.yaml
  - bookhub/apps/library/package.json
  - bookhub/apps/library/tsconfig.json
  - bookhub/apps/library/src/app.ts
  - bookhub/apps/library/src/modules
  - bookhub/apps/library/test/check-machinery.ts
key_decisions:
  - index.ts технологических пакетов — именованные реэкспорты ровно того, что импортирует приложение (а не export * как у @bookhub/core): так велит шаг 4 плана, а файлы пакетов экспортируют больше, чем нужно приложению
  - Импорты пакетов в приложении — в форме T01: на каждый пакет одна строка значений и одна строка import type на месте первого прежнего импорта (симметрия с @bookhub/core)
  - Перед финальной сборкой удалён apps/library/dist: tsc -b не чистит вывод удалённых исходников, и устаревший dist/src/shared мог скрыть ошибку
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: Транспорт HTTP (6 файлов) и машинерия памяти с пагинацией (6 файлов) перенесены git mv в пакеты @bookhub/transport-http и @bookhub/persistence-memory с одной точкой входа; приложение берёт их через workspace:*, src/shared удалён, Nest DI и AppErrorFilter работают через границу пакетов на одном экземпляре @nestjs/common (smoke 125/125, machinery 25/25)

**Транспорт HTTP (6 файлов) и машинерия памяти с пагинацией (6 файлов) перенесены git mv в пакеты @bookhub/transport-http и @bookhub/persistence-memory с одной точкой входа; приложение берёт их через workspace:*, src/shared удалён, Nest DI и AppErrorFilter работают через границу пакетов на одном экземпляре @nestjs/common (smoke 125/125, machinery 25/25)**

## What Happened

1. git mv apps/library/src/shared/infrastructure/http/*.ts (app-error-exception, app-error-filter, canonical-integer, http-replier, problem-details, validation-exception-factory) → packages/transport/http/src/.
2. git mv shared/infrastructure/persistence/memory/*.ts (memory-persistence.module, memory-read, memory-store, memory-transaction) и shared/infrastructure/pagination/*.ts (page-token, pagination-bounds) → packages/persistence/memory/src/. В memory-read.ts пути ../../pagination/page-token и ../../pagination/pagination-bounds заменены на ./page-token и ./pagination-bounds; больше текст перенесённых файлов не менялся (git видит все 12 как R, memory-read — RM).
3. Импорты ядра в перенесённых файлах уже были "@bookhub/core" после T01, менять не пришлось.
4. Точки входа src/index.ts — именованные реэкспорты ровно того, что импортируют src/ и test/ приложения. transport-http: AppErrorFilter, toCanonicalInteger, HTTP_REPLIER, provideHttpReplier, type HttpReplier, validationExceptionFactory. persistence-memory: MemoryPersistenceModule, readOffsetPage, MEMORY_STORE, MemoryStore, type MemoryConstraints/MemoryGuard/MemoryTable, MemoryTransaction. page-token и pagination-bounds в index.ts не попали. Почему форма отличается от `export *` в index.ts @bookhub/core: план требует реэкспортировать «ровно то, что импортирует приложение», а файлы экспортируют больше (createHttpReplier, CONSTRAINT_REASONS, problem-details, MemoryConstraint, MemorySnapshot, AppErrorException не используются приложением), поэтому `export *` по файлам дал бы более широкую поверхность. У ядра план T01 открывал все 11 файлов целиком.
5–6. package.json и tsconfig.json пакетов — по образцу @bookhub/core и D085: 0.0.0, private, main/types ./dist/src/index.*, exports только ".", build "tsc -b", без type; зависимости, пиры и devDependencies — точно по плану; tsconfig расширяет ../../../tsconfig.base.json, rootDir ".", outDir dist, include src, references ../../core. Пакеты друг на друга не ссылаются.
7. apps/library/package.json: + @bookhub/persistence-memory и @bookhub/transport-http (workspace:*), + express 5.2.1. В tsconfig.json приложения добавлены references на packages/transport/http и packages/persistence/memory.
8. В 22 файлах приложения (app.ts, book/loan.module.ts, контроллеры, dto-request, records, repositories/queries обоих модулей, test/check-machinery.ts) импорты переписаны скриптом в форму T01: на каждый пакет одна строка значений и одна строка import type на месте первого прежнего импорта из этого пакета. Каталог src/shared после переноса был пуст и удалён.
9. pnpm install дополнил pnpm-lock.yaml (+71 строка: два новых importer, link у приложения). pnpm -r build собирает core, затем persistence-memory и transport-http, затем приложение. Перед финальной сборкой удалён устаревший apps/library/dist (там оставался src/shared от прежней сборки; dist игнорируется git), сборка начисто прошла.
10. Один экземпляр Nest: в разделе снимков pnpm-lock.yaml ровно один ключ '@nestjs/common@11.2.7(class-transformer@0.5.1)(class-validator@0.15.1)(reflect-metadata@0.2.2)(rxjs@7.8.2)' (строка 762; строка 302 — запись в разделе packages:, не снимок). Одноразовый node-скрипт через gsd_exec: realpath require.resolve('@nestjs/common') из packages/transport/http, packages/persistence/memory и apps/library — один и тот же путь node_modules/.pnpm/@nestjs+common@11.2.7_class-transformer@0.5.1_class-validator@0.15.1_reflect-metadata@0.2.2_rxjs@7.8.2/node_modules/@nestjs/common/index.js → NEST SINGLE INSTANCE OK.
11. DI через границу работает: smoke 125/125 поднимает приложение Nest, внедрение TRANSACTION/MEMORY_STORE/HTTP_REPLIER проходит, ответы ошибок (problem+json) верны. Намеренный сбой smoke-125 логирует AppErrorFilter, который теперь загружается из пакета transport-http. Блокер не понадобился.

## Verification

Ступени verify из плана запущены по отдельности через gsd_exec, все вернули 0. frozen-lockfile install; pnpm -r build (4 проекта, tsc -b, без ошибок, начисто после удаления старого dist приложения); src/shared нет; grep "shared/" по src и test пуст; в index.ts persistence-memory нет page-token и pagination-bounds; check:machinery — MACHINERY PASSED 25/25; smoke напрямую — SMOKE PASSED 125/125. Дополнительно: в lockfile один вариант снимка @nestjs/common@11.2.7(...); realpath @nestjs/common совпадает у трёх проектов (NEST SINGLE INSTANCE OK). Полный pnpm run smoke не запускался: check-imports ещё старый, его переписывает T03.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir bookhub install --frozen-lockfile` | 0 | pass | 17ms |
| 2 | `grep -nE "^  '?@nestjs/common@" bookhub/pnpm-lock.yaml` | 0 | pass (one snapshot key @nestjs/common@11.2.7(...)) | 2ms |
| 3 | `pnpm --dir bookhub -r build` | 0 | pass | 1053ms |
| 4 | `test ! -e bookhub/apps/library/src/shared` | 0 | pass | 3ms |
| 5 | `! grep -rq "shared/" bookhub/apps/library/src bookhub/apps/library/test` | 0 | pass | 3ms |
| 6 | `! grep -q "page-token" bookhub/packages/persistence/memory/src/index.ts` | 0 | pass | 2ms |
| 7 | `! grep -q "pagination-bounds" bookhub/packages/persistence/memory/src/index.ts` | 0 | pass | 2ms |
| 8 | `pnpm --dir bookhub/apps/library run check:machinery` | 0 | pass (25/25) | 306ms |
| 9 | `pnpm --dir bookhub/apps/library exec env PORT=0 node dist/test/smoke.js` | 0 | pass (125/125) | 298ms |
| 10 | `node realpath check of require.resolve('@nestjs/common') from packages/transport/http, packages/persistence/memory, apps/library` | 0 | pass (NEST SINGLE INSTANCE OK) | 15ms |

## Deviations

Нет. Импорты ядра (шаг 3) уже были "@bookhub/core" после T01 — менять было нечего. Удаление устаревшего apps/library/dist (игнорируется git) перед финальной сборкой — служебный шаг, как в T01.

## Known Issues

check-imports (node dist/test/check-imports.js) ещё старый и не знает @bookhub/*; полный pnpm run smoke падает на первой ступени до T03 — ожидаемо по плану. Из-за переезда 12 файлов ожидаемо изменится и счётчик IMPORTS.

## Files Created/Modified

- `bookhub/packages/transport/http/package.json`
- `bookhub/packages/transport/http/tsconfig.json`
- `bookhub/packages/transport/http/src/index.ts`
- `bookhub/packages/transport/http/src/app-error-exception.ts`
- `bookhub/packages/transport/http/src/app-error-filter.ts`
- `bookhub/packages/transport/http/src/canonical-integer.ts`
- `bookhub/packages/transport/http/src/http-replier.ts`
- `bookhub/packages/transport/http/src/problem-details.ts`
- `bookhub/packages/transport/http/src/validation-exception-factory.ts`
- `bookhub/packages/persistence/memory/package.json`
- `bookhub/packages/persistence/memory/tsconfig.json`
- `bookhub/packages/persistence/memory/src/index.ts`
- `bookhub/packages/persistence/memory/src/memory-persistence.module.ts`
- `bookhub/packages/persistence/memory/src/memory-read.ts`
- `bookhub/packages/persistence/memory/src/memory-store.ts`
- `bookhub/packages/persistence/memory/src/memory-transaction.ts`
- `bookhub/packages/persistence/memory/src/page-token.ts`
- `bookhub/packages/persistence/memory/src/pagination-bounds.ts`
- `bookhub/pnpm-lock.yaml`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/tsconfig.json`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/modules`
- `bookhub/apps/library/test/check-machinery.ts`
<!-- gsd:state-version=210:1 -->
