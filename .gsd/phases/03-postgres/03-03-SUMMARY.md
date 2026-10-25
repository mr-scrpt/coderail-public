---
id: S03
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
  - Текст z.prettifyError в stderr и код выхода 1 при неверной настройке
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-24T08:34:52.109Z
blocker_discovered: false
---

# S03: Выбор хранилища настройкой

**Хранилище выбирается переменной PERSISTENCE: zod-схема проверяет настройку до NestFactory.create, модули получают вариант через register и карты satisfies Record<PersistenceKind, Type>.**

## What Happened

Схема окружения получила PERSISTENCE (discriminatedUnion, пока только memory), тип PersistenceKind выводится из неё. main.ts разбирает настройку до NestFactory.create; при ошибке печатается z.prettifyError и процесс выходит с кодом 1. AppModule.register, BookModule.register и LoanModule.register принимают вариант и берут набор из своих карт. AppConfigModule больше не читает process.env. Тесты хранилищ берут вариант из той же схемы. Тексты ошибок проверяет unit-тест схемы с эталонами, запуск собранного процесса — задача test:config, проверки, зависящие от хранилища, — задача test:memory. Smoke даёт те же ответы. Проверено в этом блоке: nx run-many -t build lint test зелёный (код 0), test:memory и test:config зелёные, запуск dist/src/main.js с PERSISTENCE=pglite и без PERSISTENCE завершается кодом 1.

## Verification

gsd_exec: pnpm nx run-many -t build lint test — exit 0; run-many -t test:memory test:config — exit 0; node dist/src/main.js с PERSISTENCE=pglite и без неё — код выхода 1.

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
<!-- gsd:state-version=607:1 -->
