---
id: T04
parent: S07
milestone: M003
key_files:
  - docs/wire-contract.md
key_decisions:
  - INVALID_UUID на заголовке Idempotency-Key записан в §5 как единственный формат, который проверяет край. Причина словами: имя в нарушении — из словаря клиента (решение человека 2026-10-25), а схема команды назвала бы поле operationKey. Это следствие записанного решения, а не расхождение кода с контрактом
  - Места catch в §9 перечислены по коду и по прочтению правила, подтверждённому человеком (граница с чужим кодом); жирное правило не менялось
  - §12: файлы пакетов PGlite и Postgres даны ссылкой на architecture.md §3, без повторения списка
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: docs/wire-contract.md: ключ операции Idempotency-Key и OPERATION_KEY_REUSED описаны как действующий контракт (§2, §5, §6, §10–§12); ссылки на процесс заменены доводами словами; D-NN и «фаз» остались только во внешних цитатах (строки 9 и 454)

**docs/wire-contract.md: ключ операции Idempotency-Key и OPERATION_KEY_REUSED описаны как действующий контракт (§2, §5, §6, §10–§12); ссылки на процесс заменены доводами словами; D-NN и «фаз» остались только во внешних цитатах (строки 9 и 454)**

## What Happened

Сверил код края и e2e. Заголовок Idempotency-Key (OPERATION_KEY_HEADER в operation-key-header.ts) отдаётся декоратором OperationKey() классу OperationKeyHeader (@IsUUID над @IsNotEmpty), его проверяет глобальный ValidationPipe той же фабрикой, что тело. Маппер запроса кладёт значение в operationKey, схема команды ещё раз проверяет z.uuid(). Команды POST /books, /books/{id}:withdraw, /loans, /loans/{id}:return, /loans/{id}:renew требуют ключ, GET — нет. Повтор отдаёт сохранённый итог map без второй записи (pipeline.ts commandEnd). Тот же ключ с другим телом даёт 400 FAILED_PRECONDITION OPERATION_KEY_REUSED (operationKeyReused в core). Случаи e2e: loan.test.ts «POST /loans same key 201», «same key other body 400», «without Idempotency-Key 400», «Idempotency-Key not UUID 400»; book.test.ts «POST /books same key 201», «withdraw without Idempotency-Key 400».

Что изменено в docs/wire-contract.md:
- «Статус»: убраны «с фазы 7», 07-CONTEXT.md, D-01…D-22, планы 07-02…07-04; ключ операции назван действующей частью контракта со ссылкой на idempotency.md.
- §2: в употребления FAILED_PRECONDITION добавлен OPERATION_KEY_REUSED. ABORTED и UNAVAILABLE описаны по коду Postgres: TRANSACTION_ABORTED при исчерпанном повторе, STORAGE_UNAVAILABLE при обрыве соединения. Убраны D-NN, «фазы 6», «решения 8 и 9 плана 07-01».
- §5: новый пункт «Заголовок Idempotency-Key»: какие маршруты требуют ключ, путь проверки, FIELD_REQUIRED и INVALID_UUID по полю "Idempotency-Key". Дано и честное исключение: это единственный формат, который проверяет край, потому что имя в нарушении — из словаря клиента (решение человека 2026-10-25, D113 п.4), а схема назвала бы поле внутренним operationKey. В строку таблицы края и в семейства причин добавлен INVALID_UUID у заголовка. Убраны D-13, D-10, D-08, D-12, D-15, IN-01, «Pitfall 5 исследования фазы 7», «WR-04 обзора фазы 7», D080, «решение 5 плана 07-01».
- §6: причины ядра перечислены по коду (добавлены STORAGE_UNAVAILABLE, TRANSACTION_ABORTED, OPERATION_KEY_REUSED), числа «семь», «две», «пять» убраны. Вместо MemoryPersistenceModule в AppModule теперь «register модуля выбранного хранилища». Убраны D-02 и D092.
- §7 и §8: D-11 заменён доводом «та же форма плюс обязательное поле skip»; убраны D-19, D-12, D-13, D-14, WR-02 и «в этой фазе».
- §9: правило catch записано без D-11 и плана 07-01. Перевод ошибок базы — pgliteRun и postgresRun. Список мест catch переписан по коду (было «в трёх местах»), по прочтению правила, подтверждённому человеком 2026-10-19 (граница с чужим кодом): page-token у трёх хранилищ, транзакции, ручки, замок и миграции баз, retry ядра, main.ts и migrate.ts, фильтр. «До фазы 6» стало «до согласования контракта», WR-02, CR-01 и WR-01 убраны.
- §10: строки «договор ключей операции» (operation-keys.ts) и «заголовок ключа операции» (operation-key-header.ts), строка пакетов PGlite и Postgres со ссылкой на architecture.md §3.
- §11: строка «ключ запроса | нет, план» заменена строкой «ключ операции, заголовок Idempotency-Key | да». В ней прежние доводы отказа (eshop, AIP-155, IETF) и то, как каждый закрыт. Из остальных строк убраны D-NN, «фазы 7», WR-02, D080. Строки «транзакция», ABORTED и «второй адаптер хранилища» приведены к трём хранилищам.
- §12: убраны «до милстоуна M002», D-16 и «всех двадцати шести». В список добавлены migrations.ts, operation-keys.ts, retry.ts, project-identity.ts, operation-key-header.ts, memory-migrations.ts, memory-operation-keys.ts; файлы пакетов баз — ссылкой на architecture.md §3.
- §13: вступление без «отдельной фазы» и «истории фазы 6», метки WR-02 и CR-01 заменены словами.

