---
phase: 261016-dth
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261016-dth]
files_modified:
  - nest-library/src/shared/kernel/filter-bounds.ts
  - nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts
  - nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts
  - nest-library/src/modules/book/application/queries/list-books.criteria.ts
  - nest-library/src/modules/loan/application/queries/list-loans.criteria.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts
  - nest-library/test/smoke.ts
  - docs/architecture.md
  - docs/wire-contract.md
  - nest-library/README.md
  - .claude/skills/symmetry/examples.md
files_deleted:
  - nest-library/src/modules/book/application/constants/list-books.constant-tuning.ts
  - nest-library/src/modules/loan/application/constants/list-loans.constant-tuning.ts

estimate:
  tokens: 80000
  raw_tokens: 80000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "Предел размера страницы один на всё приложение: `readOffsetPage` не принимает пределов от вызывающего, проверяет размер по `PAGINATION.maxPageSize = 100`; `grep -rln maxPageSize nest-library/src` печатает ровно `pagination-bounds.ts` и `memory-read.ts`; `GET /books?pageSize=101` и `GET /loans?pageSize=101` — 400 `PAGE_SIZE_OUT_OF_BOUNDS` (случаи 36 и 73), а размер 51 теперь проходит (красное доказательство: прежние случаи дают `SMOKE FAILED 81/83`)"
    - "Длина текста фильтра — одно число в `nest-library/src/shared/kernel/filter-bounds.ts` (`FILTER = { maxTextLength: 100 }`, без импортов); обе схемы `list-books.criteria.ts` и `list-loans.criteria.ts` берут его оттуда (`grep -c filter-bounds` — 1 и 1); фильтр в 101 знак по-прежнему отказ (случаи 40 и 76 зелёные)"
    - "Модуль своих чисел не держит: оба файла чисел списков удалены (`test -e` ложен), папки `application/constants/` модулей остаются с причинами отказов и ключами сортировки; вид `*.constant-tuning.ts` остался только у сборки (`bootstrap/config/server.constant-tuning.ts`)"
    - "`npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 84 files`, последняя `SMOKE PASSED 83/83`"
    - "Документы тем же решением: прежние имена (константы списков, интерфейс пределов, файлы чисел модулей) в `nest-library/src`, `nest-library/test`, `docs`, `nest-library/README.md`, `.claude/skills` встречаются только в строке §13 `docs/wire-contract.md`; счёт 84 в `src` (86 с прогоном и проверкой), 58 файлов видов + 26 вне каталога; `filter-bounds` есть в `docs/architecture.md` и `docs/wire-contract.md`; §13 `docs/wire-contract.md` и ведомость `06-REVIEW-DISPOSITION.md` не тронуты"
  artifacts:
    - path: "nest-library/src/shared/kernel/filter-bounds.ts"
      provides: "предел длины текста фильтра, один на всё приложение; без импортов"
      contains: "export const FILTER = { maxTextLength: 100 } as const;"
    - path: "nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts"
      provides: "предел размера страницы, один на всё приложение; единственная строка файла"
      contains: "export const PAGINATION = { maxPageSize: 100 } as const;"
    - path: "nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts"
      provides: "readOffsetPage(sorted, page, project) с пределом из PAGINATION"
      contains: "const limit = PAGINATION.maxPageSize;"
    - path: "nest-library/test/smoke.ts"
      provides: "случаи 36 и 73 — размер страницы 101"
      contains: "GET /loans?pageSize=101 400"
    - path: "docs/architecture.md"
      provides: "правило «числа, одинаковые для всего приложения, лежат в shared» в §1; счёт 84/86"
      contains: "shared/kernel/filter-bounds.ts"
    - path: "nest-library/README.md"
      provides: "счёт 58 + 26 = 84, каталог constant-tuning с одним членом"
      contains: "Итог: 58 файлов видов + 26 вне каталога = 84"
  key_links:
    - from: "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts"
      to: "readOffsetPage в nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts"
      via: "вызов без аргумента пределов"
      pattern: 'readOffsetPage\(sorted, criteria\.page, \(record\) => memoryBookMapperPersistence\.toBookView\(record\)\)'
    - from: "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts"
      to: "readOffsetPage в nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts"
      via: "вызов без аргумента пределов"
      pattern: 'readOffsetPage\(sorted, criteria\.page, \(record\) => memoryLoanMapperPersistence\.toLoanView\(record\)\)'
    - from: "nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts"
      to: "PAGINATION в nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts"
      via: "единственный источник предела страницы"
      pattern: 'const limit = PAGINATION\.maxPageSize;'
    - from: "nest-library/src/modules/{book,loan}/application/queries/list-*.criteria.ts"
      to: "FILTER в nest-library/src/shared/kernel/filter-bounds.ts"
      via: "схема критерия берёт число из shared/kernel (application импортирует только kernel)"
      pattern: 'z\.string\(\)\.min\(1\)\.max\(FILTER\.maxTextLength\)\.optional\(\)'
