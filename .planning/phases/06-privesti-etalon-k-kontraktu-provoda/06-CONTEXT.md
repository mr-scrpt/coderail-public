# Phase 6: Привести эталон к контракту провода - Context

**Gathered:** 2026-10-12
**Status:** Ready for planning

<domain>
## Phase Boundary

`nest-library/` приводится ко второй половине контракта — `docs/wire-contract.md` (согласован 2026-10-12). Объём фазы — четырнадцать пунктов раздела 13 контракта плюс пункт бэклога 999.2 (хранилище создаёт не модуль); все пятнадцать сверены с критериями роадмапа построчно, ничего не потеряно. Сюда же закрываются замечания обзора фазы 5 CR-01 (тело запроса не проверяется) и WR-02 (таблица «код → статус» не закрыта типом).

Обсуждение 2026-10-12 не пересматривало контракт, а закрывало то, чего в нём и в боевом коде нет. Оно дало пять поправок к согласованным документам (`skip`, `nextPageToken`, точная граница края, схема как сущность, структура `shared/`) — они перечислены в D-19 и вносятся в документы **первым заданием фазы**, до кода.

**Не входит:** переход на DDD (значения-объекты, инварианты, спецификации, накопление отказов); страница на курсоре; второй адаптер хранилища; язык фильтров AIP-160; подпись закладки; след запроса в `instance`; транспорты кроме HTTP; открытые замечания обзора фазы 5 WR-01, IN-01, IN-03 (см. deferred).

</domain>

<decisions>
## Implementation Decisions

Всё, что ниже не упомянуто, решено контрактом `docs/wire-contract.md` и правилом «всё остальное — как в боевом» (боевой проект: `github.com/mr-scrpt/email-platform-services`, ветка `gsd/phase-44-campaign-definition-and-roster-materialization`; клон в черновую папку: `git clone --depth 1 --single-branch --branch <ветка> git@github.com:mr-scrpt/email-platform-services.git`). Решения ниже — там, где контракт и боевой молчали или расходились; каждое принято человеком в обсуждении.

### Ошибка приложения и провод ошибок

- **D-01: «Книга уже выдана» → код `FAILED_PRECONDITION` → HTTP 400**, причина `BOOK_ALREADY_LOANED` из набора причин модуля `loan`. Основание — пояснения Google к `code.proto`: `ALREADY_EXISTS` — «сущность, которую клиент пытался **создать**, уже существует»; `FAILED_PRECONDITION` — «система не в том состоянии, которое нужно для операции; клиенту не следует повторять запрос, пока состояние не исправлено» (пример Google — удалить непустой каталог; Compute Engine на занятый ресурс отвечает 400 `resourceInUseByAnotherResource`). Боевой делит так же: `failedPrecondition` — «задачу нельзя запустить в этом состоянии», «макрос ещё используется»; `alreadyExists` — только «имя занято». Следствие: случай прогона «повторная выдача → 409» переписывается на 400; `ALREADY_EXISTS` остаётся в девяти без употребления, как `FORBIDDEN` и `UNAUTHORIZED`.
- **D-02: Поле `domain` ошибки = имя модуля** (`book`, `loan`), не имя приложения. Сценарий берёт его из константы в наборе причин своего модуля (`*.constant-error-codes.ts`, например `BOOK_ERROR_DOMAIN = "book"`; точное имя — на исполнение). Пара «причина + домен» опознаёт ошибку машинно в пределах одного приложения.
- **D-03: Таблицы кодов берутся из боевого один в один** (проверено по `packages/foundation/src/external/errors/problem-details.ts`):
  `VALIDATION_FAILED 400 · NOT_FOUND 404 · ALREADY_EXISTS 409 · FAILED_PRECONDITION 400 · ABORTED 409 · FORBIDDEN 403 · UNAUTHORIZED 401 · INTERNAL 500 · UNAVAILABLE 503`; заголовки `Validation failed · Resource not found · Resource already exists · Precondition failed · Operation aborted · Operation not permitted · Authentication required · Internal server error · Service temporarily unavailable`. Обе таблицы — `Record<AppErrorCode, …>`: пропущенный код не компилируется (закрывает WR-02). Поле `type` тела ошибки — `urn:nest-library:error/<причина>`; у сбоя (`INTERNAL`) — `about:blank`, общий `detail`, без `errors[]`. `instance` — путь запроса. Тип содержимого ответа ошибки — `application/problem+json`. Модель ошибки: `{ code, message, reason, domain, fieldViolations? }`, нарушение — `{ field, reason, message }`, на проводе `{ field, code, message }`.
