---
phase: 06-privesti-etalon-k-kontraktu-provoda
verified: 2026-10-12T22:45:00Z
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
covered_digest: "v3:sha256:42085afa1fc790265fcc8f23694f366a4c2c3c0230381b2daecafd56ba3eb076"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Прочитать рядом create-book.mutation.ts и create-loan.mutation.ts, затем get-book.query.ts и list-books.query.ts"
    expected: "Роли шагов (validate, step, map) читаются из самой цепочки без заглядывания в тела методов; оба сценария записи читаются как один вид (критерий 6)"
    why_human: "Читаемость и «один вид» — суждение, grep его не проверит; типы фиксируют порядок ролей, но не понятность"
  - test: "Прочитать nest-library/README.md рядом с docs/architecture.md и docs/wire-contract.md"
    expected: "Три документа не расходятся по смыслу (критерий 9); механически сверены пути, счёт файлов (68), видов (25), общих файлов (18), случаев прогона (34)"
    why_human: "Смысловое расхождение формулировок машина не видит; сверены только имена и числа"
  - test: "Подтвердить решение планировщика: поле domain есть в модели AppError, но не выводится в тело ответа"
    expected: "Тело остаётся пятью полями RFC 9457 плюс errors[], причину видно в type. Если domain нужен на проводе — отдельное решение с правкой контракта §3 и критерия 3"
    why_human: "Это решение по контракту, а не факт о коде"
  - test: "Решить судьбу открытых замечаний обзора (06-REVIEW-DISPOSITION.md, все 11 в состоянии open), прежде всего CR-01 и WR-02"
    expected: "Для каждого — fixed, deferred или skipped. Подробности в разделе «Замечания обзора, влияющие на критерии»"
    why_human: "Приоритет доработок решает человек; ни одно замечание не опровергает критерий фазы буквально"
---

# Фаза 6: Привести эталон к контракту провода — отчёт о проверке

**Цель фазы:** привести `nest-library/` ко второй половине контракта — `docs/wire-contract.md`: единственный `throw` в реплаере, ошибка приложения с кодами `google.rpc.Code`, тело ошибки по RFC 9457, форма на краю и смысл в сценарии, названные роли шагов пайплайна, запрос списка на токене со страницей и общим числом, предел страницы в общей машинерии, хранилище создаёт адаптер, а не модуль.
**Проверено:** 2026-10-12
**Статус:** human_needed (все десять критериев подтверждены кодом; остались суждения человека из плана 06-03 и открытые замечания обзора)
**Повторная проверка:** нет, первичная

Исходная гипотеза была «задачи выполнены, цель не достигнута». Опровергнуть её не удалось: каждый критерий сверен с кодом, а не с SUMMARY.

## Достижение цели

### Наблюдаемые истины (десять критериев ROADMAP)

