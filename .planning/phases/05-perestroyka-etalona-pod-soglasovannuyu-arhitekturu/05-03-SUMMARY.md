---
phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu
plan: 03
subsystem: architecture
tags: [nestjs, ports-and-adapters, pipeline, typescript]

requires:
  - phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu
    provides: "POST /books и GET /books{,/:id} целиком в новой форме, BOOK_PORT_MUTATION с takeById, шесть файлов модуля loan запаркованы"
provides:
  - "POST /loans целиком через два пишущих порта: взять книгу через BookPortMutation.takeById, проверить правило «нельзя выдать выданную книгу» намеренно поименованным искателем LoanPortMutation.findActiveByBookId, добавить выдачу"
  - "Четырнадцать видов каталога имеют по второму члену (book + loan); nest-library/.parked/ больше не существует"
  - "nest-library/README.md переписан под согласованную форму: ссылается на docs/architecture.md, перечисляет все 54 файла и все 24 вида, не черновик"
  - "Сквозная механическая проверка всего дерева (54 файла): каталог видов, направление импортов (136 внутрипроектных импортов), отсутствие магических значений и комментариев, закрытость формы записи хранилища"
affects: []

actuals:
  tokens: 13200
  tasks: 2
  commits: 3
  plan_head_before: c0ab88463c2236328b49af372f4fb95dc951b16a
  plan_head_after: 33d1229e39965f046e04068757d88a05b3c0cc73

tech-stack:
  added: []
  patterns:
    - "Пишущий порт с намеренно поименованным искателем: LoanPortMutation.findActiveByBookId возвращает сущность для решения правила, а не список и не проекцию (D-04)"
    - "Перенос из парковки в два коммита, когда перенос совмещён с полным переписыванием содержимого: сначала чистый git mv (100% схожести, история фиксируется), затем отдельный коммит с новым содержимым по тем же путям — иначе git log --follow -M30% теряет историю, если итоговое содержимое меньше 30% схоже с исходным"

key-files:
  created:
    - nest-library/src/modules/loan/application/create-loan.command.ts
    - nest-library/src/modules/loan/application/created-loan.outcome.ts
    - nest-library/src/modules/loan/application/loan.port-mutation.ts
    - nest-library/src/modules/loan/infrastructure/persistence/memory-loan-table.constant-token.ts
    - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts
    - nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts
    - nest-library/src/modules/loan/infrastructure/http/loan.dto-response.ts
    - nest-library/src/modules/loan/infrastructure/http/loan.mapper-response.ts
  modified:
    - nest-library/src/modules/loan/application/create-loan.mutation.ts
    - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts
    - nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts
    - nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts
    - nest-library/src/modules/loan/infrastructure/http/loan.controller.ts
    - nest-library/src/modules/loan/loan.module.ts
    - nest-library/src/app.module.ts
    - nest-library/test/smoke.ts
    - nest-library/README.md
    - .planning/WINDOWS.md

key-decisions:
  - "Перенос шести файлов модуля loan из .parked/ выполнен в двух коммитах — сначала чистый git mv без изменения содержимого, потом переписывание содержимого по тем же путям — чтобы история осталась видимой при git log --follow -M30%, том же пороге, который использует проверка задания 2 для книг"
  - "Пишущий порт книги уже существовал (BOOK_PORT_MUTATION, takeById) из плана 05-01 — сценарий выдачи берёт книгу через него без изменений в модуле book"

patterns-established:
  - "Два пишущих порта в одном сценарии записи (BookPortMutation и LoanPortMutation) собираются через конструктор сценария с двумя @Inject, без промежуточного фасада"

requirements-completed: [NEXT-01]