- **D-04: Реплаер и единственный `throw`.** `HttpReplier` — объект с методом `reply(result, project)`, создаётся фабрикой и внедряется в контроллер по токену `HTTP_REPLIER` (как в боевом, `http-replier.ts`). Тело каждого маршрута — одна строка: `return this.replier.reply(await this.scenario.execute(mapperRequest.toX(dto)), mapperResponse.toY)`. Отказ края превращается в ошибку приложения через `exceptionFactory` глобальной проверки, которая **возвращает** `AppErrorException`, не бросает (как `validation-exception.factory.ts` боевого). Слово `throw` в `src/` встречается ровно в одном файле — реплаере; `unwrap()` уходит.

### Цепочка сценария и проверки

- **D-05: Три роли шагов — `validate` / `step` / `map`, три состояния цепочки по типу.** `Pipeline.start<In>()` возвращает состояние, у которого есть **только** `validate(fn: (ctx: In) => Result<void>)`; после него — состояние со `step<Next>(fn: (ctx) => AppResult<Next>)` и `map<Out>(fn: (ctx) => Out)`, но без `validate`; после `map` — состояние **только** с `run(input)`. Забытый `validate`, `validate` дважды и `step` после `map` — ошибки компиляции (проверено прототипом на `tsc` 5.9.3 проекта: `TS2339 Property 'step' does not exist on type 'PipelineStart<Ctx>'`). `validate` контекст не меняет; `map` отказать не может по типу. Пайплайн про zod не знает. — **Reversibility:** costly — слово в каждом сценарии и в спеках видов `mutation`/`query`.
- **D-06: `validate` — ровно один и всегда первый; проверяет только вход (команду или критерий) против схемы правил.** Проверки состояния — «книга свободна», «книга существует» — это `step`: их ответ зависит от хранилища, а не от самой команды, и первыми они быть не могут. Так цепочка выдачи книги читается: `validate(команда) → step(takeBook) → step(ensureBookFree) → step(addLoan) → map(toOutcome) → run`.
- **D-07: Сценарии чтения (`*.query.ts`) строятся той же цепочкой**, и `validate` есть у каждого сценария без исключений: получить книгу — `validate` критерия (`BookSchema.pick({ id })`) → `step` → `map`; список — `validate` критерия (длины текста) → `step` (порт) → `map`.
- **D-08: Схема — это и есть сущность; источник истины один.** В `domain/<entity>.entity.ts` лежит zod-схема (`BookSchema`: `id` — uuid, `title`/`author` — строка в границах длины) и тип `Book = z.infer<typeof BookSchema>`. Команда записи в `application/*.command.ts` — схема, собранная из полей сущности (`BookSchema.pick({ title, author })`), и тип из неё. Критерий чтения `*.criteria.ts` — своя схема с правилами чтения (длина `author`/`search` из `*.constant-tuning.ts`, `sort`, `page`), тип из неё. Маппер запроса только перекладывает плоский запрос в форму схемы. Это упрощённый аналог DDD-сущности/агрегата/значения-объекта: при переходе на DDD правила переезжают, не дублируясь. Новых видов файлов нет; меняется содержимое видов `entity`, `command`, `criteria` («схема и тип из неё» вместо интерфейса). Слой `domain` зависит от библиотеки zod — принято осознанно («ничего страшного»); правило «домен не импортирует слои проекта» не нарушено. — **Reversibility:** costly — форма трёх видов и их спек.
- **D-09: Помощник проверки по схеме** (`shared/kernel/schema-check.ts`, точное имя — на исполнение) превращает ответ zod в ошибку `VALIDATION_FAILED` с `errors[]` по полям: путь поля из `issue.path`, причина по коду замечания (`too_small`/`too_big` → `LENGTH_OUT_OF_RANGE`, неверный uuid → `INVALID_UUID` или подобное, остальное — по таблице в помощнике), текст из zod. Отказ на первом замечании (контракт: накопления нет), `errors[]` всё равно массив. Сценарий пишет одну строку: `.validate((ctx) => checkSchema(CreateLoanCommandSchema, ctx.command))`.