---

<objective>
Константы по решению человека 2026-10-15: числа, одинаковые для всего приложения, живут в `shared`, модуль своих чисел не держит; схема и число врозь. Сегодня у каждого списка свой файл чисел (книги и выдачи, оба `{ maxPageSize: 50, maxTextLength: 100 }`), а предел страницы задан дважды — 50 в модуле и 100 в `shared`, и `readOffsetPage` берёт меньший. После квика предел страницы один (`PAGINATION.maxPageSize = 100`), длина фильтра одна (`FILTER.maxTextLength = 100` в `shared/kernel/filter-bounds.ts`), файлов чисел у модулей нет, вид `*.constant-tuning.ts` остаётся только у сборки.

Purpose: правило симметрии проекта (корневой `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`): один вопрос («какой предел страницы», «какая длина фильтра») решается одним местом, а не копией числа в каждом модуле. Образцы человека: предел страницы один на всё приложение — GitLab `Kaminari.config.max_per_page` (`references/gitlab/lib/api/merge_requests.rb:569`, `limit = [per_page, Kaminari.config.max_per_page].min`), Spring `DEFAULT_MAX_PAGE_SIZE` (`references/spring-data-commons/.../PageableHandlerMethodArgumentResolverSupport.java:57`); пределы поиска в одном общем файле — GitLab `lib/search/params.rb:7-8` (`SEARCH_CHAR_LIMIT`, `SEARCH_TERM_LIMIT`). Все три места сверены при планировании.

Output: новый `shared/kernel/filter-bounds.ts`; правки `pagination-bounds.ts`, `memory-read.ts`, двух схем критериев, двух адаптеров чтения и прогона; удаление двух файлов чисел модулей; четыре документа. Три коммита: tracer «предел страницы один на всё приложение», «длина фильтра в shared/kernel», документы.
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.claude/skills/symmetry/SKILL.md

Факты сняты при планировании 2026-10-16 живым наблюдением на HEAD `7352baf`; рабочее дерево по `nest-library/`, `docs/`, `.claude/skills/`, `CLAUDE.md` чистое. База всех сравнений — `7352baf`: коммит плана трогает только `.planning/`.

**Факт 1. Сейчас.** В `nest-library/src` 85 файлов `.ts`; прогон `IMPORTS PASSED 85 files`, `SMOKE PASSED 83/83`, `TOTAL_CASES = 83` (`nest-library/test/smoke.ts:11`). `nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts`: строка 1 `PAGINATION = { maxPageSize: 100 }`, строки 3–5 — интерфейс пределов страницы с полем `maxPageSize`. `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts`: строка 9 импорт `PAGINATION`, строка 10 импорт типа пределов, строки 22–27 сигнатура `readOffsetPage` с параметром `bounds` третьим, строка 28 `const limit = Math.min(bounds.maxPageSize, PAGINATION.maxPageSize);`, строки 29–31 проверка и отказ с текстом `pageSize must be an integer from 1 to ${limit}`. Схемы критериев: `list-books.criteria.ts` и `list-loans.criteria.ts` — строка 2 импорт `SORT_DIRECTIONS` из `shared/kernel/sort-direction`, строка 3 импорт ключей сортировки, строка 4 импорт константы чисел списка, строка 6 `FILTER_TEXT` с `.max(<константа>.maxTextLength)`. Адаптеры чтения `memory-book.repository-query.ts` и `memory-loan.repository-query.ts`: строка 9 импорт константы чисел списка; вызов `readOffsetPage` с третьим аргументом `{ maxPageSize: <константа>.maxPageSize }` — книги строки 48–50, выдачи 45–47.

**Факт 2. Форма описания задачи проверена на копии.** `nest-library` скопирован в scratchpad (проект не тронут), на копии сделаны ровно правки задач 1 и 2. Итог: `tsc` — код 0; `IMPORTS PASSED 84 files`; `SMOKE PASSED 83/83`; строки прогона `SMOKE 36 GET /books?pageSize=101 400 OK`, `SMOKE 40 GET /books?search=long 400 OK`, `SMOKE 73 GET /loans?pageSize=101 400 OK`, `SMOKE 76 GET /loans?memberId=long 400 OK`. Промежуточное состояние после одной задачи 1 (файлы чисел модулей ещё на месте, их поле `maxPageSize` никем не читается) тоже проверено: `tsc` — 0, `IMPORTS PASSED 85 files`, `SMOKE PASSED 83/83`.

**Факт 3. Красное доказательство.** На копии с новым кодом и прежними случаями 36 и 73 (размер 51): `SMOKE FAILED 81/83`, код 1; упали ровно 36 и 73 — `status=200 want 400`, тело страницы `{ items, nextPageToken, totalSize }`. То есть предел действительно сдвинулся с 50 на 100.