| # | Истина | Статус | Доказательства |
|---|---|---|---|
| 1 | `throw` ровно в одном файле, `unwrap()` убран, контроллер не кидает | ✓ VERIFIED | `grep -rn "\bthrow\b" src` даёт одну строку: `shared/infrastructure/http/http-replier.ts:17`. `unwrap` в `src` и `test` нет. Все четыре маршрута — одна строка `this.replier.reply(await ..., mapper)` |
| 2 | Девять кодов `google.rpc.Code`, причина, домен, нарушения по полям; таблицы `Record<AppErrorCode, …>`; наборы причин `UPPER_SNAKE as const` | ✓ VERIFIED | `app-error.ts`: `APP_ERROR_CODES` из девяти, `AppError` с `reason`, `domain`, `fieldViolations`. `problem-details.ts`: `HTTP_STATUS_BY_CODE` и `TITLE_BY_CODE` типа `Record<AppErrorCode, …>`. Отрицательный тест: объект с двумя из девяти кодов даёт `TS2740 … missing the following properties`. Общие наборы в `shared/kernel/error-reasons.ts` и `field-reasons.ts`, причины модулей в `book.constant-error-codes.ts` и `loan.constant-error-codes.ts` |
| 3 | Тело ошибки своим файлом, `application/problem+json`, пять полей RFC 9457 и `errors[]` только у отказов по полям | ✓ VERIFIED | `problem-details.ts` (`toProblemDetails`); фильтр ставит `Content-Type: application/problem+json`. `errors` добавляется только при непустых `fieldViolations`. У `INTERNAL` — `about:blank`, общий `detail`, без `errors`. `domain` в тело не выводится. Прогон: «не найдено» и `BOOK_ALREADY_LOANED` без ключа `errors`, все отказы по полям — массив из одной записи (`problemFaults` в smoke проверяет ключи, content-type, type, instance) |
| 4 | Каждый `*.dto-request.ts` — класс с проверками типа и наличия, лишние поля отсекаются; `POST /books` и `POST /loans` на пустое и неверное тело дают 400 и ничего не создают | ✓ VERIFIED | Четыре класса запроса с `@IsString/@IsNotEmpty/@IsDefined/@IsInt`. В `app.ts` глобальный `ValidationPipe` с `whitelist` и `forbidNonWhitelisted`, `exceptionFactory: validationExceptionFactory`. Контроллеры импортируют классы запроса значением, не `import type` (проверено grep). Прогон 2, 3, 4, 31, 32 дают 400; случай 34 — после отказов та же книга выдаётся с 201, случай 1 после отказов видит ровно три книги. Закрывает CR-01 фазы 5 |
| 5 | Смысловые проверки — шагом проверки в сценарии; маппер ничего не проверяет | ✓ VERIFIED | Длины, UUID, границы — в zod-схемах сущностей и критериев; `checkSchema` вызывается первым шагом (`validate`) в четырёх сценариях. Мапперы запроса — чистая перекладка, без `Result` и без проверок. `@IsUUID`, `@Length`, `@MaxLength` и т.п. в `src` отсутствуют. Примечание — в разделе «Расхождения формулировок» |
| 6 | Названные роли `Pipeline`; сборка выхода не может отказать; оба сценария записи читаются как один вид | ✓ VERIFIED (читаемость — см. human_verification) | `pipeline.ts`: `PipelineStart.validate` → `PipelineSteps.step/map` → `PipelineEnd.run`. `map(fn: (ctx) => Out)` синхронна и возвращает `Out`, не `Result`. Отрицательный тест в scratchpad: цепочка без `validate`, с двумя `validate` и со `step` после `map` — `TS2339`. `create-book` и `create-loan` устроены одинаково: `validate` → `step`… → `map` |
| 7 | Запрос списка: пять обязательных полей, фильтры необязательны; пустой токен — первая страница; `skip` складывается со смещением токена; токен версионированный `base64url`; ответ `{ items, nextPageToken, totalSize }`, на последней странице `""` | ✓ VERIFIED | `list-books.dto-request.ts`: `pageSize`, `pageToken`, `skip`, `sortKey`, `sortDir` с `@IsDefined/@IsNotEmpty`, `author`/`search` с `@IsOptional`. `page-token.ts`: `{ v: 1, offset }` в `base64url`, `""` → 0, мусор → `undefined`. `memory-read.ts`: `offset = base + page.skip`. Независимая проба: токен со смещением 1 и `skip=1` дал последний элемент `c`, `nextPageToken: ""`, `totalSize: 3`; первая страница вернула токен `eyJ2IjoxLCJvZmZzZXQiOjJ9`. Прикладной код токен не разбирает — только передаёт |
| 8 | Предел страницы в общей машинерии, на краю «целое и не отрицательное»; `new Map()` только в `memory-store.ts`; в `*.module.ts` только импорт технологии и привязки | ✓ VERIFIED | `PAGINATION.maxPageSize = 100` в `pagination-bounds.ts`, предел чтения 50 в `list-books.constant-tuning.ts`, проверка `readOffsetPage` берёт меньший. Край: `@Min(0) @IsInt()`. `grep "new Map" src` — две строки, обе в `memory-store.ts`. `book.module.ts` и `loan.module.ts`: `imports: [MemoryPersistenceModule]` (у loan ещё `BookModule`), `provideHttpReplier()`, `{ provide: …_PORT_…, useClass: Memory…Repository… }`, сценарии, контроллер. `useFactory` нет. Прогон 24 и 25 — `PAGE_SIZE_OUT_OF_BOUNDS` и `PAGE_TOKEN_INVALID` |
| 9 | Общие файлы без составной части имени, `app-error.filter.ts` переименован, 25 видов, у `*.constant-error-codes.ts` есть члены, три документа не расходятся | ✓ VERIFIED (смысл — см. human_verification) | 18 файлов в `shared/` без точки в имени, кроме `memory-persistence.module.ts` (единственное исключение по §12). `app-error-filter.ts` на месте, история сохранена отдельным коммитом `0949bb5` (`git log --follow`). В модулях 26 суффиксов, из них `.module.ts` не вид — остаётся 25. `constant-error-codes` — 2 члена. Сверка скриптом: все 68 файлов названы в README, все 18 общих файлов названы в §12 контракта, архитектура называет все общие имена; раздел 13 контракта байт в байт совпадает с версией до фазы (`c39f907`); статусы обоих документов говорят «с фазы 6» |
| 10 | Строгий `tsc` чистый, `npm run smoke` с нулевым кодом, включая новые случаи отказа по форме | ✓ VERIFIED | Перезапущено: `npm --prefix nest-library run build` без вывода ошибок (`tsconfig`: `strict: true`); `npm --prefix nest-library run smoke` — `SMOKE PASSED 34/34`, включая 2–5, 31–33 |

