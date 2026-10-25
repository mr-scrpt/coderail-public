# Quick Task 14: env bookhub по режимам, infra/, обёртки запуска

**Date:** 2026-10-25
**Branch:** gsd-pi

## What Changed
- `bookhub/docker/postgres/` перенесён в `bookhub/infra/postgres/` (git mv); пути обновлены в compose.yaml, postgres-run.ts, README, docs/architecture.md.
- Env разделён: общий `.env` (пароли), `.env.native`, `.env.isolate`; образцы `.env.example`, `.env.native.example`, `.env.isolate.example` в git (правка корневого `.gitignore`). `DATABASE_URL` собран по ссылке `${LIBRARY_APP_DB_PASSWORD}`.
- Переименовано: `LIBRARY_APP_PASSWORD` → `LIBRARY_APP_DB_PASSWORD`, `LIBRARY_MIGRATOR_PASSWORD` → `LIBRARY_MIGRATOR_DB_PASSWORD` (compose.yaml, 01-roles.sh).
- compose.yaml: у `library` и `library-debug` `env_file: .env.isolate`, зашитые PERSISTENCE/HOST/PORT/DATABASE_URL убраны.
- Цели Nx `infra:start`, `infra:stop`, `start:native` (envFile `.env.native`, зависит от `infra:start` и сборки), `start:isolate` и одноимённые скрипты pnpm в `bookhub/package.json`.
- README рабочего пространства и приложения, docs/architecture.md: новые команды, три файла, единственный вход для native — `pnpm start:native`.

## Deviations (не по плану; по необходимости, требует подтверждения человека)
- `migrate` получил `env_file: .env.isolate` (откуда берёт PERSISTENCE) и перекрывает только `DATABASE_URL` под ролью миграций: иначе в compose остался бы зашитый `PERSISTENCE: postgres`.
- `test:postgres` у `@apps/library` и `@packages/persistence-postgres` и `test:config` у `@apps/library` переведены на `nx:run-commands` с `envFile: .env.native` (команда прежняя, `pnpm run <script>`): `DATABASE_URL` и `MIGRATION_DATABASE_URL` теперь живут в `.env.native`, а не в общем `.env`, и обычная задача `run-script` envFile не поддерживает. В `.env.native` добавлен `MIGRATION_DATABASE_URL` (нужен только обвязке тестов).
- Тестовые подсказки/комментарии «bookhub/.env» → «bookhub/.env.native» (database.ts, app.ts, postgres-run.ts, apps/library/.env.example).
- Локальные `.env` (переименованы пароли, URL убраны), `.env.native`, `.env.isolate` пересозданы на машине разработчика (вне git; копия старого `.env` в /tmp/bookhub.env.bak).

## Files Modified
.gitignore; bookhub/.env.example, .env.native.example, .env.isolate.example; bookhub/compose.yaml; bookhub/package.json; bookhub/README.md; bookhub/infra/postgres/**; bookhub/apps/library/{package.json,README.md,.env.example,test/support/postgres-run.ts,test/e2e/support/app.ts}; bookhub/packages/persistence/postgres/{package.json,test/postgres/support/database.ts}; docs/architecture.md

## Verification
- `npx nx run-many -t build lint test` при запущенном Docker: 30/30 успешно (включая lint:docs, test:postgres, test:config).
- `pnpm infra:start`: postgres healthy, migrate Exited (0).
- `pnpm start:native`: curl 127.0.0.1:3000 → HTTP 200 (PERSISTENCE=postgres).
- `pnpm start:isolate`: curl → HTTP 200; в контейнере HOST=0.0.0.0, PERSISTENCE=postgres; `pnpm infra:stop` останавливает контейнеры.
- Не проверялось: первый запуск на пустом томе с новыми именами паролей (01-roles.sh читает переменные `*_DB_PASSWORD`; тот же compose передаёт их в контейнер).