**Факт 4. Проверка импортов** (`nest-library/test/check-imports.ts`): `shared/kernel` из проекта не импортирует ничего, из пакетов только `zod`; `modules/*/application` импортирует только `shared/kernel` и свой `domain`/`application`. Поэтому файл длины фильтра лежит в `shared/kernel`, а не рядом с `pagination-bounds.ts` в `shared/infrastructure` — иначе схема критерия получила бы нарушение `application`. Новый файл без импортов правилу `shared-kernel` соответствует. Итоговая строка прогона берёт число файлов `src`: 85 − 2 + 1 = 84.

**Факт 5. Самоутверждающая проверка прогона.** Команда `npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 84 files|SMOKE PASSED 83/83|'` проверена на копии: код 0 на итоговом дереве и код 1 на промежуточном (85 файлов). Флаг `--silent` стоит после имени скрипта: npm 11.19.1 разбирает его как свой флаг (до `--` аргументы скрипту не уходят), а проба путей `check verify-command-paths` берёт имя скрипта первым словом после `run`. На живом дереве `7352baf` эта форма с ожиданием `85 files` дала код 0, с ожиданием `84 files` — код 1; без `--silent` первая строка вывода пустая (заголовок npm), поэтому флаг нужен. Журнал Nest и трассировка намеренного сбоя хранилища (случай `storage failure 500`) идут в stderr и строк не сбивают.

**Факт 6. Длина строк.** Форматера в проекте нет (`.prettierrc`, `.editorconfig`, `eslint` отсутствуют); самые длинные строки `src` — 147 знаков (`book.controller.ts`, `loan.controller.ts`). Вызов `return readOffsetPage(sorted, criteria.page, (record) => memoryBookMapperPersistence.toBookView(record));` с отступом — 109 знаков, у выдач столько же; поэтому вызов пишется одной строкой одинаково в обоих модулях.

**Факт 7. Места в документах** (номера строк на `7352baf`). `docs/architecture.md`: строка статуса 12 («двадцать семь видов, 85 файлов в `src/` (87 с прогоном и проверкой импортов)»); §1 — дерево модуля 31–49, строка `constants/` 40; дерево `shared` 56–64, строка ядра 59; таблица импортов начинается после абзаца «Правило импортов — продолжение правила фазы 5» (66); §4 — абзац «Читающий порт» 145; §6 — перечень файлов общей машинерии в абзаце 179, таблица «Сборка» 231–236, строка `*.constant-tuning.ts` 236. `docs/wire-contract.md`: §7 абзац «У нас:» 204; §12 — «Полные пути всех двадцати файлов:» 330, таблица 332–352, строка `text-normalization.ts` 342; §13 строка 377 (запись о разрыве на момент фазы 6, остаётся как есть). `nest-library/README.md`: 30 (раскладка модуля, `constants/` с «числа»), 79 (ответ списка, предел 50), 167 (случай 36), 213 (случай 73), 292 (строка каталога `*.constant-tuning.ts` с тремя членами), 294 (счёт по видам, `constant-tuning` 3, итого 60), 298 («Двадцать пять файлов…, двадцать файлов общей машинерии»), 318 (пункт `text-normalization.ts`), 329 (пункт `pagination-bounds.ts` — «общий потолок размера страницы»), 332 (пункт `memory-read.ts` — «пределы»), 334 (итог 60 + 25 = 85, 87). `.claude/skills/symmetry/examples.md`: строка 3 («Код описан на состоянии после квика `261015-pts` (2026-10-15)»), строка 34 (пара `constant-tuning` в таблице примера 2), строка 52 (пример 3: «тот же срез страницы `readOffsetPage` со своим пределом» и имя константы выдач).

**Факт 8. Строка 52 скила — сверх пункта (11) описания.** Проверка описания «grep по прежним именам печатает только строку §13 `docs/wire-contract.md`» без правки строки 52 `examples.md` напечатала бы и её (там имя константы выдач). Строка 52 — пример 3 «не нарушение», рассказ о квике `261015-j00`; правится одним оборотом про предел, остальной текст примера не трогается (задача 3). Записать в SUMMARY как найденное при планировании.

**Факт 9. Worktree.** В свежем worktree нет `nest-library/node_modules` и `nest-library/dist` (оба в `.gitignore`); нужен `npm --prefix nest-library ci`. Два удаления объявлены в `files_deleted` — по ним страж уборки worktree их пропустит.

**Факт 10. Оценка объёма.** `query estimate-calibration`: `factor 1`, `sample_count 0`, `confidence low`. `query estimate-check --tokens 80000 --calibrated`: бюджет 100000, `ratio 0.8`, `over_budget false`, рекомендации нет. Блок `estimate` во фронтматтере — эти числа.

**Покрытие описания задачи.**