**Счёт:** 10/10 критериев подтверждены (поведенчески непроверенных — 0).

### Истины из frontmatter планов

Все `must_haves.truths` планов 06-01, 06-02, 06-03 покрыты теми же доказательствами; отдельно проверено:

- Две зависимости закреплены точно: `class-transformer 0.5.1`, `class-validator 0.15.1` в `package.json` и `package-lock.json`, без `^` и `~`; других новых зависимостей нет.
- В `src` и `test` нет комментариев (регулярка по `//` и `/*` пуста для всех 68 файлов).
- `shared/kernel` импортирует из пакетов только `zod`; слои `domain` и `application` не импортируют `infrastructure` и `bootstrap`; `process.env` читается только в `bootstrap/config/app-config.module-config.ts`.
- Парковка (`nest-library/.parked`) удалена.
- Запреты (нет DDD, нет второго адаптера, нет курсорной страницы, нет подписи токена, `instance` без строки запроса: `request.path`) соблюдены.

### Обязательные артефакты

| Артефакт | Ожидается | Статус | Детали |
|---|---|---|---|
| `shared/infrastructure/http/http-replier.ts` | единственный `throw` | ✓ VERIFIED | `throw new AppErrorException(result.error)`, подключён через `provideHttpReplier()` в обоих модулях |
| `shared/kernel/pipeline.ts` | три состояния | ✓ VERIFIED | `PipelineStart`, `PipelineSteps`, `PipelineEnd`, используется в четырёх сценариях |
| `shared/kernel/schema-check.ts` | `checkSchema` | ✓ VERIFIED | первый шаг `validate` в четырёх сценариях |
| `shared/infrastructure/http/problem-details.ts` | тело и две таблицы | ✓ VERIFIED | `Record<AppErrorCode, …>` дважды |
| `shared/infrastructure/http/validation-exception-factory.ts` | отказ края в ошибку приложения | ✓ VERIFIED | возвращает, не бросает; подключена в `app.ts` |
| `shared/infrastructure/pagination/page-token.ts` | токен | ✓ VERIFIED | используется `memory-read.ts` |
| `shared/infrastructure/persistence/memory/memory-store.ts`, `memory-persistence.module.ts`, `memory-read.ts` | технология хранения | ✓ VERIFIED | адаптеры обоих модулей берут таблицы из `MEMORY_STORE` |
| `list-books.dto-request.ts` | форма запроса списка | ✓ VERIFIED | |
| `test/smoke.ts` | 34 случая | ✓ VERIFIED | проверяет тело ошибки, не только статус |
| `README.md`, `docs/architecture.md`, `docs/wire-contract.md` | документы по готовому коду | ✓ VERIFIED | механическая сверка чистая |

