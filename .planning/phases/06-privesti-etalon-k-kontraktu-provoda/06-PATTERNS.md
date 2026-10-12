# Фаза 6: Привести эталон к контракту провода - Карта образцов

**Составлена:** 2026-10-12
**Файлов в манифесте:** 67 в `nest-library/src/` (+ `test/smoke.ts`, `package.json`, три документа)
**Образцы найдены:** внутренние (отслеживаются git, проверено `git ls-files`) для переделываемых файлов; ВНЕШНИЕ (боевой проект, только форма) для нового общего слоя.

Обозначения. `src/` = `nest-library/src/`. ВНЕШНИЙ образец = боевой клон `$EPS` =
`/tmp/claude-1000/-home-mr-Hellkitchen-selfspace-coderail/393c055f-dbf3-4d93-ab41-1bf639a2d766/scratchpad/eps/email-platform-services/`.
Прототип пайплайна (ВНЕШНИЙ, черновик сессии): `…/scratchpad/pipe/pipeline.ts`. Канон и спеки боевого не копировать, цитаты короткие.
Номера строк внутренних файлов указаны по состоянию на начало фазы 6 (до правок).

## Классификация файлов

| Файл (новый/изменяемый) | Роль | Поток данных | Ближайший образец | Качество |
|---|---|---|---|---|
| `src/shared/kernel/app-result.ts` (git mv + правка) | utility | transform | сам файл `src/shared/app-result.ts` | точный |
| `src/shared/kernel/app-error.ts`, `error-reasons.ts`, `field-reasons.ts`, `sort-direction.ts` | model/constant | - | ВНЕШ `packages/kernel/src/{app-errors,error-reasons,field-reasons}.ts`; `pagination/sort.ts:4-6` | внешний |
| `src/shared/kernel/pipeline.ts` (git mv + переписать) | utility | transform | `src/shared/pipeline.ts` + ВНЕШ прототип `pipe/pipeline.ts` | точный |
| `src/shared/kernel/schema-check.ts` | utility | transform | прототип `scratchpad/kernel-proto/src` (ВНЕШ) | внешний |
| `src/shared/kernel/page.ts` (git mv + правка) | model | - | сам файл | точный |
| `src/shared/infrastructure/http/http-replier.ts`, `app-error-exception.ts` | provider | request-response | ВНЕШ `errors/{http-replier,app-error.exception}.ts` | внешний |
| `…/http/problem-details.ts` | utility | transform | ВНЕШ `errors/problem-details.ts:38-60,95-132` | внешний |
| `…/http/app-error-filter.ts` (git mv + правка) | middleware | request-response | `src/shared/app-error.filter.ts` | точный |
| `…/http/validation-exception-factory.ts` | utility | request-response | ВНЕШ `errors/validation-exception.factory.ts`, `error.constants.ts` | внешний |
| `…/pagination/page-token.ts`, `pagination-bounds.ts` | utility | transform | ВНЕШ `pagination/page-token-strategy.ts:8-43`, `pagination.constants.ts` | внешний |
| `…/persistence/memory/memory-store.ts`, `memory-persistence.module.ts` | provider/config | CRUD | ВНЕШ `apps/audience/…/persistence/persistence.module.ts`; текущий `book.module.ts:15` (`new Map`) | внешний |
| `…/persistence/memory/memory-read.ts` | utility | batch/transform | срез/подсчёт из `memory-book.repository-query.ts:39-44` + ВНЕШ `scoped-read.ts` `validatePage` | частичный |
| `modules/*/application/*.constant-error-codes.ts` (2 новых) | constant | - | ВНЕШ `audience.constant-error-codes.ts`; вид `*.constant-sort-keys.ts` | частичный |
| `modules/*/domain/*.entity.ts` | model | - | сами файлы (интерфейс -> схема) | роль |
| `modules/*/application/*.command.ts`, `*.criteria.ts` | model | - | сами файлы | роль |
| `modules/*/application/*.mutation.ts`, `*.query.ts` | service | request-response | `create-loan.mutation.ts` | точный |
| `book.port-query.ts` | port | CRUD | сам файл | точный |
| `modules/*/infrastructure/http/*.dto-request.ts` | dto | request-response | ВНЕШ `tasks/dto/list-tasks.dto-request.ts` | внешний |
| `modules/*/infrastructure/http/*.controller.ts` | controller | request-response | `book.controller.ts` + ВНЕШ `runner-groups.controller-rest.ts:30-49` | точный+внешний |
| `*.mapper-request.ts`, `*.mapper-response.ts`, `*.dto-response.ts` | mapper | transform | `book.mapper-response.ts` | точный |
| `*.record.ts` (+ имя таблицы), `memory-*.repository-*.ts` | repository | CRUD | `memory-book.repository-{mutation,query}.ts`, `memory-book.record.ts` | точный |
| `modules/*/*.module.ts` | config | - | `book.module.ts`, `loan.module.ts` + ВНЕШ `group.module.ts:9-17` | точный |
| `src/app.ts` | config | request-response | сам файл + ВНЕШ `http-server.ts:54-62` | точный |
| `test/smoke.ts` | test | request-response | сам файл (`check`, `TOTAL_CASES`) | точный |
| удаляются: `memory-book-table.constant-token.ts`, `memory-loan-table.constant-token.ts` | - | - | - | - |

