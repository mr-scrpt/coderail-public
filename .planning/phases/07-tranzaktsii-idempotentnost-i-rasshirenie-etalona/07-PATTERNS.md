# Phase 7: Транзакции, идемпотентность и расширение эталона - Pattern Map

**Mapped:** 2026-10-19
**Files analyzed:** ~85 (≈3 новых общих, ≈24 новых в `loan`, ≈20 новых в `book`, ≈35 меняемых, плюс документы)
**Analogs found:** все, кроме двух машинных файлов (`transaction.ts`, `memory-transaction.ts`) — для них образец в RESEARCH.md Pattern 2

Все пути ниже относительно `nest-library/` и все tracked (`git ls-files src test`). Правило вида: новые файлы модуля `book` — зеркало файлов `loan` с заменой предмета (скил symmetry: «копируем и переименовываем»).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `src/shared/kernel/pipeline.ts` (CHANGED) | utility (kernel) | transform chain | сам файл, строки 1-54 + RESEARCH Pattern 1 | exact |
| `src/shared/kernel/transaction.ts` (NEW) | port + token (kernel) | request-response | `src/modules/loan/application/ports/loan.repository.ts` (интерфейс + `Symbol`) | role-match |
| `src/shared/infrastructure/persistence/memory/memory-store.ts` (CHANGED) | technology | CRUD | сам файл 1-18 + `memory-read.ts` (ошибки-значения) | exact |
| `src/shared/infrastructure/persistence/memory/memory-transaction.ts` (NEW) | technology adapter | transaction | нет; RESEARCH Pattern 2 | none |
| `src/shared/infrastructure/persistence/memory/memory-persistence.module.ts` (CHANGED) | config/module | DI | сам файл 1-8 | exact |
| `src/modules/loan/domain/loan.entity.ts` (CHANGED), `loan-event.entity.ts` (NEW), `book-event.entity.ts` (NEW) | model | — | `src/modules/loan/domain/loan.entity.ts` 1-10 | exact |
| `src/modules/loan/application/constants/loan.constant-tuning.ts` (NEW) | config | — | `src/bootstrap/config/server.constant-tuning.ts` 1-4 | exact |
| `*.constant-error-codes.ts` (CHANGED, оба модуля) | config | — | `src/modules/loan/application/constants/loan.constant-error-codes.ts` 1-12 | exact |
| `loan-event.constant-sort-keys.ts`, `book-event.constant-sort-keys.ts` (NEW) | config | — | `loan.constant-sort-keys.ts` 1-5 | exact |
| `loan.repository.ts`, `book.repository.ts` (CHANGED), `loan-event.repository.ts`, `book-event.repository.ts` (NEW) | port (write) | CRUD | `loan.repository.ts` 1-7 | exact |
| `loan.queries.ts`, `loan-book.queries.ts`, `book.api.ts` (CHANGED), `loan-event.queries.ts`, `book-event.queries.ts` (NEW) | port (read) | request-response | `loan.queries.ts` 1-13 | exact |
| `create-loan.*`, `create-book.*` (CHANGED) | command handler | request-response + transaction | `create-loan.command-handler.ts` 1-88 | exact |
| `return-loan.*`, `renew-loan.*`, `withdraw-book.*` `{command,command-handler,context}.ts` (NEW ×9) | command handler | request-response + transaction | `create-loan.command-handler.ts` + `.command.ts` + `.context.ts` | exact |
| `loan.outcome.ts`, `book.outcome.ts` (CHANGED) | model (outcome) | — | `loan.outcome.ts` 1-6 | exact |
| `get-*`, `list-*` query handlers (CHANGED: `step` → `load`) | query handler | request-response | `list-loans.query-handler.ts` 1-48 | exact |
| `list-loan-events.*`, `list-book-events.*` `{query,query-handler,context}.ts` (NEW ×6) | query handler | request-response (page) | `list-loans.query.ts`, `.query-handler.ts`, `.context.ts` | exact |
| `loan-event.view.ts`, `book-event.view.ts` (NEW); `loan.view.ts`, `book.view.ts` (CHANGED) | model (view) | — | `loan.view.ts` 1-6 | exact |
| `*.constant-routes.ts` (CHANGED, оба) | config | — | `loan.constant-routes.ts` 1-4 | exact |
| `loan.controller.ts`, `book.controller.ts` (CHANGED) | controller | request-response | `loan.controller.ts` 1-38 | exact |
| `create-*.dto-request.ts` (CHANGED: + `id`), `return-loan`, `renew-loan`, `withdraw-book`, `list-*-events` `.dto-request.ts` (NEW), `*-event.dto-response.ts` (NEW), `*.dto-response.ts` (CHANGED) | dto | request-response | `create-loan.dto-request.ts`, `get-loan.dto-request.ts`, `list-loans.dto-request.ts`, `loan.dto-response.ts` | exact |
| `loan.mapper-request.ts`, `loan.mapper-response.ts` (+ book) (CHANGED) | mapper | transform | сами файлы | exact |
| `memory-loan.record.ts`, `memory-book.record.ts` (CHANGED), `memory-*-event.record.ts` (NEW) | record (declarations) | — | `memory-loan.record.ts` 1-8 + CONTEXT D-10 | exact (форма) |
| `memory-loan.mapper-persistence.ts` (CHANGED: + `toLoan`), `memory-*-event.mapper-persistence.ts` (NEW) | mapper | transform | `memory-loan.mapper-persistence.ts` 1-12 | exact |
| `memory-loan.repository.ts`, `memory-book.repository.ts` (CHANGED), `memory-*-event.repository.ts` (NEW) | adapter (write) | CRUD | `memory-loan.repository.ts` 1-23 | exact |
| `memory-loan.queries.ts`, `memory-book.queries.ts` (CHANGED), `memory-*-event.queries.ts` (NEW) | adapter (read) | request-response (page) | `memory-loan.queries.ts` 1-50 | exact |
| `memory-*-event.constant-sort-columns.ts` (NEW) | config | — | `memory-loan.constant-sort-columns.ts` 1-7 | exact |
| `loan.module.ts`, `book.module.ts` (CHANGED) | module | DI | сами файлы | exact |
| `src/app.module.ts` (CHANGED если меняется фабрика) | module | DI | сам файл 10-22 | exact |
| `test/smoke.ts` (CHANGED) | test | HTTP | сам файл (`checkProblem` 234, `failingBookQueries` 239, `TOTAL_CASES` 11) | exact |
| `test/<машинерия>.ts` (NEW) + скрипт в `package.json` | test | unit | `test/check-imports.ts` (отдельный скрипт `node dist/test/...`) | role-match |
| `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md` (CHANGED) | docs | — | сами документы | — |

