---
phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona
verified: 2026-10-20T07:00:00Z
status: human_needed
score: 9/9 must-haves verified
covered_files:
  - ".claude/skills/symmetry/examples.md"
  - ".planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-01-PLAN.md"
  - ".planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-01-SUMMARY.md"
  - ".planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-02-PLAN.md"
  - ".planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-02-SUMMARY.md"
  - ".planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-03-PLAN.md"
  - ".planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-03-SUMMARY.md"
  - ".planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-04-PLAN.md"
  - ".planning/phases/07-tranzaktsii-idempotentnost-i-rasshirenie-etalona/07-04-SUMMARY.md"
  - "docs/architecture.md"
  - "docs/wire-contract.md"
  - "nest-library/README.md"
  - "nest-library/package.json"
  - "nest-library/src/modules/book/api/book.api.ts"
  - "nest-library/src/modules/book/application/commands/book.outcome.ts"
  - "nest-library/src/modules/book/application/commands/create-book.command-handler.ts"
  - "nest-library/src/modules/book/application/commands/create-book.command.ts"
  - "nest-library/src/modules/book/application/commands/create-book.context.ts"
  - "nest-library/src/modules/book/application/commands/withdraw-book.command-handler.ts"
  - "nest-library/src/modules/book/application/commands/withdraw-book.command.ts"
  - "nest-library/src/modules/book/application/commands/withdraw-book.context.ts"
  - "nest-library/src/modules/book/application/constants/book-event.constant-sort-keys.ts"
  - "nest-library/src/modules/book/application/constants/book.constant-error-codes.ts"
  - "nest-library/src/modules/book/application/ports/book-event.queries.ts"
  - "nest-library/src/modules/book/application/ports/book-event.repository.ts"
  - "nest-library/src/modules/book/application/ports/book.queries.ts"
  - "nest-library/src/modules/book/application/ports/book.repository.ts"
  - "nest-library/src/modules/book/application/queries/book-event.view.ts"
  - "nest-library/src/modules/book/application/queries/book.view.ts"
  - "nest-library/src/modules/book/application/queries/get-book.query-handler.ts"
  - "nest-library/src/modules/book/application/queries/list-book-events.context.ts"
  - "nest-library/src/modules/book/application/queries/list-book-events.query-handler.ts"
  - "nest-library/src/modules/book/application/queries/list-book-events.query.ts"
  - "nest-library/src/modules/book/application/queries/list-books.query-handler.ts"
  - "nest-library/src/modules/book/book.module.ts"
  - "nest-library/src/modules/book/domain/book-event.entity.ts"
  - "nest-library/src/modules/book/domain/book.entity.ts"
  - "nest-library/src/modules/book/infrastructure/http/book.controller.ts"
  - "nest-library/src/modules/book/infrastructure/http/constants/book.constant-routes.ts"
  - "nest-library/src/modules/book/infrastructure/http/dto/book-event.dto-response.ts"
  - "nest-library/src/modules/book/infrastructure/http/dto/book.dto-response.ts"
  - "nest-library/src/modules/book/infrastructure/http/dto/create-book.dto-request.ts"
  - "nest-library/src/modules/book/infrastructure/http/dto/list-book-events.dto-request.ts"
  - "nest-library/src/modules/book/infrastructure/http/dto/withdraw-book.dto-request.ts"
  - "nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts"
  - "nest-library/src/modules/book/infrastructure/http/mappers/book.mapper-response.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/constants/memory-book-event.constant-sort-columns.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book-event.mapper-persistence.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/mappers/memory-book.mapper-persistence.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/records/memory-book.record.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.repository.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts"
  - "nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository.ts"
  - "nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts"
  - "nest-library/src/modules/loan/application/commands/create-loan.command.ts"
  - "nest-library/src/modules/loan/application/commands/create-loan.context.ts"
  - "nest-library/src/modules/loan/application/commands/loan.outcome.ts"
  - "nest-library/src/modules/loan/application/commands/renew-loan.command-handler.ts"
  - "nest-library/src/modules/loan/application/commands/renew-loan.command.ts"
  - "nest-library/src/modules/loan/application/commands/renew-loan.context.ts"
  - "nest-library/src/modules/loan/application/commands/return-loan.command-handler.ts"
  - "nest-library/src/modules/loan/application/commands/return-loan.command.ts"
  - "nest-library/src/modules/loan/application/commands/return-loan.context.ts"
  - "nest-library/src/modules/loan/application/constants/loan-event.constant-sort-keys.ts"
  - "nest-library/src/modules/loan/application/constants/loan.constant-error-codes.ts"
  - "nest-library/src/modules/loan/application/constants/loan.constant-tuning.ts"
  - "nest-library/src/modules/loan/application/ports/loan-book.queries.ts"
  - "nest-library/src/modules/loan/application/ports/loan-event.queries.ts"
  - "nest-library/src/modules/loan/application/ports/loan-event.repository.ts"
  - "nest-library/src/modules/loan/application/ports/loan.queries.ts"
  - "nest-library/src/modules/loan/application/ports/loan.repository.ts"
  - "nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts"
  - "nest-library/src/modules/loan/application/queries/list-loan-events.context.ts"
  - "nest-library/src/modules/loan/application/queries/list-loan-events.query-handler.ts"
  - "nest-library/src/modules/loan/application/queries/list-loan-events.query.ts"
  - "nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts"
  - "nest-library/src/modules/loan/application/queries/loan-event.view.ts"
  - "nest-library/src/modules/loan/application/queries/loan.view.ts"
  - "nest-library/src/modules/loan/domain/loan-event.entity.ts"
  - "nest-library/src/modules/loan/domain/loan.entity.ts"
  - "nest-library/src/modules/loan/infrastructure/http/constants/loan.constant-routes.ts"
  - "nest-library/src/modules/loan/infrastructure/http/dto/create-loan.dto-request.ts"
  - "nest-library/src/modules/loan/infrastructure/http/dto/list-loan-events.dto-request.ts"
  - "nest-library/src/modules/loan/infrastructure/http/dto/loan-event.dto-response.ts"
  - "nest-library/src/modules/loan/infrastructure/http/dto/loan.dto-response.ts"
  - "nest-library/src/modules/loan/infrastructure/http/dto/renew-loan.dto-request.ts"
  - "nest-library/src/modules/loan/infrastructure/http/dto/return-loan.dto-request.ts"
  - "nest-library/src/modules/loan/infrastructure/http/loan.controller.ts"
  - "nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts"
  - "nest-library/src/modules/loan/infrastructure/http/mappers/loan.mapper-response.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/constants/memory-loan-event.constant-sort-columns.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan-event.mapper-persistence.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/mappers/memory-loan.mapper-persistence.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan.record.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts"
  - "nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository.ts"
  - "nest-library/src/modules/loan/loan.module.ts"
  - "nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts"
  - "nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts"
  - "nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts"
  - "nest-library/src/shared/kernel/pipeline.ts"
  - "nest-library/src/shared/kernel/transaction.ts"
  - "nest-library/test/check-machinery.ts"
  - "nest-library/test/smoke.ts"