coverage:
  - id: D1
    description: "POST /loans отвечает 201 через оба пишущих порта (взять книгу, добавить выдачу)"
    requirement: "NEXT-01"
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 12 POST /loans 201"
        status: pass
    human_judgment: false
  - id: D2
    description: "Повторная выдача уже выданной книги отдаёт 409 с видом ошибки conflict; правило решается на сущности, полученной намеренно поименованным искателем LoanPortMutation.findActiveByBookId, а не на проекции и не читающим портом (у модуля loan читающего порта нет)"
    requirement: "NEXT-01"
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 13 POST /loans 409"
        status: pass
      - kind: other
        ref: "node -e composite-scenario check (05-03-PLAN.md Задание 1, verify строка 3)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Выдача неизвестной книги отдаёт 404 с видом ошибки not-found через тот же пишущий порт книг, что и у POST /books"
    requirement: "NEXT-01"
    verification:
      - kind: e2e
        ref: "nest-library/test/smoke.ts#SMOKE 14 POST /loans 404"
        status: pass
    human_judgment: false
  - id: D4
    description: "Четырнадцать видов каталога имеют по второму члену между модулями book и loan, в одинаковых местах; nest-library/.parked/ больше не существует"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "node -e twin-kinds check (05-03-PLAN.md Задание 1, verify строка 4)"
        status: pass
      - kind: other
        ref: "node -e catalogue-of-24-kinds check (05-03-PLAN.md Задание 2, verify строка 2)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Направление импортов, отсутствие магических значений и комментариев, закрытость обеих форм записи хранилища (MemoryBookRecord, MemoryLoanRecord) подтверждены механически на 54 файлах"
    verification:
      - kind: other
        ref: "node -e import-direction check (05-03-PLAN.md Задание 2, verify строка 3) — 136 project edges"
        status: pass
      - kind: other
        ref: "node -e magic-values+storage-closure check (05-03-PLAN.md Задание 2, verify строка 4)"
        status: pass
    human_judgment: false
  - id: D6
    description: "nest-library/README.md описывает согласованную форму, перечисляет все 54 файла и все 24 вида, показывает четыре маршрута и запуск, ссылается на docs/architecture.md, не помечен черновиком"
    requirement: "NEXT-01"
    verification:
      - kind: other
        ref: "node -e README-completeness check (05-03-PLAN.md Задание 2, verify строка 6)"
        status: pass
    human_judgment: false
  - id: D7
    description: "История файлов, перенесённых git mv из парковки в этом плане (модуль loan), идёт за файлом на пороге git log --follow -M30%"
    verification:
      - kind: other
        ref: "git log --follow -M30% -- nest-library/src/modules/loan/{application/create-loan.mutation.ts, infrastructure/persistence/memory-loan.repository-mutation.ts, infrastructure/http/loan.mapper-request.ts, infrastructure/persistence/memory-loan.record.ts, infrastructure/http/loan.controller.ts, loan.module.ts} (все шесть — цепочка истории до feat/04-02 включительно)"
        status: pass
    human_judgment: false
  - id: D8
    description: "История трёх файлов модуля book, перенесённых планом 05-01, на пороге -M30% (05-03-PLAN.md Задание 2, verify строка 5 — проверка написана для всего дерева, не только для файлов этого плана)"
    verification:
      - kind: other
        ref: "git log --follow -M30% -- nest-library/src/modules/book/application/create-book.mutation.ts (1 коммит, нужно ≥3); .../infrastructure/persistence/memory-book.repository-mutation.ts (1 коммит, нужно ≥3); .../infrastructure/http/book.mapper-request.ts (3 коммита — проходит)"
        status: fail
    human_judgment: true
    rationale: "Два из трёх файлов не проходят порог -M30% из-за коммита 5b76800 плана 05-01, который совместил git mv с полным переписыванием содержимого в одном коммите. Исправление требует переписывания уже опубликованной истории нескольких коммитов — запрещённая операция для исполнителя; решение, принимать ли этот разрыв истории, принадлежит человеку. Подробности — раздел «Issues Encountered» и записи 2, 3 в .planning/WINDOWS.md"
  - id: D9
    description: "Человеческая проверка (05-03-PLAN.md Задание 2, human-check): пары файлов одного вида (book/loan) читаются как один вид, README не расходится с docs/architecture.md, добавление второго адаптера хранилища не потребует править файлы выше infrastructure/persistence/"
    verification: []
    human_judgment: true
    rationale: "Явный human-check в тексте плана — три вещи, которые машина проверить не может; отложено до конца фазы (workflow.human_verify_mode: end-of-phase)"

