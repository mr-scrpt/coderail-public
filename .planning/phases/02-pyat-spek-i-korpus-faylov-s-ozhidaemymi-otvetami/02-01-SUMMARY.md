---
phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
plan: 01
subsystem: spike
tags: [spec-template, jev, typesafe-sdk, structural-validation, cr-01, controller]

requires:
  - phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke
    provides: "spike/run.ts (парсинг спеки, подстановка имени, сборка вопросов, три варианта подачи, таблица, сохранение), spike/controller.md, spike/files/*.controller.ts (15 файлов), spike/expected.json, 01-REVIEW.md (CR-01, WR-01, WR-02)"
provides:
  - "docs/spec-template.md — канонический шаблон спеки (D-09): семь ключей шапки, четыре обязательные секции"
  - "spike/controller.md приведён к шаблону: comments: false, пустая ## Decisions, version 2"
  - "spike/run.ts: Rule.dontIsClause (фикс CR-01), выбор спеки по суффиксу имени файла (D-17), синтез <CODE>-CM (D-08), подстановка {Action} для dto (D-12), структурная проверка спеки до сети (D-10), --check-specs с оценкой объёма (D-15), режим --example <kind>|all с вердиктом PASSED/FAILED (D-18/D-19), оракул с пометкой forInterest (D-20), партиальное сохранение при ошибке (WR-01), редакция ключа во всех ветках ошибок (WR-02)"
  - "node spike/run.ts --example controller: PASSED (jev-1.13.0, 3/3 варианта подачи)"
  - "Перепрогон 15 контроллеров на починенной грамматике (45 запросов, $0.003528), сохранён в spike/results/ рядом со старым"
affects: [02-02, 02-03, 02-04, 02-05, 02-06]

actuals:
  tokens: 126259
  tasks: 3
  commits: 3
  plan_head_before: 040c44fc69620b0dc6c2b28bdbd460d72591c81d
  plan_head_after: cce557dc59d64cf82f0d653b8cde009030a0dd47

tech-stack:
  added: []
  patterns:
    - "Выбор спеки по суффиксу имени файла (kindFromFileName → specPathForKind), парсинг кэшируется в Map внутри одного прогона (memo, не загрузчик)"
    - "Правило, синтезируемое кодом (Members, comments, Decisions-строки), всегда несёт dontIsClause: false; правило, написанное человеком после DON'T —, несёт dontIsClause: true — единственный способ правильно собрать обратный вопрос"
    - "Структурная проверка спеки — чистая функция без сети и без модели, вызывается до resolveApiKey() для каждого вида, который реально понадобится прогону"

key-files:
  created:
    - docs/spec-template.md
    - .planning/phases/02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami/COVERAGE.md
    - spike/results/2026-10-02T10-35-21-238Z.md
    - spike/results/2026-10-02T10-35-21-238Z.json
  modified:
    - docs/spec-format.md
    - spike/controller.md
    - spike/run.ts

key-decisions:
  - "CR-01 чинится через новое поле Rule.dontIsClause, а не через буквальное условие «есть dontPhrase», как предлагал вариант A ревью фазы 1 — буквальное условие регрессировало бы CTL-FM_dont, единственный уже корректный вопрос"
  - "Формулировки CTL-3 и CTL-4 DON'T переписаны (D-19, тест на дрейф спеки): добавлено явное подлежащее «some method» вместо безличной конструкции — обе проходят Example после правки"
  - "Статья CTL-FM, синтезируемая кодом, укорочена: убрано предложение «Anything else is a violation.» — оно мешало _stmt подняться выше 0.7 в варианте raw"
  - "CTL-CM dontPhrase переписан с «a comment of any kind» на «an inline or block comment, anywhere in the file» — так же для прохождения Example"
  - "Expected.json принимает и массив, и объект {violations, forInterest: true} — одно место истины вместо второго файла (D-20)"

requirements-completed: [SPEC-01, SPEC-03, SPEC-04]