covered_digest: "v3:sha256:45a29425f1ae2ce55533dd3c8bbcb1af5335f3b2f5205fcd6eae880a4c506177"
behavior_unverified: 0
overrides_applied: 0
coincidental_reliance_items:
  - truth: "Повтор того же создания отвечает 409 ALREADY_EXISTS, первая запись не перезаписана (гонка двух одинаковых POST /loans)"
    reason: incidental-ordering
    harden: "Какое из двух нарушений вернётся при совместном (loans_pkey или loans_one_active_per_book), решает порядок ключей в литерале MEMORY_LOAN_CONSTRAINTS; MemoryTable.violation идёт по Object.values и ничего не закрепляет. Записать порядок «<table>_pkey первым» в docs/architecture.md §3 или проверять *_pkey первым в самой технологии (находка IN-04 обзора)."
human_verification:
  - test: "Prohibition (judgment) 07-01: документы не обещают таблицы ключей запросов, Idempotency-Key, outbox, второго адаптера хранилища, мультиарендности и ролей, отмены выдачи как построенного"
    expected: "Всё перечисленное записано только как отложенное или отвергнутое с причиной"
    why_human: "Суждение, не тест. Вердикт LLM (не авторитетный): в диффе docs/ с 36b529d упоминания `Idempotency-Key`, `request_id`, `x-requestid` стоят только в строках «нет / отвергнуто с причинами» (wire-contract §11), outbox — «место есть… строится с первым внешним получателем» (architecture §8). Флаг unverified-prohibition — нужен взгляд человека."
  - test: "Prohibition (judgment) 07-01: email-platform-services не приводится аргументом ни одного нового решения фазы 7"
    expected: "Новые решения опираются только на GitLab, eshop, Nomulus, spring-data, vault, client-go и внешние стандарты"
    why_human: "Суждение. Вердикт LLM (не авторитетный): поиск по добавленным строкам диффа docs/ находит eps только во фразе «Проверено по шести формам запроса боевого проекта» (wire-contract §7, строка 173), которая стояла и до фазы 7 (переписана только первая половина предложения про «все списки проекта»). Новых ссылок на eps как аргумент нет. Флаг unverified-prohibition."
  - test: "Prohibition (judgment) 07-04: у книги нет защиты «если текущее значение совпало» и нет inspect в создании — различие записано причиной (D-20)"
    expected: "Различие между create-book и create-loan обосновано в architecture.md, а не оставлено молча"
    why_human: "Суждение. Вердикт LLM (не авторитетный): create-book.command-handler.ts идёт accept → transact → map без inspect, MEMORY_BOOK_GUARDS содержит только available; причина в 07-04-PLAN/CONTEXT D-20, в архитектуре — по таблице «есть и доступна». Флаг unverified-prohibition."
  - test: "Prohibition (test-tier) без подключённого принуждения: «нет комментариев в src и test», «throw только в http-replier.ts, new Map только в memory-store.ts, catch только в main.ts / app-error-filter.ts / page-token.ts, try только в page-token.ts и memory-transaction.ts», «адаптеры не сравнивают имена ограничений», «нет таблицы ключей запросов», «нет отмены выдачи», «нет returnedAt», «нет after и outbox в сценариях», «в repo-адаптерах нет if по статусу», «раздел 13 wire-contract не переписан»"
    expected: "Каждое запрещённое отсутствует"
    why_human: "Ни один тест (check-imports, check-machinery, smoke) эти запреты не принуждает: fail-closed по ADR-550 D4 даёт unverified. Верификатор сам прогнал grep по src/ и test/ и по диффу docs: комментариев 0; throw — только http-replier.ts:17 (плюс `throw new Error` в тесте машинерии как приманка); catch — main.ts, app-error-filter.ts, page-token.ts (+ main() в test/); try — page-token.ts, memory-transaction.ts (+ test/smoke.ts:343); new Map — только memory-store.ts; Idempotency/requestId/outbox/returnedAt/cancel в коде 0; `.after(` в сценариях 0; if по статусу в persistence 0; hunks diff wire-contract.md не заходят в раздел 13 (строки 411–431). Всё чисто, но принуждения нет — нужен человек, чтобы принять grep как достаточное, либо отдельная задача на проверку-принуждение."
  - test: "Решить судьбу 10 открытых находок обзора (07-REVIEW-DISPOSITION.md: WR-01…WR-05, IN-01…IN-05, все open)"
    expected: "Каждая получает disposition fixed / deferred / skipped до закрытия фазы (правило проекта: фазу с open-находками в ведомости не закрывать)"
    why_human: "Решение владельца; ни одна находка не рушит истину цели (подтверждено ниже), но WR-03, WR-04 и IN-01 — расхождения с самим контрактом, WR-01/WR-02 — скрытые дефекты машинерии."
