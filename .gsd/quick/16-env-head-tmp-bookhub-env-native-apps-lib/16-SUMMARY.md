# Quick Task 16: явное падение без нужного .env-файла

**Date:** 2026-10-25
**Branch:** gsd-pi

## Причина
`nx:run-commands` в Nx 24 при отсутствии файла из `envFile` ловит `ENOENT`, печатает его и завершает задачу с кодом 0 (не пайп и не обёртка).

## What Changed
- Скрипт `bookhub/scripts/check-env.sh native|isolate`: проверяет `.env` и `.env.<режим>`, без файла печатает «создайте bookhub/<файл> из bookhub/<файл>.example» и выходит с 1.
- Цели Nx `check:env:native`, `check:env:isolate` и обёртки pnpm в корневом `package.json`.
- От них зависят: `start:native`, `start:isolate`, `check:all` (оба), `@apps/library:test:postgres`, `@apps/library:test:config`, `@packages/persistence-postgres:test:postgres`.
- README и `docs/architecture.md` §7 описывают причину и проверку.

## Files Modified
bookhub/scripts/check-env.sh (новый), bookhub/package.json, bookhub/apps/library/package.json, bookhub/packages/persistence/postgres/package.json, bookhub/README.md, docs/architecture.md

## Verification
- Чистая копия HEAD в /tmp со своим pnpm install, без env-файлов: до правки test:postgres выходит с кодом 0; после правки test:postgres, test:config (library), test:postgres (persistence-postgres), start:native, start:isolate, check:all падают (код ≠ 0, Nx отдаёт 130 зависимой цели), текст виден с `--output-style=static` и в логе упавшей задачи.
- `npx nx run-many -t build lint test` с файлами и поднятой базой: 31 из 31, код 0. lint:docs и test:architecture зелёные.
- Отклонений от плана нет. Использованы `.env`-проверка сверх `.env.<режим>` (пароли нужны обоим режимам).
- Замечание: при запуске цель-потребитель сама сообщает только «✖ check:env:…»; текст ошибки в логе этой задачи (или со `--output-style=static`).
- Контейнеры были остановлены до задачи; для общего прогона запущен `pnpm start:infra`.