## Pattern Assignments

### `src/shared/kernel/pipeline.ts` (CHANGED)

Текущая форма (строки 1-54): неэкспортируемые классы состояний, каждый держит `fn: (input: In) => AppResult<Cur>` и сцепляет `previous` → `fn`:
```ts
class PipelineSteps<In, Cur> {
  constructor(private readonly fn: (input: In) => AppResult<Cur>) {}

  step<Next>(fn: (ctx: Cur) => AppResult<Next>): PipelineSteps<In, Next> {
    const previous = this.fn;
    return new PipelineSteps<In, Next>(async (input) => {
      const result = await previous(input);
      return result.ok ? fn(result.value) : result;
    });
  }
```
Сохранить: `export class Pipeline { static start<In>() }` (3-7), неэкспорт классов, приём сцепки `previous`. Новое: секции `accept/inspect/transact/after` колбэками над построителями, у каждого класса приватный член `kind` (иначе структурная типизация разрешит пустую секцию) — RESEARCH Pattern 1. `transact(transaction, build)` зовёт `transaction.run(() => block(ctx))`. `normalize`+`validate` переезжают из 9-26 внутрь `accept` без изменения логики (`checked.ok ? { ok: true, value: normalized } : checked`).

### `src/shared/kernel/transaction.ts` (NEW)

