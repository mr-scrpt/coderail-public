---
phase: 06-privesti-etalon-k-kontraktu-provoda
verified: 2026-10-14T19:00:00Z
status: human_needed
score: 10/10 must-haves verified
covered_files:
  - ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-01-PLAN.md"
  - ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-01-SUMMARY.md"
  - ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-02-PLAN.md"
  - ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-02-SUMMARY.md"
  - ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-03-PLAN.md"
  - ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-03-SUMMARY.md"
  - "docs/architecture.md"
  - "docs/wire-contract.md"
  - "nest-library/README.md"
  - "nest-library/src/modules/book/application/create-book.mutation.ts"
  - "nest-library/src/modules/book/infrastructure/http/book.controller.ts"
  - "nest-library/src/modules/loan/application/create-loan.mutation.ts"
  - "nest-library/src/shared/infrastructure/http/app-error-filter.ts"
  - "nest-library/src/shared/infrastructure/http/http-replier.ts"
  - "nest-library/src/shared/infrastructure/http/problem-details.ts"
  - "nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts"
  - "nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts"
  - "nest-library/src/shared/kernel/app-error.ts"
  - "nest-library/src/shared/kernel/pipeline.ts"
  - "nest-library/test/smoke.ts"
covered_digest: "v3:sha256:3026d3f639f8085a7db02fd4cd94f024bc059a51458cab2215da892f0020633d"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 10/10
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Решить судьбу девяти открытых замечаний второго обзора (06-REVIEW-DISPOSITION.md: WR-01…WR-05, IN-01…IN-04, все open). Две находки подтверждены прогоном в этой проверке: WR-01 (normalize бросает исключение на нестроковом поле) и WR-02 (skip=-1 принимается сценарием; огромный pageSize отвечает BOOK_INVALID/LENGTH_OUT_OF_RANGE на поле page.pageSize вместо PAGE_REQUEST_INVALID/PAGE_SIZE_OUT_OF_BOUNDS на pageSize)"
    expected: "Для каждой находки записано fixed, deferred или skipped; по правилу проекта фаза с open-находками в ведомости не закрывается"
    why_human: "Приоритет доработок решает человек. Ни одна находка не опровергает критерий ROADMAP буквально (HTTP-край прикрывает оба случая), но WR-01 противоречит записанной в docs/architecture.md §6 и wire-contract §5 гарантии «normalize отказать не может»"
  - test: "Подтвердить расхождение с текстом критерия 9 ROADMAP: «каталог видов — двадцать пять», а в дереве, README и docs/architecture.md — двадцать шесть (добавлен вид *.normalizer.ts)"
    expected: "Решение владельца от 2026-10-14 (коммит a2f7159, IN-01: нормализация отдельным обязательным уровнем) принято; ROADMAP.md, критерий 9 и критерий 6 (роли шагов), обновлены до «двадцать шесть» и четырёх ролей, либо оформлен override"
    why_human: "Текст ROADMAP не менялся после решения; принять отклонение от контракта критерия может только человек"
  - test: "Прочитать рядом create-book.mutation.ts и create-loan.mutation.ts, затем get-book.query.ts и list-books.query.ts"
    expected: "Роли шагов (normalize, validate, step, map) читаются из самой цепочки без заглядывания в тела методов; оба сценария записи читаются как один вид (критерий 6)"
    why_human: "Читаемость и «один вид» — суждение; типы фиксируют порядок ролей, но не понятность"
  - test: "Прочитать nest-library/README.md рядом с docs/architecture.md и docs/wire-contract.md"
    expected: "Три документа не расходятся по смыслу (критерий 9). Механически сверено: 26 видов, 75 файлов в src/, 77 с прогоном и проверкой импортов, 52 случая прогона — числа совпадают в дереве и в README/architecture"
    why_human: "Смысловое расхождение формулировок машина не видит"
  - test: "Подтвердить решение планировщика: поле domain есть в модели AppError, но не выводится в тело ответа"
    expected: "Тело остаётся пятью полями RFC 9457 плюс errors[], причина видна в type. Если domain нужен на проводе — отдельное решение с правкой wire-contract §3 и критерия 3"
    why_human: "Решение по контракту, а не факт о коде"
---