### Край: что проверяет форма запроса

- **D-10: Край — класс `*.dto-request.ts` плюс глобальная настройка — проверяет ровно четыре вещи, список закрытый:**

  | Проверка | Чем | Причина |
  |---|---|---|
  | тип поля: строка; целое число не меньше нуля; да/нет | `@IsString()`, `@Type(() => Number) @IsInt() @Min(0)`, `@IsBoolean()` | `WRONG_TYPE` (`@Min` → `VALUE_NOT_ALLOWED`, как в таблице боевого) |
  | наличие обязательного поля — есть и не пустая строка | `@IsNotEmpty()`; исключение — `pageToken`: пустая строка = первая страница | `FIELD_REQUIRED` |
  | значение из закрытого набора-константы (`sortKey`, `sortDir`) | `@IsIn(...)` | `VALUE_NOT_ALLOWED` |
  | лишние поля — отказ, не молчаливое обрезание | глобально `whitelist` + `forbidNonWhitelisted` | `VALUE_NOT_ALLOWED` |

  Край **не проверяет**: форматы (UUID, дата, адрес), длины и границы, связи полей, состояние — всё это схема (D-08), потом домен. Следствия: `id` и `bookId` на краю — непустые строки; что это UUID, говорит схема на `validate`; `GET /books/unknown` → 400 (`VALIDATION_FAILED`, `errors[{ field: "id", … }]`), 404 — только по правильному UUID, которого нет; прогон переписывает этот случай. Обе ступени дают код `VALIDATION_FAILED` и статус 400; клиент различает ступень по семейству причины (`WRONG_TYPE`/`FIELD_REQUIRED`/`VALUE_NOT_ALLOWED` — край; `LENGTH_OUT_OF_RANGE`, `INVALID_UUID`, … — схема). Глобальная проверка: `whitelist`, `forbidNonWhitelisted`, `stopAtFirstError` (отказ на первом — упрощение контракта), приведение типов для параметров запроса (`transform` либо `enableImplicitConversion` — на исполнение). Зависимости `class-validator` и `class-transformer` добавляются с точными версиями, как остальные.

### Запрос и страница списка

- **D-11: Форма запроса списка — контракт §7 плюс обязательное поле `skip`.** Обязательны всегда: `pageSize`, `pageToken`, `sortKey`, `sortDir`, `skip` (`0` = без пропуска; по правилу человека «необязательных значений нет, кроме фильтров»). Необязательны только фильтры: `author` (точное совпадение), `search` (подстрока по названию и автору) — поиск считается фильтром, отдельной категории нет (по AIP-160 у Google одно поле `filter`, поиск внутри него; язык фильтров не делаем). «Есть фильтр или нет» проверяется в одном месте — в адаптере при сборке условий; сценарий фильтры не трогает. Решение человека: «делаем по стандарту, раз взялись, без полумер». Поправка контракта §7.
  ```
  GET /books?pageSize=20&pageToken=&skip=0&sortKey=title&sortDir=asc
  GET /books?pageSize=20&pageToken=&skip=0&sortKey=author&sortDir=desc&author=Frank%20Herbert&search=messiah
  GET /books?pageSize=20&pageToken=eyJ2IjoxLCJvZmZzZXQiOjIwfQ&skip=0&sortKey=title&sortDir=asc
  GET /books?pageSize=20&pageToken=&skip=80&sortKey=title&sortDir=asc          # пятая страница
  ```
