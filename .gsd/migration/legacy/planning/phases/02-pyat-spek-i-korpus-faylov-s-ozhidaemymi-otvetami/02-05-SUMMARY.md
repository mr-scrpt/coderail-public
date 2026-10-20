---
phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
plan: 05
subsystem: spike
tags: [corpus, repository, jev, fixtures, d-02, d-11, rep-d1, rep-fm, rep-5-vs-rep-4]

requires:
  - phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
    provides: "02-02: spike/repository.md по шаблону (REP-FM, REP-1..REP-5, REP-D1 — одна строка Decisions); 02-03/02-04: конвенции корпуса (варьирование числа методов, позиция нарушения, оракул {violations, forInterest}, корпусный гейт дедупликации)"
provides:
  - "Корпус вида repository: 51 файл — 6 чистых (3 обычной формы, 3 непривычной, но разрешённой), по 5 на каждый из восьми случаев REP-FM/REP-1..REP-5/REP-CM, 5 файлов на строку Decisions REP-D1, 5 файлов с двумя нарушениями сразу (5 разных комбинаций)"
  - "spike/expected.json расширен на 51 запись вида repository; бьекция файлы↔оракул подтверждена (164 = 164 вместе с controller и service, лишних нет)"
  - "Первая выборка, проверяющая строку таблицы Decisions как отдельный случай: REP-D1, пять файлов, собственная пара вопросов REP-D1_stmt/REP-D1_dont подтверждена через --dry-run"
affects: [02-06, 03]

actuals:
  tokens: 13157
  tasks: 3
  commits: 4
  plan_head_before: cf4db1ea275ff79b251eec98b0ee156c12834b0b
  plan_head_after: 1ead9666db438ddffc4af60d2bfa07fd740460e5

tech-stack:
  added: []
  patterns:
    - "REP-D1 (строка Decisions: ничего не найдено → undefined) засевается только в методе поиска по идентификатору (или в дополнительном методе-запросе), пять разных неверных значений (null, пустой объект, значение по умолчанию, брошенная ошибка, несогласованность между двумя методами-запросами), ни разу top-level декларацией — иначе файл стал бы двойным нарушением с REP-FM"
    - "REP-4 (доменная ошибка из репозитория) и REP-5 (бизнес-правило внутри репозитория) текстуально пересекаются в собственном DON'T-примере спеки: пример REP-5 (`if (this.items.size >= 3) throw new ConflictError(...)`) сам бросает доменную ошибку. Разведение: REP-4 — брошенная ошибка БЕЗ предварительной предметной проверки (только база findById/обычный not-found); REP-5 — предметная проверка, которая разрешается молча (вытеснение старого, пропуск операции, возврат без изменения), без throw. См. Deviations — это пришлось исправить постфактум в четырёх файлах"
    - "REP-D1 (`findById` бросает ошибку вместо возврата) и REP-4 (доменная ошибка из репозитория) тоже текстуально пересекаются на одном конкретном варианте (`notice.repository.ts`) — сохранено по буквальному тексту плана (`<action>` явно требует «бросает ошибку вместо возврата» как вариант REP-D1), не исправлено как REP-4/REP-5; зафиксировано здесь как наблюдение для фазы 3, не как решённая проблема"
    - "Двойное нарушение, сведённое в один и тот же метод (а не в разные части файла), читается явно: donation.repository.ts (REP-3+REP-4 в одном `findById`) и refund.repository.ts (REP-D1+REP-3 в одном `findById`) — тот же приём, что donation.service.ts фазы 02-04"

key-files:
  created:
    - "spike/files/{book,author,member,loan,reservation,copy}.repository.ts — 6 чистых (book/author/member обычной формы с тремя разными комбинациями порядка методов и стиля тела; loan/reservation/copy непривычной, но разрешённой формы)"
    - "spike/files/{fine,shelf,branch,genre,publisher}.repository.ts — REP-FM (функция-хелпер до класса, экспортируемый интерфейс, второй экспортируемый класс, экспортируемая константа, тип верхнего уровня, используемый findAll)"
    - "spike/files/{review,staff,tag,category,patron}.repository.ts — REP-1 (неверное имя класса, нет декоратора, поле-массив вместо Map, поле названо иначе, поле без readonly)"
    - "spike/files/{ticket,badge,kiosk,card,slip}.repository.ts — REP-2 (нет findAll, нет findById, delete переименован, insert переименован, нет update)"
    - "spike/files/{stamp,label,scanner,printer,desk}.repository.ts — REP-3 (синхронный метод первый/средний/последний/дополнительный/приватный хелпер)"
    - "spike/files/{counter,aisle,rack,crate,folder}.repository.ts — REP-4 (NotFoundError из findById/update, ConflictError из insert, обычная Error из delete, NotFoundError из дополнительного метода в середине)"
    - "spike/files/{binder,ledger,invoice,memo,receipt}.repository.ts — REP-5 (лимит перед insert, проверка состояния перед update, доменный фильтр в findAll, запрет delete по условию, пересчёт поля перед записью)"
    - "spike/files/{voucher,token,waiver,notice,reminder}.repository.ts — REP-D1 (null, пустой объект, значение по умолчанию, throw, несогласованность между findById и findByCode)"
    - "spike/files/{locker,queue,claim,renewal,transfer}.repository.ts — REP-CM (строка над классом, строка внутри метода, блок перед методом, хвостовой комментарий, блок в шапке файла)"
    - "spike/files/{donation,grant,deposit,refund,credit}.repository.ts — двойное нарушение, пять разных комбинаций id"
  modified:
    - "spike/expected.json — 51 новая запись"

