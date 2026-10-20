---
phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
plan: 02
subsystem: spike
tags: [spec-template, jev, typesafe-sdk, decisions-rows, action-substitution, service, repository, entity, dto]

requires:
  - phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
    provides: "docs/spec-template.md (D-09), spike/controller.md приведён к шаблону, spike/run.ts с dontIsClause (CR-01), structural validation (D-10), --example режим (D-18/D-19), --check-specs (D-15) — всё из плана 02-01"
provides:
  - "spike/service.md, spike/repository.md, spike/entity.md, spike/dto.md — четыре недостающие спеки по шаблону docs/spec-template.md, каждая проходит собственную структурную проверку и Example-самопроверку"
  - "spike/run.ts: parseDecisionsRules() — строки таблицы ## Decisions читаются как правила <CODE>-D<n> (D-11)"
  - "spike/run.ts: entityNamesFromFile бросает явную ошибку на dto-файле без дефиса в имени, вместо молчаливого однословного разбора (D-12)"
  - "Все пять спек (controller, service, repository, entity, dto) проходят node spike/run.ts --example all: 5/5 PASSED"
  - ".planning/REQUIREMENTS.md: SPEC-01, SPEC-02, SPEC-03, SPEC-04 отмечены выполненными"
affects: [02-03, 02-04, 02-05, 02-06]

actuals:
  tokens: 3668
  tasks: 3
  commits: 2
  plan_head_before: 197542201404d158a6f46e76c8a1b1c2ce1d36bd
  plan_head_after: b3382962f0ce1c335bbddd71ce614007ef259669

tech-stack:
  added: []
  patterns:
    - "Members каждой спеки держат ровно один бандл-пункт 'one class X, decorated with Y' и ничего больше; перечисление конструктора/приватных хелперов отдельными пунктами читается моделью как отдельные top-level объявления и валит <CODE>-FM_dont — тот же урок, что CR-01 у controller, но для синтезированного правила состава, а не для грамматики DON'T"
    - "Decisions-строка синтезируется в правило <CODE>-D<n> тем же приёмом, что <CODE>-FM/<CODE>-CM: прямой вопрос — текст из таблицы as is ('every place where <ситуация> uses <конструкция>'), обратный — именная группа 'a value other than <конструкция> where <ситуация>', dontIsClause: false"
    - "DON'T-клауза с союзом 'or' между двумя альтернативами (a X, or a Y, leaves...) разделяется заметно хуже одной клаузы с одним явным подлежащим — паттерн, который стоит иметь в виду при написании корпуса (не только спек)"

key-files:
  created:
    - spike/service.md
    - spike/repository.md
    - spike/entity.md
    - spike/dto.md
  modified:
    - spike/run.ts
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Открытый вопрос ресерча №1 закрыт этим планом: строки Decisions получают и прямой, и обратный вопрос, как все остальные правила — единообразие с FM/CM дешевле второго пути в коде"
  - "Синтезированная именная группа для Decisions-строк — 'a value other than <construct> where <situation>', не 'a construct other than ...' (вариант из RESEARCH.md): слово 'construct' в применении к декоратору/значению возврата разделялось хуже на границе 0.3 — см. Deviations"
  - "Members всех новых спек сведены к минимальному бандл-виду (как у controller.md), а не к многопунктовому списку из черновика RESEARCH.md — упрощение понадобилось, чтобы пройти Example (D-19), и теперь это общий паттерн для всех пяти спек"

requirements-completed: [SPEC-01, SPEC-02, SPEC-03, SPEC-04]

