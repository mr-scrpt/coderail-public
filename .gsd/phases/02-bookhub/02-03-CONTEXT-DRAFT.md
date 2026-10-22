---
id: S03
milestone: M002
status: draft
---

# S03: Nx и границы пакетов — Context (черновик)

## Решения человека (обсуждение 2026-10-22)

1. ESLint в этом шаге проверяет только границы между пакетами (`@nx/enforce-module-boundaries`). Стандартные правила качества кода не включаются — отдельной работой позже; код приложения и пакетов в шаге не меняется.
2. Одна команда проверки всего — `nx run-many -t build lint test`. У каждой части задача `test` = все проверки этой части: library — check-imports, check-import-cases, check-machinery (9), smoke; persistence-memory — check-machinery (16); у core и transport-http задачи test пока нет. Заменяет `build lint smoke` из роадмапа. Короткой команды в корневом package.json нет (D084).
3. Локальная память Nx: build и lint запоминаются; test всегда выполняется по-настоящему (не кэшируется). Nx Cloud отключён (решение милстоуна).
4. Постоянные примеры нарушений границ (форма D086: каталог на правило + expected.txt + бегун) — на каждый запрет между нынешними частями, пять: core→transport-http, core→persistence-memory, persistence-memory→transport-http, transport-http→persistence-memory, пакет→@bookhub/library. Правила для будущих меток (messaging-*, contracts, app→app) записываются в настройку сейчас, без примеров; примеры — с первым пакетом каждого вида.
<!-- gsd:state-version=206:1 -->