---

# Phase 7: Транзакции, идемпотентность и расширение эталона — Verification Report

**Phase Goal:** Заготовка бэкенда в `nest-library/`: фаза добавляет сущности и маршруты (возврат, продление, списание, журналы) и принимает решения по транзакции, «проверил → записал», идемпотентности и раскладке на 27 видов с записью в `docs/architecture.md` и `docs/wire-contract.md`. Код симметричен по модулям, smoke проходит.
**Verified:** 2026-10-20T07:00:00Z
**Status:** human_needed
**Re-verification:** No, initial verification

## Итог

Цель достигнута в коде. Сборка `tsc` чистая; верификатор сам прогнал `npm run smoke`: `IMPORTS PASSED 137 files`, `MACHINERY PASSED 22/22`, `SMOKE PASSED 122/122`. Все истины дорожной карты и планов подтверждены чтением кода, а поведенческие (откат, очередь, присоединение, условия записи) — прошедшими тестами машинерии. Статус `human_needed` по одной причине: judgment-запреты и test-запреты без подключённого принуждения нельзя тихо зачесть (ADR-550 D4), плюс 10 открытых находок обзора ждут решения владельца. Блокеров нет.

## Goal Achievement

### Observable Truths

Источник: вопросы 1–4 цели ROADMAP (контракт) плюс must_haves планов 07-01…07-04.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Вопрос 1, транзакция: решён и записан; выражен в `Pipeline` и портах; адаптер в памяти | ✓ VERIFIED | `docs/architecture.md:330` договор `Transaction`/`TRANSACTION` в ядре с образцами Nomulus `FlowRunner`/`JpaRetries` и eshop `TransactionBehavior`; `pipeline.ts` секции `accept/inspect/transact/after/map`, `transact(transaction, build)` зовёт `transaction.run(() => block(ctx))`; `write` существует только внутри `TransactStart`; `memory-transaction.ts` снимок + очередь `tail` + присоединение через `AsyncLocalStorage`, без кода повтора. Тесты машинерии 8–15 прошли (commit, откат по `err`, откат по throw с освобождением очереди, поочерёдность, вложенный блок, `after` после фиксации) |
| 2 | Вопрос 2, «проверил → записал» (IN-03 фазы 6): гарантию держит запись, нарушение → `ALREADY_EXISTS`/`FAILED_PRECONDITION`/`ABORTED`; адаптер в памяти исполняет объявления | ✓ VERIFIED | `memory-loan.record.ts`: `loans_pkey` (→ `alreadyExists`), `loans_one_active_per_book` (частичный ключ), `MEMORY_LOAN_GUARDS.active/activeWithDueAt` (→ `failedPrecondition`/`aborted`); `memory-book.record.ts`: `books_pkey`, `available`; `MemoryTable.insert/update → Result` исполняет их, репозитории не ветвятся и не пишут Map. Машинерия 1–7, 16–22 прошли (в т.ч. 18 вторая активная выдача, 20 возврат возвращённой, 21 устаревший срок → ABORTED). Живая проба верификатора: повтор `POST /books` с тем же id → 409 `BOOK_ALREADY_EXISTS` |
| 3 | Вопрос 3, идемпотентность: решение принято и записано (ключ запроса отвергнут с причинами; `id` от клиента, повтор → 409) | ✓ VERIFIED | `wire-contract.md` §11: строка «ключ запроса — нет», причины со ссылками на eshop `CreateOrderCommandHandler.cs:67-69`, `IdentifiedCommandHandler.cs:48-49,99-101`, AIP-155, IETF draft; код: `create-book.command.ts`/`create-loan.command.ts` несут `id`, `create-loan` первым `ensure` проверяет отсутствие выдачи → 409 `LOAN_ALREADY_EXISTS`. Таблицы ключей запросов в коде нет (grep `idempotency/requestId` в src и test = 0). Замечание: «где живёт, кто хранит» отвечено решением «клиент выбирает `id`, хранит сама сущность, повтор = 409 без тела прежнего ответа» — осознанное сужение, записанное с причиной |
| 4 | Вопрос 4, сущности и маршруты добавлены, ложатся на 27 видов; одиннадцать маршрутов | ✓ VERIFIED | Статусы и журналы: `LoanSchema.status ACTIVE\|RETURNED`, `BookSchema.status AVAILABLE\|WITHDRAWN`, `LoanEvent`, `BookEvent`; маршруты `POST /loans/{id}:return`, `:renew`, `GET /loans/{id}/events`, `POST /books/{id}:withdraw`, `GET /books/{id}/events` через `*.constant-routes.ts`. Подсчёт верификатора по каталогу `(папка, суффикс)`: 29 пар, из них `context` и `module` повторяются в двух папках, итого 27 видов; в `src/` 137 файлов, проверка импортов `137 files`. Новых видов не заведено |
| 5 | Прогон проходит, прежние случаи не сломаны | ✓ VERIFIED | `SMOKE PASSED 122/122` (запущен верификатором), `MACHINERY PASSED 22/22`, `IMPORTS PASSED 137 files`. Числа совпадают с 07-04 SUMMARY, README и архитектурой |
| 6 | Код симметричен по модулям | ✓ VERIFIED (с мелкой оговоркой) | Семь файлов журнала `*event*` в `loan` и `book`: после подстановки предмета (loan↔book, loans↔books) идентичны посимвольно, различается только `kind: z.enum([...])` в entity. `withdraw-book` и `return-loan` собраны по одной форме (`accept → inspect(load, ensure) → transact(write, write) → map`). Оговорка: `book.module.ts` и `loan.module.ts` по-разному упорядочивают импорты (IN-05), поведение то же |
| 7 | Решения записаны в `docs/architecture.md` и `docs/wire-contract.md`, раздел 13 провода не тронут | ✓ VERIFIED | Метка «Закрыто фазой 7» в `architecture.md:380`; hunks диффа `wire-contract.md` с `36b529d` на строках 7, 47, 128, 164, 173, 205, 284, 316, 324, 355, 379, 388, 403 — ни один не попадает в раздел 13 (строки 411–431). Статусы обоих документов: «соответствует с фазы 7» |
| 8 | Условие «продление, если текущее значение совпало» работает на двух уровнях | ✓ VERIFIED | `ensureDueAtMatches` в inspect (→ 400 `LOAN_DUE_DATE_MISMATCH`) и `activeWithDueAt(currentDueAt)` на записи (→ 409 ABORTED `LOAN_CHANGED_CONCURRENTLY`); путь записи покрыт машинерией 21 (на уровне HTTP не покрыт — IN-03) |
| 9 | Выдача списанной книги: 400 `BOOK_WITHDRAWN`, отсутствующей: 404; выдачи не знают словаря статусов книги | ✓ VERIFIED | `create-loan.command-handler.ts`: порядок `ensureLoanAbsent → ensureBookExists → ensureBookAvailable → ensureBookFree`; `app.module.ts` фабрика `(bookApi: BookApi): LoanBookQueries => bookApi`; в `src/modules/loan` строки `AVAILABLE`/`WITHDRAWN` как статусы отсутствуют (совпадение только `BOOK_WITHDRAWN` в коде причины). Smoke 116 |