### Проверка связей

| Откуда | Куда | Через | Статус |
|---|---|---|---|
| `problem-details.ts` | `app-error.ts` | `Record<AppErrorCode, …>` | WIRED |
| `validation-exception-factory.ts` | `app-error-exception.ts` | `new AppErrorException(` | WIRED |
| `app.ts` | фабрика и фильтр | `exceptionFactory: validationExceptionFactory`, `useGlobalFilters(new AppErrorFilter())` | WIRED |
| контроллеры | реплаер | `this.replier.reply(` | WIRED |
| сценарии | `checkSchema` | `.validate((ctx) => checkSchema(…))` | WIRED |
| `memory-book.repository-query.ts` | `memory-read.ts` | `return readOffsetPage(` | WIRED |
| `book.module.ts`, `loan.module.ts` | `MemoryPersistenceModule` | `imports` | WIRED |
| `app.module.ts` | `LoanModule` | `imports` | WIRED |
| `create-loan.mutation.ts` | `FAILED_PRECONDITION` | шаг `ensureBookFree` | WIRED |

### Трассировка данных (уровень 4)

| Артефакт | Переменная | Источник | Данные настоящие | Статус |
|---|---|---|---|---|
| `GET /books` | `page.items`, `totalSize` | `MemoryStore.table("books")` → `readOffsetPage` | да, три созданные книги видны в пробе | ✓ FLOWING |
| `POST /loans` | `issuedAt`, `id` | `randomUUID()`, `new Date()` в сценарии | да | ✓ FLOWING |
| тело ошибки | `type`, `detail`, `errors` | `AppError` сценария или края | да, по пробам | ✓ FLOWING |

### Поведенческие проверки

| Поведение | Команда | Результат | Статус |
|---|---|---|---|
| Сборка | `npm --prefix nest-library run build` | чисто | ✓ PASS |
| Прогон | `npm --prefix nest-library run smoke` | `SMOKE PASSED 34/34` | ✓ PASS |
| Закрытая таблица кодов | `tsc` на объекте с двумя из девяти кодов | `TS2740` | ✓ PASS |
| Порядок ролей пайплайна | `tsc` на трёх неверных цепочках | `TS2339` ×3 | ✓ PASS |
| `skip` складывается со смещением токена | проба на живом приложении | последняя страница, `nextPageToken: ""`, `totalSize: 3` | ✓ PASS |
| Отрицательный `skip` | проба | 400 `application/problem+json`, `errors[{field: skip}]` | ✓ PASS |

Вне плана, но стоит знать: `skip=` с пустым значением принимается как 0; тело на 200 КБ отвечает 500 `INTERNAL` вместо 413 (оба случая — открытые замечания обзора).

### Проверка зондов

Зондов (`probe-*.sh`) фаза не объявляет — шаг пропущен.

### Покрытие требований

| Требование | План | Описание | Статус | Доказательства |
|---|---|---|---|---|
| NEXT-01 (вторая половина) | 06-01, 06-02, 06-03 | Эталон `nest-library` под обе половины контракта | ✓ SATISFIED | десять критериев выше; все три плана объявляют `requirements: [NEXT-01]`; в `REQUIREMENTS.md` других идентификаторов, привязанных к фазе 6, нет — осиротевших требований нет |

### Анти-паттерны

| Файл | Строка | Паттерн | Серьёзность | Влияние |
|---|---|---|---|---|
| `src`, `test` | — | `TBD`/`FIXME`/`XXX`/`TODO`/`HACK` | — | не найдены (комментариев нет вообще) |
| `list-books.criteria.ts` | 14 | `skip: z.number().int()` без нижней границы | ℹ️ Info | схема сценария не повторяет край; отрицательный `skip` не дойдёт, пока край держит `@Min(0)` (замечание WR-03 обзора) |

