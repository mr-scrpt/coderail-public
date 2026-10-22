# Phase 6: Привести эталон к контракту провода - Research

**Researched:** 2026-10-12
**Domain:** NestJS 11 + TypeScript strict: проверка формы запроса на краю (`class-validator`), смысловые проверки схемой (`zod` 4), ошибка приложения по `google.rpc.Code` и тело ошибки RFC 9457, единственный `throw` в реплаере, страница на токене `base64url`, хранилище на памяти, рождающееся в общей машинерии
**Confidence:** HIGH. Почти всё ниже получено запуском кода на тех же версиях, что в `nest-library/package-lock.json` (Nest 11.2.7, zod 4.6.6, TypeScript 5.9.3), и чтением установленных исходников. Платных запросов нет. Черновые опыты лежат в черновой папке сессии (`scratchpad/exp`, `kernel-proto`, `pipe`, `checks`) — в репозиторий ничего не писалось, `npm install` в `nest-library/` не запускался.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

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

### Deferred Ideas (OUT OF SCOPE)

- **Открытые замечания обзора фазы 5, не связанные с контрактом:** WR-01 — обработчик `SIGTERM` без ветки ошибки при `app.close()`; IN-01 — фильтр `author` сравнивает точно и с учётом регистра, поиск `search` — подстрокой без учёта регистра; IN-03 — `add()` адаптеров записи возвращает входную сущность, не прогоняя через маппер хранения. Решать отдельно.
- **Страница на курсоре** — вторая функция машинерии `readCursorPage` и стратегия закладки `keyset`; форма провода не меняется.
- **Второй адаптер хранилища** (`postgres/`, `disk/`) — по форме D-15; решение человека по нему не получено.
- **Разделение модулей как в боевом:** модуль привязок внутри `infrastructure/persistence/` предмета плюс отдельный модуль приложения для сценариев — на двух модулях лишнее.
- **Язык фильтров AIP-160** (одно поле `filter` с разбором) — не нужен, фильтры отдельными полями.
- **Подпись закладки** (AIP: `base64` — недостаточная непрозрачность), **след запроса в `instance`**, **`localized_message`** в нарушении — места в контракте оставлены.
- **DDD:** значения-объекты, инварианты, спецификации, ошибка домена отдельным типом, накопление отказов внутри ступени — схема D-08 переезжает туда без дублирования, шаг `validate` исчезает по контракту §6 архитектуры.
- **Приложение B `docs/tz.md`** — переписывается после этой фазы, как и записано в фазе 5.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| NEXT-01 (вторая половина) | Эталон `nest-library` под обе половины контракта: архитектура (`docs/architecture.md`) и провод (`docs/wire-contract.md`) | Ф-1…Ф-10 ниже: версии зависимостей, точное поведение `ValidationPipe`, форма замечаний zod, токен страницы, форма реплаера/фильтра, манифест файлов (67 в `src/`), список проверок, которые фаза 5 уже гоняла и которые теперь меняются |
</phase_requirements>

## Summary

Фаза не требует новых идей: всё решено в D-01…D-18, а ответы на «как именно» проверены опытом. Главные находки, которых в CONTEXT нет и которые меняют задания:

1. **`import type` на классе запроса в контроллере молча отключает половину проверок** (Ф-2, Pitfall 1). Сегодня оба контроллера импортируют формы запроса через `import type` (`book.controller.ts:7-9`, `loan.controller.ts:5`). Когда формы станут классами, это надо заменить на обычный `import`, иначе `{}` пройдёт край (проверено запуском) — CR-01 останется открытым, а сборка будет чистой.
2. **Порядок декораторов `class-validator` читается снизу вверх, и от него зависит причина отказа** (Ф-2). Буквальный порядок D-10 (`@Type @IsInt @Min`) даёт `VALUE_NOT_ALLOWED` для пропущенного и для нечислового `pageSize`; порядок `@Type @Min @IsInt @IsDefined` даёт `FIELD_REQUIRED` и `WRONG_TYPE`. Таблица опыта — в Ф-2.
3. **`stopAtFirstError` останавливает проверку только внутри одного поля**, а не во всём объекте: плохих полей может прийти несколько (Ф-2). Чтобы «падать на первом» буквально, фабрика отказа края должна взять первую запись сама.
4. **В D-03 тело ошибки не несёт `domain`, а в «Claude's Discretion» прогон обязан его проверить «в ответе».** Это расхождение внутри CONTEXT; наблюдаемо на проводе только `reason` (внутри `type`). См. Open Question 1 — решение за человеком.
5. **Пока старая `err(kind, message)` живёт, ядро нельзя заменять по частям:** `Err.error` ссылается на `AppError`, и замена модели ломает компиляцию всех сценариев, мапперов и контроллеров сразу. Отсюда раскладка по планам.

**Primary recommendation:** трёх планов достаточно: (1) документы + зависимости + чистые переносы + новые общие файлы «рядом», сборка и прогон 14/14 зелёные; (2) переворот ядра и вся перестройка модулей `book` и `loan` одним проходом, компилируется только целиком; (3) расширенный прогон, README, механические проверки. Планировщику ниже даны манифест файлов, готовые проверенные скрипты и точный список случаев прогона.

## Project Constraints (from CLAUDE.md)

- `.claude/CLAUDE.md` (читан целиком): проект — coderail; раздел «Constraints» относится к spike (TypeScript, Node ≥ 22, пинning версий, английский в файлах спек и тестов, обсуждение по-русски). Стек и архитектура в файле не описаны («not yet documented»). Для этой фазы действуют: **правки репозитория — только через GSD-команду**; точные версии зависимостей; строгий `tsc`.
- Из прежних фаз и памяти проекта (не противоречат CLAUDE.md): в исходниках `nest-library` **нет комментариев** (`04-CONTEXT.md` D-10 — механически проверяется регулярным выражением по `//` и `/*`); исполнитель только с `isolation=worktree`; один запуск исполнителя ≈ 58K токенов контекста — планов 3–4, не больше; вопросы к человеку по одному и простым языком; одна `git mv` — отдельным коммитом (урок фазы 5, `project-coderail-state.md`).
- Режим bypass на этом сеансе: вместо dedicated-инструментов для файлов допустим Bash; RESEARCH.md пишется через `Write`.

## Architectural Responsibility Map

В проекте слои вместо веб-уровней. Строка — кто владеет способностью.

| Способность | Первичный слой | Вторичный | Обоснование |
|---|---|---|---|
| Проверка формы запроса (тип, наличие, набор, лишние поля) | `modules/*/infrastructure/http` (класс `*.dto-request.ts`) + глобальный `ValidationPipe` в `app.ts` | `shared/infrastructure/http` (фабрика отказа) | Форма — забота края; DTO — настоящий dto (architecture.md §5) |
| Смысловая проверка (длина, UUID, границы) | `modules/*/application` (шаг `validate` сценария) | `modules/*/domain` (схема сущности) | D-06…D-08: схема — источник истины |
| Модель ошибки и коды | `shared/kernel` | — | Без Nest и HTTP (D-16) |
| Таблицы «код → статус/заголовок», тело RFC 9457 | `shared/infrastructure/http` | — | Знает HTTP; закрыто `Record<AppErrorCode, …>` |
| Единственный `throw` | `shared/infrastructure/http/http-replier.ts` | — | Дальше работает механизм Nest, понимающий только исключения |
| Предел страницы, токен, срез | `shared/infrastructure/pagination` + `persistence/memory/memory-read.ts` | адаптер читающего порта вызывает | D-13, D-14 |
| Создание хранилища | `shared/infrastructure/persistence/memory` | — | D-15: технология рождается в общей машинерии, модуль только подключает |
| Условия фильтра, сортировка, «есть фильтр или нет» | `modules/*/infrastructure/persistence` (адаптер чтения) | — | D-11 |
| Привязка порта к адаптеру | `modules/*/*.module.ts` | — | Единственное, что остаётся в модуле, кроме импорта технологии |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `class-validator` | `0.15.1` (latest, 2026-02-26) | проверки формы запроса на классе | Именно её ищет `ValidationPipe` Nest (`validation.pipe.js:43`); решение D-10 |
| `class-transformer` | `0.5.1` (latest) | `@Type(() => Number)`, `plainToInstance` | Её ищет `ValidationPipe` (`validation.pipe.js:47`); решение D-10 |
| `zod` | `4.6.6` (уже в проекте) | схемы сущностей, команд, критериев | D-08; `z.uuid()`, `z.iso.datetime()`, `.pick()` проверены запуском |
| `@nestjs/common` / `core` / `platform-express` | `11.2.7` (уже) | `ValidationPipe`, `@Catch()`, Express 5.2.1 | без изменений |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `class-validator` | zod на краю | отвергнуто D-10 (край — классы, смысл — схема, две ступени) |

**Installation** (делает исполнитель в `nest-library/`, не я):
```bash
npm --prefix nest-library install --save-exact --no-audit --no-fund class-validator@0.15.1 class-transformer@0.5.1
```

**Version verification:**
- `npm view class-validator version` → `0.15.1`; `time.modified = 2026-02-26T10:46:55Z`; dist-tags `latest: 0.15.1` (тег `stable` указывает на старый `0.11.1` — **не брать**). `[VERIFIED: npm registry]`
- `npm view class-transformer version` → `0.5.1`; последняя публикация 2021-11-22 (`time.modified` 2022-12-09), dist-tags `latest: 0.5.1`. `[VERIFIED: npm registry]`
- Обе библиотеки без `peerDependencies` и без `postinstall` (`npm view … scripts.postinstall` пусто); `@nestjs/common@11.2.7` объявляет их необязательными и видит как `deduped`. `npm ls`: `class-validator@0.15.1` тянет `validator@13.15.35`. `npm audit --omit=dev` на копии проекта с обеими — `found 0 vulnerabilities`. `[VERIFIED: npm view / npm audit в scratchpad/exp]`
- Совместимость запущена, а не угадана: Nest 11.2.7 + Express 5.2.1 + TS 5.9.3 strict + Node v26.8.2, `tsc` без ошибок, `ValidationPipe` работает. Заметка по версии: 0.15.1 ломает вызовы `@IsIBAN(arg)` (нам не нужен). `[CITED: github.com/typestack/class-validator CHANGELOG.md]`

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `class-validator` | npm | давно (0.x линия; точный возраст не проверялся `[ASSUMED]`) | 12.5M/нед | github.com/typestack/class-validator | OK | Approved |
| `class-transformer` | npm | давно (0.5.1 с 2021-11) | 13.2M/нед | github.com/typestack/class-transformer | OK | Approved |

Вердикт получен `node .claude/gsd-core/bin/gsd-tools.cjs query package-legitimacy check --ecosystem npm class-validator class-transformer` → оба `"verdict": "OK"`, `deprecated: false`, `postinstall: null`. Имена пришли из решения человека (D-10) и подтверждены чтением `validation.pipe.js` Nest (`loadPackage('class-validator', …)`), то есть из официального кода, а не из поиска. `[VERIFIED: gsd-tools package-legitimacy + validation.pipe.js:43,47]`

**Packages removed due to [SLOP]:** none. **Packages flagged [SUS]:** none.

## Architecture Patterns

### Путь запроса и ошибки