coverage:
  - id: D1
    description: "docs/spec-template.md — канонический шаблон спеки с семью ключами шапки и четырьмя обязательными секциями"
    requirement: SPEC-01
    verification:
      - kind: other
        ref: "grep -q '^## Members|^## Decisions|^## Rules|^## Example' docs/spec-template.md"
        status: pass
    human_judgment: false
  - id: D2
    description: "spike/controller.md приведён к шаблону (comments: false, пустая ## Decisions, version 2) и остаётся живым образцом для спек 02-02"
    requirement: SPEC-01
    verification:
      - kind: other
        ref: "grep -q '^comments: false' spike/controller.md; grep -q '^## Decisions' spike/controller.md"
        status: pass
    human_judgment: false
  - id: D3
    description: "Rule.dontIsClause фиксит CR-01: обратный вопрос клаузы уходит как есть, обратный вопрос именной группы (FM/CM) сохраняет приставку-подлежащее"
    verification:
      - kind: other
        ref: "node spike/run.ts --dry-run --files book.controller.ts — CTL-FM_dont начинается с «The file contains», CTL-1_dont — нет"
        status: pass
    human_judgment: false
  - id: D4
    description: "Выбор спеки по суффиксу имени файла (D-17): SPEC_PATH-константа убрана, kindFromFileName/specPathForKind/Map-память заменяют жёсткую привязку к controller.md"
    verification:
      - kind: other
        ref: "grep -c 'SPEC_PATH' spike/run.ts == 0"
        status: pass
    human_judgment: false
  - id: D5
    description: "Структурная проверка спеки (D-10): пять проверок (ключи шапки, состав/порядок секций, лимит Decisions, префикс/уникальность id, наличие DON'T) — отказывает до сети и до ключа"
    verification:
      - kind: other
        ref: "сломанная спека (## Zzextra): --check-specs и обычный прогон оба завершаются кодом 1, без 'total cost: $' в выводе"
        status: pass
    human_judgment: false
  - id: D6
    description: "--check-specs печатает приближённый объём спеки (символы÷4) с лимитом 1500, без ключа и без сети"
    requirement: SPEC-03
    verification:
      - kind: other
        ref: "env -u TYPESAFE_API_KEY node spike/run.ts --check-specs → 'spec controller: OK — 795 tokens (limit 1500)', код 0"
        status: pass
    human_judgment: false
  - id: D7
    description: "Режим --example <kind> вырезает код из ## Example спеки, подставляет Book, прогоняет все три варианта и печатает единственный во всей фазе вердикт по порогам 0.7/0.3"
    requirement: SPEC-04
    verification:
      - kind: other
        ref: "node spike/run.ts --example controller → 'example controller: PASSED', код 0 (jev-1.13.0, реальный запрос)"
        status: pass
    human_judgment: true
    rationale: "Вердикт получен от живой модели jev-1.13.0, наблюдалась чувствительность к формулировке на границе порога 0.7 (CTL-FM_stmt колебался 0.67–0.70 между прогонами) — человек должен знать, что эта спека работает на границе допуска, а не с большим запасом"
  - id: D8
    description: "Оракул expected.json принимает и string[], и {violations, forInterest: true}; пометка никогда не попадает в questions/state"
    verification:
      - kind: other
        ref: "node -e проверка Object.keys(perFile[file][variant]).sort() === ['questions','state']; живой запрос с forInterest:true прошёл без ошибок"
        status: pass
    human_judgment: false
  - id: D9
    description: "WR-01: ошибка посреди прогона сохраняет уже накопленные записи в spike/results/, код выхода — через process.exitCode"
    verification:
      - kind: other
        ref: "node spike/run.ts --files book.controller.ts,ghost.controller.ts → код 1, 'partial results saved:', сохранённый JSON содержит ровно 1 запись"
        status: pass
    human_judgment: false
  - id: D10
    description: "WR-02: значение ключа редактируется во всех ветках ошибок, кроме APIConnectionError (которая и так не печатает .message)"
    verification:
      - kind: other
        ref: "TYPESAFE_API_KEY=bogus node spike/run.ts --files book.controller.ts → код 1, значение bogus-ключа не встречается в выводе"
        status: pass
    human_judgment: false
  - id: D11
    description: "Контроллеры перепрогнаны на починенной грамматике (45 запросов), старый результат фазы 1 остался нетронутым как история"
    verification:
      - kind: other
        ref: "git status --porcelain spike/results/2026-10-01T15-20-59-241Z.md — пусто; ls spike/results/*.md — 2 файла"
        status: pass
    human_judgment: false