## Назначения образцов

### `src/shared/kernel/pipeline.ts` (utility, transform)

**Образец:** `src/shared/pipeline.ts` (21 строка, сохраняется `step` и `run`) и ВНЕШНИЙ прототип.

Текущий `step` (строки 10-16), его тело остаётся прежним:
```typescript
step<Next>(fn: (ctx: Cur) => AppResult<Next>): Pipeline<In, Next> {
  const previous = this.fn;
  return new Pipeline<In, Next>(async (input) => {
    const result = await previous(input);
    return result.ok ? fn(result.value) : result;
  });
}
```
Деление на три класса по прототипу (D-05): `PipelineStart<In>` (только `validate`) -> `Pipeline<In, Cur>` (`step`, `map`) -> `PipelineEnd<In, Out>` (только `run`):
```typescript
validate(fn: (ctx: In) => Result<void>): Pipeline<In, In> {
  return new Pipeline<In, In>(async (input) => {
    const checked = fn(input);
    return checked.ok ? { ok: true, value: input } : checked;
  });
}
map<Out>(fn: (ctx: Cur) => Out): PipelineEnd<In, Out> { /* previous -> ok(fn(value)) */ }
```
Комментарии из прототипа не переносить (в `src/` комментариев нет, D-10 фазы 4). `Pipeline.start` из текущего файла (строка 6) переезжает в `PipelineStart.start<In>()`.

### `src/shared/kernel/app-result.ts` (utility)

**Образец:** `src/shared/app-result.ts`. Оставить `Ok`, `Err`, `Result`, `AppResult`, `ok` (строки 6-22). `Err.error` теперь типа новой `AppError` из `app-error.ts`; `err(error: AppError)` принимает готовую модель. **Удалить** строки 28-43 (`AppErrorException`, `unwrap`, `raise`): исключение уезжает в `infrastructure/http/app-error-exception.ts`.

### `src/shared/kernel/app-error.ts`, `error-reasons.ts`, `field-reasons.ts` (model, ВНЕШНИЙ образец)

Форма: девять кодов (D-03) в `as const`, `AppError = { code, message, reason, domain, fieldViolations? }`, `AppFieldViolation = { field, reason, message }`. Образец наборов причин боевого: `UPPER_SNAKE` в `as const` + тип `(typeof X)[keyof typeof X]` (см. `error.constants.ts` боевого, `EdgeErrorReason`). Таблицы кодов не здесь, а в `problem-details.ts`.

### `src/shared/kernel/schema-check.ts` (utility, transform)

Прототип: `$SCRATCH/kernel-proto/src` (ВНЕШНИЙ). Опорные факты из RESEARCH Ф-3: uuid в zod 4 = `issue.code === "invalid_format" && issue.format === "uuid"`; `too_small`/`too_big` -> `LENGTH_OUT_OF_RANGE`; `invalid_type` -> `WRONG_TYPE`; поле = `issue.path.map(String).join(".")` с запасным значением при пустом пути; берётся `error.issues[0]`. Сценарий пишет одну строку: `.validate((ctx) => checkSchema(CreateLoanCommandSchema, ctx.command))`. Ядро импортирует только `zod` (`kernel` не зависит от Nest).