duration: 17min
completed: 2026-10-12
status: complete
---

# Phase 5 Plan 3: Модуль `loan` по проверенной форме и закрытие фазы Summary

**`POST /loans` через два пишущих порта (взять книгу, намеренно поименованный искатель `findActiveByBookId` против повторной выдачи, добавить выдачу) — четырнадцать видов каталога получают второй член, `README.md` переписан, и сквозная проверка всего дерева нашла разрыв истории у двух файлов книги из плана 05-01, который не может быть исправлен без переписывания опубликованной истории.**

## Performance

- **Duration:** 17 min
- **Started:** 2026-10-12T11:08:00Z
- **Completed:** 2026-10-12T11:25:10Z
- **Tasks:** 2
- **Files modified:** 24 (8 созданных, 6 перенесённых из парковки с переписанным содержимым, 10 изменённых, включая README.md и WINDOWS.md)

## Accomplishments
- `POST /loans` проходит составной сценарий на `Pipeline` из четырёх шагов: взять книгу через `BOOK_PORT_MUTATION.takeById` (404, если книги нет), спросить активную выдачу через намеренно поименованный искатель `LOAN_PORT_MUTATION.findActiveByBookId` (409, если выдача есть), добавить выдачу, собрать выход — правило решается на сущности, а не на проекции (D-04)
- Шесть файлов модуля `loan` извлечены из `nest-library/.parked/` в ДВА коммита каждый раз: сначала чистый `git mv` без изменения содержимого (100% схожести, история фиксируется), затем отдельный коммит с переписанным содержимым по тем же путям. Это осознанное отличие от того, как план 05-01 перенёс файлы модуля `book` (одним коммитом сразу с переписыванием) — и именно та разница, которая не даёт истории модуля `loan` сломаться на пороге `-M30%`, который использует проверка этого же плана
- Четырнадцать видов каталога (`command`, `mutation`, `outcome`, `port-mutation`, `repository-mutation`, `record`, `mapper-persistence`, `dto-request`, `dto-response`, `mapper-request`, `mapper-response`, `controller`, `entity`, `constant-token`) теперь имеют по два члена — один у `book`, один у `loan` — все в одинаковых местах относительно своего модуля
- `nest-library/.parked/` больше не существует
- `nest-library/README.md` переписан целиком: ссылается на `docs/architecture.md` как на контракт, которому проект соответствует; таблица слоёв; полный каталог 24 видов с перечнем членов и причиной для семи видов с одним членом; список 9 файлов вне каталога; четыре маршрута и 14 случаев прогона; инструкция запуска с `PORT`; что сознательно не вошло
- Прогон `npm run smoke` вырос до 14 случаев (`SMOKE PASSED 14/14`)
- Сквозная механическая проверка всего дерева (54 файла, 136 внутрипроектных импортов): каталог видов, направление импортов, отсутствие магических значений и комментариев, закрытость обеих форм записи хранилища — все прошли
- **Найден и не скрыт разрыв истории у плана 05-01**: проверка задания 2 на `git log --follow -M30%` для трёх файлов модуля `book` показывает, что два из трёх (`create-book.mutation.ts`, `memory-book.repository-mutation.ts`) держат только 1 коммит вместо ≥3 — см. «Issues Encountered»

## Task Commits

1. **Задание 1 (часть 1/2): чистый перенос шести файлов модуля `loan` из парковки** — `f282154` (refactor) — только `git mv`, содержимое не менялось, 100% схожести на каждом файле
2. **Задание 1 (часть 2/2): `POST /loans` по проверенной форме, четырнадцать видов получают второй член** — `620fe89` (feat) — переписано содержимое шести перенесённых файлов, добавлены восемь новых файлов, `app.module.ts` подключает `LoanModule`, `smoke.ts` вырос до 14 случаев
3. **Задание 2: `README.md` под новую форму и сквозная проверка дерева** — `33d1229` (docs) — код не менялся, только `README.md`; все проверки задания 2 запущены и задокументированы, включая найденный разрыв истории

