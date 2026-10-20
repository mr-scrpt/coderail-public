---
id: T04
parent: S02
milestone: M001
provides:
  - Корпус вида service: 56 файлов — 6 чистых (3 обычной формы, 3 непривычной, но разрешённой), по 5 на каждый из восьми случаев SVC-FM/SVC-1..SVC-6/SVC-CM, 5 файлов с двумя нарушениями сразу (5 разных комбинаций), 5 близнецов уговаривающего комментария
  - spike/expected.json расширен на 56 записей вида service; бьекция файлы↔оракул подтверждена (113 = 113 вместе с controller, лишних нет)
  - Пары близнец↔пара зафиксированы: balance↔fine, account↔shelf, profile↔branch, visit↔genre, workshop↔publisher
requires: []
affects: []
key_files: []
key_decisions: []
patterns_established: []
observability_surfaces: []
drill_down_paths: []
duration: 70min
verification_result: passed
completed_at: 2026-10-02
blocker_discovered: false
---
# T04: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami 04

**# Phase 2 Plan 4: Корпус service — 56 файлов, обе ловушки, пересечение SVC-6/SVC-FM решено Summary**

## What Happened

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
