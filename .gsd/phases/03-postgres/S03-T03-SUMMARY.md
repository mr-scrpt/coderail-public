---
id: T03
parent: S03
milestone: M003
key_files:
  - bookhub/apps/library/test/config/main.test.ts
  - bookhub/apps/library/vitest.config.mts
  - bookhub/apps/library/package.json
  - bookhub/nx.json
key_decisions:
  - Таймаут положительного теста задан явно как 2 × START_TIMEOUT_MS: стандартных 5 с vitest не хватает на запуск процесса плюс опрос до 10 с
  - Свободный порт берётся на 127.0.0.1 — тот же host, что SERVER.host в main.ts
  - Сужение типа ошибки — `if (parsed.success) return` после `expect(...).toBe(false)`, без non-null assertion, как в unit-тесте T02
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: Уровень config запускает собранный dist/src/main.js: отказ настройки — код 1 и в stderr ровно текст formatEnvError, а PERSISTENCE=memory поднимает приложение (404 на /nope) и гасит его по SIGTERM с кодом 0; задача Nx test:config зависит от build и входит в test

**Уровень config запускает собранный dist/src/main.js: отказ настройки — код 1 и в stderr ровно текст formatEnvError, а PERSISTENCE=memory поднимает приложение (404 на /nope) и гасит его по SIGTERM с кодом 0; задача Nx test:config зависит от build и входит в test**

## What Happened

Сделано по плану T03, четыре файла.

1. `bookhub/apps/library/vitest.config.mts` — проект `config` той же формы, что unit/contract (name, include, typecheck.include, environment: "node"), без `env`; стоит перед architecture.
2. `bookhub/apps/library/package.json` — скрипт `"test:config": "vitest run --project config"`, в `nx.targets.test.dependsOn` добавлен `"test:config"`.
3. `bookhub/nx.json` — targetDefaults `"test:config": { "dependsOn": ["build"], "cache": false }` (собственная сборка приложения, build тянет ^build).
4. `bookhub/apps/library/test/config/main.test.ts` — путь `fileURLToPath(new URL("../../dist/src/main.js", import.meta.url))`, cwd — корень приложения, дочернему процессу передаётся только `{ PATH, ...переменные случая }`. Отказы — таблицей `it.each` («missing persistence» `{PORT:"3000"}`, «invalid port» `{PORT:"abc", PERSISTENCE:"memory"}`): `spawnSync` с timeout 10 с, ожидается status 1, stdout "", stderr === `formatEnvError(...)+"\n"`, нет кадров стека `/^\s+at .+:\d+:\d+\)?$/m` и нет `Error:`. Сужение типа ошибки — `expect(parsed.success).toBe(false); if (parsed.success) return;`, без non-null assertion (как в unit-тесте T02). Положительный случай: свободный порт через `node:net` listen(0) на 127.0.0.1 (тот же host, что SERVER.host), `spawn` с PERSISTENCE=memory, опрос `fetch` на `/nope` каждые 100 мс не дольше 10 с → 404, затем SIGTERM и ожидание `exit` с кодом 0. `afterEach` убивает процесс SIGKILL, если он ещё жив. Таймаут положительного теста — 2 × 10 с (по умолчанию в vitest 5 с, чего мало на запуск плюс опрос). Импорты — `node:*` и алиас `@apps/library/bootstrap/config/env.schema-config`.

Проверки: test:config отдельно зелёный (3 случая + typecheck). Общая `npx nx run-many -t build lint test` зелёная по всем пяти проектам, в логе есть `nx run @apps/library:"test:config"` внутри `test`; test:memory дал те же 125 сквозных случаев (app 1 + book 63 + loan 61), всего 240 вместе с contract. Lint по новому файлу прошёл. Документы (architecture.md §1 «Раскладка проверок», README) уровень config пока не упоминают: в файлах задачи их нет, по плану я их не трогал.

## Verification

test:config отдельно и в составе test; общая build/lint/test по 5 проектам; grep-проверки плана; число сквозных случаев test:memory = 125

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t test:config -p @apps/library 2>&1 | tail -25` | 0 | pass | 2455ms |
| 2 | `cd bookhub && npx nx run-many -t test:config -p @apps/library --output-style=static 2>&1 | grep -E "✓|✗|×|Test Files|Tests |FAIL|config" | tail -20` | 0 | pass | 1863ms |
| 3 | `cd bookhub && npx nx run-many -t build lint test --output-style=static > /tmp/t03-all.log 2>&1; code=$?; grep -E "Tests |Test Files|FAIL|Failed tasks|Successfully ran|error" /tmp/t03-all.log | sed 's/\x1b\[[0-9;]*m//g' | tail -30; exit $code` | 0 | pass | 5465ms |
| 4 | `grep -q '"test:config"' bookhub/apps/library/package.json` | 0 | pass | 2ms |
| 5 | `grep -q '"test:config"' bookhub/nx.json` | 0 | pass | 2ms |
| 6 | `grep -q 'name: "config"' bookhub/apps/library/vitest.config.mts` | 0 | pass | 2ms |

## Deviations

None.

## Known Issues

None.

## Files Created/Modified

- `bookhub/apps/library/test/config/main.test.ts`
- `bookhub/apps/library/vitest.config.mts`
- `bookhub/apps/library/package.json`
- `bookhub/nx.json`
<!-- gsd:state-version=594:1 -->
