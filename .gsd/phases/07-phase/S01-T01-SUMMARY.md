---
id: T01
parent: S01
milestone: M007
key_files:
  - bookhub/packages/bootstrap/src/app-hooks.ts
  - bookhub/packages/bootstrap/src/bootstrap-failures.ts
  - bookhub/packages/bootstrap/src/index.ts
  - bookhub/packages/bootstrap/src/run-app.ts
  - bookhub/packages/bootstrap/src/run-process.ts
  - bookhub/packages/bootstrap/src/failure.ts
  - bookhub/packages/bootstrap/package.json
  - bookhub/packages/bootstrap/tsconfig.json
  - bookhub/packages/bootstrap/test/unit/app-hooks.test.ts
  - bookhub/packages/bootstrap/test/unit/run-app.test.ts
  - bookhub/packages/bootstrap/test/unit/failure.test.ts
key_decisions:
  - Ключ work в результате composeHooks есть, если хоть один фрагмент задал work, даже пустой. Так рантайм совпадает с типом ComposedHooks: фрагмент `{ work: [] }` даёт тип с work, и runApp идёт режимом задачи, а не сервера.
  - Тип ComposedHooks определяет наличие work по статическому типу фрагментов. Фрагменты объявляются через `satisfies AppHooks`, а не аннотацией `: AppHooks`, иначе work станет необязательным и сложение будет считаться серверным.
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Пакет @packages/bootstrap без пакетов проекта: runApp/runAppIn, composeHooks с типом ComposedHooks, defineFailure/failureText, BOOTSTRAP_FAILURES только с InvalidEnvError, порт процесса; build, lint и test зелёные без правки eslint.config.mjs

**Пакет @packages/bootstrap без пакетов проекта: runApp/runAppIn, composeHooks с типом ComposedHooks, defineFailure/failureText, BOOTSTRAP_FAILURES только с InvalidEnvError, порт процесса; build, lint и test зелёные без правки eslint.config.mjs**

## What Happened

Вторая попытка после блокера 7cd70d2d, по обновлённому плану (D123). Пакет из первой попытки я прочитал и переделал только в том, что расходилось с планом; run-app.ts, run-process.ts и failure.ts уже соответствовали плану и остались без изменений.

1. package.json: из dependencies убран `@packages/core`, осталась только zod 4.6.6. tsconfig.json: убраны references, теперь он как у packages/core. pnpm install: lockfile уже был без `@packages/core`, изменений в нём нет.
2. Удалены src/migrations-steps.ts, test/unit/migrations-steps.test.ts, снимок pending-migrations.txt и случай «bootstrap text of pending migrations» в failure.test.ts. Из bootstrap-failures.ts убран PendingMigrationsError: BOOTSTRAP_FAILURES = [defineFailure(InvalidEnvError, …)]. Из dist удалены устаревшие migrations-steps.* (dist в .gitignore).
3. В app-hooks.ts добавлены composeHooks и ComposedHooks<P>. Сигнатура перегрузки возвращает ComposedHooks<P>, реализация — `(...parts: readonly AppHooks[]): AppHooks`, без `as` и `!`. Списки beforeStart, afterStart, beforeShutdown и afterShutdown склеиваются в порядке фрагментов; если общий список пуст, ключа нет. Ключ work есть, если хоть один фрагмент задал work. onFailure есть всегда.
4. index.ts экспортирует composeHooks и тип ComposedHooks. PendingMigrationsError, requireAppliedMigrations и applyMigrations из него убраны.
5. Тесты:
   - run-app.test.ts: случаи с PendingMigrationsError («uses bootstrap failures when the app gives none», «asks app failures before bootstrap failures») переведены на InvalidEnvError из настоящего провала safeParse (функция invalidEnvError). Подделки MIGRATIONS в тесте не было.
   - run-app.test.ts, новый случай: сервер с двумя фрагментами, сложенными composeHooks. Шаги идут по порядку фрагментов, а отказ из afterStart второго фрагмента получает текст второго фрагмента.
   - Новый app-hooks.test.ts: порядок склейки шагов и отказов; ключ work при фрагменте с work; без work нет ни ключа work, ни пустых списков, а onFailure — []; composeHooks() даёт { onFailure: [] }.
   - Проверки типов через @ts-expect-error: сложение без work нельзя отдать туда, где нужен work, и наоборот. runApp со сложением без work и WORK_ENV не компилируется, с SERVER_ENV компилируется, со сложением с work и WORK_ENV тоже компилируется.

Первый прогон упал на одном месте: ошибка компиляции встаёт на объект аргумента runApp, а не на поле env. Директиву перенёс на строку перед `runApp({`, как в уже существующем тесте run-app.

## Verification

Каждая команда запущена отдельно через gsd_exec, все вышли с кодом 0.
- `nx run-many -t build lint test -p @packages/bootstrap`: зелёно, 6 файлов vitest (3 runtime и 3 typecheck), 47 проверок, Type Errors нет.
- `rg '@packages/core'` по src, test, package.json и tsconfig.json пакета: пусто.
- src/migrations-steps.ts отсутствует.
- `git diff` по bookhub/eslint.config.mjs: пусто.
- В src пакета нет комментариев, приведений `as` и `!.`.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub exec nx run-many -t build lint test -p @packages/bootstrap` | 0 | ✅ pass | 1491ms |
| 2 | `test ! -e bookhub/packages/bootstrap/src/migrations-steps.ts` | 0 | ✅ pass | 1ms |
| 3 | `! rg -q '@packages/core' bookhub/packages/bootstrap/src bookhub/packages/bootstrap/test bookhub/packages/bootstrap/package.json bookhub/packages/bootstrap/tsconfig.json` | 0 | ✅ pass | 4ms |
| 4 | `git diff --exit-code --quiet -- bookhub/eslint.config.mjs` | 0 | ✅ pass | 2ms |
| 5 | `! rg -n '//|/\*| as [A-Z{]|!\.' bookhub/packages/bootstrap/src` | 0 | ✅ pass | 4ms |
| 6 | `pnpm -C bookhub/packages/bootstrap exec vitest run --project unit --reporter=dot 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "Test Files|Tests |Type Errors"` | 0 | ✅ pass (6 files, 47 checks, no type errors) | 1040ms |

## Deviations

Нет. Уточнение трактовки шага 5: «пустой список шагов — ключа нет» применено к beforeStart, afterStart, beforeShutdown и afterShutdown; для work действует «есть, только если хоть один фрагмент его дал» — по наличию ключа во фрагменте, ради согласия с типом.

## Known Issues

Если фрагмент аннотирован широким типом AppHooks, а в рантайме несёт work, ComposedHooks даст серверный тип, и runApp запустит сервер. По плану фрагменты объявляются конкретными литералами (`satisfies AppHooks`); стоит держать это в T03 и T04.

## Files Created/Modified

- `bookhub/packages/bootstrap/src/app-hooks.ts`
- `bookhub/packages/bootstrap/src/bootstrap-failures.ts`
- `bookhub/packages/bootstrap/src/index.ts`
- `bookhub/packages/bootstrap/src/run-app.ts`
- `bookhub/packages/bootstrap/src/run-process.ts`
- `bookhub/packages/bootstrap/src/failure.ts`
- `bookhub/packages/bootstrap/package.json`
- `bookhub/packages/bootstrap/tsconfig.json`
- `bookhub/packages/bootstrap/test/unit/app-hooks.test.ts`
- `bookhub/packages/bootstrap/test/unit/run-app.test.ts`
- `bookhub/packages/bootstrap/test/unit/failure.test.ts`
<!-- gsd:state-version=701:1 -->