Заглушек и пустых реализаций не найдено.

### Расхождения формулировок (не провалы)

- Критерий 5 в ROADMAP называет «допустимые значения» смысловой проверкой сценария. В коде они проверены в сценарии (`z.enum(BOOK_SORT_KEYS)`), но и на краю стоит `@IsIn(...)` для `sortKey`/`sortDir`. Это согласованное решение контракта §5 (набор — часть формы запроса, D-10), поэтому истина выполнена. Формулировка критериев 4 и 5 в ROADMAP уже, чем контракт; её стоит выровнять при закрытии фазы.
- Критерий 4 говорит о «проверках типа и наличия», а в `list-books.dto-request.ts` есть ещё `@Min(0)` и `@IsIn` — критерий 8 прямо допускает первое, второе описано контрактом.

### Замечания обзора, влияющие на критерии

Все 11 замечаний `06-REVIEW-DISPOSITION.md` остаются `open`. Критерий не опровергает ни одно, но два касаются заявленного:

- **CR-01 (критический):** клиентские ошибки вне 400/404 (проверено: тело 200 КБ) отвечают 500 `INTERNAL`, а не 413. Касается критерия 3 лишь косвенно: тело остаётся валидным RFC 9457, неверен только код. Не блокирует фазу, но неправдоподобный статус для клиента.
- **WR-02 обзора:** `skip=` и `pageSize=` приводятся к 0; для `skip` это значит, что обязательное поле принимает пустое значение (критерий 7: «обязательно»). Подтверждено пробой.
- WR-01 (INTERNAL проглатывается без следа), WR-03 (отрицательный `skip` в границе сценария), WR-04 (`AppError.reason` — обычная строка, наборы не закрыты типом — критерий 2 требует `as const`, а он есть; закрытие по типу в критерий не входило), WR-05 (loan импортирует домен и порт книги), WR-06 (прогон под-проверяет) — информационные для этой верификации.

### Нужна проверка человеком

1. **Читаемость пайплайна.** Тест: прочитать рядом `create-book.mutation.ts` и `create-loan.mutation.ts`, `get-book.query.ts` и `list-books.query.ts`. Ожидается: роли `validate`/`step`/`map` понятны из цепочки; оба сценария записи читаются как один вид. Почему человек: читаемость — суждение.
2. **Согласованность трёх документов по смыслу.** Тест: прочитать README рядом с `docs/architecture.md` и `docs/wire-contract.md`. Ожидается: нет противоречий по смыслу. Почему человек: машина сверила имена и числа, не формулировки.
3. **`domain` не на проводе.** Тест: подтвердить решение. Ожидается: тело остаётся пятью полями RFC 9457 плюс `errors[]`. Почему человек: решение по контракту.
4. **Судьба замечаний обзора.** Тест: назначить для каждого из 11 статус. Ожидается: `fixed`, `deferred` или `skipped`, с причиной.

### Итог по пробелам

Пробелов, блокирующих цель, нет. Эталон приведён к обеим половинам контракта: единственный `throw` в реплаере, девять кодов с закрытыми таблицами, тело RFC 9457, край и схема разведены, пайплайн с ролями, список на токене со страницей и общим числом, предел страницы и хранилище в общей машинерии, 25 видов и 18 общих файлов без составной части имени. Сборка чистая, прогон 34/34 подтверждён повторным запуском. Статус `human_needed` вызван только суждениями из плана 06-03 и необходимостью разобрать открытые замечания обзора.

Известный дефект плана 06-03 (шаблон `check\(` не учитывает `checkProblem(` и ожидает 34 при 15 найденных) считался дефектом текста плана, а не кода; при замене шаблона на `check(?:Problem)?\(` сверка даёт 34.

---

_Проверено: 2026-10-12_
_Проверяющий: Claude (gsd-verifier)_
