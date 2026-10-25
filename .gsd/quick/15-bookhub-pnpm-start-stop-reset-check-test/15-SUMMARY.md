# Quick Task: единое правило имён команд bookhub и обёртки pnpm

**Date:** 2026-10-25
**Branch:** gsd-pi

## What Changed
- Правило имени `глагол:объект[:вариант]` (глаголы start, stop, reset, check) записано в docs/architecture.md §7 с исключением `db:*` и причиной.
- Цели Nx переименованы: infra:start → start:infra, infra:stop → stop:infra, up → check:all, down → stop:all.
- Новые цели: reset:infra, stop:isolate, check:idempotency (скрипт `bookhub/scripts/check-idempotency.sh`; место выбрано человеком — вариант 1).
- В `scripts` корневого package.json добавлены обёртки для всех команд, чтобы работал `pnpm <команда>`.
- README и docs обновлены под новые имена.

## Files Modified
- bookhub/package.json, bookhub/scripts/check-idempotency.sh (новый), bookhub/README.md, bookhub/apps/library/README.md, docs/architecture.md

## Verification
- pnpm start:infra, stop:infra, reset:infra (пустой том, роли с новыми именами паролей создались), start:native, start:isolate, stop:isolate — выполнены через pnpm.
- check:idempotency проходит на start:native и start:isolate, падает (код 1) без приложения.
- pnpm check:all — код 0; npx nx run-many -t build lint test — 30/30.
- Отступление от плана: нет. Скрипт принимает адрес первым аргументом или BASE_URL (по умолчанию 127.0.0.1:3000).