- **D-12: Ответ списка — `{ items, nextPageToken, totalSize }`** для любого вида страницы (AIP-132/158: `next_page_token` обязан быть в каждом ответе списка; `total_size` — где умеют считать). На последней странице `nextPageToken` — пустая строка (правило контракта: «нет значения» — пустая строка, не пропущенное поле; боевой использует `null` — отклонение в пользу правила контракта). Контейнер — `shared/kernel/page.ts` `Page<T>`; `*.dto-response.ts`, `*.mapper-response.ts` и прогон (`total` → `totalSize`) обновляются. Поправка контракта §8 (там страница на смещении отдавала только `totalSize`, по непрозрачной закладке вторую страницу было не получить).
- **D-13: Закладка и предел — как в контракте и в боевом, с тремя записанными отклонениями от AIP-158.** Внутри закладки `{ v: 1, offset }` в `base64url`, пустая строка = первая страница, клиент не разбирает. Машинерия: `offset = закладка.offset + skip`; неразборная закладка → `PAGE_TOKEN_INVALID` (поле `pageToken`); размер вне `1..min(maxPageSize чтения, общий потолок)` → `PAGE_SIZE_OUT_OF_BOUNDS` (поле `pageSize`); `skip` заведомо за концом набора → 200, пустой `items`, пустой `nextPageToken` (AIP). Номерные страницы = `totalSize` (сколько страниц) + `skip` (прыжок). Осознанные отклонения от AIP, не трогать: (1) обязательные `pageSize`/`pageToken`/`sortKey`/`sortDir`/`skip` вместо необязательных с умолчаниями; (2) размер больше предела — отказ, а не срез до предела; (3) `base64url` без подписи, хотя AIP считает это недостаточной непрозрачностью. Открытое `offset=` в запросе и объект `page` с признаком вида — рассмотрены и отвергнуты: «не будем отходить от стандарта, не хочу мудрить».
- **D-14: Машинерию страницы вызывает адаптер**, как в боевом (`scoped-read.ts`): порт чтения получает `pageSize`, `pageToken`, `skip` как есть; адаптер зовёт один вызов `readOffsetPage(sorted, criteria.page, bounds)` из `shared/infrastructure/persistence/memory/memory-read.ts`, который может отказать, — поэтому **метод списка читающего порта возвращает `Promise<Result<Page<BookView>>>`**, сценарий передаёт результат дальше шагом. Приложение не видит ни смещения, ни закладки. Вид страницы задаётся тем, какую функцию машинерии вызывает адаптер (в боевом `.pageOffset(...)` / `.pageCursor(...)`; проверено по 28 чтениям: 17 на смещении, 11 на курсоре); никакой настройки `page: "offset"` нет и не нужно. Курсор потом — вторая функция машинерии, форма провода не меняется. — **Reversibility:** costly — сигнатура читающего порта.

### Хранилище и общий слой

