---
id: T03
parent: S03
milestone: M002
key_files:
  - bookhub/apps/library/test/check-workspace.ts
  - bookhub/apps/library/package.json
key_decisions:
  - Метки узлов сравниваются без меток с префиксом npm:, как и связи: Nx 24 сам добавляет каждому проекту метку npm:private, её нет в package.json частей
  - Бинарник nx берётся через require.resolve("nx/bin/nx.js"): в nx 24 файл лежит в dist/bin/nx.js, а путь nx/bin/nx.js отображается на него через exports, поэтому прямой путь node_modules/nx/bin/nx.js не существует
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: Проверка check:workspace доказывает граф Nx (4 проекта, 5 связей между @bookhub/*), метки, cache задач и отключённые Cloud, daemon и аналитику; встроена в test приложения library, итоговый run-many build lint test зелёный, на втором прогоне build и lint берутся из кэша

**Проверка check:workspace доказывает граф Nx (4 проекта, 5 связей между @bookhub/*), метки, cache задач и отключённые Cloud, daemon и аналитику; встроена в test приложения library, итоговый run-many build lint test зелёный, на втором прогоне build и lint берутся из кэша**

## What Happened

Создан бегун bookhub/apps/library/test/check-workspace.ts в стиле check-import-cases.ts. Он запускает `node <require.resolve("nx/bin/nx.js")> graph --file=<tmp>/graph.json` с cwd в корне bookhub (корень — path.resolve(__dirname, "../../../..")) во временном каталоге из fs.mkdtempSync(os.tmpdir()); каталог удаляется в finally. При ненулевом коде nx бегун печатает status и stderr строкой WORKSPACE FAILED. Из graph.nodes и graph.dependencies он берёт только связи между узлами проектов (без npm:) и сравнивает их с точным набором: library → core, transport-http, persistence-memory; transport-http → core; persistence-memory → core; core → ничего. Лишняя и недостающая связь — отдельные отказы. Проверяется, что проектов ровно четыре. Метки сравниваются точным набором без меток с префиксом npm: — Nx 24 сам добавляет каждому узлу метку npm:private. Для targets: build.cache и lint.cache true у всех четырёх проектов, test.cache false у library и persistence-memory, test отсутствует у core и transport-http. В nx.json: neverConnectToCloud true, useDaemonProcess false, analytics false, ключей nxCloudId и nxCloudAccessToken нет. Каждый отказ печатается строкой WORKSPACE FAILED <что>, при отказе process.exitCode = 1; иначе печатается WORKSPACE PASSED 4 projects 5 edges.

В apps/library/package.json добавлен script check:workspace; test теперь `pnpm run check:imports:cases && pnpm run check:boundaries:cases && pnpm run check:workspace && pnpm run smoke`. Вложенный nx graph внутри задачи nx test не зависает и не упирается в блокировку (daemon выключен): test library проходит за ~1,4 с.

Негативные пробы (временно, всё возвращено):
- метка core заменена на scope:corex → `WORKSPACE FAILED tags @bookhub/core expected=scope:core got=scope:corex`, код 1;
- analytics в nx.json заменён на true → `WORKSPACE FAILED nx.json analytics expected=false got=true`, код 1;
- во временной копии собранной проверки из ожидаемого набора убрана связь library → transport-http → `WORKSPACE FAILED extra edge @bookhub/library -> @bookhub/transport-http`, код 1; копия удалена.

Итоговый прогон: install --frozen-lockfile прошёл. Первый `nx run-many -t build lint test` зелёный: library:build и library:lint выполнены заново, потому что изменились файлы library. Второй прогон с --output-style=static: build у всех четырёх — [local cache], lint у всех четырёх — [existing outputs match the cache, left as is], оба test выполнены; итог «Cache: 8/10 hit (80%)», «Successfully ran targets build, lint, test for 4 projects». Строки бегунов во втором прогоне: MACHINERY PASSED 16/16 (persistence-memory:test); в library:test — IMPORT CASES PASSED 12/12, BOUNDARY CASES PASSED 5/5, WORKSPACE PASSED 4 projects 5 edges, IMPORTS PASSED 114 files, MACHINERY PASSED 9/9, SMOKE PASSED 125/125. Отдельно: check:boundaries:cases — BOUNDARY CASES PASSED 5/5, check:workspace — WORKSPACE PASSED 4 projects 5 edges. git diff по src всех четырёх частей пуст.

## Verification

install --frozen-lockfile; run-many build lint test дважды (второй раз build и lint из кэша, test выполнен); check:workspace → WORKSPACE PASSED 4 projects 5 edges; check:boundaries:cases → 5/5; git diff по src частей пуст; три негативные пробы дали WORKSPACE FAILED и код 1.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir bookhub install --frozen-lockfile` | 0 | ✅ pass | 24ms |
| 2 | `pnpm --dir bookhub exec nx run-many -t build lint test` | 0 | ✅ pass | 1785ms |
| 3 | `pnpm --dir bookhub exec nx run-many -t build lint test --output-style=static` | 0 | ✅ pass | 1600ms |
| 4 | `pnpm --dir bookhub --filter @bookhub/library run check:workspace` | 0 | ✅ pass | 417ms |
| 5 | `pnpm --dir bookhub --filter @bookhub/library run check:boundaries:cases` | 0 | ✅ pass | 350ms |
| 6 | `git diff --exit-code --stat -- bookhub/apps/library/src bookhub/packages/core/src bookhub/packages/transport/http/src bookhub/packages/persistence/memory/src` | 0 | ✅ pass | 3ms |

## Deviations

Второй прогон run-many запущен с --output-style=static, чтобы увидеть вывод бегунов и отметки кэша (по умолчанию Nx скрывает вывод успешных задач); набор задач тот же. Негатив по ожидаемому набору связей сделан на временной копии собранной проверки в dist/test (удалена), чтобы не менять исходник и кэш сборки.

## Known Issues

None.

## Files Created/Modified

- `bookhub/apps/library/test/check-workspace.ts`
- `bookhub/apps/library/package.json`
<!-- gsd:state-version=241:1 -->
