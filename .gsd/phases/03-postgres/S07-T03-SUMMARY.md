---
id: T03
parent: S07
milestone: M003
key_files:
  - docs/idempotency.md
key_decisions:
  - §3 исправлен по коду: хранится итог map (то, что получил клиент), а не результат блока transact; пример claim — с договором и видом операции
  - К правилу 3 §8 (ключ в логах и спанах) дописано, что логов сценария, трасс и метрик в проекте пока нет: код правилу не противоречит, остановка не нужна
  - D-04 боевого проекта убран, хотя это номер чужого ADR: его ловит греп verify; ADR оставлен именем файла
  - Номера разделов документа сохранены — на них ссылаются другие документы
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: docs/idempotency.md переписан как описание действующего ключа операции: договор OperationKeys в ядре, claim первой ролью transact, хранение итога map, таблица processed_operations на трёх хранилищах, срок 24 часа и уборка раз в час; ссылки на процесс заменены доводами словами

**docs/idempotency.md переписан как описание действующего ключа операции: договор OperationKeys в ядре, claim первой ролью transact, хранение итога map, таблица processed_operations на трёх хранилищах, срок 24 часа и уборка раз в час; ссылки на процесс заменены доводами словами**

## What Happened

Прочитаны код ключа операции (packages/core operation-keys.ts и pipeline.ts, transport-http operation-key-header.ts, memory/pglite/postgres *-operation-keys.ts и таблицы drizzle, задача уборки operation-keys.task-schedule.ts, обработчик create-loan, маппер запроса loan) и записи решений в .gsd/DECISIONS.md (только чтение) — чтобы перевести номера в доводы.

Изменения в docs/idempotency.md:
- §«Статус»: документ описывает код и входит в контракт; «план» остаётся только у границ брокера, outbox и внешнего сервиса. Абзац про отмену части решения фазы 7 заменён фразой: ключ операции не заменяет id от клиента и 409 (architecture.md §6), это ответы на разные вопросы.
- §3 без «(план)»: заголовок Idempotency-Key → декоратор OperationKey() → маппер → operationKey, z.uuid() в схеме команды; договор OperationKeys (claim, complete, sweep) и токен OPERATION_KEYS в ядре; пример кода исправлен по факту — claim(this.operationKeys, LOAN_OPERATIONS.CREATE_LOAN, keyOf) и map; закрытый набор видов операций. Исправлено расхождение с кодом: хранится итог map (то, что получил клиент), а не результат блока; на повторе не идут блок, map и after — довод из записи решения (Stripe/IETF/OASIS хранят ответ клиенту; внутренний вид сущности перестал бы читаться при смене формы). Добавлено: повторный ответ не помечается (IETF, OASIS, eshop не помечают). «Где лежит»: processed_operations, processed_operations_pkey по (вид операции, ключ), ключ text ради будущих id сообщений, ссылки на файлы пакетов.
- §6: строка «клиент → HTTP, первый вопрос» — «есть»; строка повтора внутри базы уточнена (повтор блока есть на Postgres, в памяти и на PGlite нет — сверено с кодом транзакций); брокерные строки — «план».
- §7 «Решения по ключу операции» без даты и «черновые»: добавлены INVALID_UUID и field "Idempotency-Key" (словарь клиента), operationKeyReused из ядра, отпечаток SHA-256 канонического JSON от контекста на входе блока, одновременный повтор: в памяти/PGlite транзакции записи по одной, на Postgres чтение до вставки + 40001 + повтор блока.
- §8 «Правила ключа операции» без «черновые»: область — вид операции + ключ (как PK), формат UUID на краю и в схеме; к правилу 3 (логи/спаны) дописано, что логов сценария, трасс и метрик в проекте пока нет и правило действует с их появлением — код ему не противоречит.
- §9 «Срок хранения ключа» вместо «Открытый вопрос»: 24 часа — OPERATION_KEY_RETENTION.ttlMs; одна настройка для HTTP и будущих событий; выбран срок Stripe (Stripe уже в источниках §10); после срока повтор ловят объявления записи; просроченный ключ считается отсутствующим в claim без уборки; уборка раз в час (sweepIntervalMs) задачей приложения по @Interval только освобождает место; почему расписание в процессе приложения — ядро без Nest, одна задача вместо копии в каждом пакете.
- Убраны все номера решений (D-12, D107, D-08…D-11, D-11, D081, D-05…D-15, а также D-04 боевого проекта — его ADR оставлен именем файла), «фаза 7», «милстоун», дата черновика. §10 «Источники»: вместо решений фаз — ссылки на файлы кода; добавлены wire-contract §4, §5 и документация Postgres «Serializable Isolation Level».
Номера разделов сохранены — на них ссылаются другие документы. Код, тесты и конфигурация не менялись.

## Verification

Verify плана разбит на отдельные вызовы gsd_exec, все с кодом 0: lint:docs @apps/library (check-doc-paths и др.) зелёный; в docs/idempotency.md нет «(план)», «черновые», «Открытый вопрос», номеров решений D-?NN, M0x/S0x, «фаз», путей .gsd/; «24 час» есть. Дополнительный grep на «милстоун|срез|решение N|2026-10|R0NN» — чисто. Утверждения документа сверены с кодом: очередь транзакций в памяти (memory-transaction.ts, enqueue), мьютекс PGlite (pglite-transaction.ts), чтение до вставки и 40001 на Postgres (postgres-operation-keys.ts), итог map внутри write (pipeline.ts commandEnd), INVALID_UUID/FIELD_REQUIRED у заголовка (operation-key-header.ts).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `env -C bookhub npx nx run-many -t lint:docs -p @apps/library` | 0 | ✅ pass | 670ms |
| 2 | `! grep -q '(план)' docs/idempotency.md` | 0 | ✅ pass | 2ms |
| 3 | `! grep -q 'черновые' docs/idempotency.md` | 0 | ✅ pass | 2ms |
| 4 | `! grep -q 'Открытый вопрос' docs/idempotency.md` | 0 | ✅ pass | 2ms |
| 5 | `grep -q '24 час' docs/idempotency.md` | 0 | ✅ pass | 2ms |
| 6 | `! grep -qE '\bD-?[0-9]{2,3}\b' docs/idempotency.md` | 0 | ✅ pass | 2ms |
| 7 | `! grep -qE '\b[MS]0[0-9]+\b' docs/idempotency.md` | 0 | ✅ pass | 2ms |
| 8 | `! grep -q 'фаз' docs/idempotency.md` | 0 | ✅ pass | 3ms |
| 9 | `! grep -qF '.gsd/' docs/idempotency.md` | 0 | ✅ pass | 3ms |

## Deviations

Сверх пунктов плана в §3 и §7 добавлены действующие правила из кода, которых в документе не было: повтор не помечается заголовком, field "Idempotency-Key" и INVALID_UUID в нарушении, устройство одновременного повтора по хранилищам. Все они взяты из кода и записанных решений, не выдуманы.

## Known Issues

wire-contract.md §5 в заголовке и §11 ещё содержат ссылки на процесс и «черновыми решениями» — это задача T04. Ссылки idempotency.md на wire-contract §11 («ключ операции, outbox») опираются на номер раздела, который T04 сохранит или должна поправить.

## Files Created/Modified

- `docs/idempotency.md`
<!-- gsd:state-version=646:1 -->
