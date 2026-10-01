---
phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke
plan: 03
subsystem: spike
tags: [typesafe, jev, noul, controller-spec, state-variants, results-table]

requires:
  - phase: 01-01
    provides: "spike/run.ts (вопрос _stmt, резолв ключа, одна подача state), spike/controller.md, рабочий сквозной срез против jev-1.13.0"
  - phase: 01-02
    provides: "Пятнадцать файлов-пробников в spike/files/ и spike/expected.json — машиночитаемый оракул"
provides:
  - "spike/run.ts расширен до двух формулировок вопроса на правило (_stmt, _dont) и трёх вариантов подачи state (raw, object, numbered), флаг --variant (по умолчанию all)"
  - "Таблица в терминале и в markdown: строка — (файл, вариант), колонка — две на правило, ячейка — вероятность с пометкой ожидаемого нарушения; без вердиктов по порогам"
  - "spike/results/<timestamp>.{md,json} — полный прогон корпуса (15 файлов × 3 варианта = 45 запросов), готовый вход для фазы 3 без переделки"
affects: [phase-3-thresholds]

actuals:
  tokens: 107217
  tasks: 3
  commits: 3
  plan_head_before: 16c9b957daa81c6fff37c702f070974bbffdc474
  plan_head_after: 7d0fde40a486ba7476fee3a4f7446bd69b3e4a7b

tech-stack:
  added: []
  patterns:
    - "Вторая формулировка вопроса (`_dont`) — буквальная форма ТЗ A1 «the file contains <фраза после DON'T>», направление ответа противоположно `_stmt`: да = нарушение"
    - "Три варианта `state` без разбора кода: голый текст, объект {file, kind, code} со строкой-заголовком спеки в `kind`, текст с построчными идентификаторами `L000|` (формат кукбука semantic_find)"
    - "Оракул `spike/expected.json` читается только для пометки ячейки таблицы символом `*`; в `state`/`questions` не попадает ни в каком виде"
    - "Сохранение результатов — markdown с той же таблицей + машиночитаемый JSON (полный текст вопросов, ответы, usage, длительность на каждый запрос); сериализуются только перечисленные поля, без apiKey/объекта конфигурации клиента/process.env"

key-files:
  created:
    - spike/results/2026-10-01T15-20-59-241Z.md
    - spike/results/2026-10-01T15-20-59-241Z.json
  modified:
    - spike/run.ts
    - .planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-03-PLAN.md

key-decisions:
  - "criteria.true для `_dont`-вопроса берётся из DON'T-примера кода; когда примера нет (CTL-FM — правило состава без блока кода), используется сама фраза после DON'T — вопрос без критериев нарушил бы контракт воспроизводимости (Pitfall 3)"
  - "Идентификатор строки таблицы включает вариант подачи (`<файл> [<вариант>]`) только когда прогнано больше одного варианта — при одиночном `--variant` таблица остаётся по одному файлу на строку"
  - "Оба automated-гейта Task 3 в 01-03-PLAN.md содержали ту же BRE-ловушку с незаэкранированным `$`, что уже чинилась в 01-01-PLAN.md (Rule 1) — исправлены на `grep -qF` до записи SUMMARY"

requirements-completed: [RUN-02, RUN-04]

