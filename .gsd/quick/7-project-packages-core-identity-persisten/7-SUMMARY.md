# Quick Task 7: @project/* → @packages/*, @apps/library, алиас @library/*

**Date:** 2026-10-23
**Branch:** gsd-pi
**Commit:** 1c78b11

## What Changed
- Четыре пакета: `@project/*` → `@packages/*` (core, identity, persistence-memory, transport-http) в package.json, импортах, документах, eslint.config.mjs и pnpm-lock.yaml.
- Приложение: `@project/library` → `@apps/library` (по слову человека: «приложения под @apps/library и @apps/notification»; выбор имени отдан исполнителю). Правило `project-package` в ESLint теперь запрещает слоям и `@packages/*`, и `@apps/*`.
- Алиас `@library/*` → `src/*`: `paths` в `tsconfig.test.json`, `resolve.alias` в `vitest.config.mts`. 53 глубоких импорта в `test/` заменены.
- Новый архитектурный тест `test/architecture/test-imports.test.ts`: падает на `../`, ведущем из `test/` в `src/`, с проверкой детектора на образце нарушения.
- Решение записано в `docs/architecture.md`, раздел «Раскладка проверок», абзац «Имена и алиасы».

## Отступления от плана
- `paths` в tsconfig приложения (`tsconfig.json`) не добавлен: `src/` алиас не использует, а tsconfig приложения собирает только `src`. По решению исполнителя, лишнего механизма не вводил.
- Установка: `pnpm install --offline` падала (нет метаданных в кэше); выполнена обычная `pnpm install --frozen-lockfile` без смены политики и lock-файла по смыслу. Запускал без явного ответа человека на вопрос о способе, опираясь на «делай как лучше и чище».
- `.gsd/` не менялся (рендерится из БД): старые записи с `@project/` остались как история.

## Files Modified
bookhub/ (package.json частей, eslint.config.mjs, pnpm-lock.yaml, README, src и test приложения, tsconfig.test.json, vitest.config.mts, новый test-imports.test.ts), docs/architecture.md, docs/wire-contract.md, docs/idempotency.md, .claude/skills/symmetry/.

## Verification
- Рабочее дерево: `pnpm nx run-many -t build lint test --skip-nx-cache` — код 0 (unit 87, memory 240, architecture 36 с новым тестом).
- Чистая копия `git archive HEAD` со своей установкой — тот же прогон, код 0; `@nx/enforce-module-boundaries` по-прежнему видит границы (случаи workspace.test.ts проходят с `@apps/library`).
- `lint:docs` зелёный.