# Фаза 6: Привести эталон к контракту провода — отчёт о проверке

**Цель фазы:** привести `nest-library/` ко второй половине контракта — `docs/wire-contract.md`: единственный `throw` в реплаере, ошибка приложения с кодами `google.rpc.Code`, тело ошибки по RFC 9457, форма на краю и смысл в сценарии, названные роли шагов пайплайна, запрос списка на токене со страницей и общим числом, предел страницы в общей машинерии, хранилище создаёт адаптер, а не модуль.
**Проверено:** 2026-10-14 (по текущему состоянию master после квиков 1–6, квика симметрии и второго обзора кода)
**Статус:** human_needed
**Повторная проверка:** да, прошлый отчёт (2026-10-12, human_needed, 10/10) без `gaps:`; код с тех пор менялся (квики по CR-01, WR-02, WR-05, IN-01, IN-02, IN-04, нормализация), поэтому все критерии сверены заново, а не по прошлому отчёту.

Начальная гипотеза: «задачи выполнены, цель не достигнута». Опровергнуть её по десяти критериям удалось: каждый подтверждён кодом и прогоном. Остаются суждения человека и девять открытых замечаний второго обзора.

## Достижение цели

### Наблюдаемые истины (десять критериев ROADMAP)

| # | Истина | Статус | Доказательства |
|---|---|---|---|
| 1 | `throw` ровно в одном файле, `unwrap()` убран, контроллер сам не кидает | ✓ VERIFIED | `grep -rnw throw nest-library/src nest-library/test` — одна строка: `shared/infrastructure/http/http-replier.ts:17`. `grep -rn unwrap src test` пусто. Четыре маршрута (`POST/GET /books`, `GET /books/:id`, `POST /loans`) — одна строка `this.replier.reply(await ..., mapper)`. `validationExceptionFactory` только возвращает `AppErrorException`, не бросает |
| 2 | Ошибка приложения: девять кодов `google.rpc.Code`, причина, домен, нарушения по полям; `Record<AppErrorCode, number>`; наборы причин `UPPER_SNAKE as const` | ✓ VERIFIED | `shared/kernel/app-error.ts`: `APP_ERROR_CODES` — 9 имён, `AppError {code, message, reason, domain, fieldViolations?}`. `problem-details.ts`: `HTTP_STATUS_BY_CODE: Record<AppErrorCode, number>` и `TITLE_BY_CODE: Record<AppErrorCode, string>` — пропущенный код не компилируется (WR-02 фазы 5 закрыт). Общие наборы: `shared/kernel/error-reasons.ts`, `field-reasons.ts`; модульные: `book.constant-error-codes.ts`, `loan.constant-error-codes.ts` (у вида есть члены) |
| 3 | Тело ошибки — свой файл в общем слое, `application/problem+json`, пять полей RFC 9457 + `errors[]` только у отказов по полям | ✓ VERIFIED | `shared/infrastructure/http/problem-details.ts` (`PROBLEM_CONTENT_TYPE`, `toProblemDetails`); фильтр ставит заголовок `Content-Type`; `errors` добавляется только при непустом `fieldViolations`, у NOT_FOUND его нет. Прогон проверяет в каждом отказе content-type, множество ключей, отсутствие `errors` у 404/500 и ровно одно нарушение у 400 (`problemFaults`, smoke.ts:100–170) |
| 4 | Форма запроса проверяется на краю: `*.dto-request.ts` — классы; лишние поля отсекаются; пустое и неверное по типам тело → 400 без записи | ✓ VERIFIED | Четыре `*.dto-request.ts` — классы с `@IsString/@IsNotEmpty/@IsInt/@Min/@IsIn`. `app.ts`: `ValidationPipe({whitelist, forbidNonWhitelisted, transform, stopAtFirstError, exceptionFactory})`. Прогон: случаи 2–4 (пустое, неверные типы, лишнее поле) → 400; случай 15 после них видит `totalSize === 3`, то есть записи не созданы (CR-01 фазы 5 закрыт) |
| 5 | Смысловые проверки — шагом проверки в сценарии; маппер запроса ничего не проверяет | ✓ VERIFIED | Длины и границы — в zod-схемах `*.command.ts`/`*.criteria.ts`/`*.entity.ts`, вызываются `checkSchema` в роли `.validate(...)` всех четырёх сценариев. `book.mapper-request.ts`, `loan.mapper-request.ts` — только `return { ... = dto.x }`. Допуск `@IsIn` для закрытых наборов на краю прямо записан в wire-contract §5 (строка 105) |
| 6 | У `Pipeline` названы роли шагов, сборка выхода по типу не может отказать; оба сценария записи читаются как один вид | ✓ VERIFIED (читаемость — суждение человека, см. ниже) | `shared/kernel/pipeline.ts`: четыре состояния `PipelineStart → PipelineNormalized → PipelineSteps → PipelineEnd`, роли `normalize`, `validate`, `step`, `map`; `map(fn: (ctx) => Out)` возвращает не-`Result`, значит отказать не может. `create-book.mutation.ts` и `create-loan.mutation.ts` — одна цепочка `normalize → validate → step… → map → run`. Роль `normalize` добавлена решением владельца 2026-10-14 (сверх формулировки критерия) |
| 7 | Список: `pageSize`, `pageToken`, `skip`, `sortKey`, `sortDir` обязательны, фильтры нет; пустой токен — первая страница; `skip` в записях и складывается со смещением; токен — структура с версией в `base64url`; ответ `{ items, nextPageToken, totalSize }`; на последней странице `nextPageToken === ""` | ✓ VERIFIED | `list-books.dto-request.ts` (пять `@IsNotEmpty/@IsDefined`, `author`/`search` `@IsOptional`). `page-token.ts`: `{v:1, offset}` в `base64url`, `""` → 0, каноничность проверяется перекодированием. `memory-read.ts`: `offset = base + page.skip`, `nextPageToken = next < length ? encode : ""`, `totalSize = sorted.length`. Прикладной код токен не разбирает (только `shared/infrastructure/pagination`). Прогон 15–41: первая/следующая/последняя страницы, `skip`, `skip` за концом, отсутствующие и пустые поля → 400 |
| 8 | Предел страницы — в общей машинерии, на краю только «целое и не отрицательное»; технология хранения рождается в `shared/infrastructure/persistence/memory/`; `new Map()` в одном файле | ✓ VERIFIED | Предел: `pagination-bounds.ts` (`PAGINATION.maxPageSize = 100`) + `LIST_BOOKS.maxPageSize = 50` → `Math.min` в `readOffsetPage`; DTO — только `@IsInt @Min(0)`. `grep -rn "new Map" src` — только `memory-store.ts` (строки 7 и 14, оба внутри `MemoryStore`). `book.module.ts`/`loan.module.ts`: `imports: [MemoryPersistenceModule]` и `{ provide: PORT, useClass: Adapter }`, `useFactory` нет. Прогон 36–37: `pageSize=51` и `0` → 400 |
| 9 | Общие файлы без составной части имени, `app-error.filter.ts` переименован, каталог видов, у `*.constant-error-codes.ts` есть члены, README/architecture/wire-contract не расходятся | ✓ VERIFIED с отклонением по числу | Все 19 файлов `shared/` без составной части, кроме разрешённого `memory-persistence.module.ts`. `app-error-filter.ts` — на месте, старого имени нет в `src`/`test`. Видов в дереве — **26**, в README и `architecture.md` — «двадцать шесть», 75 файлов `src/` (77 с `test/`) совпадает с `find`; 52 случая прогона в README совпадают с выводом. Текст критерия говорит «двадцать пять»: 26-й вид `normalizer` добавлен решением владельца 2026-10-14 (a2f7159), ROADMAP не обновлён — см. человеческий пункт 2 |
| 10 | Строгий `tsc` чистый; `npm run smoke` нулевым кодом, включая новые случаи отказа по форме | ✓ VERIFIED | `npm run build` (strict: true) — без вывода, код 0. `npm run smoke` — `SMOKE PASSED 52/52`, код выхода 0; импортный контроль `check-imports` проходит первым. Случаи отказа по форме: 2–7, 25–35, 38–41, 45–47 |

