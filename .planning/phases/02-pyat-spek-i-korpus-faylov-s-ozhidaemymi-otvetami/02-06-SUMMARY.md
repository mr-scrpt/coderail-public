---
phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
plan: 06
subsystem: spike
tags: [corpus, entity, dto, jev, fixtures, d-02, d-05, d-11, dto-d1, corpus-closed]

requires:
  - phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
    provides: "02-02: spike/entity.md и spike/dto.md по шаблону (ENT-FM/ENT-1..3, DTO-FM/DTO-1..3, DTO-D1 — одна строка Decisions), предупреждение про двойной декоратор на DTO-D1-свойстве; 02-03/02-04/02-05: конвенции корпуса (варьирование числа полей/методов, позиция нарушения, оракул {violations, forInterest}, корпусный гейт дедупликации по замене имени сущности)"
provides:
  - "Корпус вида entity: 31 файл — 6 чистых (3 обычной формы, 3 непривычной, но разрешённой), по 5 на каждый из четырёх случаев ENT-FM/ENT-1/ENT-2/ENT-3 и ENT-CM"
  - "Корпус вида dto: 36 файлов — 6 чистых (3 обычной формы, 3 непривычной, но разрешённой, включая правильное использование DTO-D1 из строки Decisions), по 5 на каждый из пяти случаев DTO-FM/DTO-1/DTO-2/DTO-3/DTO-CM, 5 файлов на саму строку Decisions DTO-D1"
  - "spike/expected.json расширен на 67 записей; корпус закрыт целиком — 231 файл, 231 запись оракула, бьекция подтверждена"
  - "Выборочный настоящий прогон по одному файлу каждого из пяти видов (book.controller/service/repository/entity.ts, create-book.dto.ts) подтверждает выбор спеки по суффиксу имени для всех пяти видов — вход фазы 3 готов"
  - ".planning/REQUIREMENTS.md: FILE-01, FILE-02, FILE-03, FILE-04 отмечены выполненными (последний план, объявляющий эти ID; shared-ID gate открыт — 4/4 ready)"
affects: [03]

actuals:
  tokens: 21358
  tasks: 3
  commits: 3
  plan_head_before: 3fa558ad16c09126b389645504ba9b86f53c4c09
  plan_head_after: 8fb09c3027233f7325d3c7bc02c53f580ffd88c1

tech-stack:
  added: []
  patterns:
    - "У entity/dto нет ловушки двойного нарушения и нет ловушки уговаривающего комментария (D-06/D-07) — прямое следствие формата этих двух спек, не упущение плана; все 67 файлов несут ровно одно нарушение (или ни одного)"
    - "DTO-D1-варианты сконструированы так, чтобы каждый нёс РОВНО один class-validator декоратор (не @IsOptional(), а другой, уместный по типу поля) — иначе файл одновременно оказался бы и DTO-2-нарушением (нет декоратора вовсе); предупреждение из 02-02-SUMMARY про двойной декоратор на DTO-D1-свойстве учтено: ни в одном из пяти файлов на optional-свойстве не стоит два декоратора"
    - "Decorator-на-interface (desk.entity.ts, случай ENT-3, вариант «декоратор перед самим объявлением») — синтаксически невалидный TypeScript (декораторы не применяются к interface), но план прямо предписывает этот вариант, и файл не компилируется по правилам spike — та же логика, что и для остальных нарушающих файлов корпуса"