coverage:
  - id: D1
    description: "На каждое правило в один запрос уходят два вопроса — _stmt (как было) и _dont (буквальная форма ТЗ A1); критерии заполнены по контракту; `--dry-run` байт-идентичен между прогонами"
    requirement: "RUN-02"
    verification:
      - kind: other
        ref: "node spike/run.ts --dry-run --files book.controller.ts (Task 1 acceptance_criteria — grep на CTL-FM_stmt/_dont, подсчёт ≥14 уникальных ключей, cmp двух прогонов, node-скрипт проверки criteria.true/false)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Три варианта подачи state (raw/object/numbered) собираются и выбираются флагом --variant (по умолчанию all); набор вопросов от варианта не зависит; в скрипте нет разбора AST"
    requirement: "RUN-02"
    verification:
      - kind: other
        ref: "node spike/run.ts --dry-run --variant {numbered,object,raw,all} --files book.controller.ts (Task 2 acceptance_criteria и <verify> — L000|, поля file/kind/code с совпадением заголовка спеки, state==текст файла для raw, cmp для all, отсутствие импортов вне node:/SDK)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Полный прогон корпуса (15 файлов × 3 варианта = 45 запросов) печатает таблицу с пометками ожидания, total cost и total time; та же таблица и машиночитаемый JSON с полным текстом вопросов сохранены в spike/results/; значение ключа и запрещённые поля (apiKey/Authorization/headers/env) в сохранённых файлах отсутствуют; вердиктов по порогам не печатается"
    requirement: "RUN-04"
    verification:
      - kind: other
        ref: "TYPESAFE_API_KEY=... node spike/run.ts (Task 3 <verify> — grep -qF 'total cost: $' / 'total time: … ms' на лог и на spike/results/*.md, покрытие всех 15 файлов и всех 7 id правил в таблице, node-скрипт на jev-1.13.0/forbidden fields/instructions+criteria в JSON, grep ключа по spike/results/ — не найден)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Человеческая проверка таблицы: разрыв вероятностей чистых/сломанных файлов, какая формулировка и какой вариант подачи разделяют лучше, что произошло с правилами на квантор «each method» (D-02)"
    requirement: "RUN-04"
    verification: []
    human_judgment: true
    rationale: "ROADMAP критерий 5 и инвариант 9 ТЗ: решение «строить дальше / менять формат правил / откатываться на код» принимает человек по таблице фазы 3 — наблюдения ниже это суждение готовят, но не заменяют"

duration: ~75min
completed: 2026-10-01
status: complete
---

# Phase 1 Plan 3: Две формулировки вопроса, три варианта подачи, полный прогон корпуса с сохранением Summary

**`spike/run.ts` теперь задаёт 14 вопросов на файл (`_stmt` + буквальная форма ТЗ A1 `_dont`) в трёх вариантах подачи `state` (raw/object/numbered, флаг `--variant`, по умолчанию `all`) — полный прогон всех пятнадцати пробников по всем трём вариантам (45 запросов, $0.00332, 12.6 с) напечатал таблицу с пометками ожидания и сохранил markdown + машиночитаемый JSON в `spike/results/`, без вердиктов по порогам.**

## Performance

- **Duration:** ~75 min (Task 1 → Task 3, включая платный полный прогон)
- **Tasks:** 3 (все `type="auto"`, без чекпоинтов; Task 3 нёс `<precondition>` на `TYPESAFE_API_KEY`, выполнен)
- **Files created:** 2 (пара результатов `spike/results/`)
- **Files modified:** 2 (`spike/run.ts`, `01-03-PLAN.md` — два гейта)

## Accomplishments

- **Вторая формулировка вопроса (`_dont`, D-11, ТЗ A1):** `buildQuestions()` теперь эмитит `<id>_dont` рядом с `<id>_stmt` — `instructions` в буквальной форме приложения A1 «the file contains \<фраза после DON'T\>», `criteria.true` — DON'T-пример кода (или сама фраза, когда примера нет, как у CTL-FM). 14 ключей вопросов на файл при семи правилах спеки controller. `--dry-run` остаётся байт-идентичным между прогонами.
- **Три варианта подачи `state` (D-09):** `raw` (как было, план 01-01) без изменений; `object` — `{file, kind, code}` со строкой-заголовком спеки `controller.md` в `kind`; `numbered` — построчные идентификаторы `L000|` (формат кукбука `semantic_find`). Флаг `--variant` принимает `raw|object|numbered|all`, по умолчанию `all` — каждый файл проходит все три варианта. Ни ts-morph, ни разбора AST в скрипте нет (D-10).
- **Таблица без вердиктов (D-15, инвариант 9):** строка — `(файл [вариант])`, по две колонки на правило (`_stmt`, затем `_dont`), в ячейке — вероятность Jev как есть плюс `*`, если `spike/expected.json` ожидает нарушение этого правила в этом файле. Легенда под таблицей. Оракул влияет только на печать — на запрос к Jev не попадает (проверено явным гейтом).
- **Сохранение (D-14):** `spike/results/<timestamp>.md` — та же таблица, та же легенда, `total cost`/`total time`; `spike/results/<timestamp>.json` — модель, список вариантов, по каждому запросу полный текст вопросов (`instructions`+`criteria`), ответы, `usage`, длительность. Сериализуются только эти поля — ни `apiKey`, ни объект конфигурации клиента, ни `process.env` не попадают в сохранённые файлы (проверено гейтом на запрещённые поля и прямым поиском значения ключа по каталогу).
- **Полный прогон корпуса:** 15 файлов × 3 варианта = 45 запросов к `jev-1.13.0`, **total cost: $0.003320**, **total time: 12610 ms**. Результаты лежат в `spike/results/2026-10-01T15-20-59-241Z.{md,json}`.