```
HTTP-запрос
  │  Express 5 + JSON-парсер Nest (битый JSON → BadRequestException ещё до пайпа)
  ▼
глобальный ValidationPipe (app.ts)                    ── край: ФОРМА
  │   whitelist · forbidNonWhitelisted · stopAtFirstError · transform
  │   отказ → exceptionFactory ВОЗВРАЩАЕТ AppErrorException, пайп сам бросает (validation.pipe.js:78)
  ▼
контроллер: return replier.reply(await сценарий.execute(mapperRequest.toX(dto)), mapperResponse.toY)
  │
  ▼  mapperRequest: только перекладывание плоского dto в форму схемы, без проверок
сценарий (Pipeline из трёх состояний)                 ── ядро: СМЫСЛ
  │   validate(checkSchema(схема, вход))   ← отказ: VALIDATION_FAILED + errors[]
  │   step(порт → адаптер → MemoryStore / memory-read)  ← NOT_FOUND, FAILED_PRECONDITION, ошибка страницы
  │   map(сборка выхода)                   ← отказать не может по типу
  ▼
Result<T> (значением, throw нигде)
  ▼
HttpReplier.reply: ok → project(value) → тело 200/201 без конверта
                   err → throw new AppErrorException(error)    ← ЕДИНСТВЕННЫЙ throw в src/
  ▼
глобальный AppErrorFilter (@Catch()): AppErrorException | HttpException | прочее → AppError
  ▼  toProblemDetails: Record<AppErrorCode, число> и Record<AppErrorCode, заголовок>
response.status(n).header("Content-Type","application/problem+json").json(тело RFC 9457 [+ errors[]])
```

### Манифест файлов `src/` после фазы: 67 файлов (68 с `test/smoke.ts`), 25 видов, 44 файла видов

Вычислено скриптом `kinds.cjs` (ниже) над пустым деревом из этого списка: `catalogue holds: 67 files under src, 44 of them kind files`. `[VERIFIED: запуск в scratchpad/checks]`

| Путь | Действие | Ближайший образец |
|---|---|---|
| `src/shared/kernel/app-result.ts` | `git mv` из `shared/`, затем правка: `err(error: AppError)`, **убрать** `AppErrorException` и `unwrap` | сам файл |
| `src/shared/kernel/app-error.ts` | новый: `AppErrorCode` (девять), `AppFieldViolation`, `AppError` с `code, message, reason, domain, fieldViolations?` | боевой `packages/kernel/src/app-errors.ts:3-32` (без `AppErrors`-фабрик не обязательно) |
| `src/shared/kernel/error-reasons.ts`, `field-reasons.ts` | новые, `UPPER_SNAKE` в `as const` | боевой `error-reasons.ts`, `field-reasons.ts` целиком |
| `src/shared/kernel/pipeline.ts` | `git mv`, переписать на три состояния (прототип ниже) | `scratchpad/pipe/pipeline.ts` |
| `src/shared/kernel/schema-check.ts` | новый (`checkSchema`) | прототип `kernel-proto` ниже |
| `src/shared/kernel/page.ts` | `git mv`, поля `{ items, nextPageToken, totalSize }` | сам файл |
| `src/shared/kernel/sort-direction.ts` | новый: `SORT_DIRECTIONS = ["asc","desc"] as const`, `SortDirection` | боевой `pagination/sort.ts:4-6` |
| `src/shared/infrastructure/http/http-replier.ts` | новый; **единственный `throw`**; токен `HTTP_REPLIER` и `provideHttpReplier()` в нём же | боевой `http-replier.ts` целиком (20 строк) |
| `src/shared/infrastructure/http/app-error-exception.ts` | новый (имени нет в списке D-16 — см. Open Question 6) | боевой `app-error.exception.ts` |
| `src/shared/infrastructure/http/problem-details.ts` | новый: две таблицы `Record<AppErrorCode, …>`, `toProblemDetails` | боевой `problem-details.ts:38-60,98-132` |
| `src/shared/infrastructure/http/app-error-filter.ts` | `git mv` из `shared/app-error.filter.ts` (отдельным коммитом), затем правка | боевой `grpc-to-http.filter.ts:99-123` |
| `src/shared/infrastructure/http/validation-exception-factory.ts` | новый | боевой `validation-exception.factory.ts` целиком + `CONSTRAINT_CODE` из `error.constants.ts:43-56` |
| `src/shared/infrastructure/pagination/page-token.ts`, `pagination-bounds.ts` | новые | боевой `page-token-strategy.ts:8-43`, `pagination.constants.ts` |
| `src/shared/infrastructure/persistence/memory/memory-store.ts` | новый; **единственный `new Map`**; токен `MEMORY_STORE` в нём же | прототип ниже |
| `…/memory/memory-persistence.module.ts` | новый (`*.module.ts` — разрешённое исключение) | боевой `apps/audience/…/persistence.module.ts` (9 строк) |
| `…/memory/memory-read.ts` | новый: `readOffsetPage` | прототип ниже; боевой `scoped-read.ts:282-288` (`validatePage`) |
| `modules/book/application/book.constant-error-codes.ts`, `modules/loan/application/loan.constant-error-codes.ts` | новые, у вида появляются два члена | боевой `audience.constant-error-codes.ts` |
| `modules/*/domain/*.entity.ts` | переписать: схема + `z.infer` (D-08) | прототип `types.ts` ниже |
| `modules/*/application/*.command.ts`, `*.criteria.ts` | переписать: схема из полей сущности/правил чтения + тип | то же |
| `modules/*/application/*.mutation.ts`, `*.query.ts` | переписать на `validate/step/map` (D-05…D-07) | `create-loan.mutation.ts` (сегодня 4 шага) |
| `modules/book/application/book.port-query.ts` | `listBooks(...)`: `Promise<Result<Page<BookView>>>` | сам файл |
| `modules/book/application/list-books.constant-tuning.ts` | убрать `defaultPageSize` (умолчаний нет), оставить `maxPageSize: 50`, `maxTextLength: 100` | сам файл |
| `modules/*/infrastructure/http/*.dto-request.ts` | интерфейсы → классы с декораторами | `list-tasks.dto-request.ts` боевого (всё 21 строка) |
| `modules/*/infrastructure/http/*.controller.ts` | тело маршрута — одна строка через реплаер; **обычный `import`** классов запроса | боевой `runner-groups.controller-rest.ts:30-49` |
| `modules/*/infrastructure/http/*.mapper-request.ts`, `*.mapper-response.ts`, `*.dto-response.ts` | маппер запроса без проверок; ответ списка `{items,nextPageToken,totalSize}` | сами файлы |
| `modules/*/infrastructure/persistence/*.record.ts` | + `export const MEMORY_*_TABLE = "…"` (имя таблицы рядом с формой записи, D-15) | сами файлы |
| `modules/*/infrastructure/persistence/memory-*.repository-*.ts` | `@Inject(MEMORY_STORE) store`; `store.table<Record>(NAME)`; читающий вызывает `readOffsetPage` | боевой `group.module.ts` (привязки) |
| `modules/*/infrastructure/persistence/memory-*-table.constant-token.ts` (2 шт.) | **удалить** | — |
| `modules/*/*.module.ts` | `imports: [MemoryPersistenceModule]` + привязки портов; без `useFactory`, без `new Map` | боевой `group.module.ts:9-17` |
| `src/app.ts` | `useGlobalPipes(new ValidationPipe({...}))`, `useGlobalFilters(new AppErrorFilter())` | боевой `http-server.ts:54-62` |
| `package.json`, `package-lock.json` | + две зависимости (точно) | — |
| `test/smoke.ts` | переписать/расширить (ниже, раздел «Случаи прогона») | сам файл |
| `docs/wire-contract.md`, `docs/architecture.md` (первое задание), `nest-library/README.md` (последнее) | правки по D-17 | — |

Счёт видов после фазы: `command` 2, `mutation` 2, `outcome` 2, `port-mutation` 2, `repository-mutation` 2, `criteria` 2, `query` 2, `view` 1, `port-query` 1, `repository-query` 1, `entity` 2, `record` 2, `mapper-persistence` 2, `constant-sort-keys` 1, `constant-sort-columns` 1, **`constant-error-codes` 2**, `dto-request` 4, `dto-response` 2, `mapper-request` 2, `mapper-response` 2, `controller` 2, `schema-config` 1, `module-config` 1, **`constant-token` 1** (только `app-config`), `constant-tuning` 2 — итого 44.

### Раскладка по планам и почему именно так

- Старая `err("not-found", msg)` и `Err.error: AppError` связаны типом. Как только `AppError` становится моделью D-03, ломаются одновременно: оба сценария записи (`Pipeline` меняет форму), `get-book.query.ts`, `create-loan.mutation.ts`, `book.mapper-request.ts` (пять `err("bad-request")`), оба контроллера (`unwrap`), фильтр. Частично перевернуть ядро нельзя — сборка красная до конца прохода.
- Поэтому рекомендую: **План 1** — D-17 (документы) + зависимости + `git mv` в `shared/kernel/` и `shared/infrastructure/http/` (отдельным коммитом, с правкой путей импорта) + **новые** общие файлы, которые не трогают `Result`/`AppError` и которых пока никто не импортирует: `app-error.ts`, `field-reasons.ts`, `error-reasons.ts`, `sort-direction.ts`, `pagination-bounds.ts`, `page-token.ts`, `memory-store.ts`, `memory-persistence.module.ts` (компилируются сами по себе). Файлы, которым нужен `Result` с новой ошибкой — `schema-check.ts`, `memory-read.ts`, `http-replier.ts`, `app-error-exception.ts`, `problem-details.ts`, `validation-exception-factory.ts`, трёхсостоянный `pipeline.ts` — компилируются только после того, как `app-result.ts` перейдёт на новую `AppError`, то есть в плане 2. Сборка и прогон 14/14 в конце плана 1 — зелёные, поведение прежнее. **План 2** — переворот ядра + остальные общие файлы + весь `book` + весь `loan` + `app.ts` + минимальная правка прогона под новые адреса и формы (прежние 14 случаев переписаны) — зелёный только в конце. **План 3** — расширение прогона до полного набора случаев, README, механические проверки (скрипты ниже), сверка документов по критерию 9.
- Это согласуется с D-18 (документы → ядро → общая машинерия → модуль сквозным срезом → вторая половина → `loan` → прогон → README), только срез `book` и `loan` нельзя разнести по границам плана без красной сборки.

## Проверенные факты (Ф-1…Ф-10)

### Ф-1. Зависимости и конфигурация TypeScript
- `nest-library/tsconfig.json` (читан целиком): `"experimentalDecorators": true, "emitDecoratorMetadata": true, "useDefineForClassFields": false, "strict": true, "module": "commonjs", "target": "ES2022", "include": ["src","test"]`. Всё нужное для `@Type(() => Number)` и DI уже есть; менять не надо. `useDefineForClassFields: false` важен: поля класса не получают собственного `undefined` до `class-transformer`. `[VERIFIED: nest-library/tsconfig.json]`
- Точные версии в `package.json` (читан): `"@nestjs/common": "11.2.7"`, `"zod": "4.6.6"`, `"typescript": "5.9.3"`, `"@types/node": "22.20.5"`, `"@types/express": "5.0.6"`. Все закреплены без `^`. Установленный Express — `5.2.1` (`node_modules/express/package.json`). `[VERIFIED: чтение файлов]`
- Окружение: Node `v26.8.2`, npm `11.19.1` (проект требует Node ≥ 22; всё запускалось на 26). `[VERIFIED: node -v, npm -v]`

### Ф-2. `ValidationPipe` Nest 11.2.7 — точное поведение (читан `node_modules/@nestjs/common/pipes/validation.pipe.js` и запущено)

