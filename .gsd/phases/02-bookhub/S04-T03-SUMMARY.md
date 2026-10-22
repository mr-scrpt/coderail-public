---
id: T03
parent: S04
milestone: M002
key_files:
  - bookhub/apps/library/test/readme-blocks.ts
  - bookhub/apps/library/test/check-readme-cases.ts
  - bookhub/apps/library/test/readme-cases/stale/README.md
  - bookhub/apps/library/test/readme-cases/unclosed/README.md
  - bookhub/apps/library/test/readme-cases/unknown/README.md
  - bookhub/apps/library/test/readme-cases/kind-missing/README.md
  - bookhub/apps/library/package.json
  - bookhub/apps/library/README.md
key_decisions:
  - При любой ошибке разметки или источника --write не пишет ни один файл: частичной перезаписи нет
  - kind-tally идёт в порядке блоков kind-members в файле, виды без своего блока дописываются по алфавиту, а сама нехватка ловится как README KIND MISSING
  - Путь bookhub/README.md до T04 записан простым текстом без обратных кавычек, чтобы check:docs:paths не падал на ещё не созданном файле; ссылку ставит T04
  - Литеральные метки генератора в прозе README запрещены: парсер их ловит, поэтому разметка описана словами (generated:<имя> в обратных кавычках без обёртки комментария)
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: Генератор readme-blocks (проверка и --write) с четырьмя постоянными примерами-нарушениями вошёл в test @bookhub/library; README приложения переписан под пакеты и держит 59 блоков из живого дерева и живого вывода бегунов (README BLOCKS PASSED 59 blocks in 1 files, README CASES PASSED 4/4)

**Генератор readme-blocks (проверка и --write) с четырьмя постоянными примерами-нарушениями вошёл в test @bookhub/library; README приложения переписан под пакеты и держит 59 блоков из живого дерева и живого вывода бегунов (README BLOCKS PASSED 59 blocks in 1 files, README CASES PASSED 4/4)**

## What Happened

Написан bookhub/apps/library/test/readme-blocks.ts. Метки — HTML-комментарии generated:<имя> и /generated:<имя>: в одну строку или каждая на своей строке. Без флага генератор только проверяет, с --write переписывает содержимое блоков; если есть хоть одна ошибка разметки или источника, файл не пишется вовсе. Файлы по умолчанию — bookhub/apps/library/README.md; позиционные аргументы (путь от корня репозитория) заменяют этот список.

Блоки дерева: src-count, kind-count, kind-file-count, outside-count, test-count, kind-members:<вид> (пути по алфавиту), kind-tally (в порядке блоков kind-members в файле, затем остальные виды по алфавиту, и «Итого N файлов видов.»). Блоки вывода: passed:<бегун> для семи бегунов (node dist/test/<файл>.js в своей части, NO_COLOR=1, у smoke ещё PORT=0), smoke-total, smoke-cases:<a>-<b>. Каждый бегун запускается лениво и не больше одного раза за запуск (кэш в Sources). Ошибки и итоговые строки — ровно как в плане; отсутствующий файл даёт README MISSING <файл> по образцу DOC MISSING.

Бегун check-readme-cases.ts повторяет форму check-doc-path-cases.ts: список правил stale, unclosed, unknown, kind-missing; ждёт код 1 и ровно строки expected.txt; падает на отсутствующем или лишнем каталоге, на чужой строке в expected и если фикстура изменилась на диске (байты до и после запуска). Фикстуры используют только блоки дерева. В package.json добавлены readme:generate, check:readme и check:readme:cases; цепочка test — точно как в плане, smoke последним.

README приложения переписан. Команды — из bookhub/ через Nx и pnpm. Описана цепочка test с passed-блоками. Машинерия разделена: 9 случаев у приложения, 16 — в @bookhub/persistence-memory, через passed:persistence-memory/check-machinery. Добавлен раздел «Блоки README». Таблица слоёв и направление импортов переписаны по пакетам (D086). Раздел shared/ заменён абзацем о трёх пакетах со ссылкой на docs/architecture.md §1 и на bookhub/README.md — путь простым текстом без обратных кавычек, потому что файла ещё нет (появится в T04) и check:docs:paths иначе упал бы. «Случаи прогона» — нынешние заголовки групп рукой, между ними 15 многострочных блоков smoke-cases по нынешним границам. Каталог видов — 27 блоков kind-members в колонке «Члены» и kind-tally. «Файлы вне каталога» — блоки счёта, пять файлов src и все десять файлов test/ с описаниями. Числа прозой заменены блоками. Из заголовка группы нормализации убраны номера случаев, записанные рукой (они уже были неверны: 81/82 вместо 82/83). Неточные пометки shared/kernel и shared в строках api и constant-tuning каталога исправлены на @bookhub/core и пакеты.

