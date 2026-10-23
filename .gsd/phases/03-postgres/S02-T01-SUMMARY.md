---
id: T01
parent: S02
milestone: M003
key_files:
  - bookhub/README.md
  - bookhub/apps/library/README.md
  - bookhub/apps/library/package.json
  - bookhub/apps/library/test/readme-blocks.ts
  - bookhub/apps/library/test/check-readme-cases.ts
  - bookhub/apps/library/test/readme-cases/kind-missing/README.md
  - bookhub/apps/library/test/readme-cases/kind-missing/expected.txt
  - bookhub/apps/library/test/readme-cases/stale/README.md
  - bookhub/apps/library/test/readme-cases/stale/expected.txt
  - bookhub/apps/library/test/readme-cases/unclosed/README.md
  - bookhub/apps/library/test/readme-cases/unclosed/expected.txt
  - bookhub/apps/library/test/readme-cases/unknown/README.md
  - bookhub/apps/library/test/readme-cases/unknown/expected.txt
  - docs/architecture.md
  - bookhub/nx.json
  - bookhub/pnpm-lock.yaml
  - bookhub/pnpm-workspace.yaml
  - bookhub/packages/core/package.json
  - bookhub/packages/core/tsconfig.json
  - bookhub/packages/core/tsconfig.test.json
  - bookhub/packages/core/vitest.config.mts
  - bookhub/packages/core/test/unit/pipeline.test.ts
  - bookhub/packages/core/test/check-pipeline.ts
  - bookhub/packages/persistence/memory/package.json
  - bookhub/packages/persistence/memory/tsconfig.json
  - bookhub/packages/persistence/memory/tsconfig.test.json
  - bookhub/packages/persistence/memory/vitest.config.mts
  - bookhub/packages/persistence/memory/test/unit/memory-store.test.ts
  - bookhub/packages/persistence/memory/test/unit/memory-transaction.test.ts
  - bookhub/packages/persistence/memory/test/check-machinery.ts
key_decisions:
  - Сборка @swc/core разрешена через allowBuilds: "@swc/core": true (по плану), исключений возраста нет
  - tsconfig.test.json наследует tsconfig.base.json и выключает composite и declaration при noEmit
  - Столбец «Члены» таблиц видов в README приложения убран вместе с блоками kind-members, а не оставлен пустым
  - Оснастка таблицы rows повторена в двух тестах памяти, чтобы не заводить файл вне списка плана
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Генератор блоков README снят; в @project/core и @project/persistence-memory проверки идут на Vitest из test/unit/ (3 и 13 случаев с проверкой типов), задача test каждого пакета — noop-цель Nx с dependsOn test:unit

**Генератор блоков README снят; в @project/core и @project/persistence-memory проверки идут на Vitest из test/unit/ (3 и 13 случаев с проверкой типов), задача test каждого пакета — noop-цель Nx с dependsOn test:unit**

## What Happened

Шаг 0 (D096). Удалены через git rm bookhub/apps/library/test/readme-blocks.ts, check-readme-cases.ts и readme-cases/ (4 примера с expected.txt); из bookhub/apps/library/package.json убраны скрипты readme:generate, check:readme, check:readme:cases, а из цепочки test — шаги check:readme:cases и check:readme. В bookhub/README.md таблица частей заменена одной фразой (части — каталоги с package.json, метки в поле nx, допустимые зависимости — depConstraints в eslint.config.mjs), убраны строка readme:generate в командах, фраза о readme:generate/check:readme и раздел «Итоги проверок», который был целиком из блоков. В bookhub/apps/library/README.md убраны все блоки generated:* вместе с содержимым: итоги passed:* в шагах цепочки test, шаг 5 check:readme (smoke стал пятым), smoke-total, раздел «Блоки README», списки smoke-cases (раздел «Случаи прогона» теперь одной фразой: случаи — имена случаев в smoke.ts), kind-count/kind-file-count, столбец «Члены» в таблицах видов (блоки kind-members), строка kind-tally, outside-count/test-count/src-count (одной фразой), строки о генераторе в списке файлов test/. Абзац о тестах пакетов теперь говорит о задаче test:unit и каталогах test/unit/. В docs/architecture.md (строка 12) ссылка на сгенерированные блоки заменена на вывод самих проверок (npx nx run-many -t test, D096).