### `src/shared/infrastructure/http/http-replier.ts` и `app-error-exception.ts` (provider, ВНЕШНИЙ)

ВНЕШ `packages/foundation/src/external/errors/http-replier.ts:6-20` (адаптировать под `Result` проекта: `result.ok ? project(result.value) : raise`):
```typescript
export interface HttpReplier { reply<T, R>(outcome: Result<T, AppError>, project: (value: T) => R): R; }
export const createHttpReplier = (): HttpReplier => ({ reply: (outcome, project) =>
  outcome.match(project, (err) => { throw new AppErrorException(err); }) });
export const provideHttpReplier = (): Provider => ({ provide: HTTP_REPLIER, useValue: createHttpReplier() });
```
Единственное слово `throw` в `src/`. `app-error-exception.ts` — класс с `readonly appError`, как ВНЕШ `app-error.exception.ts`; текущий проект хранит поле как `error` (`app-result.ts:29`) — выбрать одно имя и использовать в фильтре. Токен `HTTP_REPLIER` как `Symbol(...)` по образцу `BOOK_PORT_QUERY = Symbol("BookPortQuery")` (`book.port-query.ts:11`); в вид `*.constant-token` он не попадает (общие файлы без вида).

### `src/shared/infrastructure/http/app-error-filter.ts` (middleware, request-response)

**Образец:** `src/shared/app-error.filter.ts` (строки 5-17). Тело меняется: `@Catch()` без аргумента (ловить `AppErrorException`, `HttpException`, прочее), таблица `STATUS_BY_KIND` без типа заменяется таблицами `Record<AppErrorCode, …>` из `problem-details.ts`, ответ — `response.status(n).header("Content-Type", "application/problem+json").json(body)`.
```typescript
@Catch(AppErrorException)
export class AppErrorFilter implements ExceptionFilter {
  catch(exception: AppErrorException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    response.status(...).json(...);
```
`git mv` отдельным коммитом (урок фазы 5), правка потом. Битый JSON даёт `BadRequestException` до пайпа (RESEARCH Ф-2.6) — фильтр обязан перевести `HttpException` в `AppError` (образец ВНЕШ `grpc-to-http.filter.ts:99-123`, либо минимально `INTERNAL` с `about:blank`).

### `src/shared/infrastructure/http/problem-details.ts` (utility, ВНЕШНИЙ)

ВНЕШ `errors/problem-details.ts:95-132`. Берём форму `toProblemDetails(e, { instance })`:
```typescript
const typeUri = (baseUri, reason) => reason ? `${baseUri}/${reason}` : FALLBACK.TYPE_SLUG;
const buildErrors = (e) => violations.length > 0
  ? violations.map((v) => ({ field: v.field, code: v.reason, message: v.message })) : undefined;
```
У нас: `type = urn:nest-library:error/<reason>`, `INTERNAL` -> `about:blank` + общий `detail` без `errors[]` (D-03). Таблицы `HTTP_BY_CODE: Record<AppErrorCode, number>` и `TITLE_BY_CODE: Record<AppErrorCode, string>` — значения в D-03. Поля тела: `type, status, title, detail, instance` (+ `errors[]`). `domain` в этом теле не выводится (открытый вопрос 1 в RESEARCH: «domain и reason в ответе» в прогоне vs D-03) — планировщик решает с человеком, не угадывать.

### `src/shared/infrastructure/http/validation-exception-factory.ts` (utility, ВНЕШНИЙ)

ВНЕШ `errors/validation-exception.factory.ts:7-27` и `CONSTRAINT_CODE` (`error.constants.ts:43-56`):
```typescript
export const CONSTRAINT_CODE: Readonly<Record<string, string>> = {
  isNotEmpty: FIELD_REQUIRED, isDefined: FIELD_REQUIRED,
  isString: WRONG_TYPE, isInt: WRONG_TYPE, isBoolean: WRONG_TYPE,
  min: VALUE_NOT_ALLOWED, isIn: VALUE_NOT_ALLOWED, whitelistValidation: VALUE_NOT_ALLOWED };
export const validationExceptionFactory = (errors: ValidationError[]): AppErrorException => ...
```
Фабрика **возвращает** исключение (`validation.pipe.js:78` бросает сам пайп). Отличие от боевого: `stopAtFirstError` работает на поле, не на объект (RESEARCH Ф-2.2), поэтому брать `errors[0]` и первый ключ `constraints`. Не-Error объект из фабрики даёт 500.