coverage:
  - id: D1
    description: "spike/service.md — спека service по шаблону: SVC-FM, SVC-1..SVC-6, пустая Decisions, Example проходит собственную проверку"
    requirement: SPEC-01
    verification:
      - kind: other
        ref: "node spike/run.ts --check-specs → 'spec service: OK — 903 tokens (limit 1500)'"
        status: pass
      - kind: other
        ref: "node spike/run.ts --example service → 'example service: PASSED' (jev-1.13.0, повторено 2x подряд стабильно)"
        status: pass
    human_judgment: true
    rationale: "Вердикт PASSED получен от живой модели jev-1.13.0; перед финальной формулировкой несколько прогонов были FAILED на границе порогов (SVC-FM, SVC-2) — человек должен знать, что формулировки Members и DON'T чувствительны к перефразировке, не только к содержанию"
  - id: D2
    description: "spike/entity.md — спека entity по шаблону: ENT-FM, ENT-1..ENT-3, пустая Decisions, Example проходит собственную проверку"
    requirement: SPEC-01
    verification:
      - kind: other
        ref: "node spike/run.ts --check-specs → 'spec entity: OK — 307 tokens (limit 1500)'"
        status: pass
      - kind: other
        ref: "node spike/run.ts --example entity → 'example entity: PASSED' (повторено 2x подряд стабильно)"
        status: pass
    human_judgment: true
    rationale: "Та же оговорка про живую модель, что и D1; ENT-1_dont в одном из прогонов был на самой границе (0.31/0.38) до правки формулировки"
  - id: D3
    description: "spike/repository.md — спека repository по шаблону: REP-FM, REP-1..REP-5, REP-D1 (одна строка Decisions), Example проходит собственную проверку"
    requirement: SPEC-01
    verification:
      - kind: other
        ref: "node spike/run.ts --check-specs → 'spec repository: OK — 735 tokens (limit 1500)'"
        status: pass
      - kind: other
        ref: "node spike/run.ts --example repository → 'example repository: PASSED' (повторено 3x подряд стабильно после финальной правки)"
        status: pass
    human_judgment: true
    rationale: "REP-D1_dont дважды оказывался на границе 0.3 (0.31, 0.32, 0.34, 0.40 в разных прогонах и вариантах подачи) до смены синтезированной фразы с 'construct' на 'value' — зафиксировано как наблюдение модели 'jaggedness' для фазы 3, не как решённая проблема"
  - id: D4
    description: "spike/dto.md — спека dto по шаблону: DTO-FM, DTO-1..DTO-3, DTO-D1 (одна строка Decisions), Example CreateBookDto проходит собственную проверку, подстановка {Action}+{Entity} отработала без остатка плейсхолдеров"
    requirement: SPEC-01
    verification:
      - kind: other
        ref: "node spike/run.ts --check-specs → 'spec dto: OK — 349 tokens (limit 1500)'"
        status: pass
      - kind: other
        ref: "node -e проверка /tmp/coderail-dto.json: ключи DTO-D1_stmt/DTO-D1_dont присутствуют, DTO-D1_dont начинается с 'The file contains ', имя CreateBookDto подставлено, неподставленных {Entity}/{entity}/{entityCamel}/{Action} нет"
        status: pass
      - kind: other
        ref: "node spike/run.ts --example dto → 'example dto: PASSED' (повторено 3x подряд стабильно после финальной правки)"
        status: pass
    human_judgment: true
    rationale: "DTO-D1_dont ложно реагировал на второй, не относящийся к делу декоратор (@IsString()) на том же optional-свойстве — см. Deviations; человек должен знать, что генерируемый корпус dto должен избегать нескольких декораторов на одном Decisions-свойстве, если это не часть конкретного случая"
  - id: D5
    description: "parseDecisionsRules (D-11): строка таблицы ## Decisions читается как правило <CODE>-D<n> с парой вопросов _stmt/_dont, dontIsClause: false"
    verification:
      - kind: other
        ref: "node spike/run.ts --dry-run --files create-book.dto.ts — DTO-D1_stmt/DTO-D1_dont присутствуют в собранных вопросах, DTO-D1_dont.instructions начинается с 'The file contains '"
        status: pass
    human_judgment: false
  - id: D6
    description: "{Action}-разбор dto-имени без дефиса — явная ошибка (D-12), не молчаливый однословный разбор"
    verification:
      - kind: other
        ref: "код прочитан: entityNamesFromFile бросает Error('Cannot determine {Action} for dto file ...') при kind==='dto' и отсутствии дефиса в stem"
        status: pass
    human_judgment: false
  - id: D7
    description: "Все пять спек вместе проходят сквозной прогон: структурная проверка, бюджет объёма, node spike/run.ts --example all"
    requirement: SPEC-04
    verification:
      - kind: other
        ref: "node spike/run.ts --check-specs → 5 строк OK, все < 1500 токенов; node spike/run.ts --example all → 5/5 PASSED, повторено 2x подряд"
        status: pass
    human_judgment: true
    rationale: "Полный прогон стоит реальных денег и зависит от живой модели; второй прогон подряд дал идентичный результат (5/5 PASSED), но единичное наблюдение не исключает редкую вспышку 'jaggedness' модели — решение по калибровке остаётся за фазой 3"

duration: 90min
completed: 2026-10-02
status: complete
---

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