- **D-15: Технология хранения рождается в общей машинерии, одна канва для памяти, базы и диска** (форма боевого: `PersistenceModule` в общем пакете создаёт `Pool`/`drizzle` и выдаёт по токену `DRIZZLE`; адаптеры `@Inject(DRIZZLE)`; модуль предмета — `imports: [AppPersistenceModule]` плюс привязки портов). У нас: `shared/infrastructure/persistence/memory/memory-store.ts` — класс `MemoryStore` с именованными таблицами, **единственный `new Map()` в проекте**; `memory-persistence.module.ts` создаёт его и выдаёт по токену `MEMORY_STORE`; адаптеры — `@Inject(MEMORY_STORE) store` и `store.table<MemoryBookRecord>(MEMORY_BOOK_TABLE)`; имя таблицы и форма записи вместе в `*.record.ts` (как у базы имя таблицы и колонки в одном месте); файлы `memory-*-table.constant-token.ts` исчезают (вид `*.constant-token.ts` остаётся для конфига; каталог — двадцать пять). `book.module.ts` / `loan.module.ts`: `imports: [MemoryPersistenceModule]`, привязки портов к адаптерам, сценарии, контроллер — и ничего больше (закрывает 999.2 буквально: «в модуле только привязка порта к адаптеру»). Завтра `postgres/` и `disk/` рядом с `memory/` той же формы: в модуле предмета меняются одна строка импорта и имена классов адаптеров, выше адаптеров — ничего.
- **D-16: `shared/` по слоям, как модули, с правилом импортов:**
  ```
  src/shared/
    kernel/                       # без Nest, без HTTP, без хранилищ
      app-result.ts  app-error.ts  error-reasons.ts  field-reasons.ts
      pipeline.ts  schema-check.ts  page.ts  sort-direction.ts
    infrastructure/
      http/         http-replier.ts  problem-details.ts  app-error-filter.ts  validation-exception-factory.ts
      pagination/   page-token.ts  pagination-bounds.ts
      persistence/memory/   memory-store.ts  memory-persistence.module.ts  memory-read.ts
  ```
  Правило импортов (продолжение правила фазы 5, проверяется механически): `modules/*/application` → только `shared/kernel`; `modules/*/infrastructure` → `shared/kernel` и `shared/infrastructure`; `shared/infrastructure` → `shared/kernel`; `shared/kernel` — ничего из проекта; `bootstrap/`, `app.ts`, `*.module.ts` — что угодно. Папки строчными, через дефис, в единственном числе (`memory`, не `inMemory`, под префикс адаптеров `memory-book.*`). Имена файлов контракта §12 сохраняются, меняются пути; `page.ts` **остаётся** (контейнер общий для любого вида страницы), не поглощается `offset-page.ts`. Имя первого слоя — `kernel` («общее ядро», как в боевом; домену его импортировать можно, слово `application` это запрещало бы по смыслу).

### Документы и порядок работ

- **D-17: Первое задание фазы — поправить оба документа контракта под решения выше, до кода** (критерий 9 требует, чтобы `README.md`, `docs/architecture.md` и `docs/wire-contract.md` не расходились). `docs/wire-contract.md`: §5 — таблица «что проверяет край» в точной редакции D-10; §7 — поле `skip`, перечень обязательных; §8 — контейнер `{ items, nextPageToken, totalSize }` и пустая строка на последней странице; §10/§12 — пути `shared/kernel/…`, `shared/infrastructure/…`, новые общие файлы (`schema-check`, `sort-direction`, `validation-exception-factory`, `memory-store`, `memory-persistence.module`, `memory-read`), `page.ts` остаётся; §11 — строки про `skip`, `nextPageToken`, отклонения от AIP; §13 не переписывается (история). `docs/architecture.md`: §6 — содержимое видов `entity`/`command`/`criteria` (схема и тип), роли шагов `validate`/`step`/`map` с тремя состояниями, точная граница края, правило «хранилище рождается в общей машинерии, модуль — импорт и привязки»; новый раздел про структуру `shared/` и правило импортов; §8 — снять «проверок нет». `nest-library/README.md` — последним заданием, по готовому коду.
- **D-18: Порядок работ.** Документы → `shared/kernel` (модель ошибки, наборы причин, пайплайн трёх состояний, помощник схемы, контейнер страницы) → `shared/infrastructure` (http: реплаер, тело ошибки, фильтр, фабрика отказа края; pagination; persistence/memory) → модуль `book` сквозным срезом на `POST /books` (схема сущности, команда-схема, класс запроса, маппер без проверок, контроллер с реплаером, адаптеры на `MemoryStore`, модуль с импортом технологии) → `GET /books` (критерий-схема, `skip`, закладка, `nextPageToken`) и `GET /books/:id` → модуль `loan` по проверенной форме (`FAILED_PRECONDITION`) → прогон с новыми случаями → README. Планов 3–4: каждый запуск исполнителя стоит ≈ 58K токенов контекста, дробить мельче дороже, чем писать целиком.

### Claude's Discretion

