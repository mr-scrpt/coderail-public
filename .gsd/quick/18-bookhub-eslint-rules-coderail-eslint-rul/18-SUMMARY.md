# Quick Task: Перенести bookhub/eslint-rules в coderail/eslint-rules и поправить все ссылки

**Date:** 2026-10-29
**Branch:** gsd-pi

## What Changed
- Папка правил перенесена из bookhub/eslint-rules в coderail/eslint-rules (git mv).
- Импорт в bookhub/eslint.config.mjs, ссылки в CLAUDE.md и docs/architecture.md обновлены.
- Цель lint в bookhub/package.json: ESLint не берёт файлы вне базового пути, поэтому папка правил линтуется вторым вызовом из coderail с конфигом bookhub.
- Ключ кэша в bookhub/nx.json: {workspaceRoot} не выходит за bookhub, поэтому вместо него runtime-вход `cat ../coderail/eslint-rules/no-comments.mjs`. Новый файл правил в папке в ключ не попадёт, его нужно будет добавить.
- Тест архитектуры (support/eslint.ts) на папку не ссылался, правок не потребовал.

## Files Modified
- coderail/eslint-rules/no-comments.mjs (перенос)
- bookhub/eslint.config.mjs, bookhub/package.json, bookhub/nx.json
- docs/architecture.md, CLAUDE.md

## Verification
- npx nx run-many -t lint: 10 из 10 зелёные.
- Временный файл с комментарием в coderail/eslint-rules валил lint (правило ловит на новом месте); файл удалён.
- Правка правила (не пробел) даёт промах кэша lint, возврат правки — попадание.
- npx nx run-many -t test:architecture -p @apps/library: 8 из 8 зелёные.
