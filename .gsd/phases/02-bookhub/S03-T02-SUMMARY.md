---
id: T02
parent: S03
milestone: M002
key_files:
  - bookhub/apps/library/test/check-boundary-cases.ts
  - bookhub/apps/library/test/boundary-cases/
  - bookhub/apps/library/package.json
  - bookhub/apps/library/tsconfig.json
key_decisions:
  - Поле exports у @bookhub/library ведёт на dist/src/app.module (по слову человека, вариант A), чтобы правило границ видело проект по имени пакета
  - Бегун переходит в корень bookhub через process.chdir: правило Nx определяет корень рабочей области по process.cwd()
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: Пять постоянных примеров нарушений границ (core→transport-http, core→persistence-memory, persistence-memory↔transport-http, пакеты→library) и бегун check:boundaries:cases, который прогоняет их через ESLint с @nx/enforce-module-boundaries и сверяет с expected.txt; подключён в test приложения library

**Пять постоянных примеров нарушений границ (core→transport-http, core→persistence-memory, persistence-memory↔transport-http, пакеты→library) и бегун check:boundaries:cases, который прогоняет их через ESLint с @nx/enforce-module-boundaries и сверяет с expected.txt; подключён в test приложения library**

## What Happened

Сделано в прошлых попытках и проверено заново в этой. В bookhub/apps/library/test/boundary-cases/ лежат ровно пять каталогов. Пути файлов внутри каждого повторяют пути от bookhub/. Каждый файл состоит из импорта из точки входа целевого пакета рабочей области и export boundaryCase; для library импорт без символов. Бегун bookhub/apps/library/test/check-boundary-cases.ts построен по образцу check-import-cases.ts: RULES с пятью запретами, linesOf, sameLines, runCase, FAILED missing/extra, итог BOUNDARY CASES PASSED/FAILED n/m, process.exitCode = 1. Он вызывает ESLint.lintText с filePath, приложенным к корню bookhub, и собирает строки BOUNDARY VIOLATION. Предупреждение «File ignored» и ошибка разбора считаются отказом. В package.json приложения library добавлен скрипт check:boundaries:cases, и test теперь вызывает его между check:imports:cases и smoke. В tsconfig.json в exclude добавлен test/boundary-cases.

В прошлой попытке случай package-library упёрся в блокер. Nx не находил проект @bookhub/library по имени пакета, потому что в его package.json не было ни exports, ни main. По прямому слову человека («Делай», вариант A) в bookhub/apps/library/package.json добавлено поле exports с целью dist/src/app.module (форма та же, что у трёх пакетов). После этого правило отклоняет все три импорта @bookhub/library сообщением «Circular dependency», как и ожидалось по D089. Сообщения в expected.txt проверены глазами. Для core→transport-http, core→persistence-memory и пакетов→library это «Circular dependency between ... detected». Для persistence-memory→transport-http и transport-http→persistence-memory это «A project tagged with "scope:..." can only depend on libs tagged with "scope:core"».

В этой попытке код не менялся. Повторены три проверки: бегун (5/5), run-many build lint test (зелёный, test для library и persistence-memory выполнены не из кэша) и негативная проба с переименованным каталогом. Записана поправка к L002 в знаниях (MEM093/L003): у library теперь есть exports.

## Verification

pnpm --dir bookhub --filter @bookhub/library run check:boundaries:cases → BOUNDARY CASES PASSED 5/5, код 0. pnpm --dir bookhub exec nx run-many -t build lint test → 10 задач успешно для 4 проектов, код 0. Негативная проба: каталог core-persistence-memory переименован, бегун напечатал «core-persistence-memory FAILED missing», «core-persistence-memory.renamed FAILED extra», «BOUNDARY CASES FAILED 4/6» и вышел с кодом 1; имя возвращено, ls показывает пять исходных каталогов.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir bookhub --filter @bookhub/library run check:boundaries:cases` | 0 | ✅ pass | 389ms |
| 2 | `pnpm --dir bookhub exec nx run-many -t build lint test` | 0 | ✅ pass | 1350ms |
| 3 | `set -u
D=bookhub/apps/library/test/boundary-cases
mv "$D/core-persistence-memory" "$D/core-persistence-memory.renamed"
pnpm --dir bookhub --filter @bookhub/library run check:boundaries:cases
CODE=$?
mv "$D/core-persistence-memory.renamed" "$D/core-persistence-memory"
ls "$D"
echo "RUNNER EXIT $CODE"
test "$CODE" -ne 0` | 0 | ✅ pass (бегун вышел с кодом 1, FAILED missing) | 334ms |

## Deviations

1) В bookhub/apps/library/package.json добавлено поле exports { ".": { types: ./dist/src/app.module.d.ts, default: ./dist/src/app.module.js } }. По шагу 5 плана здесь полагалась остановка с вопросом. Человек ответил «Делай» на рекомендацию варианта A (gsd_exec 69fd5f61). Причина: без exports или main Nx не сопоставляет имя пакета с проектом, и запрет package-library нельзя доказать. Целью взят app.module, а не main, потому что main при импорте запускает сервер. paths в tsconfig.base.json и зависимости в package.json пакетов не добавлялись. 2) Бегун делает process.chdir в корень bookhub перед вызовом ESLint. Правило @nx/enforce-module-boundaries находит корень рабочей области по process.cwd(), а не по опции cwd у ESLint, и иначе молча пропускает проверку («No cached ProjectGraph»). Это записано в прошлой сдаче и в L002.

## Known Issues

Граф проектов Nx берётся из кэша: после правки package.json пакета правило видит изменение только после любого вызова nx. Бегун на этот кэш опирается, поэтому его стоит запускать после nx (как в test через run-many).

## Files Created/Modified

- `bookhub/apps/library/test/check-boundary-cases.ts`
- `bookhub/apps/library/test/boundary-cases/`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/tsconfig.json`
<!-- gsd:state-version=241:1 -->