### `src/shared/infrastructure/pagination/page-token.ts`, `pagination-bounds.ts` (utility, ВНЕШНИЙ)

ВНЕШ `page-token-strategy.ts:24-43` (кодирование `{ v: 1, offset }` в `base64url`, `JSON.parse` в `try`). Меняем: бросок `GrpcInvalidArgumentException` заменить на возврат `Result` с причиной `PAGE_TOKEN_INVALID`, поле `pageToken`; проверка `Number.isSafeInteger(offset) && offset >= 0 && v === 1` (не `isInteger`, RESEARCH Ф-4). Пустая строка = смещение 0. Следующая закладка: `nextOffset < total ? encode(nextOffset) : ""` (пустая строка, а не `null`, D-12). `pagination-bounds.ts`: общий потолок 100 в общем файле, предел чтения (50) параметром.

### `src/shared/infrastructure/persistence/memory/memory-store.ts` и `memory-persistence.module.ts` (provider, CRUD)

ВНЕШ `apps/audience/src/infrastructure/outbound/persistence/persistence.module.ts` (9 строк: `@Module({ imports: [...], exports: [PersistenceModule] })`). Что заменяется — текущий `book.module.ts:15`:
```typescript
{ provide: MEMORY_BOOK_TABLE, useFactory: () => new Map() },
```
Новое: `MemoryStore` с методом `table<R>(name: string): Map<string, R>` (единственный `new Map` в проекте); модуль с `providers: [{ provide: MEMORY_STORE, useClass/useFactory }]` и `exports: [MEMORY_STORE]`. Один экземпляр на приложение: модуль Nest — одиночка, оба модуля предмета импортируют его и получают один `MemoryStore`.

### `src/shared/infrastructure/persistence/memory/memory-read.ts` (utility, batch)

Корень — текущая срезка в `memory-book.repository-query.ts:39-44`:
```typescript
const total = sorted.length;
const items = sorted.slice(criteria.page.offset, criteria.page.offset + criteria.page.size).map(...);
return { items, total };
```
Выносится в `readOffsetPage(sorted, page, bounds): Result<Page<T>>`: проверить `pageSize` в `1..min(предел, потолок)` (`PAGE_SIZE_OUT_OF_BOUNDS`, поле `pageSize`), разобрать закладку, `offset = закладка + skip`, срез, `nextPageToken`, `totalSize`. `skip` за концом -> пустой `items` и пустой `nextPageToken`, не ошибка. Маппинг записи в `BookView` остаётся в адаптере (передавать как параметр или маппить после).

### `modules/book/domain/book.entity.ts`, `create-book.command.ts`, `list-books.criteria.ts`, `get-book.criteria.ts` (model)

Было (`book.entity.ts:1-5`): `export interface Book { id; title; author }`. Стало: `BookSchema` (zod: `id: z.uuid()`, `title`/`author` — строка в границах) и `export type Book = z.infer<typeof BookSchema>`. Команда: `CreateBookCommandSchema = BookSchema.pick({ title: true, author: true })` + тип; критерий получения: `BookSchema.pick({ id: true })`. Критерий списка (сегодня интерфейс с `sort`, `page: { offset, size }`, строки 3-8 `list-books.criteria.ts`) -> схема: `author`/`search` необязательны (длина из `list-books.constant-tuning.ts`), `sort` через `z.enum(BOOK_SORT_KEYS)` + `SORT_DIRECTIONS`, `page: { pageSize, pageToken, skip }`. Импорт ключей сортировки уже есть: `import type { BookSortKey } from "./book-sort-key.constant-sort-keys"` (`list-books.criteria.ts:1`), для `z.enum` понадобится значение, не тип (RESEARCH Ф-3: `as const satisfies readonly (keyof BookView)[]`).

### `modules/loan/application/create-loan.mutation.ts` (service, request-response) — главный образец сценария