| Пункт описания | Где |
|---|---|
| (1) `shared/kernel/filter-bounds.ts`: `FILTER = { maxTextLength: 100 } as const`, без импортов | задача 2, шаг 1 |
| (2) `pagination-bounds.ts`: только `PAGINATION`, интерфейс пределов удалить | задача 1, шаг 1 |
| (3) `memory-read.ts`: `readOffsetPage(sorted, page, project)`, предел из `PAGINATION`, текст отказа прежней формы | задача 1, шаг 1 |
| (4) удалить оба файла чисел модулей, папки `constants/` остаются | задача 2, шаг 3 |
| (5) схемы критериев берут `FILTER` из `shared/kernel/filter-bounds` | задача 2, шаг 2 |
| (6) адаптеры чтения зовут `readOffsetPage` без третьего аргумента | задача 1, шаг 1 |
| (7) случаи 36 и 73 — размер 101, `TOTAL_CASES` 83 | задача 1, шаг 3 |
| (8) `docs/architecture.md`: статус, §1, §4, §6 | задача 3, шаг 1 |
| (9) `nest-library/README.md` | задача 3, шаг 2 |
| (10) `docs/wire-contract.md` §7, §12; §13 не трогать | задача 3, шаг 3 |
| (11) `examples.md`: строка 3, пара `constant-tuning`; плюс строка 52 (факт 8) | задача 3, шаг 4 |
| ведомость `06-REVIEW-DISPOSITION.md` не трогать | все задачи; `<verification>` п. 6 |
| проверка описания целиком | `<verify>` задач и `<verification>` |
</context>

<!-- planner-discipline-allow: LIST_BOOKS -->
<!-- planner-discipline-allow: LIST_LOANS -->
<!-- planner-discipline-allow: PageBounds -->
<!-- planner-discipline-allow: list-books.constant-tuning -->
<!-- planner-discipline-allow: list-loans.constant-tuning -->
<!-- planner-discipline-allow: pageSize=51 -->
<!-- planner-discipline-allow: constant-tuning -->

<tasks>

<task type="tracer">
  <name>Задача 1 (tracer): предел страницы один на всё приложение — машинерия чтения, оба адаптера, прогон</name>
  <files>nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts, nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts, nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts, nest-library/test/smoke.ts</files>
  <precondition>`find nest-library/src -name '*.ts' | grep -c .` печатает 85, и `git cat-file -e 7352baf` — код 0 (база сравнения документов в задаче 3).</precondition>
  <action>
Решение человека 2026-10-15 (числа, одинаковые для всего приложения, живут в shared; модуль своих чисел не держит), пункты (2), (3), (6), (7) описания. Сквозной путь: запрос списка с провода → адаптер чтения → общая машинерия `readOffsetPage` → отказ `PAGE_SIZE_OUT_OF_BOUNDS` по единственному пределу 100.

Шаг 0. Если в checkout нет `nest-library/node_modules` — `npm --prefix nest-library ci` (факт 9). Проверить предусловие. Собрать нетронутое дерево и прогнать: `npm --prefix nest-library run build`, `npm --prefix nest-library run smoke` — `IMPORTS PASSED 85 files`, `SMOKE PASSED 83/83` (факт 1).

Шаг 1. Код (факт 1 — строки).
- `nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts`: оставить только строку 1 `export const PAGINATION = { maxPageSize: 100 } as const;` и перевод строки в конце; интерфейс пределов страницы (строки 3–5) и пустую строку перед ним удалить.
- `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts`: удалить строку 10 (импорт типа пределов из `pagination-bounds`); импорт `PAGINATION` (строка 9) оставить. В сигнатуре `readOffsetPage<R, T>` убрать параметр `bounds` — остаются `sorted: readonly R[]`, `page: PageRequest`, `project: (record: R) => T`, по параметру на строку, как сейчас. Строку 28 заменить на `const limit = PAGINATION.maxPageSize;`. Проверку размера и вызов `refusePage` с текстом `pageSize must be an integer from 1 to ${limit}` не менять — отказ даёт «from 1 to 100». Остальное тело функции без изменений.
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts`: удалить строку 9 (импорт константы чисел списка книг); вызов в строках 48–50 заменить одной строкой `return readOffsetPage(sorted, criteria.page, (record) => memoryBookMapperPersistence.toBookView(record));` (факт 6).
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts`: то же — удалить строку 9, вызов в строках 45–47 одной строкой `return readOffsetPage(sorted, criteria.page, (record) => memoryLoanMapperPersistence.toLoanView(record));`. Форма вызова в двух модулях одна, меняется только предмет (правило симметрии).
- Комментариев о прежнем пределе нигде не оставлять.

Шаг 2. Красное доказательство (факт 3). `npm --prefix nest-library run build`, затем `npm --prefix nest-library run smoke` при ещё не тронутом прогоне: ждём код 1, `SMOKE FAILED 81/83`, упали ровно случаи 36 и 73 со `status=200 want 400`. Две строки упавших случаев и итоговую строку записать в SUMMARY. Другой исход (упало иное число случаев или другие номера) — остановиться и описать в SUMMARY, не подгоняя прогон.

