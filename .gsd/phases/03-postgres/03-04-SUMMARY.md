---
id: S04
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
  - Текст «Pending migrations: … — run db:migrate» и код выхода 1 при старте
  - Текст «PGLITE_DATA_DIR … is in use by another process» и код 1 при занятой папке
  - Выход процесса при потере блокировки (onCompromised)
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-24T13:07:26.714Z
blocker_discovered: false
---

# S04: PGlite на Drizzle

**PGlite стал полноценным хранилищем: PERSISTENCE=pglite с PGLITE_DATA_DIR, договор миграций в ядре, db:migrate, проверка pending при старте, блокировка папки, test:pglite с теми же ответами, что на memory.**

## What Happened

Шесть задач выполнены. Добавлен пакет @packages/persistence-pglite (PGLITE_DB, транзакция с откатом при err и исключении, разбор ошибки базы: именованное ограничение → объявленный отказ, неизвестное имя → INTERNAL, исполнитель миграций, блокировка папки). В ядре появился договор миграций (pending/apply), у memory исполнитель пустой. В приложении добавлены схема Drizzle и миграция 20261024125145_init, вариант pglite в схеме с обязательным PGLITE_DATA_DIR, наборы pglite-* в book и loan, строки в картах, задача test:pglite и команда db:migrate (src/migrate.ts). Итоговая проверка: nx run-many -t build lint test и nx run-many -t test:pglite test:memory завершились с кодом 0.

## Verification

pnpm nx run-many -t build lint test — exit 0 (25 задач); pnpm nx run-many -t test:pglite test:memory — exit 0; миграция apps/library/migrations/pglite/20261024125145_init присутствует. Проверки kill -9 и ручного запуска второго процесса отдельно в этом юните не повторялись.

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

После аварии следующий запуск ждёт порог блокировки (~10 с); процесс, замерший на точке останова дольше порога, может потерять блокировку. Отката миграций нет (roll-forward).

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=607:1 -->