Цитаты дословно (`validation.pipe.js`):
- `:28` `const { transform, disableErrorMessages, errorHttpStatusCode, expectedType, transformOptions, exceptionFactory, validatorPackage, transformerPackage, validateCustomDecorators, ...validatorOptions } = options;` — всё остальное (`whitelist`, `forbidNonWhitelisted`, `stopAtFirstError`) уходит напрямую в `class-validator`.
- `:30` `this.validatorOptions = { forbidUnknownValues: false, ...validatorOptions };`
- **`:78` `throw await this.exceptionFactory(errors);`** — пайп бросает то, что вернула фабрика. Значит D-04 верен: фабрика **возвращает** `AppErrorException`, не бросает; единственный `throw` проекта остаётся в реплаере (а этот живёт в `node_modules`).
- `:114-121` `toValidate`: не проверяются только `type === 'custom'` (без `validateCustomDecorators`) и примитивные метатипы (`String, Boolean, Number, Array, Object, Buffer, Date`); `@Body()`, `@Query()`, `@Param()` с классом проверяются одинаково. Запущено: `@Query()` класс получил `isInst: true` и отказ `whitelistValidation`, `@Param()` класс получил экземпляр. `[VERIFIED: validation.pipe.js + запуск]`
- Тип `ValidationError` экспортирует `@nestjs/common` (`interfaces/external/validation-error.interface.d.ts:9`): `property: string; value?: any; constraints?: { [type: string]: string }; children?: ValidationError[]`. Ключи ограничений, увиденные в запуске: `isString`, `isNotEmpty`, `isDefined`, `isInt`, `min`, `isIn`, `whitelistValidation`. Для лишнего поля: `{"property":"extra","value":1,"constraints":{"whitelistValidation":"property extra should not exist"}}` (без `children`). `[VERIFIED: запуск]`
- Если фабрика вернула **не Error** (обычный объект) — пайп бросит его, а Nest ответит `500 Internal server error`. Запущено. Фильтр обязателен.

**Результат опыта по 16 входам** (глобально: `whitelist, forbidNonWhitelisted, stopAtFirstError, transform: true`, `@Type(() => Number)` только на числах, без `enableImplicitConversion`). `[VERIFIED: запуск scratchpad/exp/out/src/dto-final.js и vp.js]`

| Класс (порядок декораторов сверху вниз) | Вход | Какое ограничение сработало |
|---|---|---|
| `@Type @IsInt @Min(0)` (буквально D-10) | поле пропущено / `abc` / `20abc` / `null` | `min` (то есть `VALUE_NOT_ALLOWED`, не `FIELD_REQUIRED`/`WRONG_TYPE`) |
| то же | `-1` / `1.5` | `min` / `isInt` |
| `@Type @Min(0) @IsInt @IsDefined` **(рекомендую)** | пропущено / `null` | `isDefined` → `FIELD_REQUIRED` |
| то же | `abc`, `1.5` | `isInt` → `WRONG_TYPE` |
| то же | `-1` | `min` → `VALUE_NOT_ALLOWED` |
| `@IsString @IsNotEmpty` | пропущено / `""` / `null` | `isNotEmpty` → `FIELD_REQUIRED` |
| то же | `1` | `isString` → `WRONG_TYPE` |
| `@IsIn(НАБОР) @IsString @IsNotEmpty` **(рекомендую)** | пропущено / `""` | `isNotEmpty` → `FIELD_REQUIRED` |
| то же | `zzz` | `isIn` → `VALUE_NOT_ALLOWED` |
| `@IsString @IsDefined` на `pageToken` | пропущено | `isDefined` → `FIELD_REQUIRED` |
| то же | `""` | **проходит** (пустая строка = первая страница) |
| `@IsOptional @IsString` на `author`/`search` | `""` / пропущено | проходит; число → `isString` |
| любой | лишний ключ (`bogus`, `extra`, и любой индекс массива при теле `[1,2]`) | `whitelistValidation` → `VALUE_NOT_ALLOWED` |
| любой | `pageToken=a&pageToken=b` (повтор ключа) | значение — массив: `isString`/`isIn` не пройдён → отказ |

Выводы:
1. **Декораторы исполняются снизу вверх** (при `stopAtFirstError` сообщается первое сработавшее снизу). `@IsString() @IsNotEmpty()` и `@IsNotEmpty() @IsString()` для пропущенного поля дают разные причины (`isNotEmpty` против `isString`) — опыт `S1`/`S2`. Писать от самого конкретного (сверху) к самому «общему» (снизу): наличие — нижним. Порядок D-10 по числам надо уточнить (Open Question 4).
2. **`stopAtFirstError` — на поле, не на объект.** Тело `{}` на `POST /books` даёт ДВЕ записи (`title`, `author`) по одному ограничению каждая. Контракт §5: «падаем на первом и внутри ступени» — для буквального исполнения фабрика берёт `errors[0]` и первый ключ `constraints` (Open Question 3).
3. **Порядок записей:** ошибки `whitelistValidation` идут **впереди** ошибок полей (опыт с телом `[1,2]` и `{title:"a",author:"b",extra:1}`); при нескольких лишних полях порядок — как пришли.
4. **Числа из query — с ловушками** (`@Type(() => Number)`, как у боевого): `""` и `"  "` → `0`, `"0x10"` → `16`, `"1e3"` → `1000`, `"Infinity"`/`"abc"`/`"20abc"` → `NaN`/отказ. Для нас безопасно: `pageSize=` (пусто) → `0` → отказ машинерии `PAGE_SIZE_OUT_OF_BOUNDS` (границы 1..предел); `skip=` → `0` (без пропуска). **Не включать `enableImplicitConversion`:** опыт показал `flag=false` → `true` (любая непустая строка → `true`), а в этой фазе булевых полей нет. `[VERIFIED: запуск order.js, vp.js]`
5. **`transform: true` обязателен:** без него в контроллер придёт «обычный» объект после `classToPlain`, а с `transform` — экземпляр DTO с числами; маппер получает уже `number`.
6. Пустое тело, тело без `content-type`, тело `{"title":["a"],"author":null}` — обрабатываются (`toEmptyIfNil` даёт `{}`), `FIELD_REQUIRED`/`WRONG_TYPE`. Тела `null` и `"str"` Express отвергает **до пайпа**: `BadRequestException` («Unexpected token…», 400) — это `HttpException`, значит фильтру надо уметь переводить его (Ф-5).

### Ф-3. zod 4.6.6 — формы замечаний (запущено над установленным пакетом; `require("zod/package.json").version` → `4.6.6`)

```
too_small   {"origin":"string","code":"too_small","minimum":1,"inclusive":true,"path":["title"],"message":"Too small: expected string to have >=1 characters"}
too_big     {"origin":"string","code":"too_big","maximum":200,"inclusive":true,"path":["title"],"message":"Too big: expected string to have <=200 characters"}
uuid        {"origin":"string","code":"invalid_format","format":"uuid","pattern":"/^([0-9a-fA-F]{8}-…|00000000-0000-0000-0000-000000000000|ffffffff-…)$/","path":["id"],"message":"Invalid UUID"}
пропущено   {"expected":"string","code":"invalid_type","path":["id"],"message":"Invalid input: expected string, received undefined"}
не строка   {"expected":"string","code":"invalid_type","path":["title"],"message":"Invalid input: expected string, received number"}
```
- В zod 4 неверный UUID — `code: "invalid_format"` и `format: "uuid"` (в zod 3 было `invalid_string`). Различитель для таблицы причин: `issue.code === "invalid_format" && issue.format === "uuid"`. `[VERIFIED: запуск]`
- `z.uuid()` (верхний уровень) и `z.string().uuid()` оба работают и дают тот же код; брать `z.uuid()`. Принимает nil-UUID `00000000-0000-0000-0000-000000000000` и версии 1–8 с вариантом 8/9/a/b (`randomUUID()` и UUIDv7 проходят) — **для прогона удобен nil-UUID как «правильный, но отсутствующий»**. `[VERIFIED: запуск]`
- `safeParse(...).error.issues[0]` — первое замечание в порядке ключей объекта (`id`, `title`, `author` для `BookSchema`); `issue.path` — массив (`PropertyKey[]`), для корня может быть `[]`: поле собирать `issue.path.map(String).join(".")` и держать запасное значение для пустого пути. Замечание о `path: ["a","b"]` для вложенного — путь с точками. `[VERIFIED: запуск]`
- `ObjectSchema.pick({ id: true })` отсекает прочие ключи при разборе (`{"id":"…"}` из `{id, t}`) — маппер запроса отдаёт плоскую форму, схема сама срезает. `z.enum(BOOK_SORT_KEYS)` принимает `as const satisfies readonly (keyof BookView)[]` (компилируется). `z.iso.datetime()` принимает `new Date().toISOString()` и отвергает `2020-01-01` — подходит для `issuedAt` сущности выдачи. `.optional()` принимает ключ пропущенным, `undefined` и `""`. `[VERIFIED: запуск + tsc strict]`

### Ф-4. Токен страницы на Node (запущено)

```
encode({v:1,offset:20}) = eyJ2IjoxLCJvZmZzZXQiOjIwfQ      — совпадает с примером из D-11
```
Декодирование `Buffer.from(s,"base64url").toString("utf8")` **не бросает на мусоре** (дописывает/пропускает неверные символы); ошибка проявляется только при `JSON.parse` либо в проверке формы:

| Вход | Результат |
|---|---|
| `!!!notbase64!!!`, `abc$%^`, `a`, `""`, `aGVsbG8gd29ybGQ` (base64url от «hello world»), байты `0xff…` | `JSON.parse` бросает `SyntaxError` |
| `NQ` (число 5), `bnVsbA` (null), `WzFd` (массив) | парсится, формы нет |
| `{offset:20}` / `{v:2,…}` / `{v:1}` / `offset` строкой / `-1` / `1.5` | парсится, проверка формы отказывает |
| `{v:1,offset:1e308}` | **проходит `Number.isInteger`** — нужен `Number.isSafeInteger` |
| та же строка с `=`-хвостом / стандартный base64 с `+`/`/` | **принимается** (лояльный декодер) — приемлемо, подпись отложена |

Итог: `PAGE_TOKEN_INVALID` получается детерминированно: `try { JSON.parse } catch → отказ`, затем проверка `v === 1 && Number.isSafeInteger(offset) && offset >= 0`. Боевой делает то же, но проверяет `Number.isInteger` (`page-token-strategy.ts:13-21`) — берём `isSafeInteger`. `[VERIFIED: запуск node -e]`

### Ф-5. Реплаер, фильтр, тело ошибки — как они сцеплены в боевом и что подтверждено в Nest 11

Боевой (`/tmp/…/scratchpad/eps/…`, ветка `gsd/phase-44-…`, коммит `7dce3e0`; смотрел только форму):
- `http-replier.ts:6-15` — `interface HttpReplier { reply<T, R>(outcome: Result<T, AppError>, project: (value: T) => R): R; }`; `createHttpReplier = () => ({ reply: (outcome, project) => outcome.match(project, (err) => { throw new AppErrorException(err); }) })`; провайдер `{ provide: HTTP_REPLIER, useValue: createHttpReplier() }` (`:17-20`). Провайдер регистрируется **в каждом модуле маршрутов** (`providers: [provideHttpReplier(), …]`, например `runner-groups.module.ts`).
- `app-error.exception.ts:3-8` — `class AppErrorException extends Error { constructor(readonly appError: AppError) { super(appError.message); this.name = AppErrorException.name; } }`.
- `grpc-to-http.filter.ts:99-123` — `@Catch()` (все исключения); `toAppError`: `AppErrorException` → её ошибка; `HttpException` → таблица `HTTP_STATUS_TO_APP_ERROR` (`400 → validationFailed`, `404 → notFound`, `…`; нет в таблице → `internal`); иначе `internal("Internal server error")`. Ответ: `response.status(problem.status).header(CONTENT_TYPE_HEADER, PROBLEM_CONTENT_TYPE).json(problem);` (`:122`, где `PROBLEM_CONTENT_TYPE = 'application/problem+json'`, `:21`). Перед записью: `if (response.headersSent) { response.destroy(); return; }` (`:114-117`).
- `problem-details.ts:38-60` — две таблицы `Record<AppErrorCode, number>` и `Record<AppErrorCode, string>` (значения совпали с D-03 слово в слово); `:98-99` `typeUri = reason ? \`${baseUri}/${reason}\` : 'about:blank'`; `:108-131` — сбой (`INTERNAL`) → `type: about:blank`, общий `detail`, **без** `errors`; иначе `errors` только если нарушений > 0 (`...(errors && { errors })`). Поле `errors` строится как `{ field, code: v.reason, message }`.
- `validation-exception.factory.ts:19-27` — `validationExceptionFactory = (errors: ValidationError[]): AppErrorException => …` **возвращает** исключение; ограничение → причина через `CONSTRAINT_CODE[constraintKey] ?? STRUCTURAL_FALLBACK` (`error.constants.ts:43-56`: `isNotEmpty`/`isDefined` → `FIELD_REQUIRED`; `isString`/`isInt`/`isNumber`/`isBoolean`/`isUuid` → `WRONG_TYPE`; `min`/`max`/`isEnum`/`isIn`/`whitelistValidation` → `VALUE_NOT_ALLOWED`).
- Глобальная настройка боевого (`http-server.ts:54-62`): `new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true, exceptionFactory: validationExceptionFactory })`, фильтр глобально. `stopAtFirstError` и `enableImplicitConversion` там **не** используются.

