---
id: T01
parent: S01
milestone: M002
key_files:
  - .gsd/phases/02-bookhub/02-01-smoke-diff.mjs
  - .gsd/phases/02-bookhub/02-01-smoke-before.log
  - .gsd/phases/02-bookhub/02-01-smoke-after.log
key_decisions:
  - stdout и stderr каждой ступени пишутся в один файловый дескриптор, чтобы сохранить реальный порядок строк (журнал ERROR со стеком между случаями smoke), а не склеивать два буфера
  - Сравнение идёт по позиции по всему логу; категория строки (случай/итог или прочее) определяется по самой строке, так что проверяются и состав, и порядок, и число строк
  - Нормализация не расширялась сверх плана: самосверка дала SAME с правилами B1–B4
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Снят эталонный лог smoke трёх ступеней до переезда (183 строки, SMOKE PASSED 125/125) и написан одноразовый сверщик 02-01-smoke-diff.mjs; самосверка на nest-library даёт SMOKE-DIFF SAME 183 lines

**Снят эталонный лог smoke трёх ступеней до переезда (183 строки, SMOKE PASSED 125/125) и написан одноразовый сверщик 02-01-smoke-diff.mjs; самосверка на nest-library даёт SMOKE-DIFF SAME 183 lines**

## What Happened

1. В nest-library/ выполнены npm ci и npm run build (tsc) — dist пересобран из текущих исходников; в git изменений в nest-library/ нет (git status --porcelain пуст).
2. Написан .gsd/phases/02-bookhub/02-01-smoke-diff.mjs (Node ESM, только node:child_process, node:fs, node:path). Режим capture <appDir> <outLog> запускает в appDir по очереди dist/test/check-imports.js, check-machinery.js, smoke.js (PORT=0 только для smoke, NO_COLOR=1 везде) через spawnSync; stdout и stderr ступени направлены в один и тот же файловый дескриптор, поэтому порядок строк (журнал ERROR со стеком между случаями smoke) сохраняется как при записи. Перед выводом каждой ступени — заголовок `=== STEP <имя> exit=<код>`; после упавшей ступени остальные не запускаются (как &&), код 1, хвост вывода печатается в stderr. Режим compare <appDir> <beforeLog> снимает свежий лог в 02-01-smoke-after.log рядом с эталоном и сравнивает построчно по позиции: строки IMPORTS/MACHINERY/SMOKE/=== STEP — точно, в эталоне только разрешённые замены urn:nest-library:error→urn:bookhub:error и nest-library→bookhub; прочие строки — после снятия ANSI, pid/времени в начале строки [Nest], хвоста +Nms и абсолютного префикса пути до dist/ приложения (/…/nest-library/dist/ и /…/bookhub/apps/library/dist/ → <app>/dist/). Номера строк/столбцов стека не снимаются. Обязательные строки IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125 проверяются в свежем логе. Каждое правило описано в шапке скрипта.
3. Эталон снят: .gsd/phases/02-bookhub/02-01-smoke-before.log — 183 строки, три ступени exit=0, 125 строк случаев SMOKE, 25 MACHINERY, все три итога PASSED.
4. Самосверка compare nest-library — SMOKE-DIFF SAME 183 lines с первого раза: заложенной нормализации хватило, расширять её не пришлось. Наблюдение для T02: в стеке есть только пути внутри dist/ приложения и node:internal, путей node_modules нет, поэтому раскладка pnpm не должна сдвинуть строки стека.
5. Проверка сверщика на ошибки на временных копиях эталона (в /tmp, материалы шага не тронуты): путь заменён на /other/root/bookhub/apps/library/dist/ → SAME; изменён код ответа в строке случая → DIFF 182 и код 1; изменён столбец в стеке → DIFF 176 и код 1; убрана последняя строка → DIFF 183 before=<missing> и код 1; неверные аргументы/неизвестный режим → usage и код 2; несуществующий appDir → ERROR и код 1; несуществующий эталон → ERROR и код 1; пустой appDir без dist → ступень check-imports exit=1, остальные не запущены, код 1.

## Verification

Verify из плана разбит на две отдельные команды: compare на неперенесённом nest-library печатает SMOKE-DIFF SAME 183 lines (exit 0); в эталоне есть SMOKE PASSED 125/125 (exit 0). Вручную проверены ещё 8 негативных случаев сверщика (см. narrative).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `node .gsd/phases/02-bookhub/02-01-smoke-diff.mjs capture nest-library .gsd/phases/02-bookhub/02-01-smoke-before.log` | 0 | pass | 590ms |
| 2 | `node .gsd/phases/02-bookhub/02-01-smoke-diff.mjs compare nest-library .gsd/phases/02-bookhub/02-01-smoke-before.log` | 0 | pass | 594ms |
| 3 | `grep -q "SMOKE PASSED 125/125" .gsd/phases/02-bookhub/02-01-smoke-before.log` | 0 | pass | 2ms |

## Deviations

Нет. Уточнения в рамках плана: обязательная строка-итог считается найденной только при точном совпадении всей строки; неверные аргументы дают код 2 (usage), а не 1.

## Known Issues

Разрешённая замена urn/домена в строках случаев на живых данных не проверялась: в текущем логе нет ни одной строки с nest-library вне стека, поэтому совпадение в T03 ожидается полным. 02-01-smoke-after.log после самосверки остаётся в материалах шага и перезаписывается при каждом compare.

## Files Created/Modified

- `.gsd/phases/02-bookhub/02-01-smoke-diff.mjs`
- `.gsd/phases/02-bookhub/02-01-smoke-before.log`
- `.gsd/phases/02-bookhub/02-01-smoke-after.log`
<!-- gsd:state-version=241:1 -->