**Счёт:** 10/10 истин подтверждены (0 с непроверенным поведением).

### Отложенные пункты

Нет. Фазы 7+ в текущей вехе не заявляют ничего из перечисленного.

### Требуемые артефакты

| Артефакт | Ожидание | Статус | Детали |
|---|---|---|---|
| `shared/kernel/app-error.ts` | модель ошибки, 9 кодов | ✓ VERIFIED | существует, содержателен, используется в 7+ файлах |
| `shared/kernel/error-reasons.ts`, `field-reasons.ts` | общие наборы причин | ✓ VERIFIED | `UPPER_SNAKE`, `as const`; используются фильтром, `schema-check`, `memory-read`, фабрикой отказа края |
| `shared/kernel/pipeline.ts` | роли шагов | ✓ VERIFIED | четыре состояния; все четыре сценария собраны через `Pipeline.start()` |
| `shared/kernel/schema-check.ts` | помощник проверки по схеме | ✓ VERIFIED | вызывается ролью `validate` во всех сценариях |
| `shared/infrastructure/http/http-replier.ts` | единственный `throw` | ✓ VERIFIED | внедряется в оба контроллера через `HTTP_REPLIER` |
| `shared/infrastructure/http/problem-details.ts` | тело RFC 9457 | ✓ VERIFIED | используется фильтром |
| `shared/infrastructure/http/app-error-filter.ts` | глобальный фильтр | ✓ VERIFIED | подключён в `app.ts` (`useGlobalFilters`); два семейства: ошибки приложения и отказы транспорта (413/415/404/400), неизвестное → логируется и `500 INTERNAL` без утечки |
| `shared/infrastructure/http/validation-exception-factory.ts` | фабрика отказа края | ✓ VERIFIED | подключена в `ValidationPipe` |
| `shared/infrastructure/pagination/page-token.ts`, `pagination-bounds.ts` | токен и предел | ✓ VERIFIED | используются только `memory-read.ts` |
| `shared/infrastructure/persistence/memory/*` | `MemoryStore`, `readOffsetPage`, модуль | ✓ VERIFIED | адаптеры обоих модулей берут таблицу из `MEMORY_STORE` |