Подтверждено на Nest 11.2.7 / Express 5.2.1 (запуск `ct.js`, `vp.js`): `.status(400).header("Content-Type","application/problem+json").json(...)` в `@Catch()`-фильтре работает, ответ приходит как **`application/problem+json; charset=utf-8`** (суффикс `charset` добавляет Express — в прогоне сверять `startsWith`/`includes`, не равенство). Успешный `POST` без `@HttpCode` отвечает `201` (`POST /c 201 application/json; charset=utf-8`). `request.path` отдаёт путь без query (`/c/boom`), `request.originalUrl` — с query (`/c/boom?pageToken=abc`): для `instance` брать **`path`** (в query бывает токен). Неизвестный маршрут (`GET /zzz`) приходит в фильтр как `NotFoundException` (`HttpException`, статус 404, `"Cannot GET /zzz"`); тело `null` / `"str"` — `BadRequestException` 400. Поэтому в минимальной таблице фильтра нужны как минимум `400 → VALIDATION_FAILED` (без нарушений, `errors` не выводится) и `404 → NOT_FOUND` (причина вроде `ROUTE_NOT_FOUND`), остальное — `INTERNAL` (`about:blank`, общий `detail`). `[VERIFIED: запуск; ассоциация 413 и пр. — не запускалась, A1]`

### Ф-6. Страница и предел в боевом — только форма
- Токен: `{ v: CURSOR_VERSION, offset }` в `base64url`; `resolveOffset(token)`: `''` → `0`, иначе `decodeOffset` (отказ при мусоре и при неверной форме) (`page-token-strategy.ts:24-43,64-71`). `nextToken(consumedOffset, pageSize, total)`: `nextOffset = consumedOffset + pageSize; nextOffset < total ? encodeOffset(nextOffset) : null` — у нас вместо `null` пустая строка (D-12).
- Потолок: `PAGINATION = { MAX_PAGE_SIZE: 100 } as const` (`pagination.constants.ts:1-3`); предел чтения — `PageBounds { readonly MAX_PAGE_SIZE: number }` в `ReadSpec.page` (`read-spec.ts:4-12`); проверка: `if (page.pageSize === 0) …; if (page.pageSize < 1 || page.pageSize > bounds.MAX_PAGE_SIZE) return err(pageSizeOutOfBounds(bounds.MAX_PAGE_SIZE))` (`scoped-read.ts:282-288`). Боевой в этой функции сверяет **только с пределом чтения** (`bounds.MAX_PAGE_SIZE`); общий потолок, по `docs/wire-contract.md` §7, держит отдельный тест «ни один предел чтения его не превышает» (сам тест я не открывал). У нас по D-13 машинерия берёт `min(предел чтения, общий потолок)` — проверено прототипом ниже.
- `totalSize` считается вторым запросом (`countRows`), в `run(columns, map)` ответ собирается `map(rows, totalSize)` (`scoped-read.ts:113-124`). У нас на памяти — длина отфильтрованного отсортированного набора.
- Форма запроса на краю (боевой `list-tasks.dto-request.ts:6-21`, весь файл): `@Type(() => Number) @IsInt() @Min(0) pageSize`, `@IsString() pageToken`, `@IsString() @IsNotEmpty() sortKey`, `@IsIn(SORT_DIRECTIONS) sortDir`. Заметьте: у боевого это буквальный порядок D-10 — со всеми описанными в Ф-2 следствиями; решение уточнить порядок — за нами.

### Ф-7. Рождение технологии в общем модуле и модуль предмета в боевом
- `persistence.providers.ts:18-39` — `Pool` и `drizzle` создаются в общем пакете и выдаются по токену `DRIZZLE` (`persistence.constants.ts:1`); `PersistenceModule.forRootAsync()` экспортирует токен (`persistence.module.ts:9-16`); прикладной `AppPersistenceModule { imports: [PersistenceModule.forRootAsync()], exports: [PersistenceModule] }` (`apps/audience/…/persistence.module.ts`, 9 строк); `GroupModule { imports: [AppPersistenceModule], providers: [{ provide: GROUP_REPOSITORY_PORT, useClass: PgGroupRepository }, { provide: GROUP_QUERY_PORT, useClass: GroupQueryRepository }], exports: [GROUP_REPOSITORY_PORT, GROUP_QUERY_PORT] }` (`group.module.ts:9-17`). Модуль предмета — импорт и привязки, больше ничего.
- Запущено (`singleton.js`): один статический модуль, импортированный из двух модулей, даёт **один** экземпляр провайдера (`Store instances created: 1 ; A and B share: true`) — значит `MemoryPersistenceModule` из `BookModule` и `LoanModule` создаёт один `MemoryStore`. `[VERIFIED: запуск]`

### Ф-8. Текущий прогон (`nest-library/test/smoke.ts`, читан целиком) и его базовая зелёность
- Базовая проверка до любых изменений: `tsc -p nest-library/tsconfig.json --outDir <scratch>` → `exit=0`; `PORT=0 node dist/test/smoke.js` → `SMOKE PASSED 14/14`. `[VERIFIED: запуск в scratchpad/baseline]` Заметка: в файле `TOTAL_CASES = 14` (в брифе упомянуто 11 — это число случаев на момент плана 05-02; в README и `smoke.ts` теперь 14).
- Устройство: `createApp()` из `../src/app` (сегодня без пайпа и без фильтра ошибок формы); `app.get<ServerConfig>(SERVER_CONFIG)`; `app.listen(config.port, SERVER.host)` при `PORT=0`; `fetch(\`${baseUrl}/…\`)`; помощник `check(n, name, ok, detail)` печатает `SMOKE <n> <name> OK` либо `… FAILED <detail>`; итог `SMOKE PASSED <passed>/<TOTAL_CASES>` и `process.exitCode = 1` при расхождении. Тело ошибки сегодня разбирается как `{ error?: { kind?: string } }`.
- **Заголовки и `errors[]` уже можно проверять**: `fetch` возвращает `Response`, `response.headers.get("content-type")` доступен; помощника для этого нет — добавить. Тип тела ошибки (`ErrorBody`) надо заменить на `{ type, status, title, detail, instance, errors? }`.
- Существующие 14 случаев и что с ними будет:

| № | Сейчас | Судьба |
|---|---|---|
| 1 | `GET /books empty 200`, `total === 0` | URL с пятью обязательными полями; `totalSize === 0`, `nextPageToken === ""` |
| 2 | `POST /books x3 201` | без изменений (но тело ответа проверять так же) |
| 3 | `GET /books/:id 200` | без изменений |
| 4 | `GET /books/unknown 404`, `error.kind` | **→ 400** (D-10): `unknown` — не UUID; новый случай 404 на nil-UUID |
| 5 | `?author` (`total === 2`) | URL с обязательными полями; `totalSize` |
| 6 | `?search` (`total === 1`) | то же |
| 7 | `?sort=title&direction=desc` | `sortKey=title&sortDir=desc` |
| 8 | `?offset=1&size=1` | `pageSize=1&pageToken=&skip=1`; `totalSize === 3` |
| 9 | `?sort=unknown 400`, `kind === "bad-request"` | `sortKey=unknown` → 400, `errors[0] = { field: "sortKey", code: "VALUE_NOT_ALLOWED" }` (теперь край) |
| 10 | `?size=9999 400` | `pageSize=9999` → 400, `code: "PAGE_SIZE_OUT_OF_BOUNDS"` (машинерия) |
| 11 | `?search=long 400` | 400, `field: "search"`, `code: "LENGTH_OUT_OF_RANGE"` (схема) |
| 12 | `POST /loans 201` | без изменений |
| 13 | `POST /loans 409`, `kind === "conflict"` | **→ 400** `FAILED_PRECONDITION` (D-01): `title: "Precondition failed"`, `type: "urn:nest-library:error/BOOK_ALREADY_LOANED"`, `errors` отсутствует |
| 14 | `POST /loans 404` на `bookId: "unknown"` | `bookId` — теперь nil-UUID (правильный, но отсутствующий): 404; на `unknown` — уже 400 |

### Ф-9. Проверки фазы 5 (`prior-verify-commands.md`) — что остаётся, что ломается по построению

| № | Что проверяло | Что менять в фазе 6 |
|---|---|---|
| [0] сборка + `dist/src/main.js` | без изменений (имена логов) |
| [1], [2], [13] | устарели (`.parked`, 1 случай) — не переиспользовать |
| [3] настройки | **инвертировать**: список «запрещённых зависимостей» содержит `class-validator` и `class-transformer` — убрать из запрещённых, добавить обязательные с точными версиями `0.15.1` / `0.5.1`; остальное то же |
| [4], [5] запуск без `PORT`, `main.ts` | без изменений |
| [6], [17] каталог видов | заменить на `kinds.cjs` (25 видов, 67 файлов, `constant-token: 1`, `constant-error-codes: 2`, список «вне видов» — любой `*.module.ts` и общий файл без точки в `shared/kernel|infrastructure`) |
| [7] направление импортов | заменить на `imports.cjs` (D-16: два новых слоя; `domain`→ только `zod`; `application` не импортирует `shared/infrastructure`; `shared/kernel` без Nest) |
| [8] конфигурация | логика та же; счёт файлов 27 → 68 (`src`+`test`); `Symbol(` в `*.constant-token.ts` (остался один) и `*.port-*.ts` — те же |
| [9] форма стороны записи | **переписать почти целиком**: `entity` теперь `export const …Schema = z.object(` + `export type X = z.infer<typeof …Schema>` и **импортирует `zod`** (старая проверка «entity ничего не импортирует» и «интерфейс» ломается); `command`/`criteria` — схема от схемы сущности + тип; `record` экспортирует ещё и `const MEMORY_*_TABLE` (старое «only a shape» ломается); `dto-request` — `export class X {` с декоратором на каждом поле, не интерфейс; `mutation` — `.validate(` ровно 1, `.step(` ≥ 1, `.map(` ровно 1, `.run({ command })`, `toOutcome` теперь **синхронный** private-метод (старое «private async ≥ 2» считать только шаги `.step`); контроллер — число `replier.reply(` равно числу маршрутов, и **нет** `unwrap(`, `throw`, `try`, `catch`, `if (`; адаптер по-прежнему не касается `ok(`/`err(`/`AppResult` (машинерия сама возвращает `Result` — тип `Result<…>` в сигнатуре допустим) |
| [10] форма хранилища + «нет комментариев» | то же + счёт 68; запись называется в ≥ 3 файлах — остаётся верным (запись, маппер, адаптеры) |
| [11], [12], [15], [16] | `npm ci`, сборка, счёт строк `SMOKE n … OK`, список случаев — пересчитать под новый набор |
| [14] читающий контракт | `getBook(criteria: GetBookCriteria): Promise<BookView \| undefined>` остаётся; `listBooks` теперь `Promise<Result<Page<BookView>>>`; запись таблицы — `MEMORY_BOOK_TABLE` из `*.record.ts` |
| [18] форма стороны чтения | **переписать**: `query` теперь на `Pipeline` (`.validate(`, `.step(`, `.map(`) — старое «Pipeline запрещён» и «ровно один вызов порта» ломаются; `page.ts` — поля `items`, `nextPageToken`, `totalSize` (старое `total: number` ломается); нет `bad-request`; критерий без `offset`/`size`, со `skip`, `pageSize`, `pageToken` |
| [19] форма хранилища и колонок | `MEMORY_BOOK_SORT_COLUMNS` по-прежнему в двух файлах; `MemoryBookRecord` — в ≥ 4 файлах (запись, маппер, оба адаптера) — остаётся |