duration: 70min
completed: 2026-10-02
status: complete
---

# Phase 2 Plan 1: Сквозной срез — шаблон, controller по шаблону, CR-01, Example-режим Summary

**`spike/run.ts` теперь выбирает спеку по суффиксу файла, шлёт грамматически целый обратный вопрос (CR-01), проверяет структуру спеки до сети, и `--example controller` печатает настоящий вердикт PASSED от `jev-1.13.0`.**

## Performance

- **Duration:** ~70 min
- **Tasks:** 3
- **Files modified/created:** 7 (3 modified, 4 created)

## Accomplishments

- `docs/spec-template.md` — канонический шаблон спеки по D-09: семь ключей шапки в фиксированном порядке, строка-заголовок, четыре обязательные секции (`## Members`, `## Decisions`, `## Rules`, `## Example`), без Sources.
- `spike/controller.md` приведён к шаблону: `comments: false`, пустая `## Decisions`, `version: 2`. Текст правил `CTL-1`/`CTL-2`/`CTL-5`/`CTL-6` не тронут; `CTL-3`/`CTL-4` DON'T переписаны (ниже, тест на дрейф спеки).
- CR-01 исправлен полем `Rule.dontIsClause`: клауза, написанная человеком после `DON'T —`, уходит обратным вопросом как есть; именная группа, синтезированная кодом (`<CODE>-FM`, новый `<CODE>-CM`), по-прежнему получает приставку «The file contains». Буквальный вариант A из `01-REVIEW.md` (`rule.dontPhrase ? … : …`) был бы регрессией — `CTL-FM`'s `dontPhrase` truthy, но именная группа.
- Спека выбирается по суффиксу имени файла (`<name>.<kind>.ts` → `spike/<kind>.md`), регулярки параметризованы `code` из шапки спеки, глобальная константа `SPEC_PATH` убрана; разобранные спеки держатся в `Map` на время одного прогона (не загрузчик, не кэш на диске). Добавлен `--kind <kind>`.
- `<CODE>-CM` синтезируется из флага `comments: false` по тому же приёму, что `<CODE>-FM` из Members.
- Подстановка `{Action}` реализована для dto (разбор имени по первому дефису); остальные четыре вида не затронуты.
- Структурная проверка спеки (D-10): пять детерминированных проверок (состав шапки, состав/порядок секций, лимит `## Decisions` ≤ 3 строк, префикс/уникальность id, наличие DON'T у каждого правила) — первая операция для каждого нужного прогону вида, раньше резолва ключа. `--check-specs` дополнительно печатает приближённый объём (символы ÷ 4) с лимитом 1500.
- Режим `--example <kind>|all` (D-18/D-19): вырезает код из `## Example`, подставляет `Book` (+ `Create` для dto), прогоняет три варианта подачи и печатает единственный во всей фазе вердикт по порогам 0.7/0.3.
- `spike/expected.json` принимает и старую форму (`string[]`), и новую (`{violations, forInterest: true}`); пометка видна в таблице (`†`) и никогда не попадает в `questions`/`state`. Заодно закрыт IN-02 из `01-REVIEW.md` — явная ошибка на отсутствующем/невалидном JSON.
- WR-01: ошибка посреди прогона сохраняет уже накопленные записи, код выхода — через `process.exitCode`, без `process.exit()` внутри `catch`.
- WR-02: значение ключа редактируется во всех ветках ошибок, кроме `APIConnectionError` (issue #14 остаётся в силе).
- `docs/spec-format.md` §3–4 приведён к шаблону: убраны `owner`/`layer`/`retired`/Sources, добавлен `comments`, DON'T явно требует клаузу, `## Decisions` — обязательная и может быть пустой секция, записана причина правки (D-09).
- Контроллеры перепрогнаны на починенной грамматике (45 запросов, $0.003528, 12.8с); результат фазы 1 остался нетронутым как история.

## Task Commits

1. **Task 1: Сквозной срез — шаблон, controller по шаблону, CR-01, выбор спеки по суффиксу, режим Example** — `742b6f7` (feat)
2. **Task 2: Структурная проверка, оценка объёма, расширение оракула** — `e80e3dc` (feat)
3. **Task 3: Партиальное сохранение, редакция ключа, перепрогон контроллеров** — `cce557d` (feat)

**Plan metadata:** (this commit, docs only)

## Files Created/Modified

- `docs/spec-template.md` — канонический шаблон спеки (D-09)
- `docs/spec-format.md` — §3–4 приведены к шаблону, ссылка на spec-template.md, требование клаузы для DON'T
- `spike/controller.md` — `comments: false`, `## Decisions` (пустая), `version: 2`, переформулированы `CTL-3`/`CTL-4` DON'T
- `spike/run.ts` — `dontIsClause`, выбор спеки по суффиксу, синтез `<CODE>-CM`, `{Action}` для dto, структурная проверка, `--check-specs`, `--example`, оракул с `forInterest`, партиальное сохранение, редакция ключа
- `.planning/phases/02-.../COVERAGE.md` — заявление об отсутствии новой внешней API-поверхности
- `spike/results/2026-10-02T10-35-21-238Z.{md,json}` — перепрогон 15 контроллеров после фикса CR-01

## Decisions Made

См. `key-decisions` во frontmatter. Главное техническое уточнение: CR-01 закрыт не буквальным вариантом A из ревью фазы 1 (`rule.dontPhrase ? … : …`), а различением по происхождению фразы (клауза человека vs именная группа кода) — иначе фикс сломал бы уже корректный `CTL-FM_dont`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug, через D-19 «тест на дрейф спеки»] Example спеки `controller.md` не проходил собственную проверку до правки формулировок**
- **Found during:** Task 1, шаг 5 (прогон `--example controller`)
- **Issue:** Первый прогон после реализации Example-режима дал `FAILED`: `CTL-FM_stmt` (0.67, нужно >0.7), `CTL-3_dont`/`CTL-4_dont` (0.32–0.54, нужно <0.3) — квантор «each method» у `CTL-3`/`CTL-4`, как и предсказано в `02-RESEARCH.md` (Pitfall 3), разделял слабее уровня файла/класса.
- **Fix:** Перепробовано несколько формулировок (протокол D-19 — править и перепрогонять, пока не пройдёт или не станет ясно, что это наблюдение): (а) merge двух предложений FM в одно с «and nothing else» — результат стал ХУЖЕ (0.34–0.47), откачено; (б) CTL-3/CTL-4 DON'T переписаны на безличную → «some method …» — это сработало, обе прошли во всех трёх вариантах; (в) статья FM, синтезируемая кодом, укорочена (убрано «Anything else is a violation.») — подняло `CTL-FM_stmt` выше 0.7 в большинстве прогонов, но граница осталась тонкой (0.67–0.70, колеблется между прогонами — модель «jaggedness», задокументированная в `docs/research.md`); (г) `CTL-CM` dontPhrase переписан с «a comment of any kind» на «an inline or block comment, anywhere in the file» — закрыл оставшийся сбой в варианте `object`.
- **Files modified:** `spike/controller.md` (CTL-3, CTL-4 DON'T), `spike/run.ts` (`parseMembersRule` statement, `parseCommentsRule` dontPhrase)
- **Verification:** `node spike/run.ts --example controller` → `PASSED`, повторено трижды подряд для проверки стабильности
- **Committed in:** `742b6f7`

---

**Total deviations:** 1 auto-fixed (Rule 1, через предусмотренный планом протокол D-19 — это не отклонение от процесса, а именно то, для чего Example-режим спроектирован: ловить дрейф формулировки спеки до того, как он попадёт в 02-02...02-06).
**Impact on plan:** Необходимо для выполнения acceptance criteria Task 1 (`example controller: PASSED`). Записано здесь по прямому требованию `<output>` плана — это прямой вход для записки фазы 3.

## Как изменились колонки обратного вопроса после починки CR-01 (сравнение с прогоном фазы 1)

Сравнение `spike/results/2026-10-01T15-20-59-241Z.md` (до фикса) и `spike/results/2026-10-02T10-35-21-238Z.md` (после):

- **`CTL-FM_dont` не изменился** (ожидаемо: его `dontPhrase` — именная группа, `dontIsClause: false`, формула сборки вопроса та же, что была). Пример `author.controller.ts [raw]`: 0.90* → 0.90*.
- **`CTL-1_dont`…`CTL-6_dont` (клаузы, `dontIsClause: true`) выросли на чистых файлах**, оставаясь ниже порога 0.3 почти везде. Пример `book.controller.ts [raw]`: `CTL-1_dont` 0.09 → 0.22; `[object]`: 0.03 → 0.13; `[numbered]`: 0.06 → 0.16. Это ожидаемо: раньше вопрос был грамматически разорван («The file contains a second class steals...») и, видимо, читался моделью менее уверенно как утверждение о нарушении; теперь вопрос — целое предложение, и модель отвечает на него более «охотно» в обе стороны (выше базовый уровень, но порог 0.3 пока держит).
- **На нарушенных файлах `_dont` остаётся высоким**, как и раньше: `tag.controller.ts [raw]` (3 нарушения) — `CTL-3_dont` 0.47*, `CTL-4_dont` 0.83*, `CTL-5_dont` 0.56* — похоже на дособытийный паттерн, вопрос по-прежнему разделяет направление.
- **Известная слабость «each method» не исчезла и сдвинулась**: в фазе 1 слабыми были `CTL-4`/`CTL-6`; после фикса грамматики слабым местом стал в основном `reservation.controller.ts` → `CTL-6` (0.45–0.54, зона неопределённости во всех трёх вариантах) — тот же паттерн из `01-03-SUMMARY.md`, другая конкретная пара файл/правило. Это не регрессия фикса, а то же самое ограничение подхода «файл целиком» (`docs/research.md` §1), задокументированное в `02-RESEARCH.md` как Pitfall 3.

Вывод для записки фазы 3: починка CR-01 не ухудшила разделение, но сдвинула базовый уровень `_dont` вверх на чистых файлах — порог 0.3 всё ещё держит на данных этого прогона, но запас сократился; калибровка порогов (отложена до фазы 3) должна учитывать этот сдвиг, а не только формулировку правила.

## Issues Encountered

Нет сверх задокументированного выше в «Deviations from Plan».

## User Setup Required

Нет — `TYPESAFE_API_KEY` уже был в окружении процесса на момент исполнения, отдельная настройка не требовалась.

## Next Phase Readiness

- Шаблон, структурная проверка, Example-режим и вся генерализация скрипта готовы для плана 02-02 (четыре новые спеки: service, repository, entity, dto) — каждую новую спеку можно сразу прогонять через `--example <kind>` для самопроверки дрейфа.
- `--check-specs` и `--kind` готовы для планов корпуса (02-03…02-06).
- Наблюдение для фазы 3 записано выше (сдвиг базового уровня `_dont`, сохраняющаяся слабость квантора «each method» на `reservation.controller.ts`/`CTL-6`) — не блокер, не повод менять пороги сейчас.

---
*Phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami*
*Completed: 2026-10-02*

## Self-Check: PASSED

- FOUND: `docs/spec-template.md`
- FOUND: `.planning/phases/02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami/COVERAGE.md`
- FOUND: `spike/results/2026-10-02T10-35-21-238Z.md`
- FOUND: `spike/results/2026-10-02T10-35-21-238Z.json`
- FOUND commit `742b6f7` (Task 1)
- FOUND commit `e80e3dc` (Task 2)
- FOUND commit `cce557d` (Task 3)
- Re-ran `node spike/run.ts --example controller` three times after the final commit: `PASSED` each time
- Re-ran `node spike/run.ts --check-specs`: `spec controller: OK — 795 tokens (limit 1500)`, exit 0
- `git status --porcelain spike/results/2026-10-01T15-20-59-241Z.md`: empty (phase 1 history untouched)