- Точные имена: помощника схемы и его файла, константы домена модуля (`BOOK_ERROR_DOMAIN`), причин схемы (`INVALID_UUID` или общее `FORMAT_INVALID`), причин машинерии (`PAGE_SIZE_OUT_OF_BOUNDS`), общей причины отказа края (в боевом `REQUEST_VALIDATION_FAILED`), токена `MEMORY_STORE`, поля критерия получения книги (`id` или `bookId`).
- Таблица «замечание zod → причина» в помощнике схемы; таблица «ограничение class-validator → причина» в фабрике отказа края (образец — `CONSTRAINT_CODE` боевого: `isNotEmpty`/`isDefined` → `FIELD_REQUIRED`; `isString`/`isInt`/`isBoolean` → `WRONG_TYPE`; `min`/`max`/`isIn`/`isEnum`/`whitelistValidation` → `VALUE_NOT_ALLOWED`).
- Границы чисел: длины `title`/`author` в схеме сущности, `maxTextLength` чтения, `maxPageSize` чтения (50) и общий потолок (100) в `pagination-bounds.ts`; машинерия берёт предел чтения как параметр.
- Охват фильтра: ловить `AppErrorException`, а всё прочее (в том числе `HttpException` Nest — неизвестный маршрут) переводить в ошибку приложения по образцу `grpc-to-http.filter.ts` боевого или минимально — `INTERNAL` с `about:blank`.
- Тексты `message`, `detail`, сообщений причин; формы `*.dto-response.ts` страницы.
- Модуль `loan` и причина «книги нет»: своя константа в наборе `loan` или импорт `BOOK_NOT_FOUND` из набора `book` (межмодульный импорт `application → application` уже есть: `BOOK_PORT_MUTATION`).
- Набор случаев прогона. Обязательно покрыть: пустое тело и неверные типы на `POST /books` и `POST /loans` → 400 и запись не создаётся (критерий 4); лишнее поле → 400; слишком длинное название → 400 с `errors[{ field: "title", code: "LENGTH_OUT_OF_RANGE" }]` от схемы; `GET /books/unknown` → 400, несуществующий UUID → 404 без `errors[]`; повторная выдача → 400 `FAILED_PRECONDITION`; список без обязательного поля → 400; `pageSize` выше предела → 400 от машинерии; плохая закладка → 400 `PAGE_TOKEN_INVALID`; вторая страница по `nextPageToken`; прыжок через `skip`; пустой `nextPageToken` на последней; тип содержимого `application/problem+json` и пять полей тела; `domain` и `reason` в ответе.
- Версии `class-validator`/`class-transformer` — последние стабильные, закреплённые точно.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Контракт (источник объёма и формы)
- `docs/wire-contract.md` — весь документ. §1–§4 коды, тело ошибки, нарушения по полям; §5 ступени проверок (поправка D-10); §6 наборы причин; §7 форма запроса списка (поправка D-11: `skip`); §8 страница (поправка D-12); §9 путь ошибки и единственный `throw`; §10 что общее, что вид; §12 имена общих файлов (поправка D-16: пути); §13 — четырнадцать пунктов работ.
- `docs/architecture.md` — §1 слои и направление импортов; §2–§4 порты, хранилище, чтение/запись; §6 каталог видов и общие правила (поправки D-05…D-10, D-15, D-16); §7 конфигурация.

### Решения прежних фаз, которые остаются в силе
- `.planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-CONTEXT.md` — семь заблокированных решений архитектуры; не пересматривать.
- `.planning/phases/04-etalonnyy-mini-proekt-novoy-arhitektury/04-CONTEXT.md` — D-03 (пример `execute` с `Pipeline`, дан человеком дословно — форма сохраняется, меняются только слова шагов), D-10 (в исходных файлах нет комментариев), D-18 (устройство прогона `test/smoke.ts`).

### Откуда выросла фаза
- `.planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-UAT.md` — отложенные пункты 1 (роли шагов, проверки) и 3 (хранилище создаёт модуль) — бэклог 999.1 и 999.2.
- `.planning/phases/05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu/05-REVIEW.md` и `05-REVIEW-DISPOSITION.md` — CR-01 и WR-02 закрываются здесь; WR-01, IN-01, IN-03 — не в фазе (IN-02 снимается контрактом: `sortKey` обязателен, умолчания нет).

