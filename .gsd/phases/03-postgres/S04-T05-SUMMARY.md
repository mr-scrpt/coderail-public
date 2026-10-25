---
id: T05
parent: S04
milestone: M003
key_files:
  - bookhub/apps/library/test/e2e/support/app.ts
  - bookhub/apps/library/package.json
  - bookhub/nx.json
key_decisions:
  - Применение миграций в поддержке e2e вынесено в одну функцию migrateAndInit, общую для startApp и startAppWith: последовательность apply → init записана один раз, а не дважды
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T05: Задача test:pglite (PERSISTENCE=pglite PGLITE_DATA_DIR=memory://, contract+e2e) в той же форме, что test:memory; поддержка e2e доводит базу договором MIGRATIONS до app.init(); smoke на pglite даёт те же 125 рантайм-случаев (book 63, loan 61, app 1) и 9 contract-случаев, что на memory, без единой правки адаптеров

**Задача test:pglite (PERSISTENCE=pglite PGLITE_DATA_DIR=memory://, contract+e2e) в той же форме, что test:memory; поддержка e2e доводит базу договором MIGRATIONS до app.init(); smoke на pglite даёт те же 125 рантайм-случаев (book 63, loan 61, app 1) и 9 contract-случаев, что на memory, без единой правки адаптеров**

## What Happened

1. bookhub/apps/library/test/e2e/support/app.ts: добавлена функция migrateAndInit(app) — `await app.get<Migrations>(MIGRATIONS).apply()` (MIGRATIONS/Migrations из @packages/core), затем `app.init()`. Её вызывают обе точки входа: startApp (createApp → apply → init) и startAppWith (compile → createNestApplication → apply → init). Комментарий: та же последовательность, что в CI — сначала db:migrate тем же договором, потом запуск; на memory apply ничего не делает, на pglite с memory:// база каждый раз новая. Комментарий о происхождении настройки обновлён: PERSISTENCE и PGLITE_DATA_DIR задают скрипты test:memory и test:pglite.
2. bookhub/apps/library/package.json: скрипт `"test:pglite": "PERSISTENCE=pglite PGLITE_DATA_DIR=memory:// vitest run --project contract --project e2e"` в той же форме, что test:memory; в nx.targets.test.dependsOn добавлен test:pglite в заданном порядке (test:unit, test:architecture, test:memory, test:pglite, test:config). bookhub/nx.json targetDefaults: `"test:pglite": { "dependsOn": ["^build"], "cache": false }` — та же строка, что у test:memory.
3. Прогон: обе задачи зелёные, по 240 записей Vitest (с учётом задвоения из-за typecheck, MEM107). Сверка по JSON-отчёту Vitest на memory и на pglite (vitest --reporter=json, затем сравнение списков (файл, полное имя, статус)): списки совпадают целиком (same set: True). Рантайм-случаи (с измеренной длительностью): e2e book 63, loan 61, app 1 = 125; contract: book-event 1, book 2, loan-event 1, loan 5 = 9 — одинаково на обоих хранилищах, все passed. Расхождений между memory и pglite нет, адаптеры pglite-*.queries.ts не правились.
4. test:memory после правки поддержки e2e не изменился ни в одном ответе: тот же набор имён и статусов, 240/240 passed.
Помимо этого прогнаны lint и полный test приложения (unit, architecture, memory, pglite, config) — зелёные. Строка ERROR «e2e storage failure marker» в выводе — штатный случай smoke с подменённым провайдером, который проверяет ответ 500 на сбой хранилища; он проходит на обоих хранилищах.

## Verification

`npx nx run-many -t test:memory test:pglite -p @apps/library --skip-nx-cache` — exit 0; `nx show project @apps/library` — в test.dependsOn стоит test:pglite в заданном порядке; `nx run-many -t lint test -p @apps/library` — exit 0. Поимённая сверка JSON-отчётов Vitest на memory и на pglite: списки (файл, имя, статус) совпадают, рантайм-случаев 125 e2e + 9 contract на каждом хранилище.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t test:memory test:pglite -p @apps/library --skip-nx-cache` | 0 | ✅ pass | 6115ms |
| 2 | `cd bookhub && npx nx show project @apps/library --json | node -e "const p=JSON.parse(require('fs').readFileSync(0,'utf8'));const d=p.targets.test.dependsOn;console.log(JSON.stringify(d));console.log(p.targets['test:pglite'].options.command||p.targets['test:pglite'].options.script);if(!d.includes('test:pglite'))process.exit(1)"` | 0 | ✅ pass | 353ms |
| 3 | `cd bookhub && npx nx run-many -t lint test -p @apps/library` | 0 | ✅ pass | 6766ms |

## Deviations

Не по плану только мелочь в форме кода: вместо двух одинаковых пар `apply(); init()` внутри startApp и startAppWith последовательность вынесена в одну функцию migrateAndInit, и обе точки входа её вызывают. Порядок шагов тот, что записан в плане.

## Known Issues

Нет. В docs/architecture.md §1 о test:pglite по-прежнему сказано «встанет в S04»; в план задачи документ не входит, lint:docs проходит.

## Files Created/Modified

- `bookhub/apps/library/test/e2e/support/app.ts`
- `bookhub/apps/library/package.json`
- `bookhub/nx.json`
<!-- gsd:state-version=594:1 -->
