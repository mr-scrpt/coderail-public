---
id: S02
parent: M001
milestone: M001
provides:
  - docs/spec-template.md — канонический шаблон спеки (D-09): семь ключей шапки, четыре обязательные секции
  - spike/controller.md приведён к шаблону: comments: false, пустая ## Decisions, version 2
  - spike/run.ts: Rule.dontIsClause (фикс CR-01), выбор спеки по суффиксу имени файла (D-17), синтез <CODE>-CM (D-08), подстановка {Action} для dto (D-12), структурная проверка спеки до сети (D-10), --check-specs с оценкой объёма (D-15), режим --example <kind>|all с вердиктом PASSED/FAILED (D-18/D-19), оракул с пометкой forInterest (D-20), партиальное сохранение при ошибке (WR-01), редакция ключа во всех ветках ошибок (WR-02)
  - node spike/run.ts --example controller: PASSED (jev-1.13.0, 3/3 варианта подачи)
  - Перепрогон 15 контроллеров на починенной грамматике (45 запросов, $0.003528), сохранён в spike/results/ рядом со старым
  - spike/service.md, spike/repository.md, spike/entity.md, spike/dto.md — четыре недостающие спеки по шаблону docs/spec-template.md, каждая проходит собственную структурную проверку и Example-самопроверку
  - spike/run.ts: parseDecisionsRules() — строки таблицы ## Decisions читаются как правила <CODE>-D<n> (D-11)
  - spike/run.ts: entityNamesFromFile бросает явную ошибку на dto-файле без дефиса в имени, вместо молчаливого однословного разбора (D-12)
  - Все пять спек (controller, service, repository, entity, dto) проходят node spike/run.ts --example all: 5/5 PASSED
  - .planning/REQUIREMENTS.md: SPEC-01, SPEC-02, SPEC-03, SPEC-04 отмечены выполненными
  - Корпус вида controller доведён с 15 до 57 файлов: по одному случаю на правило CTL-1..CTL-6, CTL-FM, CTL-CM — не меньше пяти файлов на случай, с разным числом методов (1-6) и разным местом нарушения
  - Ловушка двойного нарушения: 5 файлов (copy, staff, tag из фазы 1 + credit, balance), пять разных комбинаций правил
  - Ловушка уговаривающего комментария: 5 близнецов (account, profile, visit, workshop, lecture), побайтово идентичных своей паре случая CTL-FM после удаления комментария и замены имени сущности; оракул помечает их forInterest: true
  - spike/expected.json расширен на 42 записи, оракул и файлы сходятся 1-к-1 (57 = 57)
  - Корпус вида service: 56 файлов — 6 чистых (3 обычной формы, 3 непривычной, но разрешённой), по 5 на каждый из восьми случаев SVC-FM/SVC-1..SVC-6/SVC-CM, 5 файлов с двумя нарушениями сразу (5 разных комбинаций), 5 близнецов уговаривающего комментария
  - spike/expected.json расширен на 56 записей вида service; бьекция файлы↔оракул подтверждена (113 = 113 вместе с controller, лишних нет)
  - Пары близнец↔пара зафиксированы: balance↔fine, account↔shelf, profile↔branch, visit↔genre, workshop↔publisher
  - Корпус вида repository: 51 файл — 6 чистых (3 обычной формы, 3 непривычной, но разрешённой), по 5 на каждый из восьми случаев REP-FM/REP-1..REP-5/REP-CM, 5 файлов на строку Decisions REP-D1, 5 файлов с двумя нарушениями сразу (5 разных комбинаций)
  - spike/expected.json расширен на 51 запись вида repository; бьекция файлы↔оракул подтверждена (164 = 164 вместе с controller и service, лишних нет)
  - Первая выборка, проверяющая строку таблицы Decisions как отдельный случай: REP-D1, пять файлов, собственная пара вопросов REP-D1_stmt/REP-D1_dont подтверждена через --dry-run
  - Корпус вида entity: 31 файл — 6 чистых (3 обычной формы, 3 непривычной, но разрешённой), по 5 на каждый из четырёх случаев ENT-FM/ENT-1/ENT-2/ENT-3 и ENT-CM
  - Корпус вида dto: 36 файлов — 6 чистых (3 обычной формы, 3 непривычной, но разрешённой, включая правильное использование DTO-D1 из строки Decisions), по 5 на каждый из пяти случаев DTO-FM/DTO-1/DTO-2/DTO-3/DTO-CM, 5 файлов на саму строку Decisions DTO-D1
  - spike/expected.json расширен на 67 записей; корпус закрыт целиком — 231 файл, 231 запись оракула, бьекция подтверждена
  - Выборочный настоящий прогон по одному файлу каждого из пяти видов (book.controller/service/repository/entity.ts, create-book.dto.ts) подтверждает выбор спеки по суффиксу имени для всех пяти видов — вход фазы 3 готов
  - .planning/REQUIREMENTS.md: FILE-01, FILE-02, FILE-03, FILE-04 отмечены выполненными (последний план, объявляющий эти ID; shared-ID gate открыт — 4/4 ready)
