---
id: S04
parent: M002
milestone: M002
provides:
  - (none)
requires:
  []
affects:
  []
key_files: []
key_decisions:
  - Приёмку с чистого листа дополнительно проверять на дереве HEAD (git archive), иначе неотслеживаемые файлы дают ложно зелёный прогон
patterns_established:
  - (none)
observability_surfaces:
  - Строки итогов задачи test: DOC PATHS PASSED, README BLOCKS PASSED (сбой: DOC PATH MISSING ..., README BLOCK STALE)
  - nx run-many -t build lint test — код выхода
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-22T13:31:59.497Z
blocker_discovered: false
---

# S04: Документы описывают живое дерево

**Документы bookhub описывают живое дерево; списки README генерируются и проверяются, пути в документах проверяются, приёмка M002 с чистого листа зелёная.**

## What Happened

Добавлены постоянный генератор блоков README (между метками generated:<имя>, режимы проверки и --write, D079) и проверка путей в документах (DOC PATH MISSING <док>:<строка> -> <путь>); обе входят в задачу test приложения library, так что `nx run-many -t build lint test` ловит устаревший README и мёртвые пути. Написан корневой bookhub/README.md (раскладка, команды, генерируемая таблица частей), README приложения очищен от src/shared/ и ссылается на пакеты, счёт машинерии (16 + 9) и случаев берётся из генератора. Старые пути shared/... исправлены в docs/architecture.md, wire-contract.md, idempotency.md и скиле symmetry; architecture.md описывает раскладку apps/ и packages/, правило «новая область — модуль внутри library», две проверки импортов и пути @bookhub/*. Приёмка с чистого листа (T05): удалены node_modules, dist, память Nx; pnpm install --frozen-lockfile; build lint test --skip-nx-cache зелёный; лог smoke совпадает с логом до переезда (126 строк, замена базы адреса ошибок); nest-library вне .gsd/ и бэкапов не найден; граф содержит ровно 5 связей @bookhub/*. Найдено в T05: 7 эталонов expected.txt не были в git — перечислены в keyFiles задачи для коммита.

## Verification

gsd_exec: nx run-many -t build lint test --skip-nx-cache — код 0, 10 задач на 4 проектах; строки итогов: IMPORT CASES 12/12, BOUNDARY CASES 5/5, WORKSPACE 4 projects 5 edges, DOC PATH CASES 3/3, DOC PATHS 512 paths in 7 docs, README CASES 4/4, README BLOCKS 65 blocks in 2 files, IMPORTS 114 files, MACHINERY 9/9 (и 16/16 в persistence-memory), SMOKE 125/125 по итогу T05. Поиск nest-library вне .gsd/, бэкапов, node_modules, dist — пуст.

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

Проверяются только пути к файлам репозитория, внешние http-ссылки не проверяются. Эталоны expected.txt из T01/T03 нужно закоммитить (перечислены в keyFiles T05).

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=271:1 -->