Шаг 3. Прогон `nest-library/test/smoke.ts`: строка 607 — имя случая `"GET /books?pageSize=101 400"` и запрос `listBooksProblem(baseUrl, { pageSize: "101" })`; строка 937 — имя `"GET /loans?pageSize=101 400"` и `listLoansProblem(baseUrl, { pageSize: "101" })`. Ожидания `boundsExpected` и `loanBoundsExpected`, случаи `pageSize=0`, случаи длинного фильтра (101 знак) и `TOTAL_CASES = 83` не трогать.

Шаг 4. `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 85 files` (файлы чисел модулей ещё на месте, их удаляет задача 2), последняя `SMOKE PASSED 83/83`, строки `SMOKE 36 GET /books?pageSize=101 400 OK` и `SMOKE 73 GET /loans?pageSize=101 400 OK`. Коммит пятью путями из `<files>`.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 85 files|SMOKE PASSED 83/83|'</automated>
    <automated>test -z "$(grep -rn 'PageBounds\|bounds\.maxPageSize\|Math\.min' nest-library/src/shared/infrastructure)"</automated>
    <automated>test "$(grep -n 'pageSize=101' nest-library/test/smoke.ts | cut -d: -f1 | tr '\n' ' ')" = "607 937 "</automated>
    <automated>test -z "$(grep -n 'pageSize=51' nest-library/test/smoke.ts)"</automated>
    <automated>test -z "$(grep -n 'LIST_BOOKS\|LIST_LOANS' nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts)"</automated>
    <automated>test "$(cat nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts)" = 'export const PAGINATION = { maxPageSize: 100 } as const;'</automated>
  </verify>
  <done>`readOffsetPage(sorted, page, project)` проверяет размер по одному пределу `PAGINATION.maxPageSize = 100`; оба адаптера зовут её одной и той же формой без пределов; красное доказательство `SMOKE FAILED 81/83` (36 и 73) записано; после правки прогона `IMPORTS PASSED 85 files`, `SMOKE PASSED 83/83`; коммит сделан.</done>
</task>

<task type="auto">
  <name>Задача 2: длина фильтра — одно число в shared/kernel, у модулей файлов чисел нет</name>
  <files>nest-library/src/shared/kernel/filter-bounds.ts, nest-library/src/modules/book/application/queries/list-books.criteria.ts, nest-library/src/modules/loan/application/queries/list-loans.criteria.ts, nest-library/src/modules/book/application/constants/list-books.constant-tuning.ts (удалить), nest-library/src/modules/loan/application/constants/list-loans.constant-tuning.ts (удалить)</files>
  <action>
Решение человека 2026-10-15 (схема и число врозь; модуль своих чисел не держит), пункты (1), (4), (5) описания.

Шаг 1. Создать `nest-library/src/shared/kernel/filter-bounds.ts` ровно из одной строки `export const FILTER = { maxTextLength: 100 } as const;` и перевода строки в конце: без импортов, без комментариев, той же формы, что `PAGINATION` в `pagination-bounds.ts`. Место — `shared/kernel`, потому что `application` модуля импортирует только `shared/kernel` (факт 4).

Шаг 2. Схемы критериев, одинаково в обоих модулях.
- `nest-library/src/modules/book/application/queries/list-books.criteria.ts`: удалить строку 4 (импорт константы чисел списка книг); сразу после строки импорта `zod` вставить `import { FILTER } from "../../../../shared/kernel/filter-bounds";` — перед импортом `SORT_DIRECTIONS`, тот же путь `../../../../shared/kernel/`; строку `FILTER_TEXT` заменить на `const FILTER_TEXT = z.string().min(1).max(FILTER.maxTextLength).optional();`. Остальное (поля, `sort`, `page`, тип) без изменений.
- `nest-library/src/modules/loan/application/queries/list-loans.criteria.ts`: то же самое — удалить строку 4, тот же импорт `FILTER` на то же место, та же строка `FILTER_TEXT`.

Шаг 3. Удалить два файла чисел модулей: `git rm nest-library/src/modules/book/application/constants/list-books.constant-tuning.ts nest-library/src/modules/loan/application/constants/list-loans.constant-tuning.ts`. Папки `application/constants/` обоих модулей остаются: в них причины отказов (`*.constant-error-codes.ts`) и ключи сортировки (`*.constant-sort-keys.ts`). Комментариев о прежних файлах нигде не оставлять.