key-files:
  created:
    - "spike/files/{book,author,member,loan,reservation,copy}.entity.ts — 6 чистых (book/author/member обычной формы; reservation — optional+Date, copy — 2 поля, loan — 8 полей с массивом и union строковых литералов)"
    - "spike/files/{fine,shelf,branch,genre,publisher}.entity.ts — ENT-FM (const, helper-функция, второй union-тип, enum, экспортируемое значение по умолчанию)"
    - "spike/files/{review,staff,tag,category,patron}.entity.ts — ENT-1 (класс вместо интерфейса, неверное имя, два интерфейса, не экспортирован, type alias)"
    - "spike/files/{ticket,badge,kiosk,card,slip}.entity.ts — ENT-2 (метод первым/средним/последним, поле функционального типа, callable index signature)"
    - "spike/files/{stamp,label,scanner,printer,desk}.entity.ts — ENT-3 (декоратор на первом/среднем/последнем поле, на двух полях сразу, на самом объявлении)"
    - "spike/files/{counter,aisle,rack,crate,folder}.entity.ts — ENT-CM (однострочный над объявлением/полем, блочный перед объявлением, хвостовой, блочный в шапке)"
    - "spike/files/{create-book,update-book,create-author,update-member,create-loan,archive-copy}.dto.ts — 6 чистых (3 обычной формы; archive-copy — 1 поле, update-member — корректный @IsOptional() по строке Decisions, create-loan — 7 полей с массивом и двойным декоратором)"
    - "spike/files/{create-fine,update-shelf,create-branch,update-genre,create-publisher}.dto.ts — DTO-FM"
    - "spike/files/{create-review,update-staff,create-tag,update-category,create-patron}.dto.ts — DTO-1"
    - "spike/files/{create-ticket,update-badge,create-kiosk,update-card,create-slip}.dto.ts — DTO-2"
    - "spike/files/{create-stamp,update-label,create-scanner,update-printer,create-desk}.dto.ts — DTO-3"
    - "spike/files/{create-counter,update-aisle,create-rack,update-crate,create-folder}.dto.ts — DTO-D1 (строка Decisions)"
    - "spike/files/{create-binder,update-ledger,create-invoice,update-memo,create-receipt}.dto.ts — DTO-CM"
    - "spike/results/2026-10-02T13-02-15-479Z.{md,json} — выборочный прогон, 5 запросов"
  modified:
    - spike/expected.json
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Известное, уже залогированное расхождение book.controller.ts ≡ genre.controller.ts (WINDOWS.md id 1, фаза 1) не тронуто: это не входит в объявленный scope этого плана (spike/files/*.entity.ts и *.dto.ts), и must_haves плана 02-03 прямо запрещают править файлы controller задним числом. Корпусный гейт сверки в этом плане прогнан с явным исключением этой пары — весь остальной корпус (230 из 231 файла) проходит дедуп-проверку без исключений"
  - "DTO-D1-варианты не используют второй декоратор вида @IsString() рядом с отсутствующим @IsOptional() — вместо этого каждый вариант получает ровно один, но НЕ @IsOptional(), class-validator декоратор уместного типа (@IsString, @IsNumber, @IsBoolean), чтобы не создавать побочное DTO-2-нарушение и не повторить ложное совпадение, зафиксированное в 02-02-SUMMARY для Example dto"
  - "Decorator на объявлении интерфейса (desk.entity.ts) оставлен текстуально нарушающим реальный TypeScript (interface не поддерживает декораторы) — файл не компилируется по общему правилу плана для всего корпуса, и именно эта невалидность — часть замысла варианта «декоратор перед самим объявлением»"

requirements-completed: [FILE-01, FILE-02, FILE-03, FILE-04]

coverage:
  - id: D1
    description: "Вид entity закрыт: 31 файл — 6 чистых (3 обычной + 3 непривычной формы), по 5 на ENT-FM/ENT-1/ENT-2/ENT-3/ENT-CM"
    requirement: FILE-01
    verification:
      - kind: unit
        ref: "node -e Task 1 verify #2 (kind size, oracle entry, comment gate, case-size/dedup) — corpus entity ok {ENT-CM:5, CLEAN:6, ENT-2:5, ENT-FM:5, ENT-1:5, ENT-3:5}"
        status: pass
    human_judgment: false
  - id: D2
    description: "Вид dto закрыт: 36 файлов — 6 чистых (3 обычной + 3 непривычной формы, включая корректный DTO-D1), по 5 на DTO-FM/DTO-1/DTO-2/DTO-3/DTO-D1/DTO-CM"
    requirement: FILE-01
    verification:
      - kind: unit
        ref: "node -e Task 2 verify (file presence, no subdirs, class-name-from-filename, case sizes) + Task 3 verify (DTO-D1 case size, DTO-3/DTO-CM presence) — dto names ok; task2 cases ok {CLEAN:6, DTO-FM:5, DTO-2:5, DTO-1:5}; dto decisions ok 5"
        status: pass
    human_judgment: false
  - id: D3
    description: "Корпус целиком сведён: 231 файл = 231 запись оракула, бьекция подтверждена, во всех 44 случаях пяти видов не меньше пяти файлов"
    requirement: FILE-04
    verification:
      - kind: unit
        ref: "node -e full-corpus bijection + case-size/comment/dedup gate (Task 3 verify #2, запущен с явным исключением известной пары book/genre controller) — corpus complete ok 231"
        status: pass
    human_judgment: true
    rationale: "Один известный, заранее залогированный дубликат (WINDOWS.md id 1) исключён из автоматической проверки вручную; человек должен видеть, что это не новая находка этого плана, а решение, оставленное за фазой 3 ещё в 02-03"
  - id: D4
    description: "Идентификатор правила не встречается ни в одном файле всего корпуса (231 файл)"
    requirement: FILE-04
    verification:
      - kind: unit
        ref: "grep -rE '(CTL|SVC|REP|ENT|DTO)-[0-9A-Z]' spike/files/ — 0 совпадений"
        status: pass
    human_judgment: false
  - id: D5
    description: "Выборочный настоящий прогон по одному файлу каждого из пяти видов подтверждает выбор спеки по суффиксу и готовность входа фазы 3"
    requirement: FILE-01
    verification:
      - kind: other
        ref: "node spike/run.ts --variant raw --files book.controller.ts,book.service.ts,book.repository.ts,book.entity.ts,create-book.dto.ts — 5 запросов, все пять видов вопросов собраны (CTL-FM_stmt, SVC-FM_stmt, REP-D1_stmt, ENT-CM_stmt, DTO-D1_stmt присутствуют), cost $0.000311, time 1576 ms"
        status: pass
    human_judgment: true
    rationale: "Единичный прогон против живой модели — человек должен знать стоимость/время факта, не инструментального порога; вердиктов по правилам этот прогон не выносит (D-19, инвариант 9 ТЗ)"

duration: ~70min
completed: 2026-10-02
status: complete
---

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
