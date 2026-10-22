---
id: S03
parent: M002
milestone: M002
provides:
  - nx run-many -t build lint test как единый вход
  - Метки и depConstraints @nx/enforce-module-boundaries
  - Пять постоянных примеров нарушений границ и бегун
requires:
  []
affects:
  []
key_files:
  - bookhub/nx.json
  - bookhub/eslint.config.mjs
  - bookhub/apps/library/test/check-boundary-cases.ts
  - bookhub/apps/library/test/boundary-cases/
key_decisions: []
patterns_established:
  - (none)
observability_surfaces:
  - Q8 Operational Readiness: у среза нет рантайм-поведения в продакшене. Сигнал здоровья — `nx run-many -t build lint test` с кодом 0 и строка `SMOKE PASSED 125/125`. Сигнал сбоя — ненулевой код любой задачи Nx, вывод файла и правила при нарушении границы. Восстановление — исправить нарушающий импорт или перезапустить с --skip-nx-cache; сброс кэша `nx reset`. Пробел: нет CI, проверка запускается вручную.
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-22T12:54:35.789Z
blocker_discovered: false
---

# S03: Nx и границы пакетов

**Nx поверх pnpm собирает и проверяет все четыре части одной командой, а @nx/enforce-module-boundaries отклоняет запрещённые связи, что закреплено пятью постоянными примерами нарушений.**

## What Happened

В корне bookhub/ добавлен Nx (nx.json) с четырьмя проектами (@bookhub/library, core, transport-http, persistence-memory) и метками type:app, scope:core, scope:transport, scope:persistence. ESLint подключён только как носитель правила @nx/enforce-module-boundaries; стандартные правила качества не включены. depConstraints описывают нынешние связи и записаны заранее для будущих меток (messaging, contracts, запрет app → app). Задачи: lint у всех частей, test у library (check-imports, check-import-cases, check-machinery, check-boundary-cases, smoke) и persistence-memory (check-machinery). build и lint кэшируются, test не кэшируется. Nx Cloud выключен (neverConnectToCloud: true). Пять постоянных примеров нарушений границ лежат в apps/library/test/boundary-cases/ в форме D086 (каталог на правило + expected.txt) с бегуном check-boundary-cases.ts. Граф Nx: library → core, persistence-memory, transport-http; transport-http, persistence-memory → core. Команда nx run-many -t build lint test (вместо формулировки с smoke из роадмапа) проходит: 10 задач успешно, smoke 125/125.

## Verification

gsd_exec: npx nx run-many -t build lint test --skip-nx-cache — exit 0, 10 задач успешно. npx nx run @bookhub/library:test — SMOKE PASSED 125/125. nx graph --file даёт зависимости: persistence-memory→core, transport-http→core, library→core,persistence-memory,transport-http. В nx.json neverConnectToCloud: true. Найдено пять expected.txt в test/boundary-cases.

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

None.

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=271:1 -->