Шаг 4. `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 84 files`, последняя `SMOKE PASSED 83/83`; среди строк `SMOKE 40 GET /books?search=long 400 OK` и `SMOKE 76 GET /loans?memberId=long 400 OK` — предел длины фильтра 100 действует (факт 2). Коммит: новый файл, две схемы и два удаления.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke --silent | sed -n '1p;$p' | tr '\n' '|' | grep -qx 'IMPORTS PASSED 84 files|SMOKE PASSED 83/83|'</automated>
    <automated>test ! -e nest-library/src/modules/book/application/constants/list-books.constant-tuning.ts</automated>
    <automated>test ! -e nest-library/src/modules/loan/application/constants/list-loans.constant-tuning.ts</automated>
    <automated>test "$(grep -rln maxPageSize nest-library/src | sort | tr '\n' ' ')" = "nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts "</automated>
    <automated>test "$(grep -n 'filter-bounds' nest-library/src/modules/book/application/queries/list-books.criteria.ts | cut -d: -f1)" = 2</automated>
    <automated>test "$(grep -n 'filter-bounds' nest-library/src/modules/loan/application/queries/list-loans.criteria.ts | cut -d: -f1)" = 2</automated>
    <automated>test "$(cat nest-library/src/shared/kernel/filter-bounds.ts)" = 'export const FILTER = { maxTextLength: 100 } as const;'</automated>
    <automated>test -z "$(grep -rn 'LIST_BOOKS\|LIST_LOANS\|PageBounds\|list-books.constant-tuning\|list-loans.constant-tuning' nest-library/src nest-library/test)"</automated>
    <automated>test "$(find nest-library/src -name '*.constant-tuning.ts')" = "nest-library/src/bootstrap/config/server.constant-tuning.ts"</automated>
  </verify>
  <done>`FILTER.maxTextLength = 100` — единственное число длины фильтра, обе схемы берут его из `shared/kernel/filter-bounds.ts`; файлов чисел у модулей нет, `*.constant-tuning.ts` только у сборки; `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`; коммит сделан.</done>
</task>

<task type="auto">
  <name>Задача 3: документы тем же решением — architecture, README, wire-contract, пример скила симметрии</name>
  <files>docs/architecture.md, nest-library/README.md, docs/wire-contract.md, .claude/skills/symmetry/examples.md</files>
  <action>
Решение человека 2026-10-15, пункты (8)–(11) описания. Номера строк — факт 7 (на `7352baf`; перед правкой найти место по тексту). Править только названные места; ведомость `06-REVIEW-DISPOSITION.md` и §13 `docs/wire-contract.md` не трогать.

Шаг 1. `docs/architecture.md`.
- Строка статуса 12: «двадцать семь видов, 85 файлов в `src/` (87 с прогоном и проверкой импортов)» → «двадцать семь видов, 84 файла в `src/` (86 с прогоном и проверкой импортов)»; остальной текст строки без изменений.
- §1, дерево модуля, строка 40: из `constants/` убрать третий вид — остаются `*.constant-error-codes.ts  *.constant-sort-keys.ts`.
- §1, дерево `shared`, строка ядра 59: в конец дописать `  filter-bounds.ts` (два пробела, как между соседями): `pipeline.ts  schema-check.ts  page.ts  sort-direction.ts  text-normalization.ts  filter-bounds.ts`.
- §1, сразу после закрытия дерева `shared` и перед абзацем «Правило импортов — продолжение правила фазы 5» — новый абзац из одной фразы-правила: «Числа, одинаковые для всего приложения, лежат в `shared`: предел страницы — `shared/infrastructure/pagination/pagination-bounds.ts`, длина фильтра — `shared/kernel/filter-bounds.ts`; модуль своих чисел не держит, схема (`*.criteria.ts`) и число врозь (решение 2026-10-15).»
- §4, абзац «Читающий порт» (145): после предложения, которое кончается «…приложение не видит ни смещения, ни закладки.», вставить предложение «Предел страницы один на всё приложение — `PAGINATION.maxPageSize = 100`, своего предела у списка нет.»
- §6, абзац 179: в скобочном перечне файлов общей машинерии после «машинерия страницы» вставить «границы фильтра» — «…, машинерия страницы, границы фильтра, хранилище в памяти)».
- §6, таблица «Сборка», строка 236: `| \`*.constant-tuning.ts\` | числа сборки: хост, таймаут остановки; у модулей этого вида нет |`.

Шаг 2. `nest-library/README.md`.
- Строка 30: «`constants/` (причины отказов, ключи сортировки, числа)» → «`constants/` (причины отказов, ключи сортировки)».
- Строка 79: последнее предложение (о пределе 50 у каждого списка и общем потолке) заменить на «Предел размера страницы один на всё приложение — 100 (`PAGINATION.maxPageSize` в `nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts`), своего предела у списка нет; размер вне `1..100` — отказ `PAGE_SIZE_OUT_OF_BOUNDS`.» Начало абзаца без изменений.
- Строки 167 и 213: имена случаев — `36. \`GET /books?pageSize=101 400\`` и `73. \`GET /loans?pageSize=101 400\``.
- Строка каталога 292: `| \`*.constant-tuning.ts\` | \`bootstrap\` | числа сборки: хост, таймаут остановки; один член, у модулей этого вида нет: числа, одинаковые для всего приложения, лежат в \`shared\` | \`nest-library/src/bootstrap/config/server.constant-tuning.ts\` |` (слой `bootstrap`, как у соседних строк «Сборки»).
- Строка 294: «`constant-tuning` 3. Итого 60 файлов видов.» → «`constant-tuning` 1. Итого 58 файлов видов.»
- Строка 298: «Двадцать пять файлов `src` … и двадцать файлов общей машинерии.» → «Двадцать шесть файлов `src` не принадлежат ни одному виду: пять модулей и точек входа и двадцать один файл общей машинерии.» Вторая фраза строки (про прогон и проверку импортов) без изменений.
- После пункта `text-normalization.ts` (318), последним в списке «Общее ядро», — новый пункт: «- `nest-library/src/shared/kernel/filter-bounds.ts` — `FILTER`: предел длины текста фильтра в схемах критериев списков, один на всё приложение».
- Пункт `pagination-bounds.ts` (329): описание «общий потолок размера страницы» → «`PAGINATION`: предел размера страницы, один на всё приложение».
- Пункт `memory-read.ts` (332): «нарезка страницы, пределы, токен» → «нарезка страницы, предел размера, токен».
- Строка итога 334: «Итог: 58 файлов видов + 26 вне каталога = 84 в `src/`, плюс прогон `nest-library/test/smoke.ts` и проверка импортов `nest-library/test/check-imports.ts` — 86 файлов `.ts` в проекте.»