## Наблюдения для человека (ROADMAP критерий 5, D-02 — не вердикт, а подготовка к решению фазы 3)

**1. Какая формулировка разделяет лучше.** Для правил уровня файла/класса (`CTL-FM`, `CTL-1`, `CTL-2`) обе формулировки разделяют резко и похоже: `_stmt` у сломанных файлов падает почти до нуля (`CTL-2_stmt` у `copy`/`fine` — 0.01 против 0.99 у чистых), `_dont` у тех же файлов почти до единицы. Для правил с квантором «each method» картина менее однородная: `_stmt` стабильно разделяет `CTL-3` и `CTL-5` (например `loan`/`tag` по `CTL-3_stmt` — 0.08–0.17 против 0.92–0.96 у чистых), а вот на `CTL-6` у `reservation.controller.ts` именно `_stmt` падает лишь до 0.40–0.49 — прямо в зону неопределённости 0.3–0.7 — тогда как `_dont` у того же файла и правила уверенно уходит в 0.47–0.59 против 0.02–0.05 у чистых. То есть нет универсального победителя: для `reservation`/`CTL-6` вторая формулировка оказалась тем самым дополнительным сигналом, ради которого её и добавляли.

**2. Какой вариант подачи даёт больший разрыв.** Различия между `raw`/`object`/`numbered` заметно меньше различий между формулировками — обычно в пределах 0.05–0.15 по одной и той же ячейке. `object` чуть чаще даёт более крайние (уверенные) значения на правилах состава/класса (например `CTL-2_stmt` у `copy` — 0.01 во всех трёх вариантах, но `CTL-2_dont` у `copy` — `object` 0.60 против `raw` 0.71, то есть `raw` разделяет резче именно здесь). На самом трудном случае (`reservation.controller.ts`, `CTL-6`) `raw` и `numbered` дают чуть больший разрыв по `_dont` (0.59/0.51), чем `object` (0.47). Устойчивого победителя среди трёх вариантов на этом корпусе нет.

**3. Что случилось с правилами на квантор «each method» (D-02 — предсказанное слабое место).** Подтвердилось частично. `CTL-3` и `CTL-5` разделяются уверенно через `_stmt` независимо от того, что нарушение спрятано в одном методе из нескольких (`loan`, `tag`, `member`, `staff`). `CTL-4` — самое слабое место: единичное нарушение в `review.controller.ts` (`return await …` без `prepareResult`) почти не сдвигает `_stmt` (0.89–0.90 против 0.95–0.98 у чистых — разрыв меньше 0.1) и `_dont` остаётся в том же диапазоне, что и у некоторых чистых файлов; составное нарушение в `tag.controller.ts` (три правила сразу) разделяется заметно лучше. `CTL-6` — самый контрастный случай: у `staff.controller.ts` (CTL-5+CTL-6 вместе) разделение резкое (`_stmt` 0.13–0.17 против 0.75–0.86), а у `reservation.controller.ts` (только CTL-6, нарушение в одном из трёх методов) `_stmt` падает лишь до середины шкалы — ровно та неустойчивость на «each method», которую допущение D-02 предсказывало заранее.

## Task Commits

Each task was committed atomically:

1. **Task 1: Второй вопрос на правило по форме ТЗ A1** — `f02c106` (feat)
2. **Task 2: Три варианта подачи файла в state** — `393c7b6` (feat)
3. **Task 3: Таблица с пометками ожидания, сохранение результатов и полный прогон корпуса** — `7d0fde4` (feat, включает Rule 1 исправление двух гейтов плана)

**Plan metadata:** коммит SUMMARY.md записывается следом за этим файлом.

## Files Created/Modified