**Score:** 9/9 истин подтверждены; 0 truths — PRESENT_BEHAVIOR_UNVERIFIED (все поведенческие инварианты — откат, очередь, присоединение, условия записи — имеют проходящие тесты).

### Deferred Items

Нет gap-ов, которые надо откладывать. Следующие фазы ROADMAP относятся к milestone-уровню (корпус нарушений NEXT-01 «вторая половина» ссылается на другие фазы) и не закрывают ничего из перечисленного.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `nest-library/src/shared/kernel/pipeline.ts` | секции, `transact<Next>(transaction: Transaction…` | ✓ VERIFIED | содержит секции, `write` только внутри блока, классы состояний не экспортируются |
| `nest-library/src/shared/kernel/transaction.ts` | договор и токен | ✓ VERIFIED | `TRANSACTION = Symbol("Transaction")` |
| `.../memory/memory-transaction.ts` | снимок, очередь, присоединение | ✓ VERIFIED | `AsyncLocalStorage`, `tail`, `snapshot/restore` |
| `.../memory/memory-store.ts` | `MemoryTable` | ✓ VERIFIED | `insert/update → Result`, `snapshot/restore` |
| `*/records/memory-{book,loan}.record.ts` | объявления | ✓ VERIFIED | `books_pkey`, `loans_pkey`, `loans_one_active_per_book`, `MEMORY_LOAN_GUARDS`, `MEMORY_BOOK_GUARDS` |
| `loan` `return/renew` обработчики, `list-loan-events`, `loan.constant-tuning.ts` | сценарии | ✓ VERIFIED | читаются как описано, `LOAN_PERIOD.durationMs = 1209600000` (14 суток) |
| `book` `withdraw`, `list-book-events`, `book.api.ts` | сценарии | ✓ VERIFIED | `existsAvailableById` на `BookApi` |
| `nest-library/test/check-machinery.ts` | 22 случая | ✓ VERIFIED | `MACHINERY PASSED 22/22` |
| `nest-library/README.md` | `SMOKE PASSED 122/122` | ✓ VERIFIED | числа совпадают с живым прогоном |
| `docs/architecture.md`, `docs/wire-contract.md` | решения фазы 7 | ✓ VERIFIED | см. истину 7 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `pipeline.ts` | `transaction.ts` | `transaction.run(() => block(ctx))` | ✓ WIRED | `transactAfter` |
| `memory-persistence.module.ts` | `memory-transaction.ts` | `provide: TRANSACTION, useClass: MemoryTransaction` | ✓ WIRED | один экземпляр на оба модуля (подтверждено обзором, по коду единый `MEMORY_STORE`) |
| `memory-*.repository.ts` | `memory-*.record.ts` | `memoryStore.table<…>(TABLE, CONSTRAINTS)` | ✓ WIRED | оба модуля, обе сущности и журналы |
| `create-loan.command-handler.ts` | `loan.queries.ts` | `existsById(ctx.command.id)` | ✓ WIRED | первая проверка |
| `return-loan` | `loan-event.repository.ts` | запись события в том же `transact` | ✓ WIRED | `.write(markReturned).write(addLoanEvent)` |
| `memory-loan.repository.ts` | `MEMORY_LOAN_GUARDS` | `.active` / `.activeWithDueAt` | ✓ WIRED | |
| `loan.controller.ts` | `loan.constant-routes.ts` | `LOAN_ROUTES.return/renew/events` | ✓ WIRED | smoke 91–109 |
| `app.module.ts` | `book.api.ts` | `LoanBookQueries => bookApi` | ✓ WIRED | |
| `memory-book.repository.ts` | `MEMORY_BOOK_GUARDS.available` | | ✓ WIRED | |
| `architecture.md` ↔ `wire-contract.md` | | одни и те же секции, коды, общие файлы | ✓ WIRED | |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `GET /loans/{id}/events` | страница журнала | `MemoryLoanEventQueries` читает `MemoryStore` таблицу, куда пишет `MemoryLoanEventRepository` в том же `transact` | Да (smoke 104–106) | ✓ FLOWING |
| `GET /books/{id}/events` | страница журнала | то же, `book` | Да (smoke 117–118; проба верификатора вернула 400 без `pageToken`, как требует контракт) | ✓ FLOWING |
| `POST /loans` ответ | `status`, `dueAt` | `LOAN_PERIOD` + `issuedAt` из команды | Да | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Сборка | `npm run build` (`tsc`) | без ошибок | ✓ PASS |
| Полный набор | `npm run smoke` | IMPORTS 137, MACHINERY 22/22, SMOKE 122/122 | ✓ PASS |
| Повтор создания с тем же id | живое приложение, `POST /books` дважды | 201, затем 409 `BOOK_ALREADY_EXISTS` | ✓ PASS |
| Массив как тело `:withdraw` | `POST /books/{id}:withdraw` с `[]` | 200 (книга списана) | ✗ несоответствие контракту (WR-04), не блокер цели |