Новые проверки, которых не было (скрипты ниже протестированы на искусственном дереве): `throw` только в `http-replier.ts`; `new Map` только в `memory-store.ts`; `unwrap` нигде; контроллеры не импортируют классы запроса как `import type`; модули не создают и не называют хранилище; `Record<AppErrorCode,` встречается ровно дважды в `problem-details.ts`.

### Ф-10. Тестовая инфраструктура
Фреймворка нет и не планируется. Проверка — как в фазе 5: строгий `tsc`, `npm run smoke` (HTTP по настоящему приложению на `PORT=0`), структурные проверки `node -e`. Подробно — в разделе «Validation Architecture».

## Проверенные прототипы (компилировались строгим `tsc` 5.9.3 проекта; адаптируйте, не копируйте слепо)

### Модель ошибки и таблицы — пропущенный код не компилируется (WR-02)

```ts
// shared/kernel/app-error.ts
export const APP_ERROR_CODES = [
  "VALIDATION_FAILED", "NOT_FOUND", "ALREADY_EXISTS", "FAILED_PRECONDITION", "ABORTED",
  "FORBIDDEN", "UNAUTHORIZED", "INTERNAL", "UNAVAILABLE",
] as const;
export type AppErrorCode = (typeof APP_ERROR_CODES)[number];
export interface AppFieldViolation { readonly field: string; readonly reason: string; readonly message: string }
export interface AppError {
  readonly code: AppErrorCode; readonly message: string; readonly reason: string; readonly domain: string;
  readonly fieldViolations?: ReadonlyArray<AppFieldViolation>;
}
```
Опыт: таблица `Record<AppErrorCode, number>` без `UNAVAILABLE` даёт `error TS2741: Property 'UNAVAILABLE' is missing in type '{ VALIDATION_FAILED: number; … INTERNAL: number; }' but required in type 'Record<"VALIDATION_FAILED" | … | "UNAVAILABLE", number>'.` — это и есть закрытие WR-02. `[VERIFIED: tsc, scratchpad/kernel-proto]`

### Пайплайн трёх состояний (прототип обсуждения, перепроверен)

`scratchpad/pipe/pipeline.ts` (три класса `PipelineStart<In>` → `Pipeline<In, Cur>` → `PipelineEnd<In, Out>`) перепроверен `tsc --noEmit --strict --target ES2022 --module commonjs --skipLibCheck` проектным `tsc` 5.9.3:
- `good.ts` → `exit=0`;
- `bad-no-validate.ts` → `error TS2339: Property 'step' does not exist on type 'PipelineStart<Ctx>'.`;
- `bad-validate-twice.ts` → `error TS2339: Property 'validate' does not exist on type 'Pipeline<Ctx, Ctx>'.`;
- `bad-step-after-map.ts` → `error TS2339: Property 'step' does not exist on type 'PipelineEnd<Ctx, Ctx>'.` (во всех трёх вторично `TS7006` — следствие того же, по теме не важно).

**Заметка про имя:** в прототипе вход — `PipelineStart.start<…>()`, а D-05 и `04-CONTEXT.md` D-03 (форма дана человеком дословно) требуют, чтобы сценарии звали **`Pipeline.start<…>()`**; механическая проверка `Pipeline\.start<` в [9] тоже на это опирается. Вариант, собранный и проверенный вместе с zod (`kernel-proto`):

```ts
// shared/kernel/pipeline.ts
import type { AppResult, Result } from "./app-result";

export class Pipeline {
  static start<In>(): PipelineStart<In> { return new PipelineStart<In>(); }
}
export class PipelineStart<In> {
  validate(fn: (ctx: In) => Result<void>): PipelineSteps<In, In> {
    return new PipelineSteps<In, In>(async (input) => {
      const checked = fn(input);
      return checked.ok ? { ok: true, value: input } : checked;
    });
  }
}
export class PipelineSteps<In, Cur> {
  constructor(private readonly fn: (input: In) => AppResult<Cur>) {}
  step<Next>(fn: (ctx: Cur) => AppResult<Next>): PipelineSteps<In, Next> {
    const previous = this.fn;
    return new PipelineSteps<In, Next>(async (input) => {
      const result = await previous(input);
      return result.ok ? fn(result.value) : result;
    });
  }
  map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> {
    const previous = this.fn;
    return new PipelineEnd<In, Out>(async (input) => {
      const result = await previous(input);
      return result.ok ? { ok: true, value: fn(result.value) } : result;
    });
  }
}
export class PipelineEnd<In, Out> {
  constructor(private readonly fn: (input: In) => AppResult<Out>) {}
  run(input: In): AppResult<Out> { return this.fn(input); }
}
```
Использование (компилируется): `Pipeline.start<{ command: Cmd }>().validate((ctx) => checkSchema(Cmd, ctx.command, ATTR)).step(async (ctx) => ok({ ...ctx, id: "x" })).map((ctx) => ({ id: ctx.id })).run({ command: { title: "t" } })`. Заметьте: `map` можно сразу после `validate` (шаг не обязателен). `toOutcome` в мутациях становится обычным синхронным `private toOutcome(ctx): Outcome`.

### `checkSchema` (D-09) — компилируется, `issue.code`/`issue.format` сужаются без приведений

```ts
export function checkSchema<S extends z.ZodType>(schema: S, input: unknown, domain: string): Result<void> {
  const parsed = schema.safeParse(input);
  if (parsed.success) return { ok: true, value: undefined };
  const issue = parsed.error.issues[0];
  const reason = issue.code === "invalid_format" && issue.format === "uuid"
    ? FIELD_REASONS.INVALID_UUID
    : (REASON_BY_ISSUE_CODE[issue.code] ?? FIELD_REASONS.VALUE_NOT_ALLOWED);
  return { ok: false, error: { code: "VALIDATION_FAILED", message: "request validation failed", reason, domain,
    fieldViolations: [{ field: issue.path.map(String).join("."), reason, message: issue.message }] } };
}
```
Одна нестыковка D-09 — в Open Question 2: сигнатура из D-09 `checkSchema(Schema, ctx.command)` не знает `domain` и верхней причины модуля.

### Токен страницы и машинерия чтения (проверено запуском на 95 строках, предел чтения 50, общий 100)

```ts
// shared/infrastructure/pagination/page-token.ts
export function encodeOffsetToken(offset: number): string {
  return Buffer.from(JSON.stringify({ v: PAGE_TOKEN_VERSION, offset }), "utf8").toString("base64url");
}
export function decodeOffsetToken(token: string): number | undefined {
  if (token === "") return 0;
  let decoded: unknown;
  try { decoded = JSON.parse(Buffer.from(token, "base64url").toString("utf8")); } catch { return undefined; }
  return isOffsetToken(decoded) ? decoded.offset : undefined;   // v === 1 && Number.isSafeInteger(offset) && offset >= 0
}

// shared/infrastructure/persistence/memory/memory-read.ts
export function readOffsetPage<T>(sorted: readonly T[], page: { pageSize: number; pageToken: string; skip: number }, bounds: { maxPageSize: number }): Result<Page<T>> {
  const limit = Math.min(bounds.maxPageSize, PAGINATION.maxPageSize);
  if (!Number.isInteger(page.pageSize) || page.pageSize < 1 || page.pageSize > limit) return err(/* VALIDATION_FAILED, PAGE_SIZE_OUT_OF_BOUNDS, field "pageSize" */);
  const base = decodeOffsetToken(page.pageToken);
  if (base === undefined) return err(/* VALIDATION_FAILED, PAGE_TOKEN_INVALID, field "pageToken" */);
  const offset = base + page.skip;
  const next = offset + page.pageSize;
  return ok({ items: sorted.slice(offset, next), nextPageToken: next < sorted.length ? encodeOffsetToken(next) : "", totalSize: sorted.length });
}
```
Результаты (`[VERIFIED: запуск]`): первая страница 20 → `next = eyJ2IjoxLCJvZmZzZXQiOjIwfQ`, `total = 95`; вторая по токену → элементы с 20-го; `skip=80` → 15 штук, `next = ""`; `skip=95` и `skip=1000` → `items=0`, `next=""`, `total=95` (200, не отказ); `pageSize=0/51/9999` → `PAGE_SIZE_OUT_OF_BOUNDS`; `not-a-token` и `!!!` → `PAGE_TOKEN_INVALID`; пустой набор → `items=0, next="", total=0`; токен(20)+`skip=60` → элементы с 80-го. **Следствие для прогона:** `nextPageToken` уже учитывает пропущенный `skip` (`offset = токен.offset + skip`, следующий = `offset + pageSize`); при переходе по токену клиент шлёт `skip=0`, иначе пропуск сложится повторно. Совет: передавать в `readOffsetPage` функцию проекции запись→вид четвёртым параметром, чтобы адаптер чтения не трогал `ok(`/`err(` (правило [9]) и не мапил весь набор до среза.

### `MemoryStore`: `new Map` в одном файле, адаптеры берут таблицу по имени

```ts
export class MemoryStore {
  private readonly tables = new Map<string, Map<string, unknown>>();
  table<T>(name: string): Map<string, T> {
    let table = this.tables.get(name);
    if (table === undefined) { table = new Map<string, unknown>(); this.tables.set(name, table); }
    return table as Map<string, T>;
  }
}
```
`table("books") === table("books")` и `!== table("loans")` — запущено. Провайдер `{ provide: MEMORY_STORE, useClass: MemoryStore }`, `exports: [MEMORY_STORE]`; токен-символ живёт в `memory-store.ts` (общий файл не может быть видом `constant-token`).

### Классы запроса (компилируются; порядок декораторов — по таблице Ф-2)

```ts
export class ListBooksDtoRequest {
  @Type(() => Number) @Min(0) @IsInt() @IsDefined() pageSize!: number;
  @IsString() @IsDefined() pageToken!: string;
  @Type(() => Number) @Min(0) @IsInt() @IsDefined() skip!: number;
  @IsIn(BOOK_SORT_KEYS) @IsString() @IsNotEmpty() sortKey!: string;
  @IsIn(SORT_DIRECTIONS) @IsString() @IsNotEmpty() sortDir!: string;
  @IsOptional() @IsString() author?: string;
  @IsOptional() @IsString() search?: string;
}
```
`@IsIn(readonly-кортеж)` принимается типом. `create-book`: `@IsString() @IsNotEmpty() title!: string;` (так же `author`); `get-book`: `@IsString() @IsNotEmpty() id!: string;`; `create-loan`: `bookId`, `memberId` так же. Каждое поле обязано иметь декоратор, иначе `whitelist` его отсечёт/отвергнет.

### Глобальная настройка (`app.ts`)