### Боевой проект — образец формы (смотреть код, не копировать канон)
Клон: `git clone --depth 1 --single-branch --branch gsd/phase-44-campaign-definition-and-roster-materialization git@github.com:mr-scrpt/email-platform-services.git`. Файлы, по которым сверены решения:
- `packages/kernel/src/{app-errors,pipeline,field-reasons,error-reasons}.ts` — модель ошибки с девятью кодами, пайплайн (`step`/`stepSync`/`map`), наборы причин.
- `packages/foundation/src/external/errors/{http-replier,problem-details,grpc-to-http.filter,validation-exception.factory,app-error.exception,error.constants}.ts` — реплаер по токену, таблицы «код → статус/заголовок», тело RFC 9457, фабрика отказа края (возвращает исключение), `CONSTRAINT_CODE`.
- `packages/foundation/src/external/pagination/{offset-page,page-token-strategy,pagination.constants,page-query}.ts` и `persistence/{scoped-read,read-spec}.ts` — закладка `{ v, offset }`, стратегии как коллекция, предел страницы в машинерии чтения, `validatePage`.
- `packages/foundation/src/external/persistence/{persistence.module,persistence.providers}.ts`, `apps/audience/src/infrastructure/outbound/persistence/{persistence.module,group/group.module}.ts` — рождение технологии в общем модуле, адаптеры по токену, модуль предмета — импорт и привязки.
- `apps/gateway/src/infrastructure/inbound/rest/sender/runner-groups/runner-groups.controller-rest.ts`, `.../tasks/dto/list-tasks.dto-request.ts`, `.../macros/dto/search-macros.dto-request.ts` — контроллер в одну строку через реплаер; классы запроса с проверками только формы.

### Внешние стандарты
- `google/rpc/code.proto` — https://raw.githubusercontent.com/googleapis/googleapis/master/google/rpc/code.proto — пояснения к кодам, правило выбора `FAILED_PRECONDITION`/`ABORTED`/`UNAVAILABLE`.
- AIP-132 List — https://google.aip.dev/132 ; AIP-158 Pagination — https://google.aip.dev/158 (`page_size`, `page_token`, `next_page_token`, `total_size`, `skip`); AIP-160 Filtering — https://google.aip.dev/160 ; AIP-193 Errors — https://google.aip.dev/193.
- RFC 9457 Problem Details; модель ошибок gRPC — https://github.com/grpc/grpc/blob/master/doc/statuscodes.md.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `nest-library/src/shared/app-result.ts` — `Result`, `ok`, `err`, `AppResult` остаются (переезд в `shared/kernel/`); `AppError` с тремя видами заменяется моделью D-03; `AppErrorException` и `unwrap` уходят из ядра (исключение — в `shared/infrastructure/http/`, `unwrap` удаляется).
- `nest-library/src/shared/pipeline.ts` — основа для трёх состояний D-05: `step` и `run` остаются, добавляются `validate` и `map`, класс делится на три.
- `nest-library/src/shared/app-error.filter.ts` — `STATUS_BY_KIND` без типа (WR-02) заменяется таблицами D-03; литерал тела — файлом `problem-details.ts`; переименование по §12.
- `nest-library/src/shared/page.ts` — контейнер `{ items, total }` становится `{ items, nextPageToken, totalSize }` (D-12).
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts` — `toListBooksCriteria` сейчас проверяет и форму, и смысл, и возвращает `Result` (`if`/`err` на 60 строк): всё это уходит, остаётся перекладывание в форму схемы.
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts` — фильтр/сортировка/срез: срез и подсчёт уезжают в `memory-read.ts` (D-14), условия из присутствующих фильтров остаются здесь.
- `nest-library/src/modules/loan/application/create-loan.mutation.ts` — четыре шага `takeBook`, `ensureBookFree`, `addLoan`, `toOutcome` — готовый образец для `validate`/`step`/`map` (D-06).
- `nest-library/test/smoke.ts` — помощник `check(n, name, ok, detail)` и `TOTAL_CASES`; переписываются случаи 409→400, `unknown`→400, `total`→`totalSize`, добавляются новые.