### Probe Execution

Step 7c: SKIPPED. Проб вида `probe-*.sh` фаза не объявляет.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| NEXT-01 | 07-01, 07-02, 07-03, 07-04 | Тестовый проект `nest-library` по приложению B и корпус ≥ 25 случаев (фаза 1 ТЗ) | ✓ SATISFIED для доли фазы 7 | Фаза 7 несёт «эталон под обе половины контракта»: транзакция, идемпотентность, новые сущности и маршруты (ROADMAP:254). Корпус нарушений ROADMAP относит к следующей фазе. Все четыре плана объявляют NEXT-01; сирот нет |

Замечание (WARNING, не блокер): в таблице Traceability `REQUIREMENTS.md` (строки 70–98) NEXT-01 не сопоставлен ни одной фазе: таблица покрывает только фазы 1–3, а NEXT-01 живёт в разделе будущих требований (строка 49). Сопоставления «Phase 7» в документе нет, но ROADMAP его даёт.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts` | 39-45 | `insert` делает `rows.set(record.id, …)` без собственной проверки уникальности `id` (WR-03) | ⚠️ Warning | Уникальность держится на том, что каждый вызывающий передал `<table>_pkey`; сейчас все четыре таблицы его передают (книги, выдачи, оба журнала), поэтому цель не страдает |
| `.../memory-transaction.ts` | 19-21 | `scope.getStore() === true` не закрывается по окончании блока (WR-01) | ⚠️ Warning | Скрытый дефект: отложенный `run` присоединяется к закрытой транзакции. Сейчас обработчики ничего не откладывают |
| `nest-library/src/shared/kernel/pipeline.ts` | 83-92 | отказ `effect` в `after` превращает зафиксированную запись в 500 (WR-02) | ⚠️ Warning | Документ обещает «по типу отказать не может». Эффектов в фазе нет |
| `*/dto/withdraw-book`, `return-loan`, `app.ts` | | JSON-массив принимается как тело (WR-04, воспроизведено верификатором) | ⚠️ Warning | Нарушение wire-contract §5 на крае |
| `*/memory-*-event.queries.ts` | 28 | сортировка без запасного порядка (WR-05) | ⚠️ Warning | Равные `occurredAt` при `desc` идут в прямом порядке |
| `docs/architecture.md` | 152-158, 312 | образцы расходятся с кодом (IN-01) | ℹ️ Info | Документ — образец для копирования |
| `loan.module.ts` / `book.module.ts` | | порядок импортов (IN-05) | ℹ️ Info | Мелкое нарушение симметрии |
| debt markers (`TBD`, `FIXME`, `XXX`, `TODO`, `HACK`) в изменённых файлах | | grep | отсутствуют | |

Блокеров нет. Прочие информационные находки: IN-02 (`currentDueAt` без normalize), IN-03 (гонка не покрыта на уровне HTTP), IN-04 (порядок ограничений неявен) — см. `07-REVIEW.md`; блокеров среди них нет.

### Human Verification Required

См. frontmatter `human_verification`. Кратко:

1. **Три judgment-запрета** (нет обещаний отложенного как построенного; eps не аргумент; различие книги и выдачи записано причиной). Вердикт LLM по каждому приведён и неавторитетен: нарушений не найдено. Флаг `unverified-prohibition — human review recommended`.
2. **Test-запреты без подключённого принуждения** (no comments, правило `throw/catch/try/new Map`, раздел 13 не тронут и др.). Верификатор прогнал grep и получил чистый результат, но ни один из трёх прогонов их не принуждает; по ADR-550 D4 это unverified, а не зелёное. Рекомендация: принять grep как достаточный либо завести задачу на проверку-принуждение в `check-imports.ts`.
3. **Решение по 10 открытым находкам обзора** (`07-REVIEW-DISPOSITION.md`).

### Gaps Summary

Gap-ов, рушащих истины цели, нет. Все четыре вопроса фазы решены, записаны в оба документа и воплощены в коде с проходящими тестами; прогон 122/122, машинерия 22/22, импорты 137. Остаются мелкие скрытые дефекты машинерии и контракта (WR-01…WR-05), расхождения образцов документов с кодом (IN-01) и решения человека по judgment-запретам и по ведомости обзора. Ни одно из них не отменяет ни одной истины ROADMAP.

---

_Verified: 2026-10-20T07:00:00Z_
_Verifier: Claude (gsd-verifier)_