**Analog:** `src/modules/loan/application/ports/loan.repository.ts` 1-7 — интерфейс + токен-символ одним файлом:
```ts
export interface LoanRepository {
  add(loan: Loan): Promise<Loan>;
}

export const LOAN_REPOSITORY = Symbol("LoanRepository");
```
Импорт типа — как `pipeline.ts:1`: `import type { AppResult } from "./app-result";`. Тело — RESEARCH Pattern 2 (`run<T>(work: () => AppResult<T>): AppResult<T>`, `TRANSACTION = Symbol("Transaction")`).

### `src/shared/infrastructure/persistence/memory/memory-store.ts` (CHANGED)

Сейчас (1-18):
```ts
export const MEMORY_STORE = Symbol("MemoryStore");

@Injectable()
export class MemoryStore {
  private readonly tables = new Map<string, Map<string, unknown>>();

  table<R>(name: string): Map<string, R> {
    const existing = this.tables.get(name);
    if (existing !== undefined) {
      return existing as Map<string, R>;
    }
```
Сохранить токен и единственный `new Map()` хранилища. `table(name, constraints)` → `MemoryTable<R>` (`get`, `values`, `insert → Result`, `update(id, patch, guard) → Result`), `snapshot()/restore()` на месте — RESEARCH Pattern 3 (три правила: restore на тех же `Map`; `update` создаёт новый объект; оба адаптера таблицы берут одни объявления из `*.record.ts`).
Ошибки-значения — по образцу `memory-read.ts` 1-3, 12-18, 39:
```ts
import { AppErrors } from "../../../kernel/app-error";
import { err, ok } from "../../../kernel/app-result";
import type { Err, Result } from "../../../kernel/app-result";
...
  return err(AppErrors.validationFailed(message, { ... }));
...
  return ok({ ... });
```
Без `throw`, без `catch`.

### `src/shared/infrastructure/persistence/memory/memory-transaction.ts` (NEW)

Аналога нет; код — RESEARCH Pattern 2 (`AsyncLocalStorage`, очередь `tail`, `try/finally` без `catch`). Внедрение хранилища — как адаптеры: `constructor(@Inject(MEMORY_STORE) private readonly memoryStore: MemoryStore)` (ср. `memory-loan.repository.ts:14`), импорты `MEMORY_STORE` значением и `MemoryStore` типом раздельно (там же, строки 2-3).

### `src/shared/infrastructure/persistence/memory/memory-persistence.module.ts` (CHANGED)

Сейчас (1-8):
```ts
@Module({
  providers: [{ provide: MEMORY_STORE, useClass: MemoryStore }],
  exports: [MEMORY_STORE],
})
export class MemoryPersistenceModule {}
```
Добавить `{ provide: TRANSACTION, useClass: MemoryTransaction }` и `TRANSACTION` в `exports`. Модуль статический — экземпляр один на приложение.

### Сущности: `loan.entity.ts` (CHANGED), `loan-event.entity.ts`, `book-event.entity.ts` (NEW)

**Analog:** `src/modules/loan/domain/loan.entity.ts` 1-10:
```ts
import { z } from "zod";

export const LoanSchema = z.object({
  id: z.uuid(),
  bookId: z.uuid(),
  memberId: z.string().min(1).max(100),
  issuedAt: z.iso.datetime(),
});

export type Loan = z.infer<typeof LoanSchema>;
```
Добавить `status: z.enum(["ACTIVE", "RETURNED"])`, `dueAt: z.iso.datetime({ precision: 3 })` (Pitfall 4). Журнал: `{ id: z.uuid(), loanId: z.uuid(), kind: z.enum(["ISSUED","RETURNED","RENEWED"]), occurredAt: z.iso.datetime() }`. Книга — `status: z.enum(["AVAILABLE","WITHDRAWN"])`. Нормализатор `loan.normalizer.ts` 1-7 уже имеет `id: normalizeUuid`; в `book.normalizer.ts` добавить `id: normalizeUuid` той же формой.