Цитаты боевого проекта (строки 9 и 454) не тронуты.

## Verification

Все команды verify прогнаны отдельно, каждая с кодом 0: lint:docs по @apps/library (remark-validate-links, без кэша) зелёный. grep нашёл OPERATION_KEY_REUSED и Idempotency-Key; «нет, план», трёхзначных Dnnn, номеров M/S и путей .gsd/ нет. Шаг 5: grep -nE 'D-[0-9]{2}|фаз' показывает только строку 9 (основание: ветка gsd/phase-44-…, ADR, «фазы 33.1 и 33.4», «решения D-01…D-13») и строку 454 (источник: ADR боевого проекта, «решения D-01…D-13»). Код, тесты и конфигурация не менялись.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t lint:docs -p @apps/library` | 0 | ✅ pass | 649ms |
| 2 | `grep -q 'OPERATION_KEY_REUSED' docs/wire-contract.md` | 0 | ✅ pass | 2ms |
| 3 | `grep -q 'Idempotency-Key' docs/wire-contract.md` | 0 | ✅ pass | 2ms |
| 4 | `! grep -q 'нет, план' docs/wire-contract.md` | 0 | ✅ pass | 2ms |
| 5 | `! grep -qE '\bD[0-9]{3}\b' docs/wire-contract.md` | 0 | ✅ pass | 2ms |
| 6 | `! grep -qE '\b[MS]0[0-9]+\b' docs/wire-contract.md` | 0 | ✅ pass | 2ms |
| 7 | `! grep -qF '.gsd/' docs/wire-contract.md` | 0 | ✅ pass | 2ms |
| 8 | `grep -nE 'D-[0-9]{2}|фаз' docs/wire-contract.md | cut -c1-80` | 0 | ✅ pass (только строки 9 и 454 — внешние цитаты) | 3ms |

## Deviations

Не по плану, моим решением, без слова человека: предложения, которые и так переписывались при чистке (§2 ABORTED/UNAVAILABLE, §9 catch, §11 «транзакция», ABORTED), приведены к коду трёх хранилищ, вместо «будущего адаптера базы». Строка §11 «второй адаптер хранилища | нет | Postgres отложен» исправлена на «да». В таблицы §10 и §12 добавлены недостающие файлы ядра, края и памяти и строка пакетов баз. Почему: цель среза требует, чтобы документы описывали bookhub после S01–S06 с тремя хранилищами, а T04 — единственная задача среза по wire-contract.md; иначе новая строка ключа операции противоречила бы соседней строке «Postgres отложен». Все утверждения сверены с кодом (postgres-run.ts, postgres-transaction.ts, pglite-*.ts, retry.ts, error-reasons.ts, app.module.ts).

## Known Issues

Вопрос человеку (код не трогался): в пакетах баз есть pglite-operation-keys.table.ts и postgres-operation-keys.table.ts. У них составная часть имени «.table», а wire-contract.md §12 и architecture.md §6 говорят: файл общей машинерии составной части имени не имеет, единственное исключение — *.module.ts. В D114 эти имена выбраны без записанной причины. Варианты: (A) переименовать в pglite-operation-keys-table.ts и postgres-operation-keys-table.ts (поправив конфиги drizzle-kit); (B) записать исключение для объявлений таблиц Drizzle с причиной. Рекомендую A: правило «без оговорок» дешевле держать точным. Нужна отдельная работа /gsd quick. Второе: жирное правило §9 «catch в одном файле на технологию» буквально уже кода — в пакетах баз catch есть в нескольких файлах (транзакция, ручка, замок, миграции). По подтверждённому прочтению (граница с чужим кодом) нарушения нет, но формулировку правила человек может захотеть уточнить. Третье: §7 «У нас» про readPage называет только memory-store.ts — устаревшим не является, но описывает только память.

## Files Created/Modified

- `docs/wire-contract.md`
<!-- gsd:state-version=646:1 -->
