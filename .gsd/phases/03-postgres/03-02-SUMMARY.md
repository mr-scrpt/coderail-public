---
id: S02
parent: M003
milestone: M003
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
  - none
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-23T19:05:33.412Z
blocker_discovered: false
---

# S02: Проверки по слоям

**Проверки bookhub переведены на Vitest и разложены по уровням unit, contract, e2e, architecture; test собирается из задач Nx; самописные бегуны удалены.**

## What Happened

Шесть задач перенесли все проверки на Vitest с отдельным проектом на уровень: unit (87 тестов), contract и e2e (вместе 240 в test:memory; сквозные дают те же 125 случаев smoke с теми же именами и ответами через supertest) и architecture (30 тестов в 6 файлах: образцы нарушений ESLint и remark). Слои внутри приложения стережёт eslint-plugin-boundaries, части проекта — @nx/enforce-module-boundaries. Пути в документах проверяет remark-validate-links. Самописные бегуны (check-*, smoke.ts, readme-генератор) удалены. Задача test собирается из test:unit, test:memory и test:architecture через dependsOn. Раскладка записана в docs/architecture.md. Приёмка с чистого листа в задаче T02 ставила зависимости в самой копии (L005/L006). В закрытии повторил `nx run-many -t build lint test --skip-nx-cache`: код 0, 5 проектов.

## Verification

`pnpm nx run-many -t build lint test --skip-nx-cache` в bookhub: код 0. `nx run library:test`: test:unit 87/87, test:memory 240/240, test:architecture 30/30, ошибок типов нет. Сквозные: book 63, loan 61, app 1 = 125 случаев по итогам T03.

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
<!-- gsd:state-version=485:1 -->