### `src/modules/loan/application/constants/loan.constant-tuning.ts` (NEW)

**Analog:** `src/bootstrap/config/server.constant-tuning.ts` 1-4:
```ts
export const SERVER = {
  host: "127.0.0.1",
  shutdownTimeoutMs: 5000,
} as const;
```
Форма: `export const LOAN_PERIOD = { ... } as const;` (единица в имени поля, как `shutdownTimeoutMs`).

### `*.constant-error-codes.ts` (CHANGED)

**Analog:** `loan.constant-error-codes.ts` 5-10 — добавлять ключи в тот же объект `as const`, значение = ключ:
```ts
export const LOAN_ERROR_REASONS = {
  LOAN_INVALID: "LOAN_INVALID",
  LOAN_NOT_FOUND: "LOAN_NOT_FOUND",
  BOOK_NOT_FOUND: "BOOK_NOT_FOUND",
  BOOK_ALREADY_LOANED: "BOOK_ALREADY_LOANED",
} as const;
```
+ `LOAN_ALREADY_EXISTS`, `LOAN_ALREADY_RETURNED`, `LOAN_DUE_DATE_MISMATCH`, `BOOK_WITHDRAWN`; в `book` — `BOOK_ALREADY_EXISTS`, `BOOK_ALREADY_WITHDRAWN`.

### Ключи сортировки журналов (NEW)

**Analog:** `loan.constant-sort-keys.ts` 1-5:
```ts
export const LOAN_SORT_KEYS = ["issuedAt", "memberId"] as const satisfies readonly (keyof LoanView)[];
export type LoanSortKey = (typeof LOAN_SORT_KEYS)[number];
```
Колонки — `memory-loan.constant-sort-columns.ts` 4-7 (`as const satisfies Record<LoanSortKey, keyof MemoryLoanRecord>`).

### Порты записи (CHANGED/NEW)

**Analog:** `loan.repository.ts` 1-7 (выше). Новая сигнатура: `add(loan: Loan): Promise<Result<Loan>>` (`import type { Result } from "../../../../shared/kernel/app-result";` — как `loan.queries.ts:1`), переходы `markReturned(id)`, `renew(id, currentDueAt, dueAt)`, у книги `markWithdrawn(id)`; журналы — только `add`. RESEARCH Pattern 4.

### Порты чтения (CHANGED/NEW)

**Analog:** `loan.queries.ts` 1-13:
```ts
export interface LoanQueries {
  getLoan(query: GetLoanQuery): Promise<LoanView | undefined>;
  listLoans(query: ListLoansQuery): Promise<Result<Page<LoanView>>>;
  existsByBookId(bookId: string): Promise<boolean>;
}

export const LOAN_QUERIES = Symbol("LoanQueries");
```
Журналы: `listLoanEvents(query: ListLoanEventsQuery): Promise<Result<Page<LoanEventView>>>` той же формой. Добавить `existsById` (Pitfall 1). `BookApi` (`book/api/book.api.ts` 1-5) и `LoanBookQueries` (`loan-book.queries.ts` 1-5) меняются одинаково — порт потребителя повторяет сигнатуру `BookApi`, иначе ломается фабрика `app.module.ts:17` (`(bookApi: BookApi): LoanBookQueries => bookApi`) и `book.module.ts:23`. Имена — Open Questions 2/3 в RESEARCH.

### Сценарии команд: `create-loan` (CHANGED), `return-loan`, `renew-loan`, `withdraw-book` (NEW)

**Analog:** `create-loan.command-handler.ts`.