Первый --write упал с README BLOCK UNKNOWN: в описании разметки метки были записаны буквально, и парсер их поймал. Описание переписано без буквальных меток.

## Verification

Сборка, check:readme (README BLOCKS PASSED 59 blocks in 1 files), check:readme:cases (README CASES PASSED 4/4), check:docs:paths (DOC PATHS PASSED 483 paths in 6 docs), grep-проверки плана (нет shared/, есть smoke-cases:1-, есть kind-tally, цепочка test) и nx run @bookhub/library:test — всё с кодом 0: IMPORT CASES 12/12, BOUNDARY CASES 5/5, WORKSPACE, DOC PATH CASES 3/3, README CASES 4/4, README BLOCKS 59, IMPORTS 114, MACHINERY 9/9, SMOKE 125/125. Lint приложения зелёный. Ручные пробы: порча всех 59 блоков в копии README даёт 59 строк README BLOCK STALE; диапазоны 1-10, 12-120 и 118-130 дают RANGE gap 11-11, overlap 118-120 и past-end 130/125; подменённый бегун persistence-memory с exit 3 даёт README SOURCE FAILED persistence-memory/check-machinery exit=3 и код 1, а --write в этом случае файл не трогает.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub --filter @bookhub/library build` | 0 | ✅ pass | 80ms |
| 2 | `pnpm -C bookhub --filter @bookhub/library run check:readme` | 0 | ✅ pass | 1539ms |
| 3 | `pnpm -C bookhub --filter @bookhub/library run check:readme:cases` | 0 | ✅ pass | 134ms |
| 4 | `pnpm -C bookhub --filter @bookhub/library run check:docs:paths` | 0 | ✅ pass | 52ms |
| 5 | `! grep -q 'shared/' bookhub/apps/library/README.md` | 0 | ✅ pass | 2ms |
| 6 | `grep -q 'generated:smoke-cases:1-' bookhub/apps/library/README.md` | 0 | ✅ pass | 2ms |
| 7 | `grep -q 'generated:kind-tally' bookhub/apps/library/README.md` | 0 | ✅ pass | 2ms |
| 8 | `grep -q 'pnpm run check:readme && pnpm run smoke' bookhub/apps/library/package.json` | 0 | ✅ pass | 2ms |
| 9 | `pnpm -C bookhub exec nx run @bookhub/library:test` | 0 | ✅ pass | 3394ms |
| 10 | `pnpm -C bookhub exec nx run @bookhub/library:lint` | 0 | ✅ pass | 871ms |

## Deviations

Добавлена строка README MISSING <файл> для отсутствующего проверяемого файла — по образцу DOC MISSING из T01; в плане этот случай не назван. Из заголовка группы «Нормализация на входе» убраны номера случаев, записанные рукой: они уже не совпадали с живым логом, а по плану числа прозой заменяются блоками или убираются. Строки api и constant-tuning каталога видов исправлены с shared/kernel и shared на @bookhub/core и пакеты: этого требует критерий «README не содержит shared/».

## Known Issues

Фикстура kind-missing держит живых членов вида command и живой набор видов. Если добавить файл команды или новый вид, пример упадёт, пока не обновить фикстуру и expected.txt. Это заложено в плане: ожидаются строки MISSING остальных видов. RANGE и SOURCE FAILED не имеют постоянных примеров, потому что им нужен вывод smoke или бегуна. Абзац о пакетах ссылается на bookhub/README.md простым текстом; ссылку добавит T04.

## Files Created/Modified

- `bookhub/apps/library/test/readme-blocks.ts`
- `bookhub/apps/library/test/check-readme-cases.ts`
- `bookhub/apps/library/test/readme-cases/stale/README.md`
- `bookhub/apps/library/test/readme-cases/unclosed/README.md`
- `bookhub/apps/library/test/readme-cases/unknown/README.md`
- `bookhub/apps/library/test/readme-cases/kind-missing/README.md`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/README.md`
<!-- gsd:state-version=254:1 -->
