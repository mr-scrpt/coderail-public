---
id: M001
title: "Migration"
status: complete
completed_at: 2026-10-20T12:35:09.321Z
key_decisions: []
key_files:
  - spike/run.ts
  - spike/verdicts.ts
  - spike/expected.json
  - docs/architecture.md
  - docs/wire-contract.md
  - nest-library/
lessons_learned:
  - Гейт дедупликации корпуса ловит побайтовые дубликаты после замены имени сущности
  - Буквальный verify плана — источник истины; в grep-гейтах использовать -F
---

# M001: Migration

**Spike проверки правил на корпусе из 231 файла и эталонный проект nest-library на согласованной архитектуре и контракте провода.**

## What Happened

S01–S03 построили spike: спеки пяти видов файлов, корпус с оракулом и офлайн-таблицу вердиктов. S04–S07 собрали и перестроили эталон nest-library под архитектуру и wire-contract (D-01…D-22): слои, транзакции, идемпотентность. S08 исправила четыре находки ревью (WR-01, WR-04, WR-05, IN-05). Итог: tsc чистый, smoke 125/125.

## Success Criteria Results

Все 8 слайсов завершены; сборка nest-library чистая; smoke 125/125 на HEAD; четыре находки S08 исправлены со smoke-случаями.

## Definition of Done Results

Все слайсы [x], SUMMARY существуют, валидация пройдена (receipt 4b1ce36b), интеграция подтверждена smoke.

## Requirement Outcomes

SPEC-01..04 и FILE-01..04 отмечены выполненными в слайсах S02; статусы без новых изменений.

## Deviations

None.

## Follow-ups

None.
<!-- gsd:state-version=149:1 -->