Imports (1-19) — порядок: nest → kernel (`AppErrors`, `AppResult` типом, `err, ok`, `Pipeline`, `checkSchema`) → domain нормализатор → команда/контекст/outcome → порты (тип + токен раздельно) → константы. `randomUUID` (строка 1) остаётся только для `id` записи журнала.

DI (21-27):
```ts
@Injectable()
export class CreateLoanCommandHandler {
  constructor(
    @Inject(LOAN_BOOK_QUERIES) private readonly loanBookQueries: LoanBookQueries,
    @Inject(LOAN_QUERIES) private readonly loanQueries: LoanQueries,
    @Inject(LOAN_REPOSITORY) private readonly loanRepository: LoanRepository,
  ) {}
```
+ `@Inject(TRANSACTION) private readonly transaction: Transaction`, + порт записи журнала.

Цепочка (29-38) переводится в секции D-01: `step(ensureBook…)` → `inspect(p => p.ensure(...))`, `step(addLoan)` → `transact(this.transaction, p => p.write(addLoan).write(addEvent))`.

Метод-проверка (51-61) — образец для всех `ensure`:
```ts
  private async ensureBookExists(ctx: CreateLoanContext): AppResult<CreateLoanContext> {
    const exists = await this.loanBookQueries.existsById(ctx.command.bookId);
    return exists
      ? ok(ctx)
      : err(
          AppErrors.notFound(`book ${ctx.command.bookId} not found`, {
            reason: LOAN_ERROR_REASONS.BOOK_NOT_FOUND,
            domain: LOAN_ERROR_DOMAIN,
          }),
        );
  }
```
(с новым `ensure` тип станет `AppResult<void>` — возвращать `ok(undefined)`.)
Метод-запись (75-83) — сейчас без `Result`; новый вид разворачивает `Result` как `list-loans.query-handler.ts:40-43`:
```ts
    const result = await this.loanQueries.listLoans(ctx.query);
    return result.ok ? ok({ ...ctx, page: result.value }) : result;
```
Команда (`create-loan.command.ts` 1-6): `LoanSchema.pick({ id: true, bookId: true, memberId: true })`; продление — `.pick({ id: true }).extend({ currentDueAt: LoanSchema.shape.dueAt })` (RESEARCH «Команда продления»). Контекст (`create-loan.context.ts` 1-5): цепочка типов `XContext` → `AddedXContext = XContext & { loan: Loan }` — так же для возврата/продления/списания (+ `& { event: LoanEvent }`). Одно «сейчас» на сценарий (Pitfall 11). Порядок `ensure` создания: нет такой выдачи → книга есть → доступна → свободна.

`create-book.command-handler.ts` 20-27: сейчас без `inspect`; станет `accept → transact(write addBook, write addEvent) → map → run`.

### Сценарии чтения (CHANGED) и `list-*-events` (NEW)

**Analog:** `list-loans.query-handler.ts` 16-48 (DI одного порта, `normalizeQuery`, `listLoans` с разворотом `Result`, `toPage` возвращает `ctx.page`), `list-loans.query.ts` 1-15:
```ts
export const ListLoansQuerySchema = z.object({
  bookId: FILTER_TEXT,
  memberId: FILTER_TEXT,
  sort: z.object({ key: z.enum(LOAN_SORT_KEYS), direction: z.enum(SORT_DIRECTIONS) }),
  page: z.object({ pageSize: z.number().int(), pageToken: z.string(), skip: z.number().int() }),
});
```
Для журнала: `loanId: LoanSchema.shape.id` (из пути, обязательный) вместо фильтров, `sort` и `page` той же формы. Контекст — `list-loans.context.ts` 1-6 (`ListedXContext = XContext & { page: Page<XView> }`). `step` → `inspect(p => p.load(...))`.

### Маршруты: `*.constant-routes.ts` (CHANGED)