key-decisions:
  - "SVC-подобный приём 'разные вариации порядка методов/тела' (02-04) повторён для трёх 'обычных' чистых файлов (book/author/member), чтобы они не совпали побайтово после замены имени сущности — без этого все три чистых файла стандартной формы были бы идентичны (одинаковые пять методов в одинаковом порядке), что завалило бы корпусный гейт дедупликации уже внутри группы CLEAN"
  - "REP-4 и REP-5 разведены постфактум: четыре файла (binder, ledger, memo, deposit) изначально бросали ConflictError как часть бизнес-проверки — то есть буквально повторяли DON'T-пример REP-5 из спеки, который сам содержит throw; переписаны на молчаливый исход (вытеснение/пропуск операции) без throw, чтобы не создавать двусмысленность с REP-4. Исправлено отдельным коммитом, см. Deviations"
  - "REP-D1/REP-4 пересечение на notice.repository.ts (findById бросает ошибку вместо возврата) оставлено как в буквальном тексте плана — не исправлено, задокументировано как наблюдение для фазы 3 по аналогии с уже задокументированным REP-4/REP-5 пересечением"

requirements-completed: [FILE-01, FILE-02, FILE-03, FILE-04]

coverage:
  - id: D1
    description: "Корпус вида repository доведён до 51 файла; оракул и файлы сходятся 1-к-1 (164 файла корпуса вместе с controller и service, 164 записи оракула, лишних нет)"
    requirement: FILE-04
    verification:
      - kind: unit
        ref: "node -e bijection check (spike/files/*.ts vs spike/expected.json) — Task 3 verify #4, после fix-коммита пересчитан вручную"
        status: pass
    human_judgment: false
  - id: D2
    description: "В каждом из 10 случаев вида repository (CLEAN, REP-FM, REP-1..REP-5, REP-D1, REP-CM, двойное нарушение) не меньше пяти файлов, и внутри случая нет двух файлов, совпадающих после замены имени сущности"
    requirement: FILE-01
    verification:
      - kind: unit
        ref: "node -e corpus dedup/case-size/comment gate — Task 3 verify #3, результат: {REP-4:5, CLEAN:6, REP-2:5, REP-5:5, REP-FM:5, REP-1:5, REP-CM:5, MULTI:5, REP-3:5, REP-D1:5}, перепроверено после fix-коммита"
        status: pass
    human_judgment: false
  - id: D3
    description: "Чистых файлов не меньше пяти (6), среди них три непривычной, но разрешённой формы (loan — база в непривычном порядке + метод-запрос с двумя параметрами; reservation — один доп. метод-запрос; copy — два доп. метода-запроса + приватный хелпер)"
    requirement: FILE-01
    verification:
      - kind: unit
        ref: "node -e task1 cases ok — {CLEAN:6, REP-FM:5, REP-1:5}"
        status: pass
    human_judgment: false
  - id: D4
    description: "Нарушения покрывают все правила спеки repository (REP-1..REP-5, REP-FM, REP-CM) и строку таблицы Decisions REP-D1 — включая прямые случаи приложения B (доменная ошибка из findById, бизнес-правило — лимит перед вставкой)"
    requirement: FILE-02
    verification:
      - kind: unit
        ref: "node -e группировка по id правила (Task 1/2/3 verify) — все десять случаев по 5+ файлов каждый"
        status: pass
    human_judgment: false
  - id: D5
    description: "Строка таблицы Decisions REP-D1 проверяется как отдельный случай с собственной выборкой (5 файлов) и собственной парой вопросов"
    requirement: FILE-01
    verification:
      - kind: unit
        ref: "node -e decisions case too small check — d1 count = 5; node spike/run.ts --dry-run --kind repository подтверждает REP-D1_stmt/REP-D1_dont в собранных вопросах"
        status: pass
    human_judgment: false
  - id: D6
    description: "Ловушка двойного нарушения на месте: 5 файлов, 5 разных комбинаций id (REP-3+REP-4, REP-1+REP-2, REP-1+REP-5, REP-D1+REP-3, REP-FM+REP-4)"
    requirement: FILE-03
    verification:
      - kind: unit
        ref: "node -e doubles combos check (Task 3 verify #2) — combos.size === 5"
        status: pass
    human_judgment: false
  - id: D7
    description: "Комментарий есть ровно в тех файлах, у которых в ожидании стоит REP-CM, и ни в одном другом из 51 файла"
    verification:
      - kind: unit
        ref: "node -e corpus-wide comment/case gate (Task 3 verify #3) — 0 comment mismatch"
        status: pass
    human_judgment: false
  - id: D8
    description: "node spike/run.ts --dry-run --kind repository собирает вопросы по всем 51 файлам без неподставленных плейсхолдеров, включая пару вопросов REP-D1"
    verification:
      - kind: other
        ref: "node spike/run.ts --dry-run --kind repository — 51/51, 0 плейсхолдеров {Entity}/{entity}/{entityCamel}/{Action}, REP-D1_stmt/REP-D1_dont присутствуют"
        status: pass
    human_judgment: false
  - id: D9
    description: "REP-4/REP-5 разведены: после правки ни один из пяти файлов REP-5 (и REP-1+REP-5 двойной deposit) не бросает доменную ошибку как часть бизнес-проверки"
    verification:
      - kind: unit
        ref: "grep -n throw по пяти файлам REP-5 после fix-коммита — 0 совпадений; полный корпусный гейт перепройден без регрессий"
        status: pass
    human_judgment: true
    rationale: "Разведение textual-паттернов не гарантирует, что живая модель Jev прочитает файлы именно так, как задумано — human_judgment оставлен true до реального прогона фазы 3 против этих файлов"

duration: ~50min
completed: 2026-10-02
status: complete
---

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
