---
id: S01
parent: M002
milestone: M002
provides:
  - Рабочие области pnpm в bookhub/
  - apps/library (@bookhub/library) с src/shared/ как вход для S02
  - Адрес ошибок urn:bookhub:error, домен bookhub
requires:
  []
affects:
  []
key_files:
  - bookhub/pnpm-workspace.yaml
  - bookhub/package.json
  - bookhub/pnpm-lock.yaml
  - bookhub/apps/library/package.json
key_decisions:
  - shared/ переезжает целиком в apps/library/src/shared без правки импортов; в S02 переезжает второй раз по пакетам. Обещание «ни один файл не переезжает дважды» относится к M003–M006.
  - pnpm ставится через mise, версия закреплена в packageManager корневого package.json.
patterns_established:
  - (none)
observability_surfaces:
  - pnpm run smoke: строки SMOKE PASSED 125/125, IMPORTS PASSED, MACHINERY PASSED 25/25
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-21T16:06:16.080Z
blocker_discovered: false
---

# S01: Рабочие области pnpm и имя bookhub

**nest-library переехал в bookhub/apps/library на рабочих областях pnpm, имя bookhub везде, smoke 125/125.**

## What Happened

Эталон перенесён через git mv в bookhub/apps/library (пакет @bookhub/library); в корне bookhub/ лежат pnpm-workspace.yaml, package.json с packageManager и pnpm-lock.yaml. pnpm поставлен через mise (v12.14.0). Старое имя заменено на bookhub во всём репозитории вне .gsd/ и бэкапов: база адреса ошибок urn:bookhub:error, домен bookhub, документы, скил symmetry, README. shared/ остался целиком в apps/library/src/shared без правки импортов (решение человека; в S02 переезжает по пакетам). Повторная проверка закрытия: pnpm install --frozen-lockfile чистый, pnpm -r build (tsc) чистый, smoke PASSED 125/125, check-imports PASSED 137 files, check-machinery PASSED 25/25, поиск nest-library вне .gsd/, .gsd-backups, node_modules, dist пуст. Сверка набора случаев с логом до переезда выполнена в задачах шага (см. S01-T0x-SUMMARY/VERIFY); в этом блоке заново не повторялась.

## Verification

gsd_exec: pnpm install --frozen-lockfile (ok), pnpm -r build (exit 0), pnpm run smoke (check-imports 137 files, check-machinery 25/25, SMOKE PASSED 125/125), grep nest-library вне .gsd/бэкапов — пусто.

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

["Сверка с эталонным логом smoke не повторялась при закрытии; опирается на результат задач шага.", "Раздел Operational Readiness (Q8): у шага нет рабочей среды. Сигнал здоровья — строка SMOKE PASSED 125/125 и коды выхода check-imports и check-machinery; сигнал отказа — ненулевой выход любой из трёх проверок; восстановление — откат git mv и lockfile к коммиту cf5c805; мониторинга в рабочей среде нет."]

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=149:1 -->