Шаг 3. `docs/wire-contract.md`.
- §7, абзац «У нас:» (204) заменить целиком: «**У нас:** предел один на всё приложение — `PAGINATION.maxPageSize = 100` в `shared/infrastructure/pagination/pagination-bounds.ts`, своего предела у списка нет. Проверяет `readOffsetPage` из `shared/infrastructure/persistence/memory/memory-read.ts`, который вызывает адаптер чтения: размер вне `1..100` → отказ `PAGE_SIZE_OUT_OF_BOUNDS` по полю `pageSize`. На краю только «целое и не меньше нуля». Отдельный тест боевого «ни один предел не выше потолка» не нужен: предел один.»
- §12, строка 330: «Полные пути всех двадцати файлов:» → «Полные пути всех двадцати одного файла:».
- §12, таблица: после строки `| \`kernel\` | \`shared/kernel/text-normalization.ts\` |` (342) вставить строку `| \`kernel\` | \`shared/kernel/filter-bounds.ts\` |`.
- §13 не трогать: строка 377 — запись о разрыве на момент фазы 6 и единственное место, где после квика остаётся прежнее имя файла чисел книг.

Шаг 4. `.claude/skills/symmetry/examples.md`.
- Строка 3: «Код описан на состоянии после квика `261015-pts` (2026-10-15).» → «Код описан на состоянии после квика `261016-dth` (2026-10-16).»; первая фраза строки без изменений.
- Таблица примера 2: строку пары `constant-tuning` (34) удалить целиком.
- Строка 52 (факт 8, сверх пункта (11)): оборот «тот же срез страницы `readOffsetPage` со своим пределом `LIST_LOANS`» → «тот же срез страницы `readOffsetPage` (с квика `261016-dth` предел страницы у обоих списков один на всё приложение, из `shared`)». Остальной текст примера 3 без изменений.

Шаг 5. Проверки из `<verify>`; коммит четырьмя путями из `<files>`. В SUMMARY отметить правку строки 52 скила как найденную при планировании (факт 8).
  </action>
  <verify>
    <automated>test -z "$(grep -rn 'LIST_BOOKS\|LIST_LOANS\|PageBounds\|list-books.constant-tuning\|list-loans.constant-tuning' nest-library/src nest-library/test docs nest-library/README.md .claude/skills | grep -v '^docs/wire-contract.md:[0-9]*:| предел размера страницы — в общую машинерию чтения |')"</automated>
    <automated>grep -rn 'LIST_BOOKS\|LIST_LOANS\|PageBounds\|list-books.constant-tuning\|list-loans.constant-tuning' nest-library/src nest-library/test docs nest-library/README.md .claude/skills | grep -q '^docs/wire-contract.md:[0-9]*:| предел размера страницы — в общую машинерию чтения |'</automated>
    <automated>grep -q 'filter-bounds' docs/architecture.md</automated>
    <automated>grep -q 'filter-bounds' docs/wire-contract.md</automated>
    <automated>grep -qF 'двадцать семь видов, 84 файла в `src/` (86 с прогоном и проверкой импортов)' docs/architecture.md</automated>
    <automated>grep -qF 'у модулей этого вида нет |' docs/architecture.md</automated>
    <automated>grep -qF '`constant-tuning` 1. Итого 58 файлов видов.' nest-library/README.md</automated>
    <automated>grep -qF 'Итог: 58 файлов видов + 26 вне каталога = 84 в `src/`' nest-library/README.md</automated>
    <automated>grep -qF '36. `GET /books?pageSize=101 400`' nest-library/README.md</automated>
    <automated>grep -qF '73. `GET /loans?pageSize=101 400`' nest-library/README.md</automated>
    <automated>grep -qF 'Полные пути всех двадцати одного файла:' docs/wire-contract.md</automated>
    <automated>test -z "$(grep -n 'constant-tuning' .claude/skills/symmetry/examples.md)"</automated>
    <automated>grep -qF 'после квика `261016-dth` (2026-10-16)' .claude/skills/symmetry/examples.md</automated>
    <automated>old=$(git show 7352baf:docs/wire-contract.md) || exit 1; test "$(printf '%s\n' "$old" | sed -n '/^## 13\./,/^## 14\./p')" = "$(sed -n '/^## 13\./,/^## 14\./p' docs/wire-contract.md)"</automated>
  </verify>
  <done>Прежние имена в коде, прогоне, документах и скиле остались только в строке §13 `docs/wire-contract.md`; `docs/architecture.md` несёт правило «числа, одинаковые для всего приложения, лежат в shared» в §1, единый предел в §4, «границы фильтра» и строку сборки в §6, счёт 84/86; README — счёт 58 + 26 = 84, каталог `constant-tuning` с одним членом, случаи 36 и 73 с размером 101; `wire-contract.md` §7 и §12 обновлены, §13 байт в байт прежний; пример скила без пары `constant-tuning`; коммит сделан.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| клиент → `GET /books`, `GET /loans` | размер страницы и текст фильтра приходят с провода; пределы держат общая машинерия чтения и схема критерия |
