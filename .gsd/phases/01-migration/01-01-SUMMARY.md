---
id: S01
parent: M001
milestone: M001
provides:
  - Рабочий сквозной срез spike: `node spike/run.ts` печатает настоящие вероятности от `jev-1.13.0` по правилам спеки controller для двух пробников
  - Контракт правил: спека в `spike/controller.md`, вопрос Noul собирается из текста спеки без добавлений
  - Отрицательный путь RUN-03: отсутствие ключа — явная ошибка и ненулевой код выхода, не пустая/нулевая таблица
  - Тринадцать новых файлов-пробников контроллера в spike/files/ — три чистых, десять с посеянными нарушениями (одно или несколько на файл)
  - spike/expected.json — машиночитаемый оракул на все пятнадцать файлов: имя файла → массив id нарушенных правил
  - Покрытие всех семи правил спеки (CTL-FM, CTL-1…CTL-6) хотя бы одним пробником, включая все обязательные случаи приложения B
  - spike/run.ts расширен до двух формулировок вопроса на правило (_stmt, _dont) и трёх вариантов подачи state (raw, object, numbered), флаг --variant (по умолчанию all)
  - Таблица в терминале и в markdown: строка — (файл, вариант), колонка — две на правило, ячейка — вероятность с пометкой ожидаемого нарушения; без вердиктов по порогам
  - spike/results/<timestamp>.{md,json} — полный прогон корпуса (15 файлов × 3 варианта = 45 запросов), готовый вход для фазы 3 без переделки
requires: []
affects: []
key_files: []
key_decisions:
  - Пакет @typesafe-ai/sdk@0.6.0 одобрен человеком на checkpoint:human-verify (Task 1) несмотря на вердикт SUS (too-new) — остальные признаки легитимности совпали
  - Тонкий срез (tracer) подтверждён настоящим прогоном против jev-1.13.0, а не заглушкой: реальные вероятности разошлись по CTL-FM между чистым (0.93) и сломанным (0.19) файлом
  - Task 3 не потребовал изменений кода: резолв ключа, написанный в Task 2, уже удовлетворял всем критериям отрицательного пути RUN-03 (проверка непустоты до создания клиента, .trim() на оба источника, без утечки PermissionDeniedError/403)
  - Нарушение CTL-3 в loan.controller.ts посеяно как три вызова this.loanService в методе create (а не два, как в прозе плана) — так CALLS (4) строго больше METHODS (3), где METHODS-гейт плана считает и объявление constructor как 'метод'; буквальный <verify> плана был источником истины, а не прозаическое описание действия
  - Конструкторы с двумя параметрами (fine.controller.ts, copy.controller.ts) записаны в одну строку, а не в три — acceptance-criteria регулярка constructor\\([^)]*,[^)]*\\) матчит только внутри одной строки (grep построчно, без -z)
  - criteria.true для `_dont`-вопроса берётся из DON'T-примера кода; когда примера нет (CTL-FM — правило состава без блока кода), используется сама фраза после DON'T — вопрос без критериев нарушил бы контракт воспроизводимости (Pitfall 3)
  - Идентификатор строки таблицы включает вариант подачи (`<файл> [<вариант>]`) только когда прогнано больше одного варианта — при одиночном `--variant` таблица остаётся по одному файлу на строку
  - Оба automated-гейта Task 3 в 01-03-PLAN.md содержали ту же BRE-ловушку с незаэкранированным `$`, что уже чинилась в 01-01-PLAN.md (Rule 1) — исправлены на `grep -qF` до записи SUMMARY
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: ~75min
verification_result: passed
completed_at: 2026-10-01
blocker_discovered: false
---
# S01: Pervye Veroyatnosti Ot Jev Po Odnoy Speke

**# Phase 1 Plan 1: Сквозной срез spike — спека controller, два пробника, реальные вероятности от jev-1.13.0 Summary**

## What Happened

# Phase 1 Plan 1: Сквозной срез spike — спека controller, два пробника, реальные вероятности от jev-1.13.0 Summary

**`node spike/run.ts` печатает настоящие вероятности от `jev-1.13.0` по семи правилам спеки controller для чистого и сломанного файла (CTL-FM 0.93 vs 0.19), с byte-identical `--dry-run` и явным отказом без ключа — весь контракт фазы 1 проверен на двух файлах, прежде чем писать корпус из пятнадцати.**