**Analog:** `loan.constant-routes.ts` 1-4 → добавить `events: ":id/events"`, `return: ":id\\:return"`, `renew: ":id\\:renew"`; у книг `events`, `withdraw: ":id\\:withdraw"`.

### Контроллеры (CHANGED)

**Analog:** `loan.controller.ts` 15-38. Один метод — одна строка: `this.httpReplier.reply(await handler.execute(mapperRequest.toX(dto)), mapperResponse.toY)`:
```ts
  @Get(LOAN_ROUTES.item)
  async get(@Param() dto: GetLoanDtoRequest): Promise<LoanDtoResponse> {
    return this.httpReplier.reply(await this.getLoanQueryHandler.execute(loanMapperRequest.toGetLoanQuery(dto)), loanMapperResponse.toLoanResponse);
  }
```
Действия: `@Post(LOAN_ROUTES.return) @HttpCode(HttpStatus.OK)`, `@Param()` + `@Body()` с классом тела (пустой класс у `:return`/`:withdraw` — Pitfall 5). Журнал: `@Get(LOAN_ROUTES.events)` с `@Param()` + `@Query()`. Обработчики — в конструктор как 19-21.

### DTO (CHANGED/NEW)

- `create-*.dto-request.ts`: поле `id` с `@IsString() @IsNotEmpty()` — копия `get-loan.dto-request.ts` 3-6; поле первым (Pitfall 6).
- Путь действия: копия `GetLoanDtoRequest` (одно поле `id`).
- Тело продления: `currentDueAt` той же парой декораторов.
- Запрос журнала: копия `list-loans.dto-request.ts` 9-34 (`pageSize/pageToken/skip/sortKey/sortDir`, `@Transform(toCanonicalInteger)`), без фильтров.
- Ответы: `loan.dto-response.ts` 1-12 (`XDtoResponse` + `XPageDtoResponse { items, nextPageToken, totalSize }`).

### Мапперы HTTP (CHANGED)

**Analog:** `loan.mapper-request.ts` 8-23 (объект-литерал `xMapperRequest` с методами `toXCommand/toXQuery`, явное перекладывание полей) и `loan.mapper-response.ts` 6-20 (`toXResponse`, `toXPageResponse` с `items.map`). Новые методы — по той же форме, поля перечисляются явно.

### Записи `*.record.ts` (CHANGED/NEW)

**Analog:** `memory-loan.record.ts` 1-8:
```ts
export const MEMORY_LOAN_TABLE = "loans";

export interface MemoryLoanRecord {
  id: string;
  bookId: string;
  memberId: string;
  issuedAt: string;
}
```
+ `status`, `dueAt`; + `MEMORY_LOAN_CONSTRAINTS` (`loans_pkey`, `loans_one_active_per_book`) и `MEMORY_LOAN_GUARDS` (`active`, `activeWithDueAt(currentDueAt)` → `AppErrors.aborted`) по образцу CONTEXT D-10. Журналы: `MEMORY_LOAN_EVENT_TABLE = "loan_events"`, ограничение `loan_events_pkey`. Книга: `books_pkey`, guard `available`.

### Мапперы записи (CHANGED/NEW)

**Analog:** `memory-loan.mapper-persistence.ts` 5-12 — объект с методами `toMemoryLoanRecord(entity)`, `toLoanView(record)`, поля явно. Добавить `toLoan(record): Loan` (адаптер теперь возвращает сущность из `update`). Журналы: `toMemoryLoanEventRecord`, `toLoanEventView`.

### Адаптеры записи (CHANGED/NEW)

