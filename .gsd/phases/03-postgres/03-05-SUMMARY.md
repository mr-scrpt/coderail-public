---
id: S05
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
  - healthcheck postgres в compose
  - код выхода сервиса migrate
  - коды ответов ABORTED/UNAVAILABLE
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-24T19:08:19.887Z
blocker_discovered: false
---

# S05: Postgres на Drizzle и Docker

**Postgres стал третьим хранилищем: пакет @packages/persistence-postgres с повтором 40001/40P01, compose с разовым migrate, test:postgres под ролью приложения.**

## What Happened

Шесть задач выполнены. Добавлен пакет @packages/persistence-postgres той же формы, что pglite (POSTGRES_DB, транзакция с повтором, разбор ошибок базы, исполнитель миграций). В ядре появился механизм retry/RetryPolicy/RetriesExhaustedError. В схеме настройки есть вариант postgres с обязательным DATABASE_URL. compose.yaml поднимает postgres и разовый сервис migrate; Dockerfile даёт образ bookhub-library:local. test:postgres гоняет contract и e2e на отдельных базах прогона под ролью приложения. Проверка в этом юните: `nx run-many -t build lint test` с запущенным Docker завершилась с кодом 0 (30 задач, часть из кэша), `nx run @apps/library:"test:postgres"` прошла с кодом 0. Прямые проверки curl на 127.0.0.1:3000 в isolate, роль без прав на создание таблиц и сообщение при недоступной базе в этом юните отдельно не запускались; их покрывают проверки задач и UAT.

## Verification

gsd_exec: `pnpm nx run-many -t build lint test` — exit 0 при запущенном postgres; `pnpm nx run @apps/library:"test:postgres"` — exit 0; `docker compose config --services` показывает postgres и migrate.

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

Метрик и алертов нет. Прямые проверки isolate и недоступной базы в этом юните не повторялись.

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=551:1 -->