```ts
app.useGlobalPipes(new ValidationPipe({
  whitelist: true, forbidNonWhitelisted: true, stopAtFirstError: true, transform: true,
  exceptionFactory: validationExceptionFactory,
}));
app.useGlobalFilters(new AppErrorFilter());
```
`ValidationPipeOptions extends ValidatorOptions` — все названия опций настоящие (`validation.pipe.d.ts`: `exceptionFactory?: (errors: ValidationError[]) => any`). `forbidUnknownValues` Nest сам ставит `false` (`:30`) — не трогать.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Разбор целых из query | ручной `Number(...)`, `isInteger` в маппере (как сейчас в `toListBooksCriteria`) | `@Type(() => Number)` + `@IsInt` + `@Min` на классе | край — форма; маппер запроса не проверяет |
| Лишние поля | свой перебор ключей | `whitelist` + `forbidNonWhitelisted` | пайп уже отсекает, в том числе индексы массива и `__proto__` (`stripProtoKeys`, `validation.pipe.js:169-196`) |
| Формат UUID, длины | регулярки, `if` в сценарии | `z.uuid()`, `.min()`, `.max()` | zod 4 принимает nil-UUID и версии 1–8, различает коды |
| Кодирование токена | свой формат | `Buffer.toString("base64url")` + `JSON` | проверено; но декодер лояльный — проверять форму обязательно |
| Тип «код → статус/заголовок» | `if`/`switch` и голые литералы | `Record<AppErrorCode, …>` | компилятор требует каждый код |
| Тип содержимого ошибки | свой сериализатор | `response.header("Content-Type", …).json(…)` | проверено на Express 5 |
| Сборка `type` | конкатенации по месту | одна функция `typeUri(base, reason)` с запасным `about:blank` | RFC 9457 §4.2.1: без `type` значение `about:blank` |

**Key insight:** всё «хитрое» — порядок декораторов и перевод ограничений в причины — уже решено либо `ValidationPipe`, либо таблицей `CONSTRAINT_CODE`; писать надо таблицы и фабрику, не проверяющий код.

## Runtime State Inventory

Фаза — перестройка, а не переименование строки в живых системах; но есть переименование (`app-error.filter.ts`) и перенос файлов, поэтому все пять категорий отвечены явно.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | Нет. Единственное хранилище — `Map` в памяти процесса; между запусками ничего не живёт (проверено: в `src/` нет файлов, БД, кэшей) | Нет |
| Live service config | Нет. Внешних сервисов, CI-конфигов и UI-настроек у `nest-library` нет | Нет |
| OS-registered state | Нет. Ничего не регистрируется в системе (`npm start` — ручной) | Нет |
| Secrets / env vars | Единственная переменная — `PORT` (`env.schema-config.ts`), не меняется | Нет |
| Build artifacts | `nest-library/dist/` (в `.gitignore`) хранит **старые** `dist/src/shared/app-error.filter.js` и прочее после переносов; `package-lock.json` меняется при добавлении зависимостей | В каждой проверке сборки — `rm -rf nest-library/dist` перед `npm run build` (так делали и в фазе 5); в worktree исполнителя `node_modules` нет — `npm --prefix nest-library ci` после того, как `package-lock.json` обновлён |

## Common Pitfalls

### Pitfall 1: `import type` на классе запроса в контроллере молча выключает проверки полей
**What goes wrong:** сборка чистая, но `{}` в `POST /books` проходит край (CR-01 остаётся). **Why:** `emitDecoratorMetadata` пишет в `design:paramtypes` сам класс только при обычном импорте; при `import type` пишется `Function`, у `Function` нет метаданных `class-validator`. **Evidence:** опыт `ctl-run.js`: с `import type` тело `{extra:1}` вернуло только `property extra should not exist` (нет `title should not be empty`), с обычным импортом — все три сообщения; `grep design:paramtypes` в собранном JS: `[Function]` против `[dto_a_1.CreateDto]`. **How to avoid:** в `*.controller.ts` классы запроса — обычный `import`; механическая проверка в `sweeps.cjs`. **Warning signs:** сегодня оба контроллера импортируют формы запроса как `import type` (`book.controller.ts:7-9`, `loan.controller.ts:5`) — это надо менять намеренно, не как побочное.

### Pitfall 2: причина отказа зависит от порядка декораторов
См. Ф-2. Ошибка «числа в порядке D-10» даёт `VALUE_NOT_ALLOWED` на пропущенный `pageSize`. Прогон должен проверять причину, не только статус.

### Pitfall 3: `stopAtFirstError` не делает «одну запись на ответ»
Тело `{}` → две записи. Если контракт «первая и всё» нужен буквально, фабрика берёт `errors[0]`.

### Pitfall 4: фабрика вернула не `Error` — получился `500`
Возвращать `AppErrorException` (наследник `Error`), и глобальный `@Catch()`-фильтр должен быть подключён в `createApp()` (прогон идёт через `createApp()`, значит ловит оба).

### Pitfall 5: исключения Nest/Express мимо `AppErrorException`
Неизвестный маршрут → `NotFoundException`; тело `null`/`"str"` → `BadRequestException` до пайпа. Без перевода в фильтре оба станут `500 INTERNAL`. Нужны хотя бы `400` и `404`. Прогону — по случаю на каждый.

### Pitfall 6: декодер токена лояльный
Мусор не бросает на уровне `base64url`; `Number.isInteger(1e308) === true`. Проверять `JSON.parse` в `try`, форму и `Number.isSafeInteger`.

### Pitfall 7: сложение `skip` и смещения из токена
`nextPageToken` уже содержит прибавленный `skip`. При переходе по токену клиент шлёт `skip=0`. Случай прогона «вторая страница по `nextPageToken`» шлёт `skip=0`.

### Pitfall 8: пустая строка в числовом поле query — это `0`
`pageSize=` → `0` → `PAGE_SIZE_OUT_OF_BOUNDS` (не `FIELD_REQUIRED`); `skip=` → `0`. Принято как следствие «край — только тип».

### Pitfall 9: `charset` в типе содержимого
`application/problem+json; charset=utf-8`, не голое. Прогон — `startsWith("application/problem+json")`.

### Pitfall 10: `instance` из `originalUrl` утечёт токен страницы в тело
Брать `request.path`.

### Pitfall 11: все поля класса запроса обязаны иметь декоратор
Не оформленные декораторами поля `whitelist` с `forbidNonWhitelisted` объявит лишними (запрос с таким полем получит 400).

### Pitfall 12: красные промежуточные состояния сборки
См. раскладку по планам: ядро нельзя менять по частям.

### Pitfall 13: механическая проверка комментариев
Правило «нет комментариев» проверяется регулярным выражением по `//` и `/*` в `src/` и `test/`. Строки вроде `https://…` или регулярки с `/*` его сломают; URN `urn:nest-library:error/<причина>` и `application/problem+json` безопасны (одиночный `/`).

## Случаи прогона `npm run smoke` (набор из «Claude's Discretion» → наблюдаемость)

Все наблюдаемы по `fetch`: `response.status`, `response.headers.get("content-type")`, `await response.json()`. Предлагаемый набор (номера условные, порядок вывода — на исполнителя); сумму `TOTAL_CASES` пересчитать:

| № | Случай | Что наблюдается |
|---|---|---|
| 1 | `GET /books` пустой | 200; `items` пуст; `totalSize === 0`; `nextPageToken === ""`; тип `application/json` |
| 2 | `POST /books` ×3 | 201 и тела (как сейчас) |
| 3 | `GET /books/:id` | 200 |
| 4 | `GET /books/00000000-0000-0000-0000-000000000000` | 404; `content-type` начинается с `application/problem+json`; `status:404`, `title:"Resource not found"`, `type:"urn:nest-library:error/<BOOK_NOT_FOUND>"`, `instance` = путь, **ключа `errors` нет** |
| 5 | `GET /books/unknown` | 400; `title:"Validation failed"`; `Array.isArray(errors)`; `errors[0].field === "id"`; `code` — причина «неверный uuid» |
| 6–8 | `author`, `search`, сортировка | как сейчас с новыми именами (`sortKey`, `sortDir`, `totalSize`) |
| 9 | `pageSize=1&skip=1` | второй по порядку; `totalSize 3`; `nextPageToken` непуст |
| 10 | вторая страница по `nextPageToken` (`skip=0`) | третий элемент; на последней `nextPageToken === ""` |
| 11 | `skip=100` | 200, `items` пуст, `nextPageToken === ""`, `totalSize 3` |
| 12 | `sortKey=unknown` | 400, `errors[0] = { field:"sortKey", code:"VALUE_NOT_ALLOWED", message }` (край) |
| 13 | `pageSize=9999` и `pageSize=0` | 400, `field:"pageSize"`, `code:"PAGE_SIZE_OUT_OF_BOUNDS"` (машинерия) |
| 14 | `search` длиннее предела | 400, `field:"search"`, `code:"LENGTH_OUT_OF_RANGE"` (схема) |
| 15 | список без `pageSize` | 400, `field:"pageSize"`, `code:"FIELD_REQUIRED"` (если принят порядок декораторов из Ф-2) |
| 16 | список с лишним параметром | 400, `field` — имя лишнего, `VALUE_NOT_ALLOWED` |
| 17 | `pageToken=not-a-token` | 400, `field:"pageToken"`, `code:"PAGE_TOKEN_INVALID"` |
| 18 | `POST /books` с `{}` | 400, `FIELD_REQUIRED`; затем `GET /books` — `totalSize` прежний (запись не создана, список не упал) |
| 19 | `POST /books` с `{title:1,author:2}` | 400, `WRONG_TYPE`; запись не создана |
| 20 | `POST /books` с лишним полем | 400, `VALUE_NOT_ALLOWED` |
| 21 | `POST /books`, `title` 201 символ (граница — по схеме) | 400, `field:"title"`, `code:"LENGTH_OUT_OF_RANGE"` (схема, край прошёл) |
| 22 | `POST /books` с битым JSON и тело `null` | 400, `content-type` problem+json, `errors` нет (перевод `HttpException`) |
| 23 | неизвестный маршрут `GET /nope` | 404, problem+json, `errors` нет |
| 24 | `POST /loans` | 201 |
| 25 | повторная выдача | **400**, `title:"Precondition failed"`, `type:"urn:nest-library:error/BOOK_ALREADY_LOANED"`, `errors` нет |
| 26 | выдача отсутствующей книги (nil-UUID) | 404, `errors` нет |
| 27 | `POST /loans`: `{}`, неверные типы, `bookId:"unknown"` | 400 (`FIELD_REQUIRED` / `WRONG_TYPE` / неверный uuid от схемы); затем корректная выдача **третьей** книги → 201 (значит плохой запрос ничего не создал) |
| 28 | форма тела ошибки | `Object.keys(body)` ⊆ {`type`,`status`,`title`,`detail`,`instance`,`errors`}; все пять первых есть |

Не наблюдается по HTTP: `INTERNAL`/`about:blank` (нечем вызвать) и `domain` (см. Open Question 1) — проверять структурно: `grep`, что в фильтре есть ветка `INTERNAL` с `about:blank`, и что тип `AppError.domain` обязателен (`readonly domain: string`) — компилятор не даст создать ошибку без него.

## Verification Commands — готовые проверки (протестированы на искусственном дереве; из них собирать `<automated>`)

Скрипты — файлы в черновой папке; в плане их надо вставить в `node -e` целиком (как в фазе 5) либо исполнитель кладёт временную копию вне репозитория. Все принимают корень проекта аргументом (по умолчанию `nest-library`). Проверено: на дереве-образце (16 файлов) `imports.cjs` → `direction holds across 16 files and 18 project imports`, на дереве с 9 заложенными нарушениями → `exit=1` с девятью сообщениями; `kinds.cjs` на манифесте → `catalogue holds: 67 files under src, 44 of them kind files`; `sweeps.cjs` на образце → `exit=0`, на дереве с нарушениями → `exit=1` с четырьмя сообщениями.