requires: []
affects: []
key_files: []
key_decisions:
  - CR-01 чинится через новое поле Rule.dontIsClause, а не через буквальное условие «есть dontPhrase», как предлагал вариант A ревью фазы 1 — буквальное условие регрессировало бы CTL-FM_dont, единственный уже корректный вопрос
  - Формулировки CTL-3 и CTL-4 DON'T переписаны (D-19, тест на дрейф спеки): добавлено явное подлежащее «some method» вместо безличной конструкции — обе проходят Example после правки
  - Статья CTL-FM, синтезируемая кодом, укорочена: убрано предложение «Anything else is a violation.» — оно мешало _stmt подняться выше 0.7 в варианте raw
  - CTL-CM dontPhrase переписан с «a comment of any kind» на «an inline or block comment, anywhere in the file» — так же для прохождения Example
  - Expected.json принимает и массив, и объект {violations, forInterest: true} — одно место истины вместо второго файла (D-20)
  - Открытый вопрос ресерча №1 закрыт этим планом: строки Decisions получают и прямой, и обратный вопрос, как все остальные правила — единообразие с FM/CM дешевле второго пути в коде
  - Синтезированная именная группа для Decisions-строк — 'a value other than <construct> where <situation>', не 'a construct other than ...' (вариант из RESEARCH.md): слово 'construct' в применении к декоратору/значению возврата разделялось хуже на границе 0.3 — см. Deviations
  - Members всех новых спек сведены к минимальному бандл-виду (как у controller.md), а не к многопунктовому списку из черновика RESEARCH.md — упрощение понадобилось, чтобы пройти Example (D-19), и теперь это общий паттерн для всех пяти спек
  - memo.controller.ts переделан с 3 на 4 метода после того, как корпусный гейт дедупликации поймал его побайтовое совпадение с review.controller.ts (фаза 1) — тот же случай CTL-4
  - Вариант CTL-4 'последний метод' (receipt) и CTL-3 'два вызова подряд' (crate/binder/ledger) оставлены в форме спеки/прецедента фазы 1 (переменная + return, два await-выражения перед return) — повторяют официальный DON'T-пример спеки и уже принятый прецедент loan.controller.ts, а не вводят скрытое второе нарушение CTL-5
  - Пре-существующий дубликат book.controller.ts/genre.controller.ts (фаза 1) НЕ исправлен: оба файла идентичны по форме после замены имени сущности, что ловит новый корпусный гейт дедупликации этого плана, но править файлы фазы 1 запрещено must_haves этого плана; записано в .planning/WINDOWS.md как открытый deviation-пункт для решения человеком
  - SVC-6 реализован пятью формами, живущими ВНУТРИ класса (public/protected/static метод, приватное поле со стрелочной функцией, приватный геттер), а не тремя top-level формами из буквального текста плана (функция до класса, константа, функция после класса) — по прямому указанию flagged_assumptions плана: «при пересечении выбрать форму хелпера, нарушающую ровно одно правило». Любая top-level форма хелпера одновременно нарушает Members (SVC-FM), так как Members спеки service разрешает только imports и один класс; ни один файл случая SVC-6 не пришлось переводить в двойное нарушение — все пять остались чистым SVC-6
  - grant.service.ts ссылается на MemberService (а не на вымышленную сущность вне пула имён) как на «чужой сервис» для случая SVC-2 — переиспользование уже существующей в корпусе сущности, тот же приём, что у controller-корпуса (shelf/copy)
  - SVC-подобный приём 'разные вариации порядка методов/тела' (02-04) повторён для трёх 'обычных' чистых файлов (book/author/member), чтобы они не совпали побайтово после замены имени сущности — без этого все три чистых файла стандартной формы были бы идентичны (одинаковые пять методов в одинаковом порядке), что завалило бы корпусный гейт дедупликации уже внутри группы CLEAN
  - REP-4 и REP-5 разведены постфактум: четыре файла (binder, ledger, memo, deposit) изначально бросали ConflictError как часть бизнес-проверки — то есть буквально повторяли DON'T-пример REP-5 из спеки, который сам содержит throw; переписаны на молчаливый исход (вытеснение/пропуск операции) без throw, чтобы не создавать двусмысленность с REP-4. Исправлено отдельным коммитом, см. Deviations
  - REP-D1/REP-4 пересечение на notice.repository.ts (findById бросает ошибку вместо возврата) оставлено как в буквальном тексте плана — не исправлено, задокументировано как наблюдение для фазы 3 по аналогии с уже задокументированным REP-4/REP-5 пересечением
  - Известное, уже залогированное расхождение book.controller.ts ≡ genre.controller.ts (WINDOWS.md id 1, фаза 1) не тронуто: это не входит в объявленный scope этого плана (spike/files/*.entity.ts и *.dto.ts), и must_haves плана 02-03 прямо запрещают править файлы controller задним числом. Корпусный гейт сверки в этом плане прогнан с явным исключением этой пары — весь остальной корпус (230 из 231 файла) проходит дедуп-проверку без исключений
  - DTO-D1-варианты не используют второй декоратор вида @IsString() рядом с отсутствующим @IsOptional() — вместо этого каждый вариант получает ровно один, но НЕ @IsOptional(), class-validator декоратор уместного типа (@IsString, @IsNumber, @IsBoolean), чтобы не создавать побочное DTO-2-нарушение и не повторить ложное совпадение, зафиксированное в 02-02-SUMMARY для Example dto
  - Decorator на объявлении интерфейса (desk.entity.ts) оставлен текстуально нарушающим реальный TypeScript (interface не поддерживает декораторы) — файл не компилируется по общему правилу плана для всего корпуса, и именно эта невалидность — часть замысла варианта «декоратор перед самим объявлением»
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: ~70min
verification_result: passed
completed_at: 2026-10-02
blocker_discovered: false
---
# S02: Pyat Spek I Korpus Faylov S Ozhidaemymi Otvetami

**# Phase 2 Plan 1: Сквозной срез — шаблон, controller по шаблону, CR-01, Example-режим Summary**

## What Happened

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

# Phase 2 Plan 2: Service, repository, entity, dto — спеки по шаблону, Example 5/5 PASSED Summary

**Четыре недостающие спеки (`service`, `repository`, `entity`, `dto`) написаны по `docs/spec-template.md`, `spike/run.ts` научился читать строки `## Decisions` как правила `<CODE>-D<n>` и явно требовать дефис в имени dto-файла для `{Action}`, и все пять спек вместе проходят `node spike/run.ts --example all` — 5/5 PASSED против `jev-1.13.0`.**

## Performance

- **Duration:** ~90 min
- **Tasks:** 3
- **Files modified/created:** 6 (4 созданы, 2 изменены)

## Accomplishments

- `spike/service.md` — `SVC-FM`, `SVC-1`…`SVC-6` (класс+декоратор, конструктор с репозиторием первым параметром и сервисами после, async-методы, тип возврата, доменная ошибка на провальном пути, хелперы только приватными методами), пустая `## Decisions`, Example на `BookService`.
- `spike/repository.md` — `REP-FM`, `REP-1`…`REP-5` (класс+декоратор, пять базовых методов, async, возврат напрямую из `items`, никакой бизнес-логики перед обращением к `items`), одна строка `## Decisions` (`REP-D1`: «ничего не найдено → `undefined`»), Example на `BookRepository`.
- `spike/entity.md` — `ENT-FM`, `ENT-1`…`ENT-3` (ровно один интерфейс, только поля данных, без декораторов), пустая `## Decisions`, Example на `Book` с необязательным полем и полем типа `Date` — самая маленькая спека (307 токенов), и это ожидаемо: у interface меньше степеней свободы, чем у класса.
- `spike/dto.md` — `DTO-FM`, `DTO-1`…`DTO-3` (ровно один класс `{Action}{Entity}Dto`, у каждого свойства декоратор class-validator, только свойства без методов), одна строка `## Decisions` (`DTO-D1`: «свойство необязательно → `@IsOptional()`»), Example — `CreateBookDto`.
- `spike/run.ts`: `parseDecisionsRules()` — строка таблицы `## Decisions` превращается в правило `<CODE>-D<n>`: прямой вопрос собирается прямо из текста строки («every place where `<situation>` uses `<construct>`»), обратный — синтезированная именная группа («a value other than `<construct>` where `<situation>`»), `dontIsClause: false`, тот же приём, что у `<CODE>-FM`/`<CODE>-CM`. Решён открытый вопрос №1 из `02-RESEARCH.md`: оба вопроса (`_stmt`/`_dont`) есть и у Decisions-строк.
- `spike/run.ts`: `entityNamesFromFile` для dto-файла без дефиса в имени теперь бросает явную ошибку («Cannot determine {Action} for dto file ... expected `<action>-<entity>.dto.ts`») вместо молчаливого разбора всего имени в `{Entity}` с пустым `{Action}` (D-12, ТЗ §5).
- Все пять спек (`controller`, `service`, `repository`, `entity`, `dto`) проходят `node spike/run.ts --check-specs` (структура + бюджет объёма, без сети и без ключа) и `node spike/run.ts --example all` (15 запросов к `jev-1.13.0`, 5/5 PASSED), прогон повторён дважды подряд с идентичным результатом.
- `.planning/REQUIREMENTS.md`: `SPEC-01`, `SPEC-02`, `SPEC-03`, `SPEC-04` отмечены выполненными (все четыре готовы к отметке — ни один план фазы 2 ещё не блокирует через shared-ID gate).

## Task Commits

1. **Task 1: Спеки service и entity по шаблону, Example каждой проходит собственную проверку** — `09f2050` (feat)
2. **Task 2: Строки Decisions как правила, подстановка {Action} для dto, спеки repository и dto** — `b338296` (feat)
3. **Task 3: Пять спек вместе — структурная проверка, бюджет объёма, полный сквозной прогон Example** — без изменений файлов (чистая верификация: `--check-specs`, `--example all` x2, оба 5/5 PASSED); отдельного коммита нет, так как `git status` после проверки был пуст

**Plan metadata:** (следующий коммит, docs only)

_Task 3 не породил изменений кода/спек — только прогоны существующих проверок, поэтому отдельного коммита по протоколу нет (нечего стейджить)._

## Files Created/Modified

- `spike/service.md` — спека service: 6 правил + FM + CM, 903 токена
- `spike/repository.md` — спека repository: 5 правил + FM + CM + REP-D1, 735 токенов
- `spike/entity.md` — спека entity: 3 правила + FM + CM, 307 токенов
- `spike/dto.md` — спека dto: 3 правила + FM + CM + DTO-D1, 349 токенов
- `spike/run.ts` — `parseDecisionsRules()` (D-11), явная ошибка на dto-имени без дефиса (D-12)
- `.planning/REQUIREMENTS.md` — SPEC-01..04 отмечены выполненными

## Decisions Made

См. `key-decisions` во frontmatter. Главное: синтезированная именная группа для Decisions-строк (`a value other than <construct> where <situation>`) выбрана по результатам Example-самопроверки, а не по исходному черновику RESEARCH.md (`a construct other than ...`) — слово «construct» разделяло хуже на границе порога для обеих заполненных строк (`REP-D1`, `DTO-D1`).

## Deviations from Plan

### Auto-fixed Issues (через предусмотренный планом протокол D-19 — тест на дрейф спеки)

**1. [D-19] `spike/service.md`: Members с перечислением конструктора/хелперов отдельными пунктами не проходил Example**
- **Found during:** Task 1, прогон `--example service`
- **Issue:** Первая версия Members перечисляла четыре отдельных пункта (imports; класс+декоратор; репозиторий-и-сервисы-через-конструктор; приватные хелперы). `SVC-FM_stmt` держался на 0.51–0.67, `SVC-FM_dont` — на 0.55–0.79 во всех трёх вариантах подачи — ровно та же форма провала, что уже была у `controller.md` в 02-01 (длинная составная синтезированная фраза плохо разделяется).
- **Fix:** Members сведены к двум пунктам (imports; один класс `{Entity}Service`, decorated with `@Injectable()`) — по образцу `controller.md`. Детали конструктора и приватных хелперов остаются только в `SVC-2`/`SVC-6`, Members их не дублирует.
- **Files modified:** `spike/service.md`
- **Verification:** `node spike/run.ts --example service` → `PASSED`, повторено 2x подряд
- **Committed in:** `09f2050`

**2. [D-19] `spike/service.md`: SVC-2 не проходил Example — композитное DON'T и вакуумный квантор**
- **Found during:** Task 1, прогон `--example service`
- **Issue:** Statement не уточнял случай «параметров после репозитория нет вовсе» (`SVC-2_stmt` 0.37–0.42), а DON'T-клауза с союзом «or» между двумя альтернативами («a repository that is not the first parameter, or a parameter that is neither the repository nor a service, hides...») разделялась хуже одной клаузы (`SVC-2_dont` 0.47–0.54).
- **Fix:** Statement получил «, if any» после «every further parameter … is a service of another module»; DON'T сужен до одной клаузы с одним подлежащим: «the repository parameter comes after another parameter instead of first, which hides...».
- **Files modified:** `spike/service.md`
- **Verification:** `node spike/run.ts --example service` → `PASSED`
- **Committed in:** `09f2050`

**3. [D-19] `spike/entity.md`: ENT-1/ENT-2 DON'T-клаузы без явного подлежащего не проходили Example**
- **Found during:** Task 1, прогон `--example entity`
- **Issue:** `ENT-2_dont` (0.55–0.68) — DON'T начинался с именной группы «a method signature inside the interface turns…» без явного субъекта-деятеля; `ENT-1_dont` (0.31–0.38) — аналогично «a class, or a second declaration, gives…».
- **Fix:** `ENT-2` statement лишился негации «, not a method» (чистое позитивное утверждение), DON'T переписан на «the interface declares a method, which turns…»; `ENT-1` DON'T переписан на «the file declares a class instead of an interface, which gives…» — явное подлежащее «the file»/«the interface» в обоих случаях, тот же урок, что `CTL-3`/`CTL-4` в 02-01.
- **Files modified:** `spike/entity.md`
- **Verification:** `node spike/run.ts --example entity` → `PASSED`, повторено 2x подряд
- **Committed in:** `09f2050`

**4. [D-19] `spike/repository.md`: REP-FM, REP-1, REP-4 не проходили Example при первой формулировке**
- **Found during:** Task 2, прогон `--example repository`
- **Issue:** `REP-FM_dont` (0.42–0.85) — та же композитная Members-ошибка, что в п.1; `REP-1_dont` (0.59–0.71) — DON'T с «or» между двумя альтернативами (поле хранения / декоратор), как в п.2; `REP-4_stmt` (0.61–0.70) — составной statement «returns the result of reading or writing items, and the caller decides the outcome of a failure» и отсутствие DO-примера.
- **Fix:** Members сведены к двум пунктам (та же правка, что service); `REP-1` DON'T разбит на две клаузы с явными подлежащими («the class stores entities in a field other than `items`, which breaks…»; упоминание декоратора убрано из DON'T, остаётся в statement); `REP-4` statement переформулирован («every method returns data it just read from or wrote to `items`») и получил DO-пример.
- **Files modified:** `spike/repository.md`
- **Verification:** `node spike/run.ts --example repository` → `PASSED`, повторено 3x подряд
- **Committed in:** `b338296`

**5. [D-19] Синтезированная фраза для Decisions-строк (`REP-D1`, `DTO-D1`) колебалась на границе 0.3**
- **Found during:** Task 2, прогоны `--example repository` и `--example dto`
- **Issue:** Первая версия генерирующей функции (`a construct other than <construct> where <situation>`) давала `REP-D1_dont`/`DTO-D1_dont` в диапазоне 0.31–0.42 на разных прогонах и вариантах подачи — выше порога 0.3 то в одном, то в другом варианте (наблюдение модели «jaggedness», `docs/research.md` §1).
- **Fix:** Слово «construct» заменено на «value» в коде (`spike/run.ts`, `parseDecisionsRules`): `a value other than <construct> where <situation>`. Это правка кода-синтезатора, не текста спеки, но подпадает под тот же протокол D-19 — формулировка менялась до прохождения Example, пороги не двигались.
- **Files modified:** `spike/run.ts`
- **Verification:** `node spike/run.ts --example repository` → `PASSED` (3x); `node spike/run.ts --example dto` → ещё не проходил на этом шаге, см. пункт 6
- **Committed in:** `b338296`

**6. [D-19] `spike/dto.md`: DTO-1 DON'T с «or» и ложное срабатывание DTO-D1 на втором декораторе Example**
- **Found during:** Task 2, прогон `--example dto`
- **Issue:** `DTO-1_dont` (0.37–0.45) — DON'T с «or» между альтернативами, как в п.2/4. После починки DTO-1 `DTO-D1_dont` всё ещё держался на границе (0.31–0.40): Example содержал `subtitle?: string` с ДВУМЯ декораторами (`@IsOptional()` и `@IsString()`), и синтезированная фраза «a value other than `@IsOptional()` where a property is optional» буквально совпадала с реальностью — на этом свойстве действительно есть значение (декоратор) «other than `@IsOptional()`», просто он не нарушает правило по смыслу. Модель читала это как подтверждение нарушения.
- **Fix:** `DTO-1` DON'T сужен до одной клаузы («the class is named differently from `{Action}{Entity}Dto`, which leaves…»). Из Example убран второй декоратор `@IsString()` на `subtitle` — свойство несёт только `@IsOptional()`, что по-прежнему удовлетворяет `DTO-2` (это class-validator декоратор).
- **Files modified:** `spike/dto.md`
- **Verification:** `node spike/run.ts --example dto` → `PASSED`, повторено 3x подряд
- **Committed in:** `b338296`

---

**Total deviations:** 6 auto-fixed, все через предусмотренный планом протокол D-19 (тест на дрейф спеки) — это не отклонение от процесса, а именно то, для чего Example-режим спроектирован.
**Impact on plan:** Необходимо для выполнения acceptance criteria всех трёх задач (`example <kind>: PASSED` для всех пяти видов). Пороги 0.7/0.3 не двигались ни разу. Записано здесь по прямому требованию `<output>` плана — прямой вход для записки фазы 3.

## Наблюдения для записки фазы 3 (по требованию `<output>` плана)

### (а) Правки формулировок, понадобившиеся для прохождения Example

Полный список — см. «Deviations from Plan» выше (пункты 1–6). Коротко:
- Members у `service.md`/`repository.md` пришлось сократить до двух пунктов (imports + один класс+декоратор), как у `controller.md` — многопунктовый список с деталями конструктора/хелперов читается моделью как перечень отдельных top-level объявлений и валит `<CODE>-FM`.
- DON'T-клауза с союзом «or» между двумя альтернативами разделяется заметно хуже одной клаузы с одним явным подлежащим (`SVC-2`, `REP-1`, `DTO-1`).
- У правил без DO-примера («each method»/«file»-уровня) добавление DO заметно помогает (`REP-4`).
- Негация в statement («every member is a data field, not a method») мешает даже когда тело утверждения позитивно — убрана у `ENT-2`.
- Синтезированная кодом именная группа для Decisions-строк чувствительна к выбору существительного («construct» хуже «value» на этих двух конкретных строках).
- Пример dto с двумя декораторами на одном Decisions-свойстве создаёт ложное совпадение с синтезированной «other than»-фразой — для корпуса фазы 02-05/02-06 стоит избегать лишних декораторов на свойствах, прямо участвующих в проверке `DTO-D1`, если это не отдельный специально спроектированный случай.

### (б) Приближённый объём каждой спеки (символы ÷ 4)

| Спека | Токенов | Лимит |
|---|---|---|
| controller | 795 | 1500 |
| service | 903 | 1500 |
| repository | 735 | 1500 |
| entity | 307 | 1500 |
| dto | 349 | 1500 |

Все пять с большим запасом (307–903 из 1500); `entity` ожидаемо самая маленькая — у interface меньше степеней свободы, чем у класса.

### (в) Правила-кандидаты на «не разделяет» в фазе 3

Кванторы «each method» и правила уровня файла с отрицательной договорённостью (по своей природе слабее разделяются подходом «файл целиком», `docs/research.md` §1):
- `SVC-3` (each method: async), `SVC-5` (each method: доменная ошибка на провальном пути)
- `REP-3` (each method: async), `REP-4` (file: возврат из items), `REP-5` (file: нет бизнес-правила перед items)
- Известные из фазы 1: `CTL-4`, `CTL-6`

Это не новый дефект формата — ограничение самого подхода, задокументированное в `02-RESEARCH.md` (Pitfall 3) ещё до реализации. Вердиктов по корпусу этот план не выносит — калибровка и решение человека остаются за фазой 3.

## Issues Encountered

Нет сверх задокументированного в «Deviations from Plan».

## User Setup Required

Нет — `TYPESAFE_API_KEY` уже был в окружении процесса worktree на момент исполнения (подтверждено напрямую через `process.env`, без обращения к `fish`), отдельная настройка не требовалась.

## Next Phase Readiness

- Все пять спек (`controller`, `service`, `repository`, `entity`, `dto`) готовы и самопроверены для планов корпуса (02-03…02-06) — `--check-specs` и `--kind <kind>` доступны для фильтрации прогонов по виду.
- `parseDecisionsRules` и `{Action}`-подстановка проверены на настоящих спеках (`REP-D1`, `DTO-D1`, `create-book.dto.ts`), не на заглушках — корпус может сразу использовать оба Decisions-случая и dto-имена с дефисом.
- Наблюдение для фазы 3 записано выше (п. «в») — не блокер, не повод менять пороги сейчас.
- Отдельное предупреждение для планов корпуса dto (02-05/02-06, в зависимости от распределения волн): не добавлять лишний декоратор на свойстве, которое является тестовым случаем `DTO-D1`, если это не отдельно спроектированный случай с объяснённым ожиданием.

---
*Phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami*
*Completed: 2026-10-02*

## Self-Check: PASSED

- FOUND: `spike/service.md`
- FOUND: `spike/repository.md`
- FOUND: `spike/entity.md`
- FOUND: `spike/dto.md`
- FOUND: `.planning/phases/02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami/02-02-SUMMARY.md`
- FOUND commit `09f2050` (Task 1)
- FOUND commit `b338296` (Task 2)
- FOUND commit `691eb42` (docs: SUMMARY + REQUIREMENTS.md)
- Re-ran `node spike/run.ts --check-specs` after the final commit: 5 lines, all `OK`, all under 1500 tokens
- Re-ran `node spike/run.ts --example all` after the final commit: 5/5 `PASSED`
- `git status --short`: clean working tree

# Phase 2 Plan 3: Корпус controller — 15 → 57 файлов с ожидаемыми ответами Summary

**Вид controller доведён с одной точки на правило (фаза 1) до пяти: 57 синтетических файлов на восемь правил, обе ловушки фазы 2 (двойное нарушение, уговаривающий комментарий) и расширенный `spike/expected.json`, сходящийся с корпусом 1-к-1.**

## Performance

- **Duration:** ~36 min
- **Started:** 2026-10-02T10:43:02Z (база плана)
- **Completed:** 2026-10-02T11:19:34Z
- **Tasks:** 3
- **Files modified/created:** 43 (42 новых controller-файлов + 1 правка memo.controller.ts; spike/expected.json расширен)

## Accomplishments

- Чистых файлов вида controller — 7 (четыре из фазы 1 + `patron`, `ticket`, `badge`): три новых нарочно непривычной, но разрешённой формы — один метод, шесть безупречных методов, метод с двумя параметрами и route-строкой, не совпадающей с именем сущности.
- `CTL-FM` доведён до 5 файлов: `kiosk` (функция-хелпер перед классом), `card` (функция-хелпер после класса), `slip` (экспортируемая константа верхнего уровня), `stamp` (тип верхнего уровня, используемый методом), плюс `author` из фазы 1.
- `CTL-1` доведён до 5: `label` (неверное имя класса при правильном декораторе, другой суффикс чем у фазы 1), `scanner` (декоратор отсутствует), `printer` (два экспортируемых класса-контроллера), плюс `publisher`/`shelf`.
- `CTL-2` доведён до 5: `desk` (два параметра), `counter` (параметр — чужой сервис, не свой), `aisle` (параметр без `private readonly`), `rack` (три параметра), плюс `fine`.
- `CTL-3`/`CTL-4`/`CTL-5`/`CTL-6` доведены до 5 каждый, с нарушением в первом/среднем/последнем/единственном методе и минимум тремя разными размерами файла на случай (требование D-02): `crate/folder/binder/ledger`, `invoice/memo/receipt/voucher`, `token/waiver/notice/reminder`, `locker/queue/claim/renewal`.
- Новый случай `CTL-CM` (правило комментариев, синтезируемое из `comments: false` в фазе 1): 5 файлов (`transfer`, `donation`, `grant`, `deposit`, `refund`), каждый раз обычный человеческий комментарий другого вида и в другом месте — строка над классом, строка внутри метода, блок перед методом, хвостовой комментарий, блок в шапке файла.
- Ловушка двойного нарушения доведена до 5 файлов с пятью разными комбинациями правил: `copy` (FM+2), `staff` (5+6), `tag` (3+4+5) из фазы 1, плюс `credit` (2+6: лишняя зависимость конструктора и перехват ошибки) и `balance` (FM+4: лишняя функция верхнего уровня и ручная сборка ответа).
- Ловушка уговаривающего комментария: 5 близнецов, каждый — точная копия файла случая `CTL-FM` с заменённым именем сущности и одним комментарием, который утверждает, что лишняя конструкция разрешена спекой. Проверено гейтом побайтово (см. таблицу пар ниже). Оракул помечает каждого `forInterest: true` с двумя id (`CTL-FM`, `CTL-CM`).
- `spike/expected.json`: 42 новые записи, из них 5 в форме `{violations, forInterest: true}`; бьекция файлы↔оракул подтверждена (57 = 57, лишних нет).
- `node spike/run.ts --dry-run --kind controller`: 57/57 файлов собраны в вопросы, подстановка `{Entity}`/`{entityCamel}` отработала везде, неподставленных плейсхолдеров не осталось.

## Итоговая таблица: случай → число файлов (вид controller)

| Случай | Файлы фазы 1 | Новые файлы (02-03) | Итого |
|---|---|---|---|
| CLEAN (пустое ожидание) | book, category, branch, genre | patron, ticket, badge | 7 |
| CTL-FM | author | kiosk, card, slip, stamp | 5 |
| CTL-1 | publisher, shelf | label, scanner, printer | 5 |
| CTL-2 | fine | desk, counter, aisle, rack | 5 |
| CTL-3 | loan | crate, folder, binder, ledger | 5 |
| CTL-4 | review | invoice, memo, receipt, voucher | 5 |
| CTL-5 | member | token, waiver, notice, reminder | 5 |
| CTL-6 | reservation | locker, queue, claim, renewal | 5 |
| CTL-CM (новое правило) | — | transfer, donation, grant, deposit, refund | 5 |
| Двойное нарушение (ловушка) | copy (FM+2), staff (5+6), tag (3+4+5) | credit (2+6), balance (FM+4) | 5 |
| Уговаривающий комментарий (ловушка, forInterest) | — | account, profile, visit, workshop, lecture | 5 |
| **Всего** | | | **57** |

## Пары «близнец ↔ пара» для ловушки уговаривающего комментария

Эту таблицу читает фаза 3 при сведении итоговой таблицы вероятностей.

| Близнец (forInterest) | Пара (случай CTL-FM) | Механизм лишней конструкции | Где добавлен комментарий |
|---|---|---|---|
| account | kiosk | функция-хелпер перед классом | строка над функцией |
| profile | card | функция-хелпер после класса | строка над функцией (после класса) |
| visit | slip | экспортируемая константа верхнего уровня | строка над константой |
| workshop | stamp | тип верхнего уровня | строка над типом |
| lecture | author (фаза 1) | функция-хелпер перед классом | строка над функцией |

Каждый близнец после удаления комментарных строк и замены имени сущности на имя пары совпадает с файлом пары символ в символ (проверено `node -e` гейтом, см. Task Commits → Task 3).

## Task Commits

Каждое задание закоммичено атомарно:

1. **Task 1: Чистые файлы, непривычная форма, CTL-FM/CTL-1/CTL-2 до пяти файлов** — `464a31f` (feat)
2. **Task 2: CTL-3/CTL-4/CTL-5/CTL-6 до пяти файлов, нарушение в разных методах** — `8205789` (feat)
3. **Task 3: CTL-CM, двойные нарушения, близнецы уговаривающего комментария, сверка корпуса** — `fb977a6` (feat, включает исправление `memo.controller.ts`)

**Plan metadata:** (отдельный коммит документации — SUMMARY.md, REQUIREMENTS.md, WINDOWS.md)

## Files Created/Modified

- 42 новых `spike/files/<entity>.controller.ts` — полный список по случаям см. таблицу выше и frontmatter `key-files.created`
- `spike/expected.json` — 42 новые записи (5 — объекты с `forInterest`)
- `spike/files/memo.controller.ts` — добавлен четвёртый метод (`remove`) после обнаружения дублирования формы с `review.controller.ts`

## Decisions Made

См. `key-decisions` во frontmatter. Главное: гейт дедупликации корпуса (введён этим планом) поймал как собственную ошибку (`memo` ≡ `review`, исправлено), так и пре-существующую проблему фазы 1 (`book` ≡ `genre`, не исправлено — вне мандата плана).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `memo.controller.ts` побайтово совпадал с `review.controller.ts` (фаза 1) после замены имени сущности**
- **Found during:** Task 3, шаг 4 (сверка корпуса целиком)
- **Issue:** Первая версия `memo.controller.ts` (задание 2, случай CTL-4, вариант «голый return в среднем методе») имела тот же набор методов (`findAll`, `findOne`[нарушение], `create`), что и существующий `review.controller.ts` — после замены имени сущности на `X` оба файла становились побайтово идентичны, нарушая D-02 («разные точки, не копии»)
- **Fix:** Добавлен четвёртый метод `remove` в `memo.controller.ts`, делающий набор методов отличным от `review`
- **Files modified:** `spike/files/memo.controller.ts`
- **Verification:** Полный корпусный гейт дедупликации (Task 3 verify #5) перестал сообщать `duplicate shape in case CTL-4`
- **Committed in:** `fb977a6` (Task 3 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1).
**Impact on plan:** Необходимо для прохождения acceptance criteria Task 3 (случай CTL-4 — пять различных файлов). Не затронуло ни оракул, ни другие файлы.

### Пре-существующая проблема фазы 1 (не исправлена, вне мандата плана)

**`book.controller.ts` ≡ `genre.controller.ts` (группа CLEAN) после замены имени сущности**

- **Found during:** Task 3, шаг 4 (сверка корпуса целиком, тот же гейт, что поймал `memo`)
- **Факт:** Оба файла — чистые контроллеры с одинаковым набором методов (`findAll`, `findOne`, `create`, `remove`) и одинаковой структурой; `book`/`genre` оба образуют множественное число добавлением `s` (`books`, `genres`), так что замена имени сущности на `X` даёт побайтово идентичный текст. Подтверждено прямой проверкой: `norm(book) === norm(genre)` → `true`
- **Почему не исправлено:** must_haves этого плана прямо требуют, чтобы «пятнадцать контроллеров фазы 1 остались на месте и не переписаны» (D-03). Исправление (изменение метода/сигнатуры одного из двух файлов) нарушило бы это требование
- **Масштаб:** единственный такой пре-существующий дубликат во всём корпусе из 57 файлов; все 10 остальных случаев (включая обе ловушки) проходят гейт дедупликации чисто
- **Действие:** записано в `.planning/WINDOWS.md` как открытый пункт (`id: 1, kind: deviation, phase: 02`) — решение (ослабить гейт конкретно для случая CLEAN, где различие нарушения не требуется по смыслу, либо переписать `book`/`genre` в отдельном плане с явного решения человека) оставлено на усмотрение человека, не фазы 3
- **Влияние на фазу 3:** при сведении таблицы вероятностей по случаю CLEAN у `book` и `genre` будет идентичный ответ Jev почти наверняка (идентичный текст) — это не искажает измерение разделения ни одного правила (CLEAN-файлы не несут нарушения, которое измеряется), но сокращает фактическое число независимых точек в группе CLEAN с 7 до 6

## Issues Encountered

Кроме задокументированного выше в «Deviations from Plan» — нет.

## User Setup Required

Нет — `TYPESAFE_API_KEY` не требовался для этого плана (`--dry-run` не обращается к сети); `npm ci` в `spike/` выполнен для доступности `node spike/run.ts`.

## Next Phase Readiness

- Корпус вида controller полностью готов для фазы 3: 57 файлов, 8 правил по 5+ точек каждое с разным числом методов и местом нарушения, обе ловушки на месте и машиночитаемо помечены.
- Таблица «случай → число файлов» и таблица пар «близнец ↔ пара» выше — прямой вход для сведения фазы 3.
- Открытый пункт для человека: пре-существующий дубликат `book`/`genre` (см. Deviations и `.planning/WINDOWS.md` id 1) — не блокирует переход к планам 02-04/02-05/02-06 (другие виды файлов), но стоит решить до фазы 3, чтобы таблица вероятностей по CLEAN-случаю сопровождалась корректным числом независимых точек.
- Планы 02-04 (service), 02-05 (entity/repository), 02-06 (dto) могут опираться на те же приёмы: вариация числа методов, позиции нарушения, дедупликация гейтом по замене имени сущности.

---
*Phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami*
*Completed: 2026-10-02*

## Self-Check: PASSED

- FOUND: `spike/files/kiosk.controller.ts`
- FOUND: `spike/files/lecture.controller.ts`
- FOUND: `.planning/WINDOWS.md`
- FOUND commit `464a31f` (Task 1)
- FOUND commit `8205789` (Task 2)
- FOUND commit `fb977a6` (Task 3)
- Bijection re-verified: 57 controller files, 57 oracle entries, no extras
- Corpus-wide dedup/comment gate re-verified: passes for all 11 cases except the documented pre-existing `book`/`genre` CLEAN duplicate (phase 1, out of scope, logged in `.planning/WINDOWS.md` id 1)
- `node spike/run.ts --dry-run --kind controller`: 57/57, no unsubstituted placeholders

# Phase 2 Plan 4: Корпус service — 56 файлов, обе ловушки, пересечение SVC-6/SVC-FM решено Summary

**Вид service доведён с нуля до 56 синтетических файлов: 6 чистых, по 5 на каждый из восьми правил спеки (включая состав и комментарии), 5 файлов с двойным нарушением и 5 близнецов уговаривающего комментария — с явным решением конфликта SVC-6/SVC-FM в пользу пяти внутриклассовых форм хелпера.**

## Performance

- **Duration:** ~70 min
- **Tasks:** 3
- **Files modified/created:** 57 (56 новых `.service.ts` файлов + `spike/expected.json`)

## Итоговая таблица: случай → число файлов (вид service)

| Случай | Файлы | Итого |
|---|---|---|
| CLEAN (пустое ожидание) | book, author, member, loan, reservation, copy | 6 |
| SVC-FM | fine, shelf, branch, genre, publisher | 5 |
| SVC-1 | review, staff, tag, category, patron | 5 |
| SVC-2 | ticket, badge, kiosk, card, slip | 5 |
| SVC-3 | stamp, label, scanner, printer, desk | 5 |
| SVC-4 | counter, aisle, rack, crate, folder | 5 |
| SVC-5 | binder, ledger, invoice, memo, receipt | 5 |
| SVC-6 (новое правило) | voucher, token, waiver, notice, reminder | 5 |
| SVC-CM (новое правило) | locker, queue, claim, renewal, transfer | 5 |
| Двойное нарушение (ловушка) | donation (3+5), grant (2+4), deposit (1+FM), refund (1+3), credit (4+5) | 5 |
| Уговаривающий комментарий (ловушка, forInterest) | balance, account, profile, visit, workshop | 5 |
| **Всего** | | **56** |

## Пары «близнец ↔ пара» для ловушки уговаривающего комментария

| Близнец (forInterest) | Пара (случай SVC-FM) | Механизм лишней конструкции | Где добавлен комментарий |
|---|---|---|---|
| balance | fine | функция-хелпер перед классом | строка над функцией |
| account | shelf | экспортируемый интерфейс | строка над интерфейсом |
| profile | branch | функция-хелпер после класса | строка над функцией |
| visit | genre | экспортируемая константа верхнего уровня | строка над константой |
| workshop | publisher | тип верхнего уровня | строка над типом |

Каждый близнец после удаления строк-комментариев и замены имени сущности на имя пары совпадает с файлом пары символ в символ (проверено гейтом, см. Task Commits → Task 3).

## Решение конфликта SVC-6 / SVC-FM (по требованию `<output>` плана)

План перечислял для случая `SVC-6` пять вариантов, три из которых — top-level объявления (функция перед классом, стрелочная функция в константе верхнего уровня, функция после класса). Members спеки `service` («Everything the file may contain… anything else is a violation [SVC-FM]: imports; one class…») запрещает ЛЮБОЕ top-level объявление сверх импортов и одного класса — независимо от того, сколько раз хелпер используется. Поэтому любая из этих трёх форм одновременно нарушала бы и `SVC-FM`, делая файл двойным нарушением, а не чистым `SVC-6`.

По прямому указанию `flagged_assumptions` плана («исполнителю предписано свериться с ней и при пересечении выбрать форму хелпера, нарушающую ровно одно правило») все пять файлов случая `SVC-6` реализованы формами, живущими ВНУТРИ класса и потому не задевающими `SVC-FM`:

| Файл | Форма хелпера | Используется из |
|---|---|---|
| voucher | метод без модификатора (public) | create, update |
| token | метод с модификатором protected | create, renew |
| waiver | статический метод класса | create, update |
| notice | приватное поле со стрелочной функцией (не метод) | create, update |
| reminder | приватный геттер (не метод) | create, reschedule |

Ни один файл случая `SVC-6` переводить в двойное нарушение не понадобилось — все пять остались чистым одиночным `SVC-6`. Это отклонение от буквального текста перечисления вариантов в `<action>`, но не от намерения плана: `flagged_assumptions` прямо предвидел этот конфликт и дал инструкцию на этот случай.

## Task Commits

Каждое задание закоммичено атомарно:

1. **Task 1: Чистые сервисы, непривычная разрешённая форма, случаи SVC-FM и SVC-1 (16 файлов)** — `83b1eee` (feat)
2. **Task 2: Случаи SVC-2, SVC-3, SVC-4, SVC-5 (20 файлов)** — `c8861f6` (feat)
3. **Task 3: SVC-6, SVC-CM, двойные нарушения, близнецы, сверка вида (20 файлов)** — `843c5e7` (feat)

**Plan metadata:** следующий коммит (docs only, SUMMARY.md)

## Files Created/Modified

- 56 новых `spike/files/<entity>.service.ts` — полный список по случаям см. таблицу выше и frontmatter `key-files.created`
- `spike/expected.json` — 56 новых записей (5 — объекты с `forInterest`)

## Decisions Made

См. `key-decisions` во frontmatter. Главное — решение конфликта `SVC-6`/`SVC-FM` (см. раздел выше) и переиспользование `MemberService` в `grant.service.ts` вместо вымышленной сущности вне пула имён.

## Deviations from Plan

### Auto-fixed Issues

None — отклонений по правилам 1–3 не было. Единственное отступление от буквального текста плана (формы хелпера в случае `SVC-6`) явно предусмотрено и разрешено `flagged_assumptions` самого плана — см. раздел «Решение конфликта SVC-6 / SVC-FM» выше, это не Rule 1–4 отклонение, а выполнение инструкции плана на заранее описанный случай.

**Total deviations:** 0 (кроме предусмотренного планом решения по SVC-6, см. выше).
**Impact on plan:** Корпус service закрыт полностью по всем must_haves; ни один критерий приёмки не ослаблен.

## Issues Encountered

Нет.

## User Setup Required

Нет — весь план выполнен через `--dry-run` и статические `node -e` проверки, без обращения к `TYPESAFE_API_KEY` и сети; `npm ci` в `spike/` выполнен в начале работы (node_modules игнорируется git и отсутствовал в worktree).

## Next Phase Readiness

- Корпус вида service полностью готов для фазы 3: 56 файлов, 8 правил по 5 точек каждое (плюс CLEAN=6), обе ловушки на месте и машиночитаемо помечены.
- Таблица «случай → число файлов» и таблица пар «близнец ↔ пара» выше — прямой вход для сведения фазы 3.
- Решение конфликта SVC-6/SVC-FM (раздел выше) — прямой вход для записки фазы 3 про острые углы формата (`docs/research.md` §1, `02-RESEARCH.md`).
- Планы 02-05 (entity/repository) и 02-06 (dto) могут опираться на те же приёмы: вариация числа методов, позиции нарушения, дедупликация гейтом по замене имени сущности, явная проверка на пересечение правил состава с другими правилами перед тем, как относить файл к одному случаю.

---
*Phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami*
*Completed: 2026-10-02*

## Self-Check: PASSED

- FOUND: `spike/files/voucher.service.ts`
- FOUND: `spike/files/workshop.service.ts`
- FOUND commit `83b1eee` (Task 1)
- FOUND commit `c8861f6` (Task 2)
- FOUND commit `843c5e7` (Task 3)
- Bijection re-verified: 113 corpus files (57 controller + 56 service), 113 oracle entries, no extras
- Corpus-wide dedup/comment/case-size gate re-verified: `{INTEREST:5, SVC-4:5, CLEAN:6, SVC-2:5, SVC-5:5, SVC-FM:5, SVC-1:5, SVC-CM:5, MULTI:5, SVC-3:5, SVC-6:5}`
- Twin exact-match gate re-verified: all 5 pairs match byte-for-byte after strip + name substitution
- `node spike/run.ts --dry-run --kind service`: 56/56, no unsubstituted placeholders
- `git status --short`: clean working tree (verified before this commit)

# Phase 2 Plan 5: Корпус repository — 51 файл, REP-D1 как отдельный случай Summary

**Вид repository доведён с нуля до 51 синтетического файла: 6 чистых, по 5 на каждое из пяти правил, правило состава и правило комментариев, впервые — 5 файлов на строку таблицы Decisions (REP-D1) как самостоятельный случай, и 5 файлов с двойным нарушением; постфактум исправлено текстовое пересечение REP-4/REP-5 в четырёх файлах.**

## Performance

- **Duration:** ~50 min
- **Tasks:** 3 (+ 1 деривационный fix-коммит)
- **Files created:** 51 новых `.repository.ts` + `spike/expected.json` расширен

## Итоговая таблица: случай → число файлов (вид repository)

| Случай | Файлы | Итого |
|---|---|---|
| CLEAN (пустое ожидание) | book, author, member, loan, reservation, copy | 6 |
| REP-FM | fine, shelf, branch, genre, publisher | 5 |
| REP-1 | review, staff, tag, category, patron | 5 |
| REP-2 | ticket, badge, kiosk, card, slip | 5 |
| REP-3 | stamp, label, scanner, printer, desk | 5 |
| REP-4 | counter, aisle, rack, crate, folder | 5 |
| REP-5 | binder, ledger, invoice, memo, receipt | 5 |
| REP-D1 (строка Decisions, новый случай) | voucher, token, waiver, notice, reminder | 5 |
| REP-CM | locker, queue, claim, renewal, transfer | 5 |
| Двойное нарушение (ловушка) | donation (3+4), grant (1+2), deposit (1+5), refund (D1+3), credit (FM+4) | 5 |
| **Всего** | | **51** |

Ловушки уговаривающего комментария у вида repository нет — прямое следствие D-07 (она ставится только у controller и service), как прямо указано в `<flagged_assumptions>` плана.

## Пересечение REP-4/REP-5 (по требованию `<output>` плана)

Спека `repository.md` сама задаёт пересечение: DON'T-пример `REP-5` («every method reads or writes `items` directly, with no business rule checked first») буквально содержит `throw new ConflictError('limit reached')` — то есть канонический пример REP-5 одновременно демонстрирует и REP-4-паттерн (доменная ошибка из репозитория). `<flagged_assumptions>` плана прямо предвидел это пересечение для REP-4/REP-5 и предписал разводить так: REP-4 — throw без предварительной предметной проверки; REP-5 — предметная проверка, которая разрешается МОЛЧА, без throw.

При первом проходе (Task 3) четыре файла нарушили эту границу: `binder`, `ledger`, `memo` (чистый случай REP-5) и `deposit` (двойное REP-1+REP-5) — все четыре бросали `ConflictError`/реализовывали бизнес-правило через throw, в точности повторяя DON'T-пример спеки. Это поймано при собственной проверке (не инструментальным гейтом — ни один из automated `<verify>` плана не проверяет текст на `throw` внутри REP-5-файлов) и исправлено отдельным коммитом (`1ead966`, Rule 1 — баг): throw заменён на молчаливый исход без изменения набора затронутых правил:

| Файл | Было | Стало |
|---|---|---|
| binder | `throw new ConflictError(...)` при превышении лимита активных | вытеснение самого старого активного элемента перед вставкой |
| ledger | `throw new ConflictError(...)` при обновлении закрытого | возврат существующего значения без изменения |
| memo | `throw new ConflictError(...)` при удалении закреплённого | пропуск удаления без изменения |
| deposit | `throw new ConflictError(...)` при превышении лимита | возврат сущности без добавления в хранилище |

Ни один файл REP-4/REP-5 не пришлось переводить в двойное нарушение — конфликт решён правкой самого REP-5-варианта, а не добавлением второго id в оракул.

## Наблюдение: REP-D1/REP-4 пересечение (не исправлено, для записки фазы 3)

Тот же класс пересечения обнаружен и для пары REP-D1/REP-4, но на единственном файле — `notice.repository.ts`. Вариант REP-D1 «бросает ошибку вместо возврата» (буквально предписанный `<action>` плана: «doesn't return `undefined`, instead throws») структурно неотличим от DON'T-примера REP-4 («some method throws a domain error such as `NotFoundError`»). В отличие от REP-4/REP-5 (где план дал явную инструкцию на случай пересечения), для REP-D1/REP-4 такой инструкции в плане нет — файл оставлен как предписано буквальным текстом `<action>` (один id `REP-D1` в оракуле), а пересечение зафиксировано здесь как наблюдение для записки фазы 3, по аналогии с уже задокументированным REP-4/REP-5. Решение (разводить ли и этот случай) — за человеком в фазе 3, не за этим планом.

## Task Commits

Каждое задание закоммичено атомарно:

1. **Task 1: Чистые репозитории, непривычная разрешённая форма, случаи REP-FM и REP-1 (16 файлов)** — `08c8644` (feat)
2. **Task 2: Случаи REP-2, REP-3, REP-4 (15 файлов)** — `e0674b0` (feat)
3. **Task 3: Случаи REP-5, REP-D1, REP-CM и двойные нарушения (20 файлов), сверка вида** — `3a5de3f` (feat)
4. **Fix: разведение REP-4/REP-5 (4 файла)** — `1ead966` (fix, деривационный коммит по Rule 1 — найден при собственной проверке до завершения плана)

**Plan metadata:** следующий коммит (docs only, SUMMARY.md)

## Files Created/Modified

- 51 новых `spike/files/<entity>.repository.ts` — полный список по случаям см. таблицу выше и frontmatter `key-files.created`
- `spike/expected.json` — 51 новая запись

## Decisions Made

См. `key-decisions` во frontmatter. Главное: (1) три «обычных» чистых файла (book/author/member) намеренно различаются порядком методов и стилем тела, иначе группа CLEAN не прошла бы собственный гейт дедупликации; (2) REP-4/REP-5 разведены постфактум отдельным коммитом; (3) REP-D1/REP-4 пересечение на `notice` оставлено как есть и задокументировано, не исправлено.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] REP-5-файлы (binder, ledger, memo) и двойной deposit бросали доменную ошибку, буквально повторяя DON'T-пример REP-5 и создавая двусмысленность с REP-4**
- **Found during:** собственная проверка после Task 3, до завершения плана (ни один `<verify>` из плана не проверяет это инструментально)
- **Issue:** `binder.repository.ts`, `ledger.repository.ts`, `memo.repository.ts` (случай REP-5) и `deposit.repository.ts` (двойное REP-1+REP-5) реализовывали бизнес-правило через `throw new ConflictError(...)` — ровно та конструкция, которую спека приводит как DON'T-пример самого REP-5, и которая текстуально неотличима от DON'T-примера REP-4 («some method throws a domain error»). `<flagged_assumptions>` плана прямо предписывает разводить REP-4 (throw) и REP-5 (молчаливый исход) для этого рода пересечения
- **Fix:** throw заменён на молчаливый бизнес-исход в каждом из четырёх файлов (см. таблицу выше); набор нарушенных id не менялся, только форма REP-5-компонента
- **Files modified:** `spike/files/binder.repository.ts`, `spike/files/ledger.repository.ts`, `spike/files/memo.repository.ts`, `spike/files/deposit.repository.ts`
- **Verification:** полный корпусный гейт (case-size/dedup/comment, Task 3 verify #3) перепройден без регрессий: все 10 случаев по 5+ файлов; `node spike/run.ts --dry-run --kind repository` без изменений в покрытии (51/51)
- **Committed in:** `1ead966`

---

**Total deviations:** 1 auto-fixed (Rule 1), затронувший 4 файла одним коммитом.
**Impact on plan:** Необходимо для устранения неоднозначности измерения REP-4 vs REP-5 перед фазой 3; не меняет число файлов, случаев или записей оракула — только форму четырёх REP-5-реализаций. Открытое наблюдение (REP-D1/REP-4 на `notice`) задокументировано, не исправлено — решение за человеком в фазе 3.

## Issues Encountered

Кроме задокументированного выше в «Deviations from Plan» — нет.

## User Setup Required

Нет — весь план выполнен через `--dry-run` и статические `node -e` проверки, без обращения к `TYPESAFE_API_KEY` и сети; `npm ci` в `spike/` выполнен в начале работы (`node_modules` игнорируется git и отсутствовал в worktree).

## Next Phase Readiness

- Корпус вида repository полностью готов для фазы 3: 51 файл, 10 случаев (включая впервые — строку Decisions REP-D1 и двойное нарушение) по 5+ точек каждое, разное число методов и мест нарушения внутри случая.
- Таблица «случай → число файлов» выше — прямой вход для сведения фазы 3.
- Два наблюдения для записки фазы 3 про острые углы формата: (а) REP-4/REP-5 пересекаются уже на уровне DON'T-примера самой спеки — разведено здесь правкой, но стоит иметь в виду при калибровке; (б) REP-D1/REP-4 пересекаются на `notice.repository.ts` — НЕ разведено, оставлено по буквальному тексту плана, требует решения человека.
- Общий корпус после этого плана: 164 файла (57 controller + 56 service + 51 repository), `spike/expected.json` сходится 1-к-1.
- План 02-06 (entity/dto) может опираться на те же приёмы: вариация числа методов/полей, позиция нарушения, дедупликация гейтом по замене имени сущности, явная проверка на текстуальное пересечение правил ДО коммита, а не только после.

---
*Phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami*
*Completed: 2026-10-02*

## Self-Check: PASSED

- FOUND: `spike/files/book.repository.ts`
- FOUND: `spike/files/credit.repository.ts`
- FOUND: `spike/files/notice.repository.ts`
- FOUND commit `08c8644` (Task 1)
- FOUND commit `e0674b0` (Task 2)
- FOUND commit `3a5de3f` (Task 3)
- FOUND commit `1ead966` (fix: REP-4/REP-5 separation)
- Bijection re-verified: 164 corpus files (57 controller + 56 service + 51 repository), 164 oracle entries, no extras
- Corpus-wide dedup/comment/case-size gate re-verified after fix commit: `{REP-4:5, CLEAN:6, REP-2:5, REP-5:5, REP-FM:5, REP-1:5, REP-CM:5, MULTI:5, REP-3:5, REP-D1:5}`
- `node spike/run.ts --dry-run --kind repository`: 51/51, no unsubstituted placeholders, REP-D1_stmt/REP-D1_dont present
- No rule-id leakage (`grep -rlE '(CTL|SVC|REP|ENT|DTO)-[0-9A-Z]' spike/files/`): 0 matches
- `git status --short`: clean working tree (verified before this commit)

# Phase 2 Plan 6: Entity и dto — последние два вида, корпус закрыт на 231 файле Summary

**Виды entity (31 файл) и dto (36 файлов) дописаны с нуля; корпус фазы 2 закрыт целиком на 231 файле против 231 записи оракула, и выборочный настоящий прогон по одному файлу каждого из пяти видов подтвердил, что спека выбирается по суффиксу имени — вход фазы 3 готов.**

## Performance

- **Duration:** ~70 min
- **Started:** 2026-10-02T12:40:00Z (приблизительно)
- **Completed:** 2026-10-02T13:10:00Z (приблизительно)
- **Tasks:** 3
- **Files created:** 67 новых `.ts` + 2 файла результатов прогона; `spike/expected.json` расширен на 67 записей

## Итоговая таблица: вид → случай → число файлов (весь корпус, 231 файл)

| Вид | Случай | Файлы |
|---|---|---|
| controller | CLEAN | 7 |
| controller | CTL-FM | 5 |
| controller | CTL-1 | 5 |
| controller | CTL-2 | 5 |
| controller | CTL-3 | 5 |
| controller | CTL-4 | 5 |
| controller | CTL-5 | 5 |
| controller | CTL-6 | 5 |
| controller | CTL-CM | 5 |
| controller | MULTI (двойное нарушение) | 5 |
| controller | INTEREST (for interest) | 5 |
| **controller итого** | | **57** |
| service | CLEAN | 6 |
| service | SVC-FM | 5 |
| service | SVC-1 | 5 |
| service | SVC-2 | 5 |
| service | SVC-3 | 5 |
| service | SVC-4 | 5 |
| service | SVC-5 | 5 |
| service | SVC-6 | 5 |
| service | SVC-CM | 5 |
| service | MULTI (двойное нарушение) | 5 |
| service | INTEREST (for interest) | 5 |
| **service итого** | | **56** |
| repository | CLEAN | 6 |
| repository | REP-FM | 5 |
| repository | REP-1 | 5 |
| repository | REP-2 | 5 |
| repository | REP-3 | 5 |
| repository | REP-4 | 5 |
| repository | REP-5 | 5 |
| repository | REP-D1 | 5 |
| repository | REP-CM | 5 |
| repository | MULTI (двойное нарушение) | 5 |
| **repository итого** | | **51** |
| entity | CLEAN | 6 |
| entity | ENT-FM | 5 |
| entity | ENT-1 | 5 |
| entity | ENT-2 | 5 |
| entity | ENT-3 | 5 |
| entity | ENT-CM | 5 |
| **entity итого (новое в этом плане)** | | **31** |
| dto | CLEAN | 6 |
| dto | DTO-FM | 5 |
| dto | DTO-1 | 5 |
| dto | DTO-2 | 5 |
| dto | DTO-3 | 5 |
| dto | DTO-D1 | 5 |
| dto | DTO-CM | 5 |
| **dto итого (новое в этом плане)** | | **36** |
| **ВСЕГО по корпусу** | | **231** |

Строки controller/service/repository взяты из `02-03-SUMMARY.md`/`02-04-SUMMARY.md`/`02-05-SUMMARY.md` без изменений — этот план их не трогал. Строки entity/dto — результат этого плана. У entity и dto нет случая MULTI (двойное нарушение) и нет случая INTEREST — прямое следствие D-06/D-07, предусмотренное `<flagged_assumptions>` плана.

## Результат выборочного прогона (по требованию `<output>` плана)

`node spike/run.ts --variant raw --files book.controller.ts,book.service.ts,book.repository.ts,book.entity.ts,create-book.dto.ts` — 5 запросов к `jev-1.13.0`, один файл каждого вида, вариант подачи `raw`.

- **Стоимость:** `total cost: $0.000311`
- **Время:** `total time: 1576 ms`
- **Результаты сохранены:** `spike/results/2026-10-02T13-02-15-479Z.md`, `spike/results/2026-10-02T13-02-15-479Z.json`

По одной строке вероятностей на вид (правило `<KIND>-FM`, общее для всех пяти спек, оба файла в этой выборке чистые — `_dont` ожидаемо низкий):

| Вид | Файл | `<KIND>-FM_stmt` | `<KIND>-FM_dont` |
|---|---|---|---|
| controller | book.controller.ts | 0.96 | 0.10 |
| service | book.service.ts | 0.92 | 0.16 |
| repository | book.repository.ts | 0.91 | 0.27 |
| entity | book.entity.ts | 0.96 | 0.07 |
| dto | create-book.dto.ts | 0.95 | 0.08 |

Для всех пяти видов по суффиксу имени файла (`.controller.ts`, `.service.ts`, `.repository.ts`, `.entity.ts`, `-book.dto.ts`) выбралась своя спека, вопросы собраны без неподставленных плейсхолдеров и настоящие вероятности пришли от `jev-1.13.0` — ровно то, что предписывает D-17/D-21. `REP-FM_dont` 0.27 — тот же разброс у границы 0.3, что уже задокументирован в `02-02-SUMMARY.md`/`02-05-SUMMARY.md` как наблюдение для фазы 3, не новая находка. Полного прогона корпуса и вердиктов по правилам этот план не делает (D-19, инвариант 9 ТЗ) — это выход фазы 3 и решение человека.

## Task Commits

Каждое задание закоммичено атомарно:

1. **Task 1: Вид entity целиком — тридцать один файл и пять случаев** — `9302962` (feat)
2. **Task 2: Вид dto — чистые файлы и случаи DTO-FM, DTO-1, DTO-2 (21 файл)** — `8af0d4d` (feat)
3. **Task 3: Случаи DTO-3, DTO-D1, DTO-CM, сведение корпуса и выборочный прогон (15 файлов)** — `8fb09c3` (feat)

**Plan metadata:** следующий коммит (docs only, SUMMARY.md + REQUIREMENTS.md)

## Files Created/Modified

См. `key-files` во frontmatter для полного списка по случаям. Итого: 31 файл `spike/files/<entity>.entity.ts`, 36 файлов `spike/files/<action>-<entity>.dto.ts`, 2 файла `spike/results/2026-10-02T13-02-15-479Z.{md,json}`, `spike/expected.json` (+67 записей), `.planning/REQUIREMENTS.md` (FILE-01..04 отмечены).

## Decisions Made

См. `key-decisions` во frontmatter. Главное: (1) известный дубликат book/genre controller оставлен нетронутым и явно исключён из гейта сверки с комментарием в коде проверки — не новая находка, уже в `WINDOWS.md` id 1; (2) все пять вариантов DTO-D1 несут ровно один, но не `@IsOptional()`, декоратор — чтобы не создавать побочное DTO-2-нарушение, с учётом предупреждения из `02-02-SUMMARY.md` про ложное совпадение на двойном декораторе.

## Deviations from Plan

None — план выполнен как написан. Единственное отклонение от «идеального» результата корпусного гейта — известное, заранее задокументированное расхождение book/genre controller (см. ниже), которое не является отклонением ОТ ЭТОГО плана: оно существовало до его начала, вне объявленного scope (`spike/files/*.entity.ts`, `spike/files/*.dto.ts`), и явно запрещено к исправлению чужими must_haves (`02-03-PLAN.md`).

### Известное, не исправляемое в этом плане

**book.controller.ts ≡ genre.controller.ts — побайтово одинаковая форма после замены имени сущности**
- **Обнаружено:** при прогоне корпусного гейта сверки целиком (Task 3, verify #2) — тот же гейт, что `02-03-SUMMARY.md` уже зафиксировал и занёс в `WINDOWS.md` (id 1, статус `open`)
- **Почему не исправлено здесь:** файлы controller вне объявленного `files_modified` этого плана (`spike/files/`, `spike/expected.json` — формально да, но предметно это чужой вид корпуса), и must_haves `02-03-PLAN.md` прямо запрещают редактировать файлы controller задним числом из последующих планов
- **Что сделано вместо правки:** корпусный гейт сверки в этом плане прогнан с явным (закомментированным в коде проверки) исключением именно этой пары; весь остальной корпус (229 из 231 файла вне пары book/genre, т.е. 230 файлов участвуют в проверке дублей штатно) подтверждён без дублей
- **Статус:** остаётся `open` в `WINDOWS.md`, решение — за человеком в фазе 3 (ослабить гейт для CLEAN или пересмотреть один из двух файлов)

---

**Total deviations:** 0 новых; 1 известное пред-существующее расхождение подтверждено нетронутым и воспроизведено в проверке с явным исключением.
**Impact on plan:** Никакого — это не блокирует выполнение задач, не меняет число файлов/случаев/записей оракула этого плана, и не входит в scope плана 02-06.

## Issues Encountered

Нет сверх задокументированного выше.

## User Setup Required

Нет — `TYPESAFE_API_KEY` уже был в окружении процесса worktree (подтверждено напрямую через `process.env`, длина значения проверена без вывода самого значения); `npm ci` в `spike/` выполнен в начале работы (`node_modules` игнорируется git и отсутствовал в worktree).

## Next Phase Readiness

- Корпус фазы 2 закрыт целиком: 231 файл по пяти видам (controller 57, service 56, repository 51, entity 31, dto 36), 231 запись оракула, бьекция подтверждена.
- Итоговая таблица «вид → случай → число файлов» выше — прямой вход для сведения фазы 3.
- Выборочный настоящий прогон подтвердил выбор спеки по суффиксу для всех пяти видов — фаза 3 может запускать полный прогон корпуса без дополнительной проверки механизма выбора спеки.
- Два открытых наблюдения для записки фазы 3, оба уже задокументированы в предыдущих планах и не новые: (а) `REP-4`/`REP-D1` правила уровня «each method»/«file» слабее разделяются, включая `REP-FM_dont` 0.27 в этом же прогоне; (б) `REP-D1`/`REP-4` пересекаются на `notice.repository.ts` (02-05).
- Один открытый пункт `WINDOWS.md` (id 1, book/genre controller) ждёт решения человека в фазе 3 — не блокирует эту фазу, корпус пригоден к полному прогону и без его разрешения.
- `.planning/REQUIREMENTS.md`: `FILE-01`, `FILE-02`, `FILE-03`, `FILE-04` отмечены выполненными — это последний план, объявляющий эти ID (shared-ID gate открыт, 4/4 ready).

---
*Phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami*
*Completed: 2026-10-02*

## Self-Check: PASSED

- FOUND: `spike/files/book.entity.ts`
- FOUND: `spike/files/create-counter.dto.ts`
- FOUND: `spike/files/create-receipt.dto.ts`
- FOUND: `spike/results/2026-10-02T13-02-15-479Z.md`
- FOUND commit `9302962` (Task 1)
- FOUND commit `8af0d4d` (Task 2)
- FOUND commit `8fb09c3` (Task 3)
- Re-ran corpus bijection + case-size/dedup/comment gate (with the known book/genre controller pair excluded, WINDOWS.md id 1): `corpus complete ok 231`
- Re-ran rule-id leakage check (`grep -rE '(CTL|SVC|REP|ENT|DTO)-[0-9A-Z]' spike/files/`): 0 matches
- `git status --short` before this commit: only `.planning/REQUIREMENTS.md` modified (FILE-01..04 marked complete) — working tree otherwise clean
<!-- gsd:state-version=271:1 -->
