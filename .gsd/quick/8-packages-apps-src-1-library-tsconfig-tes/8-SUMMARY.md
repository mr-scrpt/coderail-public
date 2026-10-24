# Quick Task: Алиасы двух видов — @packages/<имя> и @apps/<приложение>/<путь внутри src>

**Date:** 2026-10-23
**Branch:** gsd-pi
**Commit:** 0a6a621

## What Changed
- Алиас `@library` убран; импорты `src` в `test/` теперь `@apps/library/...`.
- `bookhub/tsconfig.base.json`: один источник `paths` — `"@apps/library/*": ["./apps/library/src/*"]`. Общее правило `@apps/*/*` TypeScript не принимает (TS5061: в шаблоне одна `*`), поэтому на приложение одна строка; причина записана в `docs/architecture.md`.
- `apps/library/tsconfig.json` стал конфигом редактора (бывший `tsconfig.test.json`: `src` и `test`, `noEmit`); сборка — `tsconfig.build.json` (только `src`, `references`), скрипт `build: tsc -b tsconfig.build.json`. `tsconfig.test.json` удалён.
- `vitest.config.mts`: `resolve.tsconfigPaths: true` вместо второго списка алиасов; typecheck читает `tsconfig.json`.
- ESLint: список `APPS`; на каждое приложение блок `app-entry` (чужое `@apps/*` запрещено, своё разрешено, запрет глубокого импорта пакета повторён); `allow` у `@nx/enforce-module-boundaries` для `@apps/<приложение>/**` (иначе правило принимало алиас за круговой самоимпорт). Образец нарушения `cases/layers/app-entry`.
- `test-imports.test.ts`: падает на `../` из `test/` в `src` и на любой указатель, которого нет среди пакетов `package.json` приложения и модулей Node (`@library/…`, `#src/…`, чужое `@apps/…`); детектор проверен на образцах.
- `docs/architecture.md`: абзац «Имена и алиасы» переписан, в таблицу правил добавлена строка `app-entry`.

## Files Modified
- bookhub/tsconfig.base.json, bookhub/eslint.config.mjs
- bookhub/apps/library/{package.json, tsconfig.json, tsconfig.build.json, vitest.config.mts}
- bookhub/apps/library/test/** (импорты, layers.test.ts, test-imports.test.ts, cases/layers/app-entry)
- docs/architecture.md

## Verification
- `tsc -p tsconfig.json --noEmit` в приложении: код 0 (рабочее дерево и чистая копия).
- `npx nx run-many -t build lint test --skip-nx-cache`: 19 из 19 задач, код 0, в том числе `workspace.test.ts` (границы Nx видны) и `layers.test.ts` с `app-entry`.
- `git archive HEAD` в новом каталоге со своим `pnpm install --frozen-lockfile`: build, lint, test — 19 из 19, `tsc -p tsconfig.json --noEmit` — код 0.
- Имя пакета `@apps/library` и `exports` не менялись; указатель без пути идёт в пакет, с путём — в `src`, конфликта нет ни в tsc, ни в Nx.

## Deviations
- Вместо одного правила `@apps/*/*` — строка на приложение (ограничение TypeScript, см. выше).
- В коммит не включён рантайм-вывод `bookhub/apps/library/.vitest/`.
