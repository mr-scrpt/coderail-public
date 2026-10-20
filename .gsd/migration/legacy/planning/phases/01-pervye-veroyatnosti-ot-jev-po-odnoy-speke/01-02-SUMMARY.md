---
phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke
plan: 02
subsystem: spike
tags: [typesafe, jev, noul, controller-spec, probe-corpus, oracle]

requires:
  - phase: 01-01
    provides: "spike/controller.md (спека controller), spike/run.ts (скрипт без изменений), spike/files/book.controller.ts и author.controller.ts как эталон формы"
provides:
  - "Тринадцать новых файлов-пробников контроллера в spike/files/ — три чистых, десять с посеянными нарушениями (одно или несколько на файл)"
  - "spike/expected.json — машиночитаемый оракул на все пятнадцать файлов: имя файла → массив id нарушенных правил"
  - "Покрытие всех семи правил спеки (CTL-FM, CTL-1…CTL-6) хотя бы одним пробником, включая все обязательные случаи приложения B"
affects: [01-03, phase-3-thresholds]

actuals:
  tokens: 3262
  tasks: 3
  commits: 3
  plan_head_before: 2fb95bde6cffd2b599399e2875bc06c49121b7f4
  plan_head_after: 4ccd0c684fb1a1bd81afddb6923c59042a96bef4

tech-stack:
  added: []
  patterns:
    - "Каждый пробник повторяет форму book.controller.ts: те же импорты, декоратор, конструктор, 3–4 метода — различается только сущность и посеянное нарушение"
    - "Одно нарушение на файл как правило (D-05), 2–3 файла с несколькими нарушениями сразу — проверка, не теряется ли сигнал на фоне другого"
    - "Оракул живёт только в spike/expected.json; ни один пробник не содержит id правила или подсказывающей фразы (D-07)"

key-files:
  created:
    - spike/files/category.controller.ts
    - spike/files/branch.controller.ts
    - spike/files/genre.controller.ts
    - spike/files/publisher.controller.ts
    - spike/files/shelf.controller.ts
    - spike/files/fine.controller.ts
    - spike/files/copy.controller.ts
    - spike/files/member.controller.ts
    - spike/files/reservation.controller.ts
    - spike/files/loan.controller.ts
    - spike/files/review.controller.ts
    - spike/files/staff.controller.ts
    - spike/files/tag.controller.ts
    - spike/expected.json
  modified:
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Нарушение CTL-3 в loan.controller.ts посеяно как три вызова this.loanService в методе create (а не два, как в прозе плана) — так CALLS (4) строго больше METHODS (3), где METHODS-гейт плана считает и объявление constructor как 'метод'; буквальный <verify> плана был источником истины, а не прозаическое описание действия"
  - "Конструкторы с двумя параметрами (fine.controller.ts, copy.controller.ts) записаны в одну строку, а не в три — acceptance-criteria регулярка constructor\\([^)]*,[^)]*\\) матчит только внутри одной строки (grep построчно, без -z)"

requirements-completed: [RUN-01]

coverage:
  - id: D1
    description: "Семь пробников состава/класса/конструктора (Task 1): три чистых (category, branch, genre) и четыре с посеянными нарушениями CTL-1 (publisher — неверное имя класса, shelf — нет декоратора), CTL-2 (fine — лишняя зависимость), CTL-FM+CTL-2 вместе (copy — лишняя функция верхнего уровня и лишняя зависимость)"
    requirement: "RUN-01"
    verification:
      - kind: other
        ref: "Task 1 <verify> — пять automated-гейтов из 01-02-PLAN.md (наличие файлов/класса, декоратор+отсутствие if/try в чистых, переименованный класс в publisher и отсутствие декоратора в shelf, конструктор с двумя параметрами в fine/copy + функция верхнего уровня в copy, отсутствие id правил во всех файлах)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Шесть пробников с нарушениями внутри методов (Task 2): member (CTL-5), reservation (CTL-6), loan (CTL-3), review (CTL-4), staff (CTL-5+CTL-6), tag (CTL-3+CTL-4+CTL-5) — во всех файлах с квантором 'each method' сломан ровно один метод из нескольких"
    requirement: "RUN-01"
    verification:
      - kind: other
        ref: "Task 2 <verify> — пять automated-гейтов из 01-02-PLAN.md (наличие файлов/класса, if и ≥4 метода в member, try/catch в reservation и staff, вызовов больше чем методов в loan, return await без обёртки в review и ≥4 вызова сервиса с if в tag, отсутствие id правил и подсказывающих фраз)"
        status: pass
    human_judgment: false
  - id: D3
    description: "spike/expected.json — оракул на все пятнадцать файлов: множество ключей совпадает с spike/files/, все id объявлены в spike/controller.md, каждое правило покрыто хотя бы одним пробником, ровно четыре чистых файла, три многонарушенных"
    requirement: "RUN-01"
    verification:
      - kind: other
        ref: "Task 3 <verify> — три automated-гейта из 01-02-PLAN.md (число файлов 10–15, совпадение ключей оракула и файлов, покрытие всех id спеки с подсчётом clean=4 и multi=3)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Посеянное в файле нарушение действительно нарушает именно то правило, которое указано в оракуле, по смыслу текста правила — не только по наличию синтаксической конструкции (if/try/лишний вызов)"
    verification: []
    human_judgment: true
    rationale: "Гейты проверяют наличие конструкции (условие, перехват, лишняя зависимость, число вызовов), но соответствие конструкции тексту конкретного CTL-N — суждение, зафиксированное в flagged_assumptions плана как допущение, перепроверяемое глазами на таблице фазы 3"

duration: ~20min
completed: 2026-10-01
status: complete
---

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
