# Quick Task: заменить verification_commands в .gsd/PREFERENCES.md на "pnpm -C bookhub -r build" и "pnpm -C bookhub/apps/library run smoke"

**Date:** 2026-10-22
**Branch:** gsd-pi

## What Changed
- `verification_commands` в `.gsd/PREFERENCES.md` больше не указывают на удалённую папку `nest-library` (после переезда в S01 M002): `npm --prefix nest-library run build` → `pnpm -C bookhub -r build`, `npm --prefix nest-library run smoke` → `pnpm -C bookhub/apps/library run smoke`.
- `-r` проходит по всем частям рабочей области pnpm, поэтому команда сборки остаётся верной и после выноса общего кода в пакеты в S02.

## Files Modified
- `.gsd/PREFERENCES.md`

## Verification
- Из корня проекта `pnpm -C bookhub -r build` — tsc, код выхода 0.
- Из корня проекта `pnpm -C bookhub/apps/library run smoke` — IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125, код выхода 0.
- `grep nest-library .gsd/PREFERENCES.md` — пусто.
- Предупреждения gsd-pi о ключах `commit_policy` и `branch_model` не трогались: в задачу не входили.
