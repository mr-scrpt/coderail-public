---
id: S06
parent: M003
milestone: M003
provides:
  - (none)
requires:
  []
affects:
  []
key_files:
  - bookhub/apps/library/migrations/pglite/20261025104500_processed_operations
  - bookhub/apps/library/migrations/postgres/20261025104500_processed_operations
  - bookhub/apps/library/src/bootstrap/schedule/operation-keys.task-schedule.ts
  - bookhub/apps/library/test/unit/bootstrap/schedule/operation-keys.task-schedule.test.ts
key_decisions: []
patterns_established:
  - (none)
observability_surfaces:
  - none
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-25T13:15:06.854Z
blocker_discovered: false
---

# S06: Ключ операции

**Каждая команда bookhub требует Idempotency-Key; повтор отдаёт сохранённый итог без второй записи на memory, pglite и postgres.**

## What Happened

Пять задач выполнены. В ядре добавлены договор OperationKeys, токен OPERATION_KEYS и срок 24 часа; `claim` стал первой ролью блока transact, а `map` считается внутри транзакции команды, и итог сценария хранится рядом с ключом и отпечатком. Три реализации (memory, pglite, postgres) дают одинаковую форму. На pglite и postgres таблица processed_operations создана миграцией 20261025104500. Край переводит заголовок Idempotency-Key в поле operationKey; нарушения идут с field "Idempotency-Key" (FIELD_REQUIRED, INVALID_UUID). Причина OPERATION_KEY_REUSED возвращается как 400 FAILED_PRECONDITION. Уборка вынесена в задачу по @Interval раз в час (operation-keys.task-schedule.ts) с тестом. Smoke на трёх хранилищах проходит новые случаи. Проверка слайса: `nx run-many -t build lint test` при запущенном Docker зелёный (30 задач, включая test:memory, test:pglite, test:postgres, test:architecture, lint:docs).

## Operational Readiness (Q8)
- Здоровье: зелёные test:postgres, test:pglite и test:memory; задача уборки по @Interval выполняется раз в час и проверена тестом расписания.
- Сбой: рост 400 OPERATION_KEY_REUSED или FIELD_REQUIRED у клиентов; падение уборки (ключи копятся в processed_operations); ошибки миграции при старте.
- Восстановление: `docker compose up -d` в bookhub/ повторно применяет миграции; просроченные ключи (старше 24 ч) считаются отсутствующими и без уборки, уборка только освобождает место.
- Пробелы: метрики «повтор отбит» и ключ в логах и спанах не сделаны (вне объёма S06).

## Verification

gsd_exec: `nx run-many -t build lint test` в bookhub/ при docker-ok — exit 0, все 30 задач успешны, включая test:memory, test:pglite, test:postgres, test:unit, test:config, test:architecture, lint:docs.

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