| реестр npm → `nest-library/node_modules` | `npm ci` в свежем worktree, пакеты ровно по `package-lock.json` |

## STRIDE Threat Register

ASVS уровень 1, блокирующий порог — high. Нумерация своя у квика, `T-dth-SC` зарезервирован. Новых маршрутов, входов с провода, пакетов и хранимых данных квик не добавляет.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-dth-01 | Denial of Service | `readOffsetPage` в `memory-read.ts` (предел страницы поднят с 50 до 100) | low | mitigate | Предел по-прежнему проверяется до среза, теперь одним числом `PAGINATION.maxPageSize = 100`; случаи 36 и 73 (размер 101 → 400 `PAGE_SIZE_OUT_OF_BOUNDS`) и `pageSize=0` → 400 зелёные; хранилище в памяти, данные синтетические |
| T-dth-02 | Tampering | схемы `list-books.criteria.ts`, `list-loans.criteria.ts` (число длины фильтра переехало в `shared/kernel/filter-bounds.ts`) | low | mitigate | Значение то же (100); случаи 40 и 76 (фильтр в 101 знак → 400 `LENGTH_OUT_OF_RANGE`) зелёные; проверка `test "$(cat …filter-bounds.ts)"` фиксирует файл целиком |
| T-dth-SC | Tampering | `npm --prefix nest-library ci` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; `package.json` и `package-lock.json` квик не меняет (`<verification>` п. 5) |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm --prefix nest-library ci`, если нет `nest-library/node_modules`):
1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 84 files`, последняя `SMOKE PASSED 83/83`.
3. Проверки описания задачи дословно: `test -e` для двух удалённых файлов чисел модулей — ложь; `grep -rn` по прежним именам в `nest-library/src nest-library/test docs nest-library/README.md .claude/skills` печатает только строку §13 `docs/wire-contract.md`; `grep -rln "maxPageSize" nest-library/src` — ровно `pagination-bounds.ts` и `memory-read.ts`; `grep -c "filter-bounds"` для двух схем критериев — 1 и 1; `grep -c "pageSize=101" nest-library/test/smoke.ts` — 2, `grep -c "pageSize=51"` — 0; `grep -c "filter-bounds"` для `docs/architecture.md` и `docs/wire-contract.md` — не меньше 1 в каждом.
4. Три коммита области `quick-261016-dth` в порядке: tracer (5 путей), длина фильтра (1 новый, 2 правки, 2 удаления), документы (4 пути).
5. `git diff --name-only 7352baf HEAD -- nest-library docs .claude CLAUDE.md` печатает ровно 14 путей: 12 из `files_modified` и 2 из `files_deleted`; `git diff --quiet 7352baf HEAD -- nest-library/package.json nest-library/package-lock.json` — код 0.
6. `git diff --quiet 7352baf HEAD -- .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md` — код 0 (ведомость не тронута).

Программы проверки прежних квиков (`check.cjs` квиков 261015-*) не запускать: они сверяют состояние на момент своего квика и могут покраснеть — по описанию задачи это ожидаемо.
</verification>

<success_criteria>
- Предел размера страницы задан в одном месте (`PAGINATION.maxPageSize = 100`), длина фильтра — в одном месте (`FILTER.maxTextLength = 100` в `shared/kernel/filter-bounds.ts`); у модулей файлов чисел нет, `*.constant-tuning.ts` только у сборки.
- `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`; случаи 36 и 73 проверяют размер 101; красное доказательство (`SMOKE FAILED 81/83` на прежних случаях) записано в SUMMARY.
- Четыре документа описывают то же решение; §13 `docs/wire-contract.md` и ведомость `06-REVIEW-DISPOSITION.md` не тронуты.
</success_criteria>

<output>
Create `.planning/quick/261016-dth-konstanty-chisla-odinakovye-dlya-vsego-p/261016-dth-SUMMARY.md` when done
</output>