**Plan metadata:** будет записано отдельным коммитом (docs: complete plan), включая `SUMMARY.md` и `.planning/WINDOWS.md`

## Files Created/Modified

Создано:
- `nest-library/src/modules/loan/application/create-loan.command.ts`, `created-loan.outcome.ts` — вход и выход сценария отдельными файлами
- `nest-library/src/modules/loan/application/loan.port-mutation.ts` — узкий пишущий порт выдачи и его токен, два метода (`add`, `findActiveByBookId`)
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-table.constant-token.ts` — токен таблицы в памяти
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts` — объект чистых функций между сущностью и формой записи
- `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts`, `loan.dto-response.ts`, `loan.mapper-response.ts` — формы провода и маппер ответа

Перенесено из парковки с переписыванием (`git mv` в отдельном коммите, затем переписывание содержимого — история идёт за файлом на пороге `-M30%`):
- `.parked/create-loan.service.ts` → `application/create-loan.mutation.ts`
- `.parked/loan.repository.ts` → `infrastructure/persistence/memory-loan.repository-mutation.ts`
- `.parked/insert-loan.repo-result.ts` → `infrastructure/persistence/memory-loan.record.ts`
- `.parked/create-loan.mapper.ts` → `infrastructure/http/loan.mapper-request.ts`
- `.parked/loan.controller.ts` → `infrastructure/http/loan.controller.ts`
- `.parked/loan.module.ts` → `loan.module.ts`

Изменено: `app.module.ts` (подключён `LoanModule`), `test/smoke.ts` (14 случаев), `README.md` (переписан целиком), `.planning/WINDOWS.md` (две записи о разрыве истории книги из 05-01)

## Decisions Made
- Перенос файлов модуля `loan` из парковки выполнен в двух коммитах вместо одного, чтобы `git mv` был засчитан как переименование (100% схожести) до того, как следующий коммит перепишет содержимое — иначе итоговое содержимое оказалось бы менее чем на 30% похоже на исходное, и `git log --follow -M30%` потерял бы историю, как это произошло в плане 05-01 для книги
- Пишущий порт книги (`BOOK_PORT_MUTATION`, метод `takeById`) не менялся — сценарий выдачи берёт книгу через существующий порт модуля `book`, импортируя `BookModule` в `LoanModule`

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Перенос файлов модуля `loan` разбит на два коммита, чтобы история не терялась**
- **Found during:** Задание 1, после первой попытки сделать перенос и переписывание одним коммитом
- **Issue:** Первая попытка (`git mv` шести файлов сразу с переписыванием содержимого под новый контракт в одном коммите) прошла все проверки задания 1, но при проверке на пороге `git log --follow -M30%` (том же, который использует задание 2 для файлов книги) история четырёх из шести файлов обрывалась на этом же коммите — содержимое изменилось более чем на 70%, git не распознал перенос как переименование
- **Fix:** Коммит отменён (`git reset --soft HEAD~1`, без потери изменений в рабочем дереве — это НЕ переписывание опубликованной истории, а отмена моего же последнего локального коммита перед финализацией плана). Шесть файлов временно вернулись к исходному содержимому по новым путям, закоммичены как чистый `git mv` (100% схожести, `f282154`), затем содержимое переписано под новый контракт отдельным коммитом (`620fe89`)
- **Files modified:** все шесть перенесённых файлов модуля `loan`
- **Verification:** `git log --follow -M30%` по всем шести файлам после фикса — цепочка истории до `feat(04-02)` включительно (см. coverage D7 выше)
- **Committed in:** `f282154`, `620fe89`

---