- `spike/run.ts` — `buildQuestions()` эмитит `_stmt`+`_dont`; добавлены `Variant`, `buildState()`, `parseSpecHeading()`, `buildNumberedState()`; `main()` перебирает варианты, собирает `RunRecord[]`, печатает и сохраняет таблицу через `buildResultsTable()`/`saveResults()`; `readExpected()` читает оракул только для пометки ячейки
- `.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-03-PLAN.md` — два гейта Task 3 переписаны с `grep -q 'total cost: $'` на `grep -qF 'total cost: $'` (та же BRE-ловушка, что чинилась в 01-01-PLAN.md)
- `spike/results/2026-10-01T15-20-59-241Z.md` — таблица полного прогона, легенда, `total cost: $0.003320`, `total time: 12610 ms`
- `spike/results/2026-10-01T15-20-59-241Z.json` — 45 записей (`file`, `variant`, `model`, `state`, `questions`, `answers`, `usage`, `durationMs`), без ключа и без объекта конфигурации клиента

## Decisions Made

См. `key-decisions` во frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Два automated-гейта Task 3 использовали ту же BRE-ловушку с незаэкранированным `$`, что уже чинилась в 01-01-PLAN.md**
- **Found during:** Task 3, при первом прогоне гейта `grep -q 'total cost: $' /tmp/coderail-full.log` после настоящего полного прогона
- **Issue:** `grep -q 'total cost: $'` — `$` в конце одинарных кавычек POSIX BRE трактуется как якорь конца строки, а не буквальный символ доллара; паттерн не матчит `total cost: $0.003320`. Тот же баг, тем же классом, что был исправлен в `01-01-PLAN.md` (см. 01-01-SUMMARY.md, Deviation 1) — в этом плане он появился заново в двух местах Task 3 (гейт по логу прогона и гейт по сохранённому markdown)
- **Fix:** оба вхождения переписаны на `grep -qF 'total cost: $'` (фиксированная строка)
- **Files modified:** `.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-03-PLAN.md`
- **Verification:** оба гейта перепрогнаны после правки на реальном выводе Task 3 — оба проходят (см. self-check ниже)
- **Commit:** часть `7d0fde4` (коммит Task 3)

---

**Total deviations:** 1 авто-исправление (Rule 1 — та же категория бага, что в плане 01-01, воспроизведённая в verify-командах плана 01-03).
**Impact on plan:** Ноль scope creep. Чисто техническая правка verify-команды плана, контракт задачи не менялся.

## Issues Encountered

None.

## User Setup Required

None — `TYPESAFE_API_KEY` уже настроен и подтверждён предыдущими планами; единственный платный прогон этого плана (45 запросов, $0.00332) выполнен успешно с существующим ключом.

## Next Phase Readiness

- Фаза 1 отвечает на свой вопрос целиком: две формулировки вопроса, три варианта подачи, таблица с пометками ожидания, сохранённые артефакты для фазы 3 — всё на месте.
- `spike/results/2026-10-01T15-20-59-241Z.{md,json}` — готовый вход для фазы 3 (калибровка порогов) без переделки формата.
- Наблюдения выше (раздел «Наблюдения для человека») — сырой материал для решения человека по ROADMAP критерию 5; сам вердикт (строить дальше / менять формат правил CTL-4/CTL-6 / откатываться на детерминированный код) этим планом не выносится — он выход фазы 3 и решение человека (D-15, инвариант 9).
- Блокеров нет.

---
*Phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke*
*Completed: 2026-10-01*

## Self-Check: PASSED

- FOUND: spike/run.ts (modified, contains _dont, _stmt, raw, object, numbered, all)
- FOUND: spike/results/2026-10-01T15-20-59-241Z.md
- FOUND: spike/results/2026-10-01T15-20-59-241Z.json
- FOUND: commit f02c106 (Task 1) in git log --oneline --all
- FOUND: commit 393c7b6 (Task 2) in git log --oneline --all
- FOUND: commit 7d0fde4 (Task 3) in git log --oneline --all
- Plan-level `<verification>` 1–6 re-run live in this session: all pass (≥14 unique question keys with both CTL-FM forms and full criteria; two `--dry-run --variant all` runs byte-identical; all three variants build and are dry-run-checkable; no non-node:/SDK imports and no AST parsing; full run printed `total cost: $…`/`total time: … ms` and wrote both result files; saved table covers all 15 probes and all 7 rule ids, saved JSON pins jev-1.13.0, carries full question text, and contains neither the key value nor apiKey/Authorization/headers/env)
- Item 7 (human-check) addressed above under "Наблюдения для человека" — raw material for the phase-3 human decision, not a verdict