Это сам образец для всех сценариев (D-06). Сохранить: шапка контекстов-пересечений (строки 15-17), приватные шаги `takeBook`, `ensureBookFree`, `addLoan`, `toOutcome`, импорты `node:crypto`, `@nestjs/common`. Меняется только `execute` (строки 26-33) и ошибки:
```typescript
async execute(command: CreateLoanCommand): AppResult<CreatedLoanOutcome> {
  return Pipeline.start<CreateLoanCtx>()
    .validate((ctx) => checkSchema(CreateLoanCommandSchema, ctx.command))
    .step((ctx) => this.takeBook(ctx))
    .step((ctx) => this.ensureBookFree(ctx))
    .step((ctx) => this.addLoan(ctx))
    .map((ctx) => this.toOutcome(ctx))
    .run({ command });
}
```
`toOutcome` становится синхронной функцией, возвращающей `CreatedLoanOutcome`, не `AppResult` (`map` отказать не может). Ошибки: `err("not-found", …)` (строка 37) -> модель с `NOT_FOUND`, причина из набора `loan`/`book`, `domain` из константы; `err("conflict", …)` (строка 42) -> `FAILED_PRECONDITION`, причина `BOOK_ALREADY_LOANED` (D-01). Импорты `../../../shared/app-result` и `../../../shared/pipeline` -> `shared/kernel/…` (application может импортировать только kernel).

**Остальные сценарии:** `get-book.query.ts` (строки 13-16: `view ? ok(view) : err("not-found", …)`) -> `validate(критерий) -> step(getBook) -> map`; `list-books.query.ts` -> `validate -> step(порт, возвращающий Result) -> map`; `create-book.mutation.ts` -> `validate -> step(add) -> map(toOutcome)`. Форма та же, что у `CreateLoanMutation`.

### `modules/book/application/book.port-query.ts` (port)

Сегодня (строки 6-9): `getBook(...): Promise<BookView | undefined>; listBooks(...): Promise<Page<BookView>>`. Меняется только `listBooks`: `Promise<Result<Page<BookView>>>` (D-14); импорт `Page` и `Result` из `shared/kernel`. Токен `BOOK_PORT_QUERY = Symbol(...)` остаётся.

### `modules/*/infrastructure/http/*.dto-request.ts` (dto, ВНЕШНИЙ)

ВНЕШ `…/tasks/dto/list-tasks.dto-request.ts` (21 строка, целиком):
```typescript
export class ListSendTasksQuery {
  @Type(() => Number) @IsInt() @Min(0) pageSize!: number;
  @IsString() pageToken!: string;
  @IsString() @IsNotEmpty() sortKey!: string;
  @IsIn(SORT_DIRECTIONS) sortDir!: SortDirection;
}
```
Порядок декораторов важен (RESEARCH Ф-2, выводы 1): они исполняются снизу вверх. Для чисел писать `@Type @Min(0) @IsInt @IsDefined` (даёт `FIELD_REQUIRED` для пропущенного, `WRONG_TYPE` для нечислового); для строк `@IsString @IsNotEmpty` (наличие нижним); для набора `@IsIn(НАБОР) @IsString @IsNotEmpty`; `pageToken`: `@IsString @IsDefined` (пустая строка проходит); фильтры `author`/`search`: `@IsOptional @IsString`. Текущие формы — интерфейсы (`list-books.dto-request.ts:1-8`, `create-book.dto-request.ts:1-4`) с полями `sort`, `direction`, `offset`, `size`; новые поля по D-11: `pageSize, pageToken, skip, sortKey, sortDir, author?, search?`. Классы ставят `!:` у полей (tsconfig `useDefineForClassFields: false`).

### `modules/*/infrastructure/http/*.controller.ts` (controller, request-response)