Шаг 1. В devDependencies обоих пакетов с точными версиями: vitest 5.0.5, vite 8.3.4, unplugin-swc 2.0.0, @swc/core 1.16.18. minimumReleaseAge ни одну не отклонил, замен нет. pnpm остановил установку на ERR_PNPM_IGNORED_BUILDS для @swc/core; по плану сборка пропущена через allowBuilds: "@swc/core": true в bookhub/pnpm-workspace.yaml (postinstall проверяет нативную привязку). Исключения minimumReleaseAgeExclude не добавлялись.

Шаги 2–3. vitest.config.mts в обоих пакетах — по плану: defineConfig из vitest/config, swc.vite({ module: { type: "es6" } }), один проект unit (extends: true, include test/unit/**/*.test.ts, environment node), typecheck { enabled: true, tsconfig: ./tsconfig.test.json, include test/**/*.test.ts }. Typecheck Vitest 5 работает в этой форме; обходной способ не понадобился. tsconfig.json пакетов: include ["src"], dist/src на месте. tsconfig.test.json: extends базы, noEmit, composite и declaration выключены (иначе composite требует вывода), module preserve, moduleResolution bundler, experimentalDecorators, emitDecoratorMetadata, include src и test. unplugin-swc декораторы @Injectable/@Inject в memory-store.ts и memory-transaction.ts собрал без tsconfigFile, issue #144 здесь не проявился.

Шаг 4. check-pipeline.ts → packages/core/test/unit/pipeline.test.ts: 3 случая с прежними именами в it; каждое условие прежнего check(...) стало отдельным expect. check-machinery.ts → memory-store.test.ts (7 случаев таблицы) и memory-transaction.test.ts (6 случаев транзакции), имена it прежние, ожидания те же. Фактически в check-machinery.ts было 13 случаев (TOTAL_CASES = 13: 7 таблицы + 6 транзакции), а не 16: три случая пайплайна раньше уже ушли в core. «16» в плане — сумма 13 + 3, перенесены все случаи без потерь. Счётчики, строки MACHINERY/PIPELINE n, TOTAL_CASES и process.exitCode не перенесены. Оснастка (Row, ROW_CONSTRAINTS, OPEN_GUARD, row, rowsOf) повторена в обоих файлах памяти, чтобы не заводить файл вне списка плана. Значений bookhub в тестах нет (домены machinery/pipeline). Прежние файлы удалены через git rm.

Шаг 5. В package.json пакетов script test:unit = "vitest run --project unit", поле nx.targets.test = { executor: nx:noop, dependsOn: [test:unit] }; check:pipeline, check:machinery и test убраны. В bookhub/nx.json targetDefaults добавлены явные test:unit, test:architecture, test:memory, у каждой { dependsOn: [^build], cache: false }; запись test не тронута. nx show project core и persistence-memory: test — nx:noop, dependsOn [test:unit], cache false (взят из targetDefaults); test:unit — run-script, dependsOn [^build], cache false. Проверки приложения, кроме шага 0, не тронуты; check-workspace проходит (у test cache false).

Проверка с чистого листа (L005/L006): отслеживаемые и новые файлы скопированы во временный каталог, там pnpm install --frozen-lockfile и nx run-many -t build lint test зелёные.

## Verification