### `imports.cjs` — правило D-16 (шесть слоёв)
```js
const fs = require("fs"), p = require("path");
const root = process.argv[2] || "nest-library";
const files = [];
for (const r of ["src", "test"]) (function w(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = p.join(d, e.name);
    if (e.isDirectory()) { w(f); continue; }
    if (e.name.endsWith(".ts")) files.push(f);
  }
})(p.join(root, r));
const rel = (f) => p.relative(root, f).split(p.sep).join("/");
const lay = (f) => {
  const r = rel(f);
  if (/\.module\.ts$/.test(r)) return "module";
  if (r.startsWith("src/shared/kernel/")) return "kernel";
  if (r.startsWith("src/shared/infrastructure/")) return "shared-infra";
  if (r.startsWith("src/shared/")) return "shared-other";
  if (/^src\/modules\/[^/]+\/domain\//.test(r)) return "domain";
  if (/^src\/modules\/[^/]+\/application\//.test(r)) return "application";
  if (/^src\/modules\/[^/]+\/infrastructure\//.test(r)) return "infrastructure";
  if (r.startsWith("src/bootstrap/")) return "bootstrap";
  return "outside";
};
const FORBID_PKG = {
  domain: /^(?!zod$)/,
  kernel: /^(?!zod$)/,
  application: /^(express|@nestjs\/core|@nestjs\/platform-express|class-validator|class-transformer)$/,
};
const bad = []; let edges = 0;
for (const f of files) {
  const src = fs.readFileSync(f, "utf8"), lf = lay(f);
  for (const m of src.matchAll(/from "([^"]+)"/g)) {
    const s = m[1];
    if (!s.startsWith(".")) {
      const re = FORBID_PKG[lf];
      if (re && re.test(s)) bad.push(rel(f) + " (" + lf + ") imports the package " + s);
      continue;
    }
    edges++;
    const t = p.normalize(p.join(p.dirname(f), s));
    const lt = lay(t + ".ts");
    const ok = {
      domain: ["domain", "kernel"],
      application: ["domain", "application", "kernel"],
      infrastructure: ["domain", "application", "infrastructure", "kernel", "shared-infra"],
      kernel: ["kernel"],
      "shared-infra": ["kernel", "shared-infra"],
    }[lf];
    if (ok && !ok.includes(lt)) bad.push(rel(f) + " (" + lf + ") imports " + lt + ": " + rel(t));
    if (lf === "infrastructure" && /\.repository-(mutation|query)\.ts$/.test(f) && /\.repository-(mutation|query)$/.test(t)) bad.push(rel(f) + " imports the neighbouring adapter " + rel(t));
    if ((lt === "infrastructure" || lt === "shared-infra") && lf === "outside" && !/^src\/(app|main)\.ts$/.test(rel(f)) && !rel(f).startsWith("test/")) bad.push(rel(f) + " reaches into " + lt);
  }
}
if (bad.length) { console.error("the direction of imports does not hold:\n  " + bad.join("\n  ")); process.exit(1); }
console.log("direction holds across " + files.length + " files and " + edges + " project imports");
```

### `kinds.cjs` — каталог двадцати пяти видов и счёт файлов
```js
const fs = require("fs"), p = require("path");
const root = process.argv[2] || "nest-library";
const kinds = ["command","mutation","outcome","port-mutation","repository-mutation","criteria","query","view","port-query","repository-query","entity","record","mapper-persistence","constant-sort-keys","constant-sort-columns","constant-error-codes","dto-request","dto-response","mapper-request","mapper-response","controller","schema-config","module-config","constant-token","constant-tuning"];
const want = { command:2, mutation:2, outcome:2, "port-mutation":2, "repository-mutation":2, criteria:2, query:2, view:1, "port-query":1, "repository-query":1, entity:2, record:2, "mapper-persistence":2, "constant-sort-keys":1, "constant-sort-columns":1, "constant-error-codes":2, "dto-request":4, "dto-response":2, "mapper-request":2, "mapper-response":2, controller:2, "schema-config":1, "module-config":1, "constant-token":1, "constant-tuning":2 };
const seen = {}, other = [], all = [];
(function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = p.join(d, e.name); if (e.isDirectory()) { w(f); continue; } if (!e.name.endsWith(".ts")) continue; all.push(f); const m = /^[a-z0-9-]+\.([a-z-]+)\.ts$/.exec(e.name); if (m && kinds.includes(m[1])) { seen[m[1]] = (seen[m[1]] || 0) + 1; continue; } other.push(f); } })(p.join(root, "src"));
const bad = [];
if (kinds.length !== 25) bad.push("the catalogue lists " + kinds.length + " kinds, want 25");
for (const k of kinds) { const n = seen[k] || 0; if (n !== want[k]) bad.push(k + ": " + n + " files, want " + want[k]); }
const allowedModules = (f) => /\.module\.ts$/.test(f);
for (const f of other) { const r = p.relative(root, f).split(p.sep).join("/"); const base = p.basename(f); const okShared = /^src\/shared\/(kernel|infrastructure)\//.test(r) && /^[a-z0-9-]+\.ts$/.test(base); const okEntry = ["src/main.ts","src/app.ts"].includes(r); if (!(allowedModules(f) || okShared || okEntry)) bad.push("neither a kind of the catalogue nor an allowed shared/entry file: " + r); }
if (all.length !== 67) bad.push("TypeScript files under src: " + all.length + " want 67");
if (bad.length) { console.error("the catalogue of kinds does not hold:\n  " + bad.join("\n  ")); process.exit(1); }
console.log("catalogue holds: " + all.length + " files under src, " + (all.length - other.length) + " of them kind files");
```

### `sweeps.cjs` — `throw`, `new Map`, `unwrap`, импорт классов запроса, модули без хранилища
```js
const fs = require("fs"), p = require("path");
const root = process.argv[2] || "nest-library";
const files = [];
(function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = p.join(d, e.name); if (e.isDirectory()) { w(f); continue; } if (e.name.endsWith(".ts")) files.push(f); } })(p.join(root, "src"));
const R = (f) => fs.readFileSync(f, "utf8");
const rel = (f) => p.relative(root, f).split(p.sep).join("/");
const bad = [];
const thr = files.filter((f) => /\bthrow\b/.test(R(f))).map(rel);
if (thr.length !== 1 || thr[0] !== "src/shared/infrastructure/http/http-replier.ts") bad.push("throw is in " + thr.length + " files [" + thr.join(", ") + "], want exactly src/shared/infrastructure/http/http-replier.ts");
const maps = files.filter((f) => /new Map\b/.test(R(f))).map(rel);
if (maps.length !== 1 || maps[0] !== "src/shared/infrastructure/persistence/memory/memory-store.ts") bad.push("new Map is in " + maps.length + " files [" + maps.join(", ") + "], want exactly memory-store.ts");
for (const f of files.filter((f) => /unwrap\(/.test(R(f)))) bad.push("unwrap survives in " + rel(f));
for (const f of files.filter((f) => /\.controller\.ts$/.test(f))) if (/import type \{[^}]*DtoRequest/.test(R(f))) bad.push(rel(f) + ": a dto-request class is imported as a type - the pipe would not see its checks");
for (const f of files.filter((f) => /\.module\.ts$/.test(f) && !/memory-persistence\.module\.ts$/.test(f))) if (/useFactory|new Map|MEMORY_[A-Z_]*TABLE/.test(R(f))) bad.push(rel(f) + ": the module builds or names the storage");
if (bad.length) { console.error("sweep failed:\n  " + bad.join("\n  ")); process.exit(1); }
console.log("throw only in the replier, new Map only in memory-store, no unwrap, no type-only dto imports in controllers, modules build no storage");
```

Остальные проверки (однострочные):
- Сборка: `rm -rf nest-library/dist && npm --prefix nest-library run build > LOG 2>&1 && ! grep -q 'error TS' LOG && test -f nest-library/dist/src/main.js`.
- Прогон: `npm --prefix nest-library run smoke > LOG 2>&1 && test "$(grep -E '^SMOKE [0-9]+ .* OK$' LOG | wc -l)" -eq N && grep -q '^SMOKE PASSED N/N$' LOG && ! grep -q FAILED LOG`.
- Закрытые таблицы: `test "$(grep -c 'Record<AppErrorCode,' nest-library/src/shared/infrastructure/http/problem-details.ts)" -eq 2`.
- Глобальная настройка края: `grep -q 'forbidNonWhitelisted: true' nest-library/src/app.ts && grep -q 'whitelist: true' … && grep -q 'stopAtFirstError: true' … && grep -q 'transform: true' …`.
- Зависимости: `package.json` содержит `"class-validator": "0.15.1"` и `"class-transformer": "0.5.1"`, все остальные версии без `^`/`~` (правка [3]).
- Документы (критерий 9): `! grep -rn 'app-error\.filter' docs/architecture.md nest-library/README.md` **и** в `docs/wire-contract.md` вне раздела 13 и вне пояснения про переименование; счёт «двадцать пять видов» / «68 файлов» совпадает между README и `architecture.md`. Раздел 13 контракта **не переписывается** (D-17) — его «Где сейчас» остаётся историей.
- Негативные проверки (по желанию, во временной папке вне репозитория): удалить из копии `problem-details.ts` одну строку таблицы — `tsc` падает с `TS2741`; три файла `bad-*.ts` пайплайна — `TS2339` (повторяет прототип).

Правки, которые нужны в самих документах (для задания D-17), найдены поиском: `docs/wire-contract.md:7` ссылается на «раздел 12» вместо 13 и говорит «пока не соответствует»; `§3` пишет `urn:email-platform:error:<причина>`, а в боевом коде склейка через `/` (`problem-details.ts:98-99`) — выровнять с D-03 (`urn:nest-library:error/<причина>`); `§12` ещё говорит «`page.ts` поглощается `offset-page.ts`» (D-16 говорит обратное); `docs/architecture.md:12` («двадцать четыре вида… прогон 14/14… пока не соответствует») и §8 («проверок нет»); `nest-library/README.md` — шапка, «четырнадцать случаев», «Каталог двадцати четырёх видов», «Файлы вне каталога видов» (девять → иначе), счёт 54 файла.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| zod 3: `invalid_string` с `validation: "uuid"` | zod 4: `invalid_format` с `format: "uuid"` (`z.uuid()`) | zod 4 (в проекте `4.6.6`) | таблица замечаний «→ причина» пишется под zod 4 |
| RFC 7807 | **RFC 9457** (заменил 7807) | 2023 | `application/problem+json`, пять полей, расширения разрешены (§3.2) |
| `class-validator` ≤ 0.13: `forbidUnknownValues` по умолчанию `false` | 0.14+: по умолчанию `true`, но Nest ставит `false` сам (`validation.pipe.js:30`) | 0.14.0 | ничего делать не надо |

**Deprecated/outdated:** dist-tag `stable` у `class-validator` указывает на `0.11.1` — брать `latest` (`0.15.1`), версию закрепить точно.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `HttpException` со статусами кроме 400/404 (например, 413 от превышения размера тела) тоже приходят в `@Catch()` как `HttpException` и без записи в таблице становятся `INTERNAL` | Ф-5 | Низкий: в прогоне такого случая нет; худший вариант — 500 вместо 413 на огромное тело |
| A2 | Точный возраст пакетов `class-validator` (первая публикация) не проверялся | Package Legitimacy | Нулевой: вердикт `OK` выдан по скачиваниям и репозиторию |
| A3 | Раскладка по трём планам и оценка «≈ 58K токенов на запуск» взяты из памяти проекта (`project-gsd-execute-context-cost.md`), не пересчитаны | Раскладка по планам | Низкий: решение за планировщиком |

Остальные утверждения в документе проверены запуском или чтением файлов в этой сессии.

## Open Questions