### Established Patterns
- Вид файла — часть имени через точку; общие файлы без вида; `*.module.ts` — единственное исключение (сохраняется для `memory-persistence.module.ts`).
- Порт несёт свой токен (`BOOK_PORT_QUERY = Symbol(...)`), адаптер — `@Inject(TOKEN)`; привязка в модуле — `{ provide, useClass }`.
- Контексты шагов — пересечения `type Next = Prev & {...}`; в шапке сценария только они.
- Строгий `tsc`, точные версии зависимостей, без комментариев в исходниках, конфиг через zod в `bootstrap/config/`.
- Направление импортов проверяется механически (фаза 5: 136 связей, 0 нарушений) — правило D-16 добавляет `shared/kernel` и `shared/infrastructure` в ту же проверку.

### Integration Points
- `nest-library/src/app.ts` `createApp()` — сюда глобальная проверка формы с `exceptionFactory` и фильтр; провайдер реплаера — в `AppModule` или общем http-модуле (на исполнение).
- `book.module.ts`, `loan.module.ts` — `imports: [MemoryPersistenceModule]`, удаление `useFactory: () => new Map()` и токенов таблиц.
- `nest-library/package.json` — `class-validator`, `class-transformer`; zod уже есть (`4.6.6`).
- `nest-library/README.md` — таблица видов и договорённости переписываются последними.

</code_context>

<specifics>
## Specific Ideas

- Слова человека, которыми мерить решения: «ничего не выдумывать и не урезать выбранный стандарт ради удобства»; «не будем отходить от стандарта, не хочу мудрить»; «делаем по стандарту, раз взялись, без полумер» (про `skip`); «край — только тип, как в боевом; что это UUID — в домене, сейчас схемой»; «схема — источник истины, не плодить ответственности и не дублировать данные»; «соблюдать hexa, clean и DDD; память, база и диск — одна канва с одними принципами».
- Проверка формы и проверка смысла — две ступени, падение между ступенями на первой: край отбил — `validate` не запускался.
- Нелюбовь к необязательным значениям: единственное место, где проверяется «есть поле или нет», — адаптер при сборке условий фильтра.
- Прототип трёх состояний пайплайна (черновая папка сессии, `pipe/pipeline.ts`) показал форму классов `PipelineStart<In>` → `Pipeline<In, Cur>` → `PipelineEnd<In, Out>`; имена состояний — на исполнение.

</specifics>

<deferred>
## Deferred Ideas

- **Открытые замечания обзора фазы 5, не связанные с контрактом:** WR-01 — обработчик `SIGTERM` без ветки ошибки при `app.close()`; IN-01 — фильтр `author` сравнивает точно и с учётом регистра, поиск `search` — подстрокой без учёта регистра; IN-03 — `add()` адаптеров записи возвращает входную сущность, не прогоняя через маппер хранения. Решать отдельно.
- **Страница на курсоре** — вторая функция машинерии `readCursorPage` и стратегия закладки `keyset`; форма провода не меняется.
- **Второй адаптер хранилища** (`postgres/`, `disk/`) — по форме D-15; решение человека по нему не получено.
- **Разделение модулей как в боевом:** модуль привязок внутри `infrastructure/persistence/` предмета плюс отдельный модуль приложения для сценариев — на двух модулях лишнее.
- **Язык фильтров AIP-160** (одно поле `filter` с разбором) — не нужен, фильтры отдельными полями.
- **Подпись закладки** (AIP: `base64` — недостаточная непрозрачность), **след запроса в `instance`**, **`localized_message`** в нарушении — места в контракте оставлены.
- **DDD:** значения-объекты, инварианты, спецификации, ошибка домена отдельным типом, накопление отказов внутри ступени — схема D-08 переезжает туда без дублирования, шаг `validate` исчезает по контракту §6 архитектуры.
- **Приложение B `docs/tz.md`** — переписывается после этой фазы, как и записано в фазе 5.

</deferred>

---

*Phase: 06-privesti-etalon-k-kontraktu-provoda*
*Context gathered: 2026-10-12*
