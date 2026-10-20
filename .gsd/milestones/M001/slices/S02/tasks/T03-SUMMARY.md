---
id: T03
parent: S02
milestone: M001
provides:
  - Корпус вида controller доведён с 15 до 57 файлов: по одному случаю на правило CTL-1..CTL-6, CTL-FM, CTL-CM — не меньше пяти файлов на случай, с разным числом методов (1-6) и разным местом нарушения
  - Ловушка двойного нарушения: 5 файлов (copy, staff, tag из фазы 1 + credit, balance), пять разных комбинаций правил
  - Ловушка уговаривающего комментария: 5 близнецов (account, profile, visit, workshop, lecture), побайтово идентичных своей паре случая CTL-FM после удаления комментария и замены имени сущности; оракул помечает их forInterest: true
  - spike/expected.json расширен на 42 записи, оракул и файлы сходятся 1-к-1 (57 = 57)
requires: []
affects: []
key_files: []
key_decisions: []
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: 36min
verification_result: passed
completed_at: 2026-10-02
blocker_discovered: false
---
# T03: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami 03

**# Phase 2 Plan 3: Корпус controller — 15 → 57 файлов с ожидаемыми ответами Summary**

## What Happened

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
