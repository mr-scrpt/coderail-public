# Quick Task: Переименовать типы и параметры разобранного конфига

**Date:** 2026-10-29
**Branch:** gsd-pi

## What Changed
- Env → AppConfig, PersistenceEnv → PersistenceConfig; параметры env после разбора → config (AppConfigModule, AppModule, persistenceModule, PERSISTENCE_MODULES, main.ts, тестовые обвязки).
- В тестовой обвязке e2e RunEnvVariants/runEnvOf/readEnv → RunConfigVariants/runConfigOf/readConfig.
- docs/architecture.md §7: одна фраза с причиной, AppModule.register(config); README приложения обновлён.

## Files Modified
- bookhub/apps/library/src/app.module.ts, main.ts, bootstrap/config/app.config-module.ts, bootstrap/config/env.config-schema.ts
- bookhub/apps/library/test/e2e/support/app.ts, test/contract/support/persistence-variant.ts
- bookhub/apps/library/README.md, docs/architecture.md

## Verification
- npx nx run-many -t build lint test: 37 из 37.
