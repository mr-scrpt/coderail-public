# Quick Task 12: docs/ самодостаточными — убрать ссылки на боевой проект

**Date:** 2026-10-25
**Branch:** gsd-pi

## What Changed
- wire-contract.md:9 — абзац «Основание» заменён: RFC 9457, образцы GitLab и eshop.
- wire-contract.md:63 — `urn:email-platform:error/` → `urn:bookhub:error/`.
- wire-contract.md §14 — пункт про чужой ADR заменён списком референсов.
- idempotency.md:100, :108, :148 — убраны ссылки на боевой проект и его ADR.

## Не по плану / не выполнено
- Критерий «поиск на `боево` пуст» НЕ выполнен: в wire-contract.md ещё ~20 строк со словами «в боевом», «боевого проекта» (13, 59, 61, 72, 92, 107, 152, 175, 222, 232, 236, 243, 254, 286, 304, 337, 341, 377, 383, 387). План их не перечислял; переписывание меняет смысл сравнений — решение за человеком.

## Files Modified
- docs/wire-contract.md
- docs/idempotency.md

## Verification
- `nx run @apps/library:lint:docs` — зелёный.
- Поиск на `email-platform`, `ADR-`, `D-NN`, `фаз`, `.planning` в двух документах — пуст; `боево` — не пуст (см. выше).
