---
id: S02
parent: M002
milestone: M002
provides:
  - (none)
requires:
  []
affects:
  []
key_files: []
key_decisions: []
patterns_established:
  - (none)
observability_surfaces:
  - pnpm smoke: строки SMOKE/IMPORTS/MACHINERY с итогом и ненулевым кодом выхода
  - pnpm check:imports:cases: IMPORT CASES PASSED 12/12
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-22T07:08:39.216Z
blocker_discovered: false
---

# S02: Общий код в пакеты @bookhub

**Общий код вынесен в @bookhub/core, @bookhub/transport-http, @bookhub/persistence-memory; сборка tsc -b чистая, smoke 125/125, проверки импортов и машинерии зелёные.**

## What Happened

Содержимое apps/library/src/shared/ переехало в три пакета рабочей области: packages/core (kernel, только zod), packages/transport/http и packages/persistence/memory (вместе с пагинацией; page-token и pagination-bounds остались внутри и в index.ts не попали). У каждого пакета свой package.json с точными версиями, tsconfig со ссылками проектов и index.ts как единственная точка входа. Приложение подключает пакеты через workspace:*, DI Nest работает через границу пакетов. check-imports переведён на имена @bookhub/* и получил правило «только через точку входа». Добавлена команда check:imports:cases с постоянными примерами-нарушениями (12 случаев: слои, cross-module, api-only-from-module, api, правила по @bookhub/*, глубокий импорт и др.). check-machinery поделён по владельцу: 16 случаев в packages/persistence/memory/test, 9 остались в приложении. Итоговая проверка: pnpm install --frozen-lockfile проходит, pnpm -r build чистый, smoke 125/125, IMPORTS PASSED 114 files, MACHINERY 16/16 и 9/9, IMPORT CASES 12/12. Сверка с эталоном: набор из 125 случаев smoke совпадает; названия 25 случаев машинерии совпадают с объединением 16+9, нумерация другая. Сверщик 02-01-smoke-diff.mjs написан под старую раскладку (25/25 одним шагом, 137 файлов, пути стека в shared/), поэтому показывает различия; других расхождений нет. Поиск nest-library вне .gsd/ даёт только внутренности .git.

## Verification

pnpm install --frozen-lockfile: 0; pnpm -r build: чисто; apps/library pnpm smoke: 0, SMOKE PASSED 125/125; check:imports: IMPORTS PASSED 114 files; check:imports:cases: 12/12; check:machinery в пакете 16/16 и в приложении 9/9; названия случаев совпадают с эталоном.

## Requirements Advanced

None.

## Requirements Validated

None.

## New Requirements Surfaced

None.

## Requirements Invalidated or Re-scoped

None.

## Operational Readiness

None.

## Deviations

None.

## Known Limitations

02-01-smoke-diff.mjs не обновлён под новую раскладку и показывает различия (нумерация машинерии, счёт файлов, пути стека); сверка сделана вручную по названиям случаев. Команды проверки в .gsd/PREFERENCES.md всё ещё указывают на nest-library — отдельный /gsd quick.

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=271:1 -->