### Проверка ключевых связей

| От | К | Через | Статус | Детали |
|---|---|---|---|---|
| контроллеры | реплаер | `@Inject(HTTP_REPLIER)` + `reply(result, mapper)` | WIRED | `provideHttpReplier()` в обоих модулях |
| реплаер | фильтр | `throw new AppErrorException` → `instanceof` в `AppErrorFilter.toProblem` | WIRED | прогон 12, 43, 44 проверяют статус и тело |
| `ValidationPipe` | фабрика | `exceptionFactory: validationExceptionFactory` | WIRED | прогон 2–4, 45–46 |
| сценарий списка | страница | `books.listBooks` → `readOffsetPage` | WIRED | предел и токен в общей машинерии |
| адаптеры | хранилище | `@Inject(MEMORY_STORE)` | WIRED | обе стороны книги и займа делят таблицу `books` |

### Трассировка данных (уровень 4)

| Артефакт | Переменная | Источник | Реальные данные | Статус |
|---|---|---|---|---|
| `BookController.list` | `items/nextPageToken/totalSize` | `MemoryStore` таблица `books` через `readOffsetPage` | да (прогон: 3 книги, `totalSize === 3`, фильтры меняют счёт) | ✓ FLOWING |
| `BookController.get` | `BookView` | `table.get(id)` | да | ✓ FLOWING |
| `LoanController.create` | `Loan` | `existsById` + `add` в общую таблицу | да (прогон 42–44, 48) | ✓ FLOWING |

### Поведенческие проверки

| Поведение | Команда | Результат | Статус |
|---|---|---|---|
| Сборка строгим tsc | `npm run build` | код 0, вывода нет | ✓ PASS |
| Прогон и проверка импортов | `npm run smoke` | `SMOKE PASSED 52/52`, код 0 | ✓ PASS |
| `normalize` на нестроковом поле (WR-01) | `node probe.js` против `dist` | `ListBooksQuery.execute({author: 5})` бросает `value.trim is not a function`; `CreateBookMutation.execute({author:"a"})` бросает `Cannot read properties of undefined (reading 'trim')` | ✗ подтверждено, предупреждение |
| `skip` ниже нуля на сценарии (WR-02) | то же | `skip: -1` → `ok`, `items: []`, `nextPageToken` на смещение 1 | ✗ подтверждено, предупреждение |
| Огромный `pageSize` (WR-02) | то же | `ok: false`, `BOOK_INVALID`, поле `page.pageSize`, причина `LENGTH_OUT_OF_RANGE` | ✗ подтверждено, предупреждение |