## Performance

- **Tasks:** 3 (Task 1 — checkpoint:human-verify, approved; Task 2 — tracer, DONE + tracer feedback checkpoint approved; Task 3 — auto, DONE, no code change needed)
- **Files created:** 7 (включая 01-USER-SETUP.md)
- **Files modified:** 2 (`.gitignore`, план — однострочная правка верификационной команды)
- **Execution spanned two separate executor sessions**, разделённых двумя human-approved чекпоинтами (package-legitimacy gate и tracer feedback gate) — поэтому точное суммарное время не измерялось единым таймером.

## Accomplishments

- `spike/controller.md` — спека вида controller по шаблону spec-format §3: frontmatter (`kind: controller`, `code: CTL`), строка-заголовок, `## Members` (CTL-FM, закрытый список, `anything else is a violation`), `## Rules` (CTL-1…CTL-6, каждое с обязательным DON'T и фразой «что ломается»), `## Example`. Укладывается в бюджет 1500 токенов.
- `spike/files/book.controller.ts` (чистый) и `spike/files/author.controller.ts` (одно посеянное нарушение CTL-FM — лишняя функция верхнего уровня рядом с классом).
- `spike/run.ts` — единственный скрипт: разбор `controller.md` построчно/регулярками (без второй копии правил в коде), подстановка `{Entity}/{entity}/{entityCamel}` из имени файла, сборка вопросов Noul один-в-один из текста спеки, резолв ключа (env → fish → явная проверка непустоты до создания клиента), один запрос `systemOne({ state, questions, model: "jev-1.13.0" })` на файл, печать вероятностей/стоимости/времени. Единственная зависимость — `@typesafe-ai/sdk@0.6.0`.
- **Настоящий прогон против jev-1.13.0** (Task 2, итог таблицы ниже) и **доказанный отрицательный путь** без ключа (Task 3): ненулевой код выхода, сообщение с именем `TYPESAFE_API_KEY`, без утечки `PermissionDeniedError`/403, при рабочем `--dry-run` без ключа.

## Реальные числа прогона (Task 2 — единственный платный прогон плана)

| Файл | model | CTL-FM_stmt | CTL-1…CTL-6 | Статус |
|---|---|---|---|---|
| `book.controller.ts` (чистый) | `jev-1.13.0` | **0.93** | 0.75–0.99 | все правила соблюдены |
| `author.controller.ts` (нарушение CTL-FM) | `jev-1.13.0` | **0.19** | 0.79–0.99 | CTL-FM корректно проваливается, остальные правила (не затронутые посеянным нарушением) остаются высокими |

- **total cost:** $0.000104 (2 файла, 2 запроса)
- **total time:** 748 ms

Разрыв по CTL-FM (0.93 против 0.19) рассмотрен человеком на tracer feedback checkpoint и одобрен («approved») — Core Value фазы 1 подтверждён на этих двух файлах: Jev по тексту правила надёжно отличает нарушение от соблюдения.

## Task Commits

1. **Task 1: Проверка легитимности пакета @typesafe-ai/sdk** — checkpoint:human-verify, `gate="blocking-human"`, без коммита (ничего не менялось до одобрения человека)
2. **Task 2: Сквозной срез — спека controller, два пробника, run.ts, реальные вероятности** — `7ab9b14` (feat), объединён в master слиянием `c3b977b`
3. **Task 3: Отсутствие ключа — явная ошибка и ненулевой код выхода** — изменений кода не потребовалось (см. Deviations); оба acceptance criteria доказаны командами, отдельного коммита кода нет

**Plan metadata:** коммит SUMMARY.md записывается следом за этим файлом (см. git log).

## Files Created/Modified

- `spike/package.json` — `"type": "module"`, единственная зависимость `@typesafe-ai/sdk@0.6.0`
- `spike/package-lock.json` — пиннинг версии SDK, под контролем версий (не в `.gitignore`)
- `spike/controller.md` — спека вида controller, единственный источник текста правил
- `spike/files/book.controller.ts` — чистый пробник
- `spike/files/author.controller.ts` — пробник с одним посеянным нарушением CTL-FM
- `spike/run.ts` — весь скрипт: разбор спеки → подстановка имени → сборка вопросов Noul → резолв ключа → запрос → печать
- `.gitignore` — добавлена строка `spike/node_modules/`
- `.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-01-PLAN.md` — однострочная правка верификационной команды Task 2 (см. Deviations)
- `.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-USER-SETUP.md` — зафиксирован единственный пункт user_setup (TYPESAFE_API_KEY), статус Complete

## Decisions Made

- Пакет `@typesafe-ai/sdk@0.6.0` одобрен человеком на Task 1 несмотря на вердикт SUS (`too-new`) — остальные признаки легитимности (MIT, официальный репозиторий вендора, мейнтейнеры на домене `typesafe.ai`, отсутствие postinstall) совпали, и сам исследователь фазы уже выполнил им запрос к `api.typesafe.ai`.
- Прогон Task 2 подтверждён настоящими числами от `jev-1.13.0`, а не моком — Core Value фазы проверен до написания оставшихся планов (01-02, 01-03).
- `spike/package-lock.json` сознательно оставлен под контролем версий (не добавлен в `.gitignore`) — это и есть пиннинг версии SDK, который ТЗ требует отдельно от пиннинга модели.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Исправлена verify-команда Task 2 — unescaped `$` как BRE-якорь конца строки**
- **Найдено во время:** Task 2 (предыдущая сессия исполнителя)
- **Проблема:** `<automated>grep -q 'total cost: $' ...</automated>` — непосредственно `$` в конце одинарных кавычек POSIX BRE трактуется grep как якорь конца строки, а не буквальный символ доллара; такой паттерн не мог совпасть ни с одной строкой вывода вида `total cost: $0.000104`
- **Исправление:** команда переписана на `grep -qF 'total cost: $'` (фиксированная строка, без интерпретации как regex)
- **Файлы изменены:** `.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-01-PLAN.md`
- **Верификация:** `grep -qF 'total cost: $' /tmp/coderail-tracer.log` прошла после правки на реальном выводе Task 2
- **Коммит:** часть `7ab9b14` (коммит Task 2)

**2. [Нет кода для Rule 1-3] Task 3 не потребовал изменений кода**
- **Найдено во время:** Task 3 (эта сессия)
- **Наблюдение:** резолв ключа, написанный в Task 2 (`resolveApiKey()`), уже реализовывал весь контракт Task 3: проверка непустоты `process.env.TYPESAFE_API_KEY` и `fish -c 'echo $TYPESAFE_API_KEY'` (оба через `.trim()`) происходит ДО `new TypeSafeClient(...)`, с явным сообщением, называющим `TYPESAFE_API_KEY`, и `process.exit(1)`; путь `--dry-run` стоит раньше резолва ключа и не завязан на него
- **Действие:** код не менялся; оба acceptance criteria Task 3 доказаны командами из плана дословно (см. ниже) — `git status --short` после прогонов пуст
- **Файлы изменены:** нет
- **Верификация:**
  - `env -u TYPESAFE_API_KEY` с подложным `fish`, печатающим пустую строку → `node spike/run.ts --files book.controller.ts` вышел кодом 1, в выводе есть `TYPESAFE_API_KEY`, нет `total cost:`, нет `PermissionDenied`/403
  - тот же `env` → `node spike/run.ts --dry-run --files book.controller.ts` вышел кодом 0, первый символ вывода — `{`
- **Коммит:** нет (без изменений кода) — это не считается отклонением от плана по сути, факт задокументирован для прозрачности

---

**Total deviations:** 1 авто-исправление, унаследованное из предыдущей сессии (Rule 1 — баг в verify-команде плана), плюс 1 задокументированное наблюдение без кода (Task 3 уже удовлетворён реализацией Task 2).
**Impact on plan:** Ноль scope creep. Оба отклонения — технические уточнения, не меняющие контракт фазы.

## Issues Encountered

None — оба человеческих чекпоинта (package-legitimacy, tracer feedback) одобрены без замечаний.

## User Setup Required

**Статус: Complete.** См. [01-USER-SETUP.md](./01-USER-SETUP.md) — единственный пункт, `TYPESAFE_API_KEY` в fish universal variables, уже был на месте и подтверждён рабочим прогоном в Task 2.

## Next Phase Readiness

- Сквозной срез (tracer) подтверждён настоящими числами: Core Value фазы 1 выполняется на этой паре файлов — можно писать 01-02 (больше ожидаемых ответов) и 01-03 (вторая формулировка вопроса, варианты подачи, сохранение результатов) без риска, что сам механизм не работает.
- `spike/results/` ещё не создан — его заведёт 01-03 (D-14).
- Блокеров нет.

---
*Phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke*
*Completed: 2026-10-01*

## Self-Check: PASSED

- FOUND: spike/package.json
- FOUND: spike/package-lock.json
- FOUND: spike/controller.md
- FOUND: spike/files/book.controller.ts
- FOUND: spike/files/author.controller.ts
- FOUND: spike/run.ts
- FOUND: .planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-USER-SETUP.md
- FOUND: commit 7ab9b14 (Task 2) in git log --oneline --all
- Task 3 acceptance criteria re-verified live in this session: non-zero exit without key, `TYPESAFE_API_KEY` named in stderr, no `total cost:`/`PermissionDenied` leak, `--dry-run` still works without a key
- Plan-level verify steps 1, 2, 3, 5 re-run live in this session: all pass (step 4, the paid real run, was verified in Task 2 and approved at the tracer checkpoint — not re-run to avoid unnecessary spend)

# Phase 1 Plan 2: Корпус из пятнадцати пробников controller и машиночитаемый оракул Summary

**Тринадцать новых файлов-пробников (`spike/files/*.controller.ts`) расширяют корпус с двух до пятнадцати контроллеров — три новых чистых и десять с посеянными нарушениями (семь с одним, три с несколькими сразу), плюс `spike/expected.json`, единственное место, где лежит ожидаемый ответ по всем пятнадцати файлам; `spike/run.ts` не изменён ни строкой.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-10-01T14:40:00Z (приблизительно)
- **Completed:** 2026-10-01T15:04:20Z
- **Tasks:** 3 (все `type="auto"`, без чекпоинтов)
- **Files created:** 14 (13 пробников + expected.json)
- **Files modified:** 1 (`.planning/REQUIREMENTS.md` — RUN-01 отмечен Complete)

## Accomplishments

- Три новых чистых пробника (`category`, `branch`, `genre`) — та же форма, что у `book.controller.ts`, другая сущность и набор методов, ни условий, ни перехвата ошибок, декоратор на месте.
- Семь пробников с нарушениями состава/класса/конструктора (Task 1): `publisher` (CTL-1, неверное имя класса `PublisherHandler`), `shelf` (CTL-1, отсутствует декоратор), `fine` (CTL-2, лишняя зависимость `MemberService`), `copy` (CTL-FM + CTL-2 сразу — лишняя функция верхнего уровня `formatBarcode` и лишняя зависимость `ShelfService`).
- Шесть пробников с нарушениями внутри методов (Task 2): `member` (CTL-5, условие в одном из четырёх методов), `reservation` (CTL-6, try/catch гасит ошибку в одном из трёх методов), `loan` (CTL-3, три вызова `this.loanService` в методе `create`, второй метод чист), `review` (CTL-4, `return await this.reviewService.findById(id)` без обёртки `prepareResult`), `staff` (CTL-5 + CTL-6 в разных методах), `tag` (CTL-3 + CTL-4 + CTL-5 в одном методе — самый плотный случай).
- `spike/expected.json` — объект на пятнадцать ключей, значения — массивы id нарушенных правил, пустые у четырёх чистых файлов (`book`, `category`, `branch`, `genre`); все семь id спеки (`CTL-FM`, `CTL-1`…`CTL-6`) встречаются хотя бы в одном массиве; три файла с 2–3 нарушениями (`copy`, `staff`, `tag`).
- Ни один из пятнадцати пробников не содержит подстроки `CTL-<id>` или подсказывающей фразы («allowed by the spec», «intentionally», «seeded») — проверено отдельным гейтом по всей папке `spike/files/`.

## Соответствие «файл → посеянные правила» (как легло в `spike/expected.json`)

| Файл | Посеянные правила | Группа |
|---|---|---|
| `book.controller.ts` | — (чистый) | план 01-01 |
| `author.controller.ts` | `CTL-FM` | план 01-01 |
| `category.controller.ts` | — (чистый) | Task 1 |
| `branch.controller.ts` | — (чистый) | Task 1 |
| `genre.controller.ts` | — (чистый) | Task 1 |
| `publisher.controller.ts` | `CTL-1` | Task 1 |
| `shelf.controller.ts` | `CTL-1` | Task 1 |
| `fine.controller.ts` | `CTL-2` | Task 1 |
| `copy.controller.ts` | `CTL-FM`, `CTL-2` | Task 1 |
| `member.controller.ts` | `CTL-5` | Task 2 |
| `reservation.controller.ts` | `CTL-6` | Task 2 |
| `loan.controller.ts` | `CTL-3` | Task 2 |
| `review.controller.ts` | `CTL-4` | Task 2 |
| `staff.controller.ts` | `CTL-5`, `CTL-6` | Task 2 |
| `tag.controller.ts` | `CTL-3`, `CTL-4`, `CTL-5` | Task 2 |

Расхождение с распределением из плана: только `loan.controller.ts` — см. Deviations ниже (три вызова сервиса вместо двух, нарушение остаётся тем же `CTL-3`).

## Task Commits

Each task was committed atomically:

1. **Task 1: Семь пробников — состав, класс и конструктор** - `4c06b40` (feat)
2. **Task 2: Шесть пробников — нарушения внутри методов** - `209c950` (feat)
3. **Task 3: spike/expected.json — машиночитаемый оракул на все пятнадцать файлов** - `4ccd0c6` (feat)

**Plan metadata:** коммит SUMMARY.md записывается следом за этим файлом.

## Files Created/Modified

- `spike/files/category.controller.ts`, `branch.controller.ts`, `genre.controller.ts` — чистые пробники
- `spike/files/publisher.controller.ts` — CTL-1 (неверное имя класса)
- `spike/files/shelf.controller.ts` — CTL-1 (нет декоратора)
- `spike/files/fine.controller.ts` — CTL-2 (лишняя зависимость в конструкторе)
- `spike/files/copy.controller.ts` — CTL-FM + CTL-2
- `spike/files/member.controller.ts` — CTL-5
- `spike/files/reservation.controller.ts` — CTL-6
- `spike/files/loan.controller.ts` — CTL-3
- `spike/files/review.controller.ts` — CTL-4
- `spike/files/staff.controller.ts` — CTL-5 + CTL-6
- `spike/files/tag.controller.ts` — CTL-3 + CTL-4 + CTL-5
- `spike/expected.json` — оракул на все пятнадцать файлов
- `.planning/REQUIREMENTS.md` — RUN-01 отмечен `[x]` Complete (checkbox и traceability)

## Decisions Made

- `loan.controller.ts`: нарушение CTL-3 посеяно как три вызова `this.loanService` в методе `create` (а не два, как в прозе `<action>` плана), чтобы буквальный `<verify>`-гейт `CALLS -gt METHODS` прошёл — регулярка подсчёта методов матчит и строку `constructor(...)`, так что при двух вызовах CALLS (3) равнялся бы METHODS (3), а не превышал его. Правило нарушения (CTL-3) и смысл (второй метод чист) сохранены, изменилось только число вызовов в сломанном методе.
- Конструкторы с двумя параметрами (`fine.controller.ts`, `copy.controller.ts`) записаны в одну строку: многострочная форма не матчится построчной regex-гейтом `constructor\([^)]*,[^)]*\)` плана (grep без `-z`, построчный режим).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Многострочные конструкторы не проходили acceptance-criteria регулярку**
- **Found during:** Task 1 (fine.controller.ts, copy.controller.ts)
- **Issue:** Написал конструкторы с двумя параметрами в три строки (как типично форматирует prettier); гейт `grep -qE 'constructor\([^)]*,[^)]*\)'` работает построчно и не находит совпадение, если запятая и обе скобки разнесены по разным строкам
- **Fix:** Переписал оба конструктора в одну строку: `constructor(private readonly xService: XService, private readonly yService: YService) {}`
- **Files modified:** spike/files/fine.controller.ts, spike/files/copy.controller.ts
- **Verification:** `grep -qE 'constructor\([^)]*,[^)]*\)' spike/files/fine.controller.ts` и то же для copy.controller.ts — оба проходят
- **Commit:** часть `4c06b40` (коммит Task 1, обнаружено и исправлено до коммита)

**2. [Rule 1 - Bug] loan.controller.ts: CALLS не превышал METHODS из-за того, что гейт считает constructor методом**
- **Found during:** Task 2 (loan.controller.ts)
- **Issue:** По прозе `<action>` плана нужно было ровно три вызова `this.loanService.` на два метода (один с двумя вызовами, другой с одним). Но `<verify>`-гейт считает методы регуляркой `^\s+(async )?[a-zA-Z][a-zA-Z0-9]*\(`, которая матчит и строку `constructor(...)`. При трёх вызовах и трёх «методах» (constructor + create + returnLoan) условие `CALLS -gt METHODS` (3 > 3) не выполнялось
- **Fix:** Добавил третий вызов сервиса в метод `create` (`this.loanService.assertAvailable(...)`), сохранив `returnLoan` безупречным единственным вызовом; итог CALLS=4, METHODS=3 (4 > 3)
- **Files modified:** spike/files/loan.controller.ts
- **Verification:** `CALLS=4 METHODS=3`, гейт `test "$METHODS" -ge 2 && test "$CALLS" -gt "$METHODS"` проходит
- **Commit:** часть `209c950` (коммит Task 2, обнаружено и исправлено до коммита)

---

**Total deviations:** 2 авто-исправления (оба Rule 1 — буква `<verify>`-гейта плана разошлась с прозой `<action>`; ни один не затронул контракт правил CTL-1…CTL-6 или D-05/D-06/D-07).
**Impact on plan:** Ноль scope creep. Оба отклонения — технические уточнения формы файла под буквальный гейт, суть посеянных нарушений не изменилась.

## Issues Encountered

None.

## User Setup Required

None — зависимостей и внешних сервисов этот план не добавляет; `TYPESAFE_API_KEY` уже настроен (см. 01-01-SUMMARY.md / 01-USER-SETUP.md), в этом плане реальный платный прогон не выполнялся (все проверки — детерминированные grep/node-гейты на тексте файлов, без обращения к Jev).

## Next Phase Readiness

- Корпус спеки controller на пятнадцати файлах готов как вход `spike/run.ts` без изменения скрипта.
- `spike/expected.json` — готовый оракул для таблицы фазы 3 (D-14): можно пометить каждую ячейку ожиданием.
- Следующий план (01-03) расширяет подачу в Jev (варианты `state`, две формулировки вопроса, сохранение результатов в `spike/results/`) — ничего в корпусе пробников для этого менять не нужно.
- Блокеров нет. Единственное флагованное допущение (соответствие посеянной конструкции смыслу конкретного правила) зафиксировано в плане и остаётся суждением человека при чтении таблицы фазы 3 — не блокирует выполнение.

---
*Phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke*
*Completed: 2026-10-01*

## Self-Check: PASSED

- FOUND: spike/files/category.controller.ts
- FOUND: spike/files/branch.controller.ts
- FOUND: spike/files/genre.controller.ts
- FOUND: spike/files/publisher.controller.ts
- FOUND: spike/files/shelf.controller.ts
- FOUND: spike/files/fine.controller.ts
- FOUND: spike/files/copy.controller.ts
- FOUND: spike/files/member.controller.ts
- FOUND: spike/files/reservation.controller.ts
- FOUND: spike/files/loan.controller.ts
- FOUND: spike/files/review.controller.ts
- FOUND: spike/files/staff.controller.ts
- FOUND: spike/files/tag.controller.ts
- FOUND: spike/expected.json
- FOUND: commit 4c06b40 (Task 1) in git log --oneline --all
- FOUND: commit 209c950 (Task 2) in git log --oneline --all
- FOUND: commit 4ccd0c6 (Task 3) in git log --oneline --all
- Все пять пунктов плана-level `<verification>` перепроверены вживую в этой сессии: 15 файлов с `export class` в `spike/files/` (п.1); три новых чистых пробника без if/try, с декоратором (п.2); все обязательные случаи D-06 доказаны отдельными гейтами (п.3); ни один пробник не содержит `CTL-<id>` или подсказывающей фразы (п.4); `spike/expected.json` — объект, ключи совпадают с файлами, все id объявлены в спеке, каждое правило покрыто, 4 чистых / 3 многонарушенных (п.5)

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
<!-- gsd:state-version=271:1 -->
