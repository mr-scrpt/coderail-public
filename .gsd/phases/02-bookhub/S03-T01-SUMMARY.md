---
id: T01
parent: S03
milestone: M002
key_files:
  - bookhub/package.json
  - bookhub/pnpm-lock.yaml
  - bookhub/pnpm-workspace.yaml
  - bookhub/nx.json
  - bookhub/eslint.config.mjs
  - bookhub/.gitignore
  - bookhub/.nxignore
  - bookhub/apps/library/package.json
  - bookhub/packages/core/package.json
  - bookhub/packages/transport/http/package.json
  - bookhub/packages/persistence/memory/package.json
key_decisions:
  - Отказ сборочного скрипта nx записан явно: allowBuilds { nx: false } в pnpm-workspace.yaml (pnpm 12 иначе валит install с ERR_PNPM_IGNORED_BUILDS)
  - Пустой onlyDependOnLibsWithTags для scope:core оставлен: правило отклоняет любую цель с метками (emptyOnlyTagsConstraintViolation)
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Nx 24.0.0 и ESLint 10.13.0 поставлены поверх pnpm в bookhub: nx.json (без Cloud, daemon, аналитики), eslint.config.mjs только с @nx/enforce-module-boundaries, метки частей в поле nx, задачи lint/test в scripts; run-many build lint test зелёный, повторный запуск берёт build/lint из кэша

**Nx 24.0.0 и ESLint 10.13.0 поставлены поверх pnpm в bookhub: nx.json (без Cloud, daemon, аналитики), eslint.config.mjs только с @nx/enforce-module-boundaries, метки частей в поле nx, задачи lint/test в scripts; run-many build lint test зелёный, повторный запуск берёт build/lint из кэша**

## What Happened

Корень bookhub/package.json получил devDependencies точными версиями: nx 24.0.0, @nx/eslint-plugin 24.0.0, eslint 10.13.0, @typescript-eslint/parser 8.72.0, typescript 5.9.3; scripts в корне нет (D084). Установка через `pnpm --dir bookhub add -D -w`.

При установке pnpm 12.14.0 сделал две вещи сам, в обоих случаях правя bookhub/pnpm-workspace.yaml (файла нет в списке Files плана): (1) дописал minimumReleaseAgeExclude для nx@24.0.0 и @nx/*@24.0.0 — эти версии моложе порога minimumReleaseAge, который pnpm задаёт по умолчанию, и без исключения закреплённые планом версии не ставятся; после `approve-builds` список свернулся до `nx@24.0.0`; (2) завершился с ERR_PNPM_IGNORED_BUILDS: pnpm 12 строг к неразобранным сборочным скриптам, и даже `install --frozen-lockfile` падал. План требует postinstall nx не разрешать, поэтому отказ записан явно: `pnpm approve-builds '!nx'` → `allowBuilds: { nx: false }`. После этого frozen install проходит. Nx без postinstall работает: show projects, graph, run-many.

Части (apps/library, packages/core, packages/transport/http, packages/persistence/memory): devDependency eslint 10.13.0, script "lint": "eslint .", поле "nx" с метками: type:app + projectType application у library; scope:core, scope:transport, scope:persistence у остальных. test: у library "pnpm run check:imports:cases && pnpm run smoke", у persistence-memory "pnpm run check:machinery"; у core и transport-http test нет. build/smoke/check:* не тронуты.

bookhub/nx.json — по плану, ключи neverConnectToCloud/useDaemonProcess/analytics/namedInputs/targetDefaults сверены со схемой node_modules/nx/schemas/nx-schema.json; nxCloudId и токена нет. bookhub/eslint.config.mjs — flat config: глобальные ignores (dist, node_modules, test/import-cases, test/boundary-cases) и один объект для **/*.ts с парсером @typescript-eslint/parser, плагином @nx и единственным правилом enforce-module-boundaries с depConstraints из плана; рекомендованные наборы не подключены. Пустой onlyDependOnLibsWithTags у scope:core правило понимает как «ничего из проекта»: в enforce-module-boundaries.js ветка emptyOnlyTagsConstraintViolation отклоняет любую цель с метками. Запасной вариант с notDependOnLibsWithTags не понадобился. bookhub/.gitignore: .nx/ (git check-ignore подтверждает); bookhub/.nxignore: оба каталога намеренных нарушителей.

Граф (nx graph --file): library → core, persistence-memory, transport-http; transport-http → core; persistence-memory → core; у core связей нет. Nx сам добавляет частным пакетам метку npm:private, на правило она не влияет.

## Verification

frozen install зелёный; `nx show projects` даёт ровно 4 проекта; первый run-many build lint test — 10/10 задач успешны; второй (--output-style=static) — Cache 8/10: build из local cache, lint «existing outputs match the cache», test обеих частей выполнен заново (check-machinery 16/16, import cases 12/12, imports 114 files, machinery 9/9, smoke прошёл). Ручная проба 1: импорт @bookhub/transport-http в packages/core/src/index.ts → `nx run @bookhub/core:lint` exit 1, packages/core/src/index.ts 13:1, «Circular dependency between @bookhub/core and @bookhub/transport-http» @nx/enforce-module-boundaries. Ручная проба 2: тот же импорт в packages/persistence/memory/src/index.ts → exit 1, 7:1 «A project tagged with "scope:persistence" can only depend on libs tagged with "scope:core"» @nx/enforce-module-boundaries. Обе правки откачены, git diff по bookhub/**/src пуст (0 строк).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir bookhub install --frozen-lockfile` | 0 | ✅ pass | 23ms |
| 2 | `pnpm --dir bookhub exec nx run-many -t build lint test` | 0 | ✅ pass | 1994ms |
| 3 | `pnpm --dir bookhub exec nx run-many -t build lint test --output-style=static` | 0 | ✅ pass | 979ms |

## Deviations

bookhub/pnpm-workspace.yaml изменён, хотя его нет в списке Files плана. pnpm 12 при установке сам дописал minimumReleaseAgeExclude: nx@24.0.0 — без исключения закреплённые планом версии не проходят порог minimumReleaseAge по умолчанию. Отказ nx в сборочном скрипте записан явно: allowBuilds: { nx: false } через `pnpm approve-builds '!nx'`, иначе install --frozen-lockfile падает с ERR_PNPM_IGNORED_BUILDS. Это исполнение указания плана «postinstall nx не разрешать» средствами pnpm 12, а не новое решение; прямого слова человека на правку этого файла нет. Человеку стоит подтвердить, что исключение из minimumReleaseAge для nx@24.0.0 приемлемо, или поменять версию nx. Ручная проба на core упирается в проверку цикла раньше проверки меток: любая часть зависит от core, поэтому импорт из core всегда даёт цикл. Проверка меток отдельно доказана пробой persistence-memory → transport-http.

## Known Issues

Исключение minimumReleaseAgeExclude для nx@24.0.0 ослабляет политику pnpm по возрасту релиза для этого пакета. Для core намеренный импорт любой части всегда сначала даёт сообщение о цикле, а не о метке; постоянные примеры нарушений (D089, T02/T03) должны это учитывать.

## Files Created/Modified

- `bookhub/package.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/pnpm-workspace.yaml`
- `bookhub/nx.json`
- `bookhub/eslint.config.mjs`
- `bookhub/.gitignore`
- `bookhub/.nxignore`
- `bookhub/apps/library/package.json`
- `bookhub/packages/core/package.json`
- `bookhub/packages/transport/http/package.json`
- `bookhub/packages/persistence/memory/package.json`
<!-- gsd:state-version=221:1 -->