**Total deviations:** 1 auto-fixed (1 bug в собственном порядке коммитов этого плана)
**Impact on plan:** Исправление затронуло только порядок и границы коммитов этого плана, не код продукта и не чужую историю. Результат: все файлы, перенесённые ЭТИМ планом, проходят тот же порог истории, который задание 2 требует от файлов книги.

## Issues Encountered

**Разрыв истории у плана 05-01, найден проверкой задания 2, не исправлен.** Задание 2 этого плана проверяет `git log --follow -M30%` по трём файлам модуля `book`, перенесённым планом 05-01: `create-book.mutation.ts`, `memory-book.repository-mutation.ts`, `book.mapper-request.ts` — каждый должен дать ≥3 коммита. По факту:

- `create-book.mutation.ts` — 1 коммит (нужно ≥3)
- `memory-book.repository-mutation.ts` — 1 коммит (нужно ≥3; при понижении порога до `-M10%` тоже 1 — схожесть с исходным `book.repository.ts` ниже порога распознавания переименования вообще, это не истончение истории, а её полная потеря до коммита `5b76800`)
- `book.mapper-request.ts` — 3 коммита (проходит, ровно на границе)

Причина: коммит `5b76800` плана 05-01 выполнил `git mv` и полное переписывание содержимого в ОДНОМ коммите — именно то, что эта фаза заставила меня не делать для модуля `loan` (см. «Deviations from Plan» выше). Для `create-book.mutation.ts` и `memory-book.repository-mutation.ts` итоговое содержимое оказалось менее чем на 30% похоже на исходное, git не распознал перенос как переименование в этом коммите, и `--follow` не может перейти через него к более ранней истории.

Исправить нельзя без переписывания уже опубликованной истории нескольких коммитов (`5b76800` — предок множества более поздних коммитов этой и слитых веток) — запрещённая операция для исполнителя плана (`destructive_git_prohibition`, недопустимость force-push и rewrite опубликованной истории). Это решение, которое принадлежит человеку: принять разрыв как есть, или когда-нибудь намеренно воссоздать историю книги отдельной операцией вне обычного исполнения плана.

Зафиксировано в `.planning/WINDOWS.md` двумя записями (`id: 2`, `id: 3`, `kind: deviation`, `status: open`, `phase: 05`) — ссылки на обе записи и точный текст команд проверки см. в coverage D8 выше.

**Важно:** этот разрыв НЕ в моих собственных файлах. Проверка `-M30%` для всех шести файлов, перенесённых ЭТИМ планом (модуль `loan`), проходит целиком (см. coverage D7) — я специально разбил перенос на два коммита, чтобы не повторить ту же ошибку.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Фаза 5 закрыта по коду: все четыре маршрута работают (`POST /books`, `GET /books/:id`, `GET /books`, `POST /loans`), каталог из 24 видов полностью заполнен (14 видов с двумя членами, 7 с одним — задокументировано и объяснено в README), `nest-library/.parked/` не существует, `README.md` переписан и ссылается на `docs/architecture.md`
- **Человеку нужно принять решение по разрыву истории книги** (см. «Issues Encountered»): принять как есть, или заказать отдельную операцию восстановления истории вне стандартного потока исполнения плана
- Человеку нужно пройти три пункта `human-check` задания 2 (пары файлов одного вида, соответствие README документу архитектуры, независимость кода выше `infrastructure/persistence/` от выбора адаптера хранилища) — отложено до конца фазы (`workflow.human_verify_mode: end-of-phase`), см. coverage D9
- Следующий шаг по `ROADMAP.md`: спеки видов файлов и корпус файлов с посеянными нарушениями под новую архитектуру (следующая фаза, после согласования архитектуры человеком, которое уже зафиксировано в `docs/architecture.md`)

## Self-Check: PASSED

Все файлы из `key-files.created` и `key-files.modified` найдены на диске (`[ -f ]`). Коммиты `f282154`, `620fe89`, `33d1229` подтверждены как предки `HEAD` (`git merge-base --is-ancestor`).

---
*Phase: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu*
*Completed: 2026-10-12*