**Образец:** `book.controller.ts:13-39` (структура, три маршрута, имена мапперов) + ВНЕШ `runner-groups.controller-rest.ts:30-49` (реплаер):
```typescript
constructor(
  @Inject(RUNNER_GROUP_PORT) private readonly …,
  @Inject(HTTP_REPLIER) private readonly replier: HttpReplier,
) {}
@Post()
async create(@Body() dto: CreateRunnerGroupRequest) {
  return this.replier.reply(await this.port.create(Mapper.toX(dto)), (value) => value);
```
Тело маршрута — одна строка: `return this.replier.reply(await this.createBook.execute(bookMapperRequest.toCreateBookCommand(dto)), bookMapperResponse.toCreatedBookResponse)`. Убрать `import { unwrap }` (строка 2). **Ловушка (RESEARCH Pitfall 1):** строки 7-9 `import type { CreateBookDtoRequest … }` заменить на обычный `import`, иначе `emitDecoratorMetadata` не видит класс, и `{}` проходит край молча (CR-01 остаётся открытым при чистой сборке). То же для `loan.controller.ts:5`.

### `book.mapper-request.ts` / `book.mapper-response.ts` (mapper)

Запрос: `toListBooksCriteria` (сегодня ~60 строк с `if`/`err`, возвращает `Result`) сводится к перекладыванию плоского dto в форму схемы, без проверок, без `Result`. Ответ — образец `book.mapper-response.ts:13-18` (`toBookPageResponse`): `total: page.total` -> `nextPageToken: page.nextPageToken, totalSize: page.totalSize`. Контроллер передаёт `bookMapperResponse.toBookPageResponse` как `project`; методы объекта, использующие `this`, не использовать (в литерале `this` нет, поэтому передача ссылки безопасна).

### `memory-book.repository-mutation.ts`, `memory-book.repository-query.ts` (repository, CRUD)

Образец — текущие файлы. Конструктор (мутация, строки 8-10; чтение, строки 12-14):
```typescript
@Injectable()
export class MemoryBookRepositoryMutation implements BookPortMutation {
  constructor(@Inject(MEMORY_BOOK_TABLE) private readonly table: MemoryBookTable) {}
```
Новое: `constructor(@Inject(MEMORY_STORE) store: MemoryStore) { this.table = store.table<MemoryBookRecord>(MEMORY_BOOK_TABLE); }`, где `MEMORY_BOOK_TABLE` теперь строка-имя в `memory-book.record.ts` (рядом с `MemoryBookRecord`, строки 1-5). `getBook(criteria)` читает по `criteria.id` (имя поля — на исполнение). В `listBooks` условия фильтра остаются (строки 24-33: `criteria.author !== undefined`, `criteria.search !== undefined` — единственное место проверки «есть фильтр»), сортировка остаётся (строки 35-37), срез и подсчёт (39-44) -> `return readOffsetPage(sorted, criteria.page, BOUNDS)` и маппинг в `BookView`. Импорты `../../../../shared/page` -> `shared/kernel/page` и `shared/infrastructure/…`.

### `book.module.ts`, `loan.module.ts` (config)

**Образец:** `book.module.ts:12-24` и `loan.module.ts:9-18`. Убрать строку `{ provide: MEMORY_BOOK_TABLE, useFactory: () => new Map() }` и `MEMORY_LOAN_TABLE`; добавить `imports: [MemoryPersistenceModule]` (у `loan` рядом с `BookModule`, строка 10); `providers` оставить: привязки портов `{ provide: …, useClass: … }`, сценарии. `exports: [BOOK_PORT_MUTATION]` у `book` остаётся. ВНЕШ `group.module.ts:9-17` — та же форма. Провайдер `HTTP_REPLIER` — в `AppModule` или общем http-модуле (на исполнение); контроллеры обоих модулей его инжектят.

### `src/app.ts` (config)

Сегодня (строки 7-11):
```typescript
const app = await NestFactory.create(AppModule);
app.useGlobalFilters(new AppErrorFilter());
return app;
```
Добавить `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, stopAtFirstError: true, transform: true, exceptionFactory: validationExceptionFactory }))` (ВНЕШ `http-server.ts:54-62`, форма). Не включать `enableImplicitConversion` (RESEARCH Ф-2.4: `"false"` -> `true`). Импорт фильтра -> `./shared/infrastructure/http/app-error-filter`.

### `test/smoke.ts` (test, request-response)