Все команды Verify из плана запущены по одной через gsd_exec и завершились с кодом 0. nx run-many -t build lint test: core — Tests 6 passed (3 случая прогоном + 3 проверкой типов), Type Errors no errors; persistence-memory — 7 + 6 случаев, Tests 26 passed, Type Errors no errors; приложение — IMPORT CASES 12/12, BOUNDARY CASES 6/6, WORKSPACE 5 projects 6 edges, DOC PATH CASES 3/3, DOC PATHS PASSED 416 paths in 7 docs, IMPORTS 115 files, MACHINERY 9/9, SMOKE 125/125. nx show project показывает test:unit и noop-цель test с dependsOn. Прежних бегунов на диске нет, «generated:» в обоих README нет. pnpm install --frozen-lockfile проходит. Проверено вручную временным файлом с ошибкой типа и неверным expect: прогон падает с кодом 1, файл удалён. Сборка на копии дерева зелёная.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test` | 0 | ✅ pass | 3197ms |
| 2 | `cd bookhub && npx nx run core:test:unit` | 0 | ✅ pass | 1078ms |
| 3 | `cd bookhub && npx nx run persistence-memory:test:unit` | 0 | ✅ pass | 1380ms |
| 4 | `test ! -e bookhub/packages/core/test/check-pipeline.ts` | 0 | ✅ pass | 1ms |
| 5 | `test ! -e bookhub/packages/persistence/memory/test/check-machinery.ts` | 0 | ✅ pass | 1ms |
| 6 | `test ! -e bookhub/apps/library/test/readme-blocks.ts` | 0 | ✅ pass | 2ms |
| 7 | `! grep -rq 'generated:' bookhub/README.md bookhub/apps/library/README.md` | 0 | ✅ pass | 24ms |
| 8 | `cd bookhub && pnpm install --frozen-lockfile` | 0 | ✅ pass | 24ms |

## Deviations

В плане сказано «16 случаев» check-machinery. В файле было 13 (TOTAL_CASES = 13: 7 таблицы и 6 транзакции), а 3 случая пайплайна уже лежали в core/check-pipeline. Перенесены все 13 и 3, вместе 16, без потерь. bookhub/package.json из списка файлов не менялся: зависимости по плану ушли в devDependencies пакетов. Других отступлений нет.

## Known Issues

В выводе Vitest есть предупреждение «Testing types with tsc and vue-tsc is an experimental feature» (stderr): typecheck в Vitest 5 экспериментальный, версия закреплена точно. Итог Vitest «Tests N passed» удваивает случаи (прогон + проверка типов, L009). Nx разбирает `nx run core:test:unit` как project:target:configuration, но выполняет задачу test:unit (в журнале видно `nx run @project/core:"test:unit"`). Старые dist/test/*.js в рабочем дереве остались как неотслеживаемый мусор сборки. Они не мешают, а в свежем клоне не появятся.

## Files Created/Modified

- `bookhub/README.md`
- `bookhub/apps/library/README.md`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/test/readme-blocks.ts`
- `bookhub/apps/library/test/check-readme-cases.ts`
- `bookhub/apps/library/test/readme-cases/kind-missing/README.md`
- `bookhub/apps/library/test/readme-cases/kind-missing/expected.txt`
- `bookhub/apps/library/test/readme-cases/stale/README.md`
- `bookhub/apps/library/test/readme-cases/stale/expected.txt`
- `bookhub/apps/library/test/readme-cases/unclosed/README.md`
- `bookhub/apps/library/test/readme-cases/unclosed/expected.txt`
- `bookhub/apps/library/test/readme-cases/unknown/README.md`
- `bookhub/apps/library/test/readme-cases/unknown/expected.txt`
- `docs/architecture.md`
- `bookhub/nx.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/pnpm-workspace.yaml`
- `bookhub/packages/core/package.json`
- `bookhub/packages/core/tsconfig.json`
- `bookhub/packages/core/tsconfig.test.json`
- `bookhub/packages/core/vitest.config.mts`
- `bookhub/packages/core/test/unit/pipeline.test.ts`
- `bookhub/packages/core/test/check-pipeline.ts`
- `bookhub/packages/persistence/memory/package.json`
- `bookhub/packages/persistence/memory/tsconfig.json`
- `bookhub/packages/persistence/memory/tsconfig.test.json`
- `bookhub/packages/persistence/memory/vitest.config.mts`
- `bookhub/packages/persistence/memory/test/unit/memory-store.test.ts`
- `bookhub/packages/persistence/memory/test/unit/memory-transaction.test.ts`
- `bookhub/packages/persistence/memory/test/check-machinery.ts`
<!-- gsd:state-version=352:1 -->