Оба дефекта HTTP-краем прикрыты (`@IsString` и `@Min(0)` срабатывают раньше), поэтому по HTTP не воспроизводятся и критериев 4, 5, 7, 8 не опровергают, но показывают, что слой сценариев сам по себе не держит заявленных гарантий.

### Проверка проб

Пробы по плану не объявлены (`scripts/*/tests/probe-*.sh` нет); их роль выполняет `npm run smoke`.

### Покрытие требований

| Требование | План | Описание | Статус | Доказательства |
|---|---|---|---|---|
| NEXT-01 (вторая половина) | 06-01, 06-02, 06-03 (во всех `requirements: [NEXT-01]`) | `nest-library` под обе половины контракта | ✓ SATISFIED | десять критериев выше. Замечание по учёту: NEXT-01 лежит в разделе v2 `REQUIREMENTS.md` и в таблице Traceability не значится вовсе (таблица охватывает только v1) — связи «NEXT-01 → Phase 6» в REQUIREMENTS нет, она живёт только в ROADMAP. Сирот (требований Фазы 6, не взятых ни одним планом) нет |

### Найденные антипаттерны

| Файл | Строка | Образец | Серьёзность | Влияние |
|---|---|---|---|---|
| `shared/kernel/text-normalization.ts` | 1–3 | `value.trim()` без проверки типа | ⚠️ Warning | WR-01: роль `normalize` бросает исключение, а контракт говорит «отказать не может»; на HTTP-пути прикрыто краем |
| `modules/book/application/list-books.criteria.ts` + `shared/infrastructure/persistence/memory/memory-read.ts` | 12 / 29–36 | `skip` без нижней границы; два владельца проверки страницы | ⚠️ Warning | WR-02: на сценарии `skip=-1` молча пропускает запись; огромный `pageSize` отвечает не так, как описано в wire-contract §7 |
| `modules/book/domain/book.normalizer.ts`, `modules/loan/domain/loan.normalizer.ts` | 4 | идентификаторы нормализуются только `trim` | ⚠️ Warning | WR-03: UUID в верхнем регистре даёт `404 BOOK_NOT_FOUND` на существующую книгу |
| `test/smoke.ts` | 681–704 | нет случаев на пробелы в `id` книги, `bookId`, `memberId` | ⚠️ Warning | WR-04: удаление нормализации в трёх местах оставило бы `52/52` |
| `TBD/FIXME/XXX/TODO/HACK` в `nest-library/src`, `test` | — | — | — | не найдено |

Остальные пункты второго обзора (WR-05 и IN-01…IN-04) касаются корневого `CLAUDE.md`, дублированного литерала таблицы, публичных конструкторов `Pipeline`, check-then-act в займе и скила для нового правила; на критерии фазы не влияют.

### Требуется проверка человеком

Пять пунктов описаны во frontmatter (`human_verification`); кратко:

1. **Судьба девяти открытых замечаний второго обзора** (06-REVIEW-DISPOSITION.md, open 9 из 11). Правило проекта: фаза с open в ведомости не закрывается.
2. **Расхождение с текстом критерия 9:** «двадцать пять» против 26 видов после решения владельца 2026-10-14; обновить ROADMAP или оформить override.
3. **Читаемость ролей шагов** (критерий 6).
4. **Смысловая согласованность README, architecture, wire-contract** (критерий 9).
5. **Поле `domain` не выводится в тело ответа** — подтвердить решение.

### Итог

Цель фазы достигнута в коде: все десять критериев подтверждены чтением исходников, поиском по `src/`, строгой сборкой и прогоном 52/52. Блокирующих расхождений нет. Статус `human_needed` — из-за нескольких категорий решений, которые за человека принять нельзя: открытая ведомость второго обзора (две находки воспроизведены), устаревший текст критерия 9, два суждения о читаемости и согласованности, и решение про `domain`.

---

_Проверено: 2026-10-14_
_Проверяющий: Claude (gsd-verifier)_
