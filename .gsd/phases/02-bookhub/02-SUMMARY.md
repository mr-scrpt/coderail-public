---
id: M002
title: "Монорепозиторий bookhub"
status: complete
completed_at: 2026-10-22T13:36:49.630Z
key_decisions:
  - shared/ переезжает дважды внутри M002 (S01 целиком, S02 по пакетам)
  - Проекты Nx из package.json рабочих областей, без project.json
  - Постоянные примеры нарушений: каталог на правило с expected.txt
  - Проверки уровня рабочей области живут в @bookhub/library
key_files:
  - bookhub/pnpm-workspace.yaml
  - bookhub/nx.json
  - bookhub/eslint.config.mjs
  - bookhub/apps/library/
  - bookhub/packages/core/
  - bookhub/packages/transport/http/
  - bookhub/packages/persistence/memory/
  - bookhub/README.md
  - docs/architecture.md
lessons_learned:
  - @nx/enforce-module-boundaries берёт корень по process.cwd() и не видит пакет без exports/main
  - Приёмку с чистого листа проверять и на дереве HEAD (git archive)
---

# M002: Монорепозиторий bookhub

**Эталон переехал в монорепозиторий bookhub (pnpm + Nx, пакеты @bookhub/*) без изменения поведения: smoke 125/125, границы держат Nx и check-imports.**

## What Happened

S01 перенёс nest-library в bookhub/apps/library на рабочих областях pnpm и ввёл имя bookhub (urn:bookhub:error). S02 вынес общий код в @bookhub/core, @bookhub/transport-http, @bookhub/persistence-memory; tsc -b чистая, DI Nest работает через границу пакетов, check-imports и check-machinery зелёные, на каждое правило есть постоянный пример нарушения. S03 поставил Nx поверх с метками и правилом @nx/enforce-module-boundaries (5 примеров нарушений). S04 привёл документы к живому дереву, списки README генерируются и проверяются, пути в документах проверяются, приёмка с чистого листа зелёная. Итоговая валидация: nx run-many -t build lint smoke 9/9, SMOKE PASSED 125/125, IMPORT CASES 12/12, BOUNDARY CASES 5/5, WORKSPACE 4 проекта 5 рёбер.

## Success Criteria Results

Все 6 критериев подтверждены валидацией (02-VALIDATION.md, verdict pass): сборка 9/9, smoke 125/125, check-imports/machinery и негативные примеры, Nx-границы 5/5, urn:bookhub:error и пустой поиск nest-library, документы по живому дереву (512 путей, 65 блоков README).

## Definition of Done Results

Все слайсы S01–S04 завершены, SUMMARY есть; интеграция S01→S04 подтверждена одним прогоном; код изменён (264 файла вне .gsd/ относительно master).

## Requirement Outcomes

R001, R002, R003: active → validated, доказательства в validation каждого требования.

## Deviations

Шаг 11 (обновление PROJECT.md) не выполнен: gsd_summary_save отклонён жёсткой блокировкой до явного подтверждения человеком.

## Follow-ups

Обновить команды в .gsd/PREFERENCES.md (указывают на nest-library) и smoke-diff под новую раскладку — отдельный /gsd quick. Обновить PROJECT.md под итог M002: gsd_summary_save заблокирован гейтом depth_verification_project_confirm, нужно подтверждение человека.
<!-- gsd:state-version=271:1 -->
