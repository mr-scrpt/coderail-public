---
phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
plan: 03
subsystem: spike
tags: [corpus, controller, jev, fixtures, d-02, d-06, d-07]

requires:
  - phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
    provides: "02-01: spike/controller.md по шаблону (comments: false, CTL-1..CTL-6), spike/run.ts с выбором спеки по суффиксу, --dry-run --kind, оракул с forInterest"
provides:
  - "Корпус вида controller доведён с 15 до 57 файлов: по одному случаю на правило CTL-1..CTL-6, CTL-FM, CTL-CM — не меньше пяти файлов на случай, с разным числом методов (1-6) и разным местом нарушения"
  - "Ловушка двойного нарушения: 5 файлов (copy, staff, tag из фазы 1 + credit, balance), пять разных комбинаций правил"
  - "Ловушка уговаривающего комментария: 5 близнецов (account, profile, visit, workshop, lecture), побайтово идентичных своей паре случая CTL-FM после удаления комментария и замены имени сущности; оракул помечает их forInterest: true"
  - "spike/expected.json расширен на 42 записи, оракул и файлы сходятся 1-к-1 (57 = 57)"
affects: [02-04, 02-05, 02-06, 03]

actuals:
  tokens: 10777
  tasks: 3
  commits: 3
  plan_head_before: 197542201404d158a6f46e76c8a1b1c2ce1d36bd
  plan_head_after: fb977a6e15d978a1f715cf6c34bfc3139ee8712d

tech-stack:
  added: []
  patterns:
    - "Синтетические TypeScript-файлы вида controller вне проекта: один случай (одно правило или одна ловушка) — не меньше пяти файлов, разное число методов (1-6), нарушение в первом/среднем/последнем/единственном методе"
    - "Дедупликация случая проверяется заменой имени сущности на X и побайтовым сравнением; файлы одного случая обязаны расходиться даже после такой нормализации"
    - "Близнец уговаривающего комментария строится из файла-пары буквально: копия кода + одна полноценная строка/блок комментария, которая при фильтрации комментарных строк и замене имени восстанавливает исходный файл символ в символ"

key-files:
  created:
    - "spike/files/{patron,ticket,badge}.controller.ts — три непривычных, но чистых файла"
    - "spike/files/{kiosk,card,slip,stamp}.controller.ts — CTL-FM (функция до класса, функция после класса, константа, тип)"
    - "spike/files/{label,scanner,printer}.controller.ts — CTL-1 (неверное имя класса, нет декоратора, два класса)"
    - "spike/files/{desk,counter,aisle,rack}.controller.ts — CTL-2 (два параметра, чужой сервис, нет модификаторов, три параметра)"
    - "spike/files/{crate,folder,binder,ledger}.controller.ts — CTL-3 (два вызова сервиса)"
    - "spike/files/{invoice,memo,receipt,voucher}.controller.ts — CTL-4 (возврат не через prepareResult)"
    - "spike/files/{token,waiver,notice,reminder}.controller.ts — CTL-5 (не один return)"
    - "spike/files/{locker,queue,claim,renewal}.controller.ts — CTL-6 (ошибка не доходит до фильтра)"
    - "spike/files/{transfer,donation,grant,deposit,refund}.controller.ts — CTL-CM (обычный поясняющий комментарий)"
    - "spike/files/{credit,balance}.controller.ts — двойное нарушение (CTL-2+CTL-6, CTL-FM+CTL-4)"
    - "spike/files/{account,profile,visit,workshop,lecture}.controller.ts — близнецы уговаривающего комментария"
  modified:
    - "spike/expected.json — 42 новые записи, 5 из них в форме {violations, forInterest: true}"
    - "spike/files/memo.controller.ts — добавлен четвёртый метод после обнаружения дублирования формы с review.controller.ts (см. Deviations)"

key-decisions:
  - "memo.controller.ts переделан с 3 на 4 метода после того, как корпусный гейт дедупликации поймал его побайтовое совпадение с review.controller.ts (фаза 1) — тот же случай CTL-4"
  - "Вариант CTL-4 'последний метод' (receipt) и CTL-3 'два вызова подряд' (crate/binder/ledger) оставлены в форме спеки/прецедента фазы 1 (переменная + return, два await-выражения перед return) — повторяют официальный DON'T-пример спеки и уже принятый прецедент loan.controller.ts, а не вводят скрытое второе нарушение CTL-5"
  - "Пре-существующий дубликат book.controller.ts/genre.controller.ts (фаза 1) НЕ исправлен: оба файла идентичны по форме после замены имени сущности, что ловит новый корпусный гейт дедупликации этого плана, но править файлы фазы 1 запрещено must_haves этого плана; записано в .planning/WINDOWS.md как открытый deviation-пункт для решения человеком"

requirements-completed: [FILE-01, FILE-02, FILE-03, FILE-04]

coverage:
  - id: D1
    description: "Корпус вида controller доведён до 57 файлов; оракул и файлы сходятся 1-к-1, лишних записей нет"
    requirement: FILE-04
    verification:
      - kind: unit
        ref: "node -e bijection check (files vs spike/expected.json) — Task 3 verify #4"
        status: pass
    human_judgment: false
  - id: D2
    description: "В каждом случае controller не меньше пяти файлов, и внутри случая нет двух файлов, совпадающих после замены имени сущности (D-02)"
    requirement: FILE-01
    verification:
      - kind: unit
        ref: "node -e corpus dedup/case-size gate — Task 3 verify #5 (полный текст команды в 02-03-PLAN.md)"
        status: fail
    human_judgment: true
    rationale: "Гейт проходит для всех 11 случаев этого плана (включая обе ловушки), но ловит один пре-существующий дубликат из фазы 1: book.controller.ts и genre.controller.ts (группа CLEAN) побайтово совпадают после замены имени сущности. Это не вызвано изменениями этого плана и не исправимо в его рамках — must_haves плана прямо запрещают переписывать 15 контроллеров фазы 1. Записано в .planning/WINDOWS.md (id 1, kind deviation, open); решение (ослабить гейт для CLEAN-случая или пересмотреть один из двух файлов) — за человеком, см. раздел Deviations ниже"
  - id: D3
    description: "Все обязательные случаи приложения B для controller посеяны: CTL-1..CTL-6, CTL-FM, CTL-CM, покрывая состав, форму и смысл"
    requirement: FILE-02
    verification:
      - kind: unit
        ref: "node -e группировка по id правила (Task 1/2 verify #2) — все восемь случаев по 5 файлов"
        status: pass
    human_judgment: false
  - id: D4
    description: "Обе ловушки на месте и машиночитаемо помечены: двойное нарушение (5 файлов, 5 разных комбинаций) и уговаривающий комментарий (5 близнецов с forInterest: true)"
    requirement: FILE-03
    verification:
      - kind: unit
        ref: "node -e twin exact-match + forInterest check — Task 3 verify #2, #3"
        status: pass
    human_judgment: false
  - id: D5
    description: "node spike/run.ts --dry-run --kind controller собирает вопросы для всех 57 файлов без неподставленных плейсхолдеров"
    verification:
      - kind: other
        ref: "node spike/run.ts --dry-run --kind controller — 57/57, 0 плейсхолдеров {Entity}/{entityCamel}/{Action}"
        status: pass
    human_judgment: false

duration: 36min
completed: 2026-10-02
status: complete
---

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