**Analog:** `memory-loan.repository.ts` 10-23:
```ts
@Injectable()
export class MemoryLoanRepository implements LoanRepository {
  private readonly table: Map<string, MemoryLoanRecord>;

  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {
    this.table = memoryStore.table<MemoryLoanRecord>(MEMORY_LOAN_TABLE);
  }

  async add(loan: Loan): Promise<Loan> {
    const record = memoryLoanMapperPersistence.toMemoryLoanRecord(loan);
    this.table.set(record.id, record);
    return loan;
  }
}
```
Тип поля → `MemoryTable<MemoryLoanRecord>`, `table(MEMORY_LOAN_TABLE, MEMORY_LOAN_CONSTRAINTS)`; `add` → `this.table.insert(record)` и `inserted.ok ? ok(loan) : inserted`; переходы — RESEARCH Pattern 4 (`this.table.update(id, { status: "RETURNED" }, MEMORY_LOAN_GUARDS.active)`). Без `if` по ограничениям.

### Адаптеры чтения (CHANGED/NEW)

**Analog:** `memory-loan.queries.ts` 16-50: та же таблица (с теми же объявлениями), фильтр → сортировка через `MEMORY_*_SORT_COLUMNS` и `localeCompare` → `readOffsetPage(sorted, query.page, mapper.toView)` (29-45). `existsByBookId` (47-49) учитывает `status === "ACTIVE"`; `existsById` — `this.table.get(id) !== undefined`.

### Модули (CHANGED)

**Analog:** `loan.module.ts` 14-31 и `book.module.ts` 16-30: привязки `{ provide: TOKEN, useClass: MemoryX }`, затем обработчики списком. Добавить порты журналов и новые обработчики в тот же порядок (порты → команды → чтения). `TRANSACTION` приходит из импортированного `MemoryPersistenceModule` — в модулях предмета привязки нет.

### `test/smoke.ts` (CHANGED)

`TOTAL_CASES` (11), `checkProblem(name, reply, { status, title, reason, instance })` (234), `failingBookQueries: BookQueries` (239-243) — реализует весь порт, новые методы порта добавить туда же `() => Promise.reject(new Error(STORAGE_FAILURE))`. Новые случаи — в конец `libraryCases` (Pitfall 12); `id: randomUUID()` во всех `POST`.

### `test/<машинерия>.ts` (NEW)

**Analog:** `test/check-imports.ts` и скрипт `"check:imports": "node dist/test/check-imports.js"` (`package.json:6`) — отдельный исполняемый файл, печатает `... PASSED` / ненулевой код; подключить таким же скриптом.

## Shared Patterns

### Ошибка — значение
**Source:** `src/shared/kernel/app-error.ts:36,38` (`AppErrors.alreadyExists`, `AppErrors.aborted` уже есть), `memory-read.ts` 11-18. **Apply to:** все адаптеры, `MemoryStore`, сценарии. `throw` только в реплаере; `catch` нет (оговорка `page-token.ts:12-14` — Pitfall 8, решается в документах).

### Порт + токен
**Source:** `loan.repository.ts:7`, `loan.queries.ts:13`. **Apply to:** `transaction.ts`, порты журналов. `export const X = Symbol("X")` в том же файле; потребитель `@Inject(X) private readonly x: X` с `import type` для интерфейса.

### Импорты
Относительные пути, без алиасов; тип и значение одного модуля — двумя строками (`import { X }` + `import type { Y }`), например `memory-loan.queries.ts:4-5`. Без комментариев в исходниках.

### Симметрия book ↔ loan
Каждый новый файл `book` — копия соответствующего файла `loan` с заменой предмета; расхождения только по D-20 (у книги нет `activeWithDueAt` и `inspect` в создании — записать причину).

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `src/shared/infrastructure/persistence/memory/memory-transaction.ts` | technology adapter | transaction | транзакций в проекте нет; брать RESEARCH Pattern 2 |
| секции внутри `pipeline.ts` | kernel | chain | форма построителей-секций новая; брать RESEARCH Pattern 1 (сохранив приём сцепки строк 31-37) |

## Metadata

**Analog search scope:** `nest-library/src/**`, `nest-library/test/**`, `nest-library/package.json`
**Files scanned:** ~40
**Pattern extraction date:** 2026-10-19
