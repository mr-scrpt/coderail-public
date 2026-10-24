---
id: S01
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
  - Ответы ошибок: поле domain и type с urn:bookhub:error — без изменений
  - Результат nx run-many -t build lint test
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-23T15:46:45.314Z
blocker_discovered: false
---

# S01: Пакеты без знания продукта

**Фундамент (core, transport-http, persistence-memory) больше не знает продукт: пакеты переименованы в @project/*, значения приходят от приложения через паспорт @project/identity.**

## What Happened

Четыре задачи по порядку: (1) переименование @bookhub/* → @project/*; (2) паспорт проекта @project/identity, паспорт приложения, .env.example/.env и флаг запуска; (3) пункты A–E — значения и HTTP-причины ушли из ядра, предел страницы переехал в ядро, ArrayBodyPipe и настройка пайпов/фильтра — в transport-http, значения передаются при подключении; (4) правило раскладки настроек в docs/architecture.md §7. Итоговая проверка: nx run-many -t build lint test зелёный на 5 проектах (13 задач); поиск @bookhub/ в bookhub/ пуст; поиск APP_ERROR_DOMAIN, urn:bookhub:error и "bookhub" в packages/{core,transport/http,persistence/memory}/src пуст. Smoke входит в library:test.

## Verification

gsd_exec: nx run-many -t build lint test — успех, 13/13 задач; grep @bookhub/ и значений bookhub в src пакетов фундамента — пусто. Ответы клиенту не менялись.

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
