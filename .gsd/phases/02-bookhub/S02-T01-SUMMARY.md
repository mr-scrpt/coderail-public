---
id: T01
parent: S02
milestone: M002
key_files:
  - bookhub/pnpm-workspace.yaml
  - bookhub/tsconfig.base.json
  - bookhub/pnpm-lock.yaml
  - bookhub/packages/core/package.json
  - bookhub/packages/core/tsconfig.json
  - bookhub/packages/core/src/index.ts
  - bookhub/packages/core/src/app-error.ts
  - bookhub/packages/core/src/app-result.ts
  - bookhub/packages/core/src/error-reasons.ts
  - bookhub/packages/core/src/field-reasons.ts
  - bookhub/packages/core/src/filter-bounds.ts
  - bookhub/packages/core/src/page.ts
  - bookhub/packages/core/src/pipeline.ts
  - bookhub/packages/core/src/schema-check.ts
  - bookhub/packages/core/src/sort-direction.ts
  - bookhub/packages/core/src/text-normalization.ts
  - bookhub/packages/core/src/transaction.ts
  - bookhub/apps/library/package.json
  - bookhub/apps/library/tsconfig.json
  - bookhub/apps/library/src/modules
  - bookhub/apps/library/src/shared/infrastructure
  - bookhub/apps/library/test/check-machinery.ts
key_decisions:
  - Импорты ядра в каждом файле приложения сведены в одну форму: одна строка значений и одна строка import type из "@bookhub/core" на месте первого прежнего импорта ядра — одинаково во всех 59 файлах (симметрия)
  - packages/core/dist не требует своего .gitignore — покрыт корневым правилом dist/
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Ядро bookhub (11 файлов shared/kernel) перенесено git mv в пакет @bookhub/core с одной точкой входа src/index.ts; приложение берёт его через workspace:* и собирается tsc -b по ссылке проектов на общей tsconfig.base (composite, node16)

**Ядро bookhub (11 файлов shared/kernel) перенесено git mv в пакет @bookhub/core с одной точкой входа src/index.ts; приложение берёт его через workspace:* и собирается tsc -b по ссылке проектов на общей tsconfig.base (composite, node16)**

## What Happened

1. bookhub/pnpm-workspace.yaml: packages — "apps/*" и "packages/**", saveExact: true сохранён.
2. bookhub/tsconfig.base.json: общие compilerOptions из прежнего apps/library/tsconfig.json (strict, ES2022, experimentalDecorators, emitDecoratorMetadata, useDefineForClassFields false, esModuleInterop, skipLibCheck, forceConsistentCasingInFileNames) + composite, declaration, module/moduleResolution node16. outDir/rootDir/include — только в проектах.
3. git mv 11 файлов apps/library/src/shared/kernel/*.ts → packages/core/src/, текст не менялся (внутренние относительные импорты ядра без расширений работают в node16, т.к. пакет CommonJS — без поля type). Пустая папка kernel удалена.
4. packages/core/src/index.ts — export * из всех 11 файлов; конфликтов имён нет (проверено по списку export всех файлов), именованные реэкспорты не понадобились.
5–6. packages/core/package.json (@bookhub/core 0.0.0, private, main/types ./dist/src/index.*, exports с одним ".", build tsc -b, zod 4.6.6, typescript 5.9.3) и tsconfig.json (extends base, rootDir ".", outDir dist, include src).
7. apps/library/tsconfig.json — extends base, rootDir ".", outDir dist, include src+test, references на ../../packages/core. apps/library/package.json — build "tsc -b", "@bookhub/core": "workspace:*"; прочие скрипты не тронуты.
8. 59 файлов (src/modules/**, src/shared/infrastructure/**, test/check-machinery.ts) переписаны скриптом: все импорты ядра в файле сведены в одну форму — одна строка значений import { … } from "@bookhub/core" и одна строка import type { … } from "@bookhub/core" на месте первого прежнего импорта ядра (симметрия: одинаковая форма во всех файлах). Импортов @bookhub/core/... нет. Поиск покрывал и форму "../../kernel/" из shared/infrastructure, не только "shared/kernel".
9. Старый apps/library/dist удалён, pnpm install обновил pnpm-lock.yaml (importer packages/core и link:../../packages/core у приложения), pnpm -r build собрал core, затем приложение. packages/core/dist попадает под корневой .gitignore (dist/).
10. node16 сборку текущего кода не сломал — остановка не понадобилась.
Подтверждение работы через границу пакета: в стеке намеренного сбоя smoke-125 вызовы идут через bookhub/packages/core/dist/src/pipeline.js.

## Verification

Ступени verify из плана запущены по отдельности через gsd_exec, все exit 0: frozen-lockfile install; pnpm -r build (оба проекта, «$ tsc -b» ×2, без ошибок); каталога src/shared/kernel нет; grep shared/kernel по src и test пуст; check:machinery — MACHINERY PASSED 25/25; smoke напрямую — SMOKE PASSED 125/125. check-imports целиком не входит в проверку этой задачи (по плану): даёт 2 ожидаемых нарушения domain → @bookhub/core (package), чинит T03.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir bookhub install --frozen-lockfile` | 0 | pass | 17ms |
| 2 | `pnpm --dir bookhub -r build` | 0 | pass | 1290ms |
| 3 | `test ! -e bookhub/apps/library/src/shared/kernel` | 0 | pass | 2ms |
| 4 | `! grep -rq "shared/kernel" bookhub/apps/library/src bookhub/apps/library/test` | 0 | pass | 2ms |
| 5 | `pnpm --dir bookhub/apps/library run check:machinery` | 0 | pass (25/25) | 306ms |
| 6 | `pnpm --dir bookhub/apps/library exec env PORT=0 node dist/test/smoke.js` | 0 | pass (125/125) | 287ms |

## Deviations

Нет. Слияние нескольких импортов ядра в одном файле в пару строк (значения + import type) — прямое следствие шага 8 (замена путей на один корень пакета), поведение не меняет.

## Known Issues

check-imports (node dist/test/check-imports.js) падает с 2 нарушениями: src/modules/{book,loan}/domain/*.normalizer.ts -> @bookhub/core (package). Ожидаемо по плану: правило по @bookhub/* добавляет T03; до этого полный pnpm run smoke не проходит на первой ступени.

## Files Created/Modified

- `bookhub/pnpm-workspace.yaml`
- `bookhub/tsconfig.base.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/packages/core/package.json`
- `bookhub/packages/core/tsconfig.json`
- `bookhub/packages/core/src/index.ts`
- `bookhub/packages/core/src/app-error.ts`
- `bookhub/packages/core/src/app-result.ts`
- `bookhub/packages/core/src/error-reasons.ts`
- `bookhub/packages/core/src/field-reasons.ts`
- `bookhub/packages/core/src/filter-bounds.ts`
- `bookhub/packages/core/src/page.ts`
- `bookhub/packages/core/src/pipeline.ts`
- `bookhub/packages/core/src/schema-check.ts`
- `bookhub/packages/core/src/sort-direction.ts`
- `bookhub/packages/core/src/text-normalization.ts`
- `bookhub/packages/core/src/transaction.ts`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/tsconfig.json`
- `bookhub/apps/library/src/modules`
- `bookhub/apps/library/src/shared/infrastructure`
- `bookhub/apps/library/test/check-machinery.ts`
<!-- gsd:state-version=271:1 -->
