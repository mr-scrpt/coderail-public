---
id: T03
parent: S01
milestone: M002
key_files:
  - bookhub/apps/library/src/shared/infrastructure/http/problem-details.ts
  - bookhub/apps/library/test/smoke.ts
  - bookhub/apps/library/src/shared/kernel/error-reasons.ts
  - bookhub/apps/library/README.md
key_decisions:
  - Ссылки README на .planning/ пересчитаны на две папки глубже (../../../.planning/…), как велит план, хотя самой папки .planning/ в репозитории нет: смысл ссылки сохранён, исправление цели — в S04 (D079)
  - Сдаю проверку по одной команде на вызов gsd_exec; прошлая составная проверка с ls по путям .planning/ дала ложный код 1
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: Адрес ошибок и домен переименованы в urn:bookhub:error и bookhub (три строки кода), README приложения переведён на новые пути, команды pnpm и ссылки на две папки глубже; smoke 125/125, сверщик SMOKE-DIFF SAME 183 lines, в bookhub/ нет nest-library

**Адрес ошибок и домен переименованы в urn:bookhub:error и bookhub (три строки кода), README приложения переведён на новые пути, команды pnpm и ссылки на две папки глубже; smoke 125/125, сверщик SMOKE-DIFF SAME 183 lines, в bookhub/ нет nest-library**

## What Happened

Повторный заход (remediate) после провала проверки хостом. Прошлая попытка сдала составной скрипт (sed + rg + ls), и его итоговый код 1 пришёл от ls по двум путям .planning/… — этих файлов в репозитории нет. Сами правки к этому моменту уже лежали в коммите 9777c26 и сделаны верно. Заново ничего не правил: проверил, что дерево bookhub/ совпадает с этим коммитом (git diff --quiet 9777c26 -- bookhub, код 0), и прогнал проверку по плану, по одной команде на вызов gsd_exec.

Что сделано по плану (коммит 9777c26):
1. Код — три строки: ERROR_TYPE_BASE = "urn:bookhub:error" в src/shared/infrastructure/http/problem-details.ts:6 и в test/smoke.ts:18; APP_ERROR_DOMAIN = "bookhub" в src/shared/kernel/error-reasons.ts:1.
2. README приложения:
   - заголовок `# @bookhub/library`;
   - пути nest-library/(src|test)/ → bookhub/apps/library/(src|test)/; urn:nest-library:error → urn:bookhub:error;
   - раздел «Как собрать и запустить»: «Команды запускаются из `bookhub/`» и четыре команды pnpm (install --frozen-lockfile, -r build, --filter @bookhub/library smoke/start); все npm run/npm ci в тексте заменены на форму `pnpm --filter @bookhub/library <скрипт>` или `pnpm -r build`;
   - ссылки ../docs/ → ../../../docs/ и ../.planning/ → ../../../.planning/.
   Остальной текст, числа и списки случаев не менялись: построчная разница с исходником затрагивает только команды и пути.

Проверка: build, smoke 125/125 (IMPORTS PASSED 137 files, MACHINERY PASSED 25/25), сверщик SMOKE-DIFF SAME 183 lines, все grep из плана и `! rg -i nest-library bookhub` дают код 0. Smoke сверяет type каждого ответа с ошибкой с новой базой, поэтому 125/125 подтверждает, что ответы несут urn:bookhub:error.

## Verification

Все проверки из плана задачи прогнаны отдельными вызовами gsd_exec, у каждого код 0: pnpm -r build; smoke 125/125; сверщик compare (SMOKE-DIFF SAME 183 lines); grep базы ошибок в problem-details.ts и smoke.ts; grep домена "bookhub" в error-reasons.ts; grep ссылки ](../../../docs/architecture.md) в README; test -f docs/architecture.md и docs/wire-contract.md; ! rg -q -i nest-library bookhub. Дополнительно: git diff --quiet 9777c26 -- bookhub — дерево совпадает с коммитом задачи.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub -r build` | 0 | pass | 906ms |
| 2 | `pnpm -C bookhub --filter @bookhub/library smoke` | 0 | pass | 639ms |
| 3 | `node .gsd/phases/02-bookhub/02-01-smoke-diff.mjs compare bookhub/apps/library .gsd/phases/02-bookhub/02-01-smoke-before.log` | 0 | pass | 614ms |
| 4 | `grep -q 'urn:bookhub:error' bookhub/apps/library/src/shared/infrastructure/http/problem-details.ts` | 0 | pass | 2ms |
| 5 | `grep -q 'urn:bookhub:error' bookhub/apps/library/test/smoke.ts` | 0 | pass | 1ms |
| 6 | `grep -q '"bookhub"' bookhub/apps/library/src/shared/kernel/error-reasons.ts` | 0 | pass | 2ms |
| 7 | `grep -q '](../../../docs/architecture.md)' bookhub/apps/library/README.md` | 0 | pass | 3ms |
| 8 | `test -f docs/architecture.md` | 0 | pass | 2ms |
| 9 | `test -f docs/wire-contract.md` | 0 | pass | 2ms |
| 10 | `! rg -q -i 'nest-library' bookhub` | 0 | pass | 6ms |
| 11 | `git diff --quiet 9777c26 -- bookhub` | 0 | pass | 3ms |

## Deviations

None.

## Known Issues

Две ссылки README (строка 432) ведут в ../../../.planning/phases/06-…/06-CONTEXT.md и 07-…/07-CONTEXT.md. Папки .planning/ в репозитории нет: старое планирование переехало в .gsd/migration/legacy/planning/. Поэтому ссылки не работали и до переезда — старая ../.planning/ из nest-library/ указывала туда же. План требует сохранить смысл ссылки и рабочие ссылки только на docs/ (они есть). Перенацеливание или удаление ссылок на .planning — задача S04 (перегенерация README, D079).

## Files Created/Modified

- `bookhub/apps/library/src/shared/infrastructure/http/problem-details.ts`
- `bookhub/apps/library/test/smoke.ts`
- `bookhub/apps/library/src/shared/kernel/error-reasons.ts`
- `bookhub/apps/library/README.md`
<!-- gsd:state-version=210:1 -->
