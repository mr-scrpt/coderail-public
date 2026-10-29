# Quick Task: Переименовать виды файлов конфигурации (семейство первым словом)

**Date:** 2026-10-29
**Branch:** gsd-pi

## What Changed
- Перед задачей по слову человека («Коммить») закоммичена чужая работа над @packages/bootstrap (a21fb5c): без неё HEAD был несогласован.
- git mv: env.schema-config.ts → env.config-schema.ts, app-config.module-config.ts → app.config-module.ts, app-config.constant-token.ts → server.config-token.ts.
- Импорты в src, test и README приложения поправлены; в docs/architecture.md таблица видов (три вида переименованы, добавлен *.config-token.ts) и одна фраза с причиной.
- Не по плану: тест env.schema-config.test.ts и папка эталонов __snapshots__/env.schema-config не переименованы, потому что в задаче этого нет; решение за человеком.

## Files Modified
- bookhub/apps/library/src/bootstrap/config/{env.config-schema,app.config-module,server.config-token}.ts
- bookhub/apps/library/src/{app.module,main,migrate}.ts, modules/{book,loan}/*.module.ts
- bookhub/apps/library/test/{config/main.test.ts,contract/support/persistence-variant.ts,e2e/support/app.ts,unit/bootstrap/config/env.schema-config.test.ts}
- bookhub/apps/library/README.md, docs/architecture.md

## Verification
- npx nx run-many -t build lint test: 37 из 37 (Postgres поднят через docker compose --profile native up -d).
- Поиск старых имён по репозиторию без .gsd: остались только имя тестового файла и путь его эталонов.
- Приёмка на дереве HEAD (git archive + pnpm install) не проводилась.
