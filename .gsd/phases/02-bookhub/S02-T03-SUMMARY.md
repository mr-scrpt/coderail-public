---
id: T03
parent: S02
milestone: M002
key_files:
  - bookhub/apps/library/test/check-imports.ts
  - bookhub/apps/library/test/check-import-cases.ts
  - bookhub/apps/library/test/import-cases
  - bookhub/apps/library/tsconfig.json
  - bookhub/apps/library/package.json
key_decisions:
  - Для импорта пакета bookhub-entry проверяется раньше bookhub-package, поэтому глубокий импорт @bookhub/core/... из domain даёт только bookhub-entry, без двойной строки
  - Пустой expected.txt считается отсутствующим примером (FAILED missing): пример без единой строки ничего не доказывает
  - Итог бегуна — <прошло>/<всего>, где «всего» = правила из RULES плюс лишние каталоги; та же форма, что MACHINERY FAILED passed/total
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: check-imports понимает имена @bookhub/* (правила bookhub-entry во всех файлах, включая свободные, и bookhub-package по слоям), зоны shared удалены; на каждое из 12 правил — постоянный пример в test/import-cases/<правило>/ с expected.txt и бегун check:imports:cases (IMPORT CASES PASSED 12/12), smoke 114 files / 25/25 / 125/125

**check-imports понимает имена @bookhub/* (правила bookhub-entry во всех файлах, включая свободные, и bookhub-package по слоям), зоны shared удалены; на каждое из 12 правил — постоянный пример в test/import-cases/<правило>/ с expected.txt и бегун check:imports:cases (IMPORT CASES PASSED 12/12), smoke 114 files / 25/25 / 125/125**

## What Happened

check-imports.ts: из zoneOf убраны зоны shared-kernel и shared-infrastructure (src/shared/... теперь outside-table). Добавлены константы BOOKHUB_SCOPE, BOOKHUB_CORE, BOOKHUB_ADAPTER_PREFIXES и функции bookhubViolates и packageRule. Импорт пакета @bookhub/* со спецификатором длиннее имени даёт bookhub-entry в любом файле, в том числе в свободных (корень src, bootstrap, *.module.ts). Раньше свободные файлы пропускались целиком, теперь пропускаются только остальные правила: относительные импорты свободного файла после проверки пакетов идут в continue. Правило bookhub-package: domain, application и api берут только @bookhub/core; infrastructure — @bookhub/core и имена с префиксами @bookhub/transport- и @bookhub/persistence-. Для прочих пакетов правило package не изменилось. В relativeViolates больше нет ядра в дереве: api на любой относительный импорт даёт api; domain берёт только свой domain; application — свой domain и application; infrastructure — свой domain и application и только свой адаптер (иначе adjacent-adapter), всё прочее — infrastructure. cross-module и api-only-from-module проверяются как раньше и в том же порядке. Формат строк и итогов прежний.

Примеры (D086): 12 каталогов test/import-cases/<правило>/, в каждом маленькое дерево как src/ и expected.txt. В каждом примере только нарушения своего правила, цели относительных импортов лежат в том же дереве. outside-table доказывает, что src/shared/kernel теперь вне таблицы. bookhub-package покрывает каждый слой: domain → transport-http, application → persistence-memory, api → transport-http, infrastructure → @bookhub/library. bookhub-entry ловит app.ts, bootstrap/config, modules/book/book.module.ts и слой domain. tsconfig.json: exclude ["test/import-cases"], в dist примеры не попадают (проверено). Бегун test/check-import-cases.ts содержит список RULES из 12 имён и выполняет такие проверки:
- нет каталога или expected.txt, либо expected.txt пуст → FAILED missing;
- строка expected.txt не кончается на (<правило>) → FAILED foreign=<строка>;
- check-imports запускается через spawnSync(process.execPath, [dist/test/check-imports.js, каталог]); нужны ненулевой код и совпадение отсортированных строк IMPORT VIOLATION, иначе FAILED expected=... got=... status=<код>;
- каталог, которого нет в RULES → FAILED extra;
- итог: IMPORT CASES PASSED n/n или IMPORT CASES FAILED <прошло>/<всего> с кодом 1 (форма как у MACHINERY FAILED passed/total).

package.json: добавлен скрипт check:imports:cases, smoke не изменён.

Шаг 9, проверка, что примеры ловят нарушения. Каждую поломку сделал временно и вернул: после возврата снова 12/12, dist/test/check-imports.js совпадает с копией (cmp).
- Испорчена строка в domain/expected.txt → «IMPORT CASE domain FAILED expected=… got=… status=1», «IMPORT CASES FAILED 11/12», код 1.
- В expected.txt дописана чужая строка с (package) → «FAILED foreign=…».
- В собранном check-imports.js ослаблено правило adjacent-adapter (return "") → «IMPORT CASE adjacent-adapter FAILED expected=… got= status=0».
- Убран каталог api и добавлен лишний каталог orphan → «api FAILED missing», «orphan FAILED extra», «IMPORT CASES FAILED 11/13».

## Verification

pnpm --dir bookhub -r build — exit 0 (собраны 4 проекта, check-import-cases.js в dist, import-cases не в dist). pnpm --dir bookhub/apps/library run smoke — exit 0: IMPORTS PASSED 114 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125 (stderr — намеренный маркер smoke storage failure). pnpm --dir bookhub/apps/library run check:imports:cases — exit 0: 12 × OK, IMPORT CASES PASSED 12/12. ! grep -q "shared-kernel" check-imports.ts — exit 0. Проверка поломок (шаг 9) — см. рассказ: все четыре вида поломок дают FAILED и код 1.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir bookhub -r build` | 0 | pass | 641ms |
| 2 | `pnpm --dir bookhub/apps/library run smoke` | 0 | pass | 596ms |
| 3 | `pnpm --dir bookhub/apps/library run check:imports:cases` | 0 | pass | 192ms |
| 4 | `! grep -q "shared-kernel" bookhub/apps/library/test/check-imports.ts` | 0 | pass | 2ms |

## Deviations

Две мелкие диагностические добавки в формат бегуна сверх списка из шага 7. 1) К строке FAILED expected=... got=... дописывается status=<код>, чтобы отличить «проверка прошла с кодом 0» и «упала/не запустилась» от расхождения строк. 2) Строка expected.txt, которая не кончается на (<правило>), выводится как FAILED foreign=<строка>, а лишний каталог — как FAILED extra; в плане для этих случаев требуется только сам факт FAILED, без формы строки. Формат и итоги check-imports не менялись.

## Known Issues

Нет.

## Files Created/Modified

- `bookhub/apps/library/test/check-imports.ts`
- `bookhub/apps/library/test/check-import-cases.ts`
- `bookhub/apps/library/test/import-cases`
- `bookhub/apps/library/tsconfig.json`
- `bookhub/apps/library/package.json`
<!-- gsd:state-version=271:1 -->