**Образец:** сам файл. Каркас сохранить: `TOTAL_CASES` (строка 6), `check(n, name, ok, detail)` (строки 11-15), запуск `createApp` + `app.listen` + `fetch(baseUrl…)` (строки 40-44), типизированные тела (`BookPageBody.total` -> `totalSize`, `ErrorBody` -> проблемное тело с `type`, `status`, `title`, `detail`, `instance`, `errors?`). Типовой случай:
```typescript
const missingResponse = await fetch(`${baseUrl}/books/unknown`);
check(4, "GET /books/unknown 404", missingResponse.status === 404 && missingBody.error?.kind === "not-found", `expected=… got=…`);
```
Переписать: `unknown` -> 400 с `errors[{ field: "id" }]`, 404 только по nil-UUID `00000000-0000-0000-0000-000000000000` (RESEARCH Ф-3) без `errors[]`; повторная выдача 409 -> 400 `FAILED_PRECONDITION`; все адреса списка получают обязательные `pageSize, pageToken, skip, sortKey, sortDir`; проверять `content-type` содержит `application/problem+json`. Новые случаи — список в CONTEXT «Набор случаев прогона». `TOTAL_CASES` обновить и сохранить сверку `performed !== TOTAL_CASES` (строки 227-236).

## Общие паттерны

### Результат как значение, ошибки не бросаются
**Источник:** `src/shared/app-result.ts:6-26` (`Ok`, `Err`, `Result`, `AppResult`, `ok`). **Применять:** все сценарии, адаптеры, помощники, возвращающие отказ. `throw` — только в `http-replier.ts`.

### Внедрение по токену порта
**Источник:** `create-loan.mutation.ts:21-24`:
```typescript
constructor(
  @Inject(BOOK_PORT_MUTATION) private readonly books: BookPortMutation,
  @Inject(LOAN_PORT_MUTATION) private readonly loans: LoanPortMutation,
) {}
```
**Применять:** все сценарии (порты), контроллеры (`HTTP_REPLIER`), адаптеры (`MEMORY_STORE`).

### Контексты шагов как пересечения
**Источник:** `create-loan.mutation.ts:15-17`. **Применять:** все сценарии; в шапке файла только эти типы.

### Правило импортов (D-16, механическая проверка)
`modules/*/application` -> только `shared/kernel`; `modules/*/infrastructure` -> `shared/kernel` и `shared/infrastructure`; `shared/infrastructure` -> `shared/kernel`; `shared/kernel` — ничего из проекта. Сегодняшний пример нарушения после переезда: `book.controller.ts:2` (`../../../../shared/app-result`) -> `shared/kernel/app-result`.

### Без комментариев в исходниках, точные версии
Нет `//` и `/*` в `src/` (проверка регулярным выражением, фаза 4 D-10). Зависимости `class-validator@0.15.1` и `class-transformer@0.5.1` — точно, без `^` (RESEARCH, раздел Installation).

### Переносы
Файлы `shared/*.ts` переезжают через `git mv` отдельным коммитом (`app-result`, `pipeline`, `page` -> `kernel/`; `app-error.filter.ts` -> `infrastructure/http/app-error-filter.ts`), правки содержимого — следующим коммитом.

## Образцов нет

| Файл | Роль | Поток | Причина |
|---|---|---|---|
| `schema-check.ts` | utility | transform | в `nest-library/` zod используется только для env (`bootstrap/config/env.schema-config.ts`); форма «замечание -> причина» берётся из RESEARCH Ф-3 и прототипа |
| `memory-read.ts` (проверка границ, закладка) | utility | batch | в проекте логика страницы сейчас только в `mapper-request` и адаптере; образец ВНЕШ `scoped-read.ts` (`validatePage`) |
| `validation-exception-factory.ts`, `problem-details.ts`, `http-replier.ts` | см. выше | - | в `nest-library/` их аналогов нет; ВНЕШНИЕ образцы |

## Метаданные

**Область поиска:** `nest-library/src/**` (53 файла, все прочитаны выборочно по ролям), `nest-library/test/smoke.ts`, боевой клон `$EPS` (errors, pagination, persistence, один контроллер, один класс запроса), прототип пайплайна.
**Проверка отслеживаемости:** все внутренние образцы выведены из `git ls-files` (`nest-library/src/**`, `test/smoke.ts`); зеркал `.gsd/capabilities` нет.
**Дата извлечения:** 2026-10-12