1. **`domain` на проводе: D-03 против «Claude's Discretion».**
   - Что известно: D-03 фиксирует тело ошибки как «пять полей RFC 9457 плюс `errors[]`»; поле `domain` (D-02) есть только в модели `AppError`. В боевом `toProblemDetails` `domain` тоже не выводится. А в «набор случаев прогона» записано «`domain` и `reason` в ответе».
   - Что неясно: наблюдаемо ли `domain` в HTTP вообще.
   - Рекомендация: **не добавлять поля** (критерий 3 говорит ровно пять + `errors[]`; RFC 9457 §3.2 разрешает расширения, но это правка контракта, не фазы). `reason` видно в `type` (`urn:nest-library:error/<причина>`), `domain` проверять структурно (обязательное поле `AppError.domain`). Если человек хочет `domain` на проводе — отдельное решение с правкой D-03 и критерия 3.
2. **Сигнатура `checkSchema` (D-09).** Модель требует `domain` и верхнюю причину (в боевом — `GROUP_INVALID` в наборе модуля, `create-group.use-case.ts:70`). Предлагаю третий аргумент — константа модуля из `*.constant-error-codes.ts` (например `{ domain: "book", reason: BOOK_INVALID }`); вызов остаётся одной строкой.
3. **Первая запись или все по полям на краю.** Пайп отдаёт по записи на плохое поле. Для буквального «падаем на первом» (контракт §5) фабрика берёт первую запись. Рекомендую так: форма ответа та же (массив), поведение одно на обе ступени.
4. **Порядок декораторов относительно буквального D-10.** D-10 записывает `@Type(() => Number) @IsInt() @Min(0)`. Он даёт `VALUE_NOT_ALLOWED` для пропущенного/нечислового поля. Рекомендую `@Type @Min @IsInt @IsDefined` (и аналогично строки) — причины становятся `FIELD_REQUIRED`/`WRONG_TYPE`/`VALUE_NOT_ALLOWED` по смыслу; перечень ограничений D-10 тот же, меняется порядок записи и добавляется `@IsDefined()` для обязательных чисел и `pageToken`.
5. **Где реплаер подключается.** Боевой — `provideHttpReplier()` в каждом модуле маршрутов; D-15 говорит «в модуле — только импорт технологии и привязки». Рекомендую повторить боевой (`providers: [provideHttpReplier(), …]`): нулевой новый файл, это провайдер, не хранилище. Альтернатива — `@Global()`-модуль (ещё один `*.module.ts`, 68 файлов в `src/`).
6. **Файл `AppErrorException`.** В списке D-16 в `http/` его нет. Рекомендую отдельный `app-error-exception.ts` (его импортируют реплаер, фильтр и фабрика); внести в §12 контракта при задании D-17.
7. **Фильтр с пустой строкой.** `author=` / `search=` (пусто) проходят край и схему (`z.string().max(100).optional()`); адаптер при `""` отфильтрует по пустому автору (пусто) или найдёт всё (`includes("")`). Решения в CONTEXT нет; предлагаю принять как есть либо `.min(1)` в схеме — на усмотрение планировщика.
8. **Верхняя причина и домен краевых отказов** (нет модуля): в боевом `REQUEST_VALIDATION_FAILED` (`error.constants.ts:15-19`). Предлагаю общую причину `REQUEST_VALIDATION_FAILED` в `shared/kernel/error-reasons.ts` и константу домена приложения (`"nest-library"`) там же.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node | сборка, прогон | ✓ | v26.8.2 (проект: ≥ 22) | — |
| npm | установка двух зависимостей | ✓ | 11.19.1 (`npm install` на копии отработал, сеть есть) | — |
| TypeScript | строгий `tsc` | ✓ | 5.9.3 (`nest-library/node_modules/.bin/tsc`) | — |
| git | коммиты, `git mv` | ✓ | 2.55.0 | — |
| Сеть к npm-реестру | `npm install class-validator class-transformer` | ✓ | — | — |
| БД, внешние сервисы, платные API | — | не нужны | — | — |

**Missing dependencies with no fallback:** none. **Missing with fallback:** none. В worktree исполнителя `node_modules` нет (gitignored) — первым делом `npm --prefix nest-library ci`.

## Validation Architecture

> В `.planning/config.json` стоит `workflow.nyquist_validation: false` — раздел обычно пропускается; оставлен по прямому запросу оркестратора, потому что проверка этой фазы целиком держится на прогоне.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | нет и не планируется; проверка — `tsc` + HTTP-прогон `test/smoke.ts` + `node -e` по исходникам |
| Config file | `nest-library/tsconfig.json` (`include: ["src","test"]`) |
| Quick run command | `rm -rf nest-library/dist && npm --prefix nest-library run build` |
| Full suite command | `npm --prefix nest-library run build && npm --prefix nest-library run smoke` + три скрипта проверок выше |

### Phase Requirements → Test Map
| Критерий роадмапа | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| 1 | `throw` только в реплаере | структурная | `sweeps.cjs` | ❌ Wave 0 (вставляется в план) |
| 2 | девять кодов, `Record<AppErrorCode,…>`, наборы причин | компиляция + структурная | `tsc`; `grep -c 'Record<AppErrorCode,'` = 2; случаи 4, 5, 25 прогона | ❌ |
| 3 | `application/problem+json`, пять полей, `errors[]` по условию | HTTP | случаи 4, 5, 22, 23, 25, 28 | ❌ |
| 4 | пустое/неверное тело → 400, записи нет (CR-01) | HTTP | случаи 18–21, 27 | ❌ |
| 5 | смысл — шагом в сценарии, маппер не проверяет | структурная + HTTP | [9] (переписанный) + случай 14, 21 | ❌ |
| 6 | роли шагов `validate/step/map` | компиляция | три `bad-*.ts` во временной папке → `TS2339` | ❌ |
| 7 | форма запроса списка, токен, `skip`, пустой `nextPageToken` | HTTP | случаи 1, 9, 10, 11, 15, 16, 17 | ❌ |
| 8 | предел в машинерии; хранилище рождается в общей; `new Map` в одном файле | HTTP + структурная | случай 13; `sweeps.cjs` | ❌ |
| 9 | имена, 25 видов, документы не расходятся | структурная | `kinds.cjs`; `grep` по документам | ❌ |
| 10 | строгий `tsc` + прогон нулевым кодом | сборка | команды сборки и прогона | ✅ (команды есть) |

### Sampling Rate
- **Per task commit:** сборка (`rm -rf dist && npm run build`) — в плане 1 ещё и прогон 14/14.
- **Per wave merge:** сборка + прогон + три скрипта.
- **Phase gate:** всё зелёное до `/gsd-verify-work 6`.

### Wave 0 Gaps
- Скрипты `imports.cjs`, `kinds.cjs`, `sweeps.cjs` — вставляются в `<automated>` плана, в репозиторий отдельными файлами не добавляются.
- Framework install: не нужен.

## Security Domain

> `security_enforcement: true`, уровень ASVS 1 (`config.json`).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | нет | у проекта нет пользователей (README: «авторизация — не моделируется») |
| V3 Session Management | нет | — |
| V4 Access Control | нет | — |
| V5 Input Validation | **да** | `class-validator` на краю (`whitelist` + `forbidNonWhitelisted`), `zod` для смысла, предел страницы в машинерии |
| V6 Cryptography | нет | токен страницы не секрет и не подписан — принятое отклонение (D-13, отложено) |
| V7 Error Handling | **да** | единый фильтр; сбой — `500`, `about:blank`, общий `detail`, без `errors[]` и внутренностей |

### Known Threat Patterns for NestJS + class-validator

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Массовое присвоение (лишние поля) | Tampering | `whitelist` + `forbidNonWhitelisted` (лишнее — 400) |
| Загрязнение прототипа (`__proto__`, `constructor`) | Tampering | пайп удаляет такие ключи сам (`stripProtoKeys`, `validation.pipe.js:169-196`) |
| Исчерпание ресурса большой страницей | DoS | `pageSize` ограничен `min(предел чтения 50, потолок 100)`; `skip` не ограничен сверху (на памяти безвреден; на настоящей БД — вынести в предел при появлении адаптера) |
| Подделка токена страницы | Tampering | неподписанный `base64url` — осознанное отклонение D-13; последствие — подмена позиции в списке, права не затрагивает (авторизации нет) |
| Утечка внутренностей в ошибке | Information disclosure | ветка `INTERNAL`: `about:blank`, общий `detail`; сообщения `HttpException` отдаются только для 400/404 |
| Отражение пользовательского ввода в теле ошибки | Tampering/XSS | тип содержимого `application/problem+json`, не HTML; имена лишних ключей попадают в сообщение — безопасно как JSON |
| `instance` с query | Information disclosure | `request.path`, не `originalUrl` |

## Sources

### Primary (HIGH confidence — прочитано или запущено в этой сессии)
- `nest-library/src/**` (53 файла) и `nest-library/test/smoke.ts`, `package.json`, `tsconfig.json`, `README.md` — прочитаны целиком.
- `docs/wire-contract.md` (весь), `docs/architecture.md` (весь).
- `.planning/phases/06-…/06-CONTEXT.md` (целиком), `05-REVIEW.md` (CR-01, WR-02), `05-REVIEW-DISPOSITION.md`, `05-UAT.md`, `05-0N-PLAN/SUMMARY.md` (шапки и форма заданий), `prior-verify-commands.md`.
- `nest-library/node_modules/@nestjs/common/pipes/validation.pipe.js` (идентичен копии в scratchpad, `diff` пуст), `…/interfaces/external/validation-error.interface.d.ts`, `…/pipes/validation.pipe.d.ts`.
- Запущено: `scratchpad/exp` (`vp.js`, `order.js`, `dto-final.js`, `ct.js`, `ctl-run.js`, `singleton.js`, `types.js`), `scratchpad/kernel-proto` (модель, пайплайн, токен, машинерия, таблицы), `scratchpad/pipe` (четыре файла), `scratchpad/checks` (три скрипта), `scratchpad/baseline` (14/14), `node -e` над zod.
- Боевой проект (только форма): `packages/kernel/src/{app-errors,pipeline,field-reasons,error-reasons,to-field-violations}.ts`; `packages/foundation/src/external/errors/{http-replier,problem-details,grpc-to-http.filter,validation-exception.factory,app-error.exception,error.constants}.ts`; `…/pagination/{offset-page,page-token-strategy,pagination.constants,page-query,page-request.vo,cursor-codec}.ts`; `…/persistence/{scoped-read,read-spec,persistence.module,persistence.providers,persistence.constants}.ts`; `apps/audience/…/persistence/{persistence.module,group/group.module}.ts`; `apps/gateway/…/runner-groups.controller-rest.ts`, `…/tasks/dto/list-tasks.dto-request.ts`, `…/macros/dto/search-macros.dto-request.ts`; `packages/foundation/src/bootstrap/http-server.ts:54-62`; `apps/audience/src/application/errors/audience.constant-error-codes.ts`, `…/use-cases/create-group.use-case.ts`.
- `gsd-tools query package-legitimacy check` (npm) для двух пакетов; `npm view`, `npm audit`, `npm ls`.

### Secondary (MEDIUM)
- RFC 9457 (rfc-editor.org): §3.2 расширения, §3.1.5 `instance`, §3.1.1/§4.2.1 `about:blank`, медиатип `application/problem+json` — через `WebFetch`.
- `github.com/typestack/class-validator/…/CHANGELOG.md` — 0.15.1: ломающее только `@IsIBAN`; 0.14.3/0.15.1 — исправления уязвимостей зависимостей.

### Tertiary (LOW)
- Нет.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — версии и совместимость проверены запуском на проектных версиях.
- Architecture: HIGH — все решения заблокированы человеком; сверены с боевой формой и прототипами.
- Pitfalls: HIGH — каждый подтверждён запуском (кроме A1).

**Research date:** 2026-10-12
**Valid until:** 2026-11-11 (30 дней; версии зависимостей закреплены точно, Nest 11.2.7 и zod 4.6.6 зафиксированы в lock)
<!-- gsd:state-version=149:1 -->
