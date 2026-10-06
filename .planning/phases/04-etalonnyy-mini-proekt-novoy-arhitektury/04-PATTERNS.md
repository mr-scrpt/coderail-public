# Phase 4: Эталонный мини-проект новой архитектуры - Pattern Map

**Mapped:** 2026-10-06
**Files analyzed:** ~25 (nest-library/)
**Analogs found:** все — только по форме (один источник анализа: `spike/files/*`)

## Важная оговорка

В репозитории нет кода на новых конвенциях (D-03, D-11…D-17 ещё не существуют нигде). Единственные TypeScript-аналоги — `spike/files/*.{controller,service,repository,entity,dto}.ts` и `spike/run.ts`. Они написаны по **старым** правилам (`prepareResult`, брошенные `NotFoundError`/`ConflictError`, DTO как классы с class-validator), которые CONTEXT.md явно отменяет.

Поэтому каждый аналог ниже используется **только для формы**: декораторы NestJS, имя файла `<имя>.<вид>.ts`, `private readonly items = new Map<string, X>()`, отсутствие комментариев, английские идентификаторы, структура класса/конструктора. Содержимое методов, типы возврата, обработка ошибок и состав шапки файла — **не копируются**, они берутся только из `04-CONTEXT.md` (D-11…D-17).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog (форма) | Match Quality |
|---|---|---|---|---|
| `src/book/book.entity.ts`, `src/loan/loan.entity.ts` | model | — | `spike/files/book.entity.ts` | форма-только |
| `src/book/{method}.repo-result.ts` ×2, `src/loan/{method}.repo-result.ts` ×2 | model (type alias) | — | нет аналога | нет — строить по D-12 |
| `src/book/book.repository.ts`, `src/loan/loan.repository.ts` | repository | CRUD | `spike/files/book.repository.ts` | форма-только |
| `src/book/create-book.service.ts`, `src/book/get-book.service.ts`, `src/loan/create-loan.service.ts` | service | request-response (Pipeline) | `spike/files/book.service.ts`, `spike/files/loan.service.ts` | форма-только, **логика НЕ копируется** |
| `src/book/create-book.mapper.ts`, `src/book/get-book.mapper.ts`, `src/loan/create-loan.mapper.ts` | utility (mapper) | transform | нет прямого аналога (в спайке маппинг делает `prepareResult`/класс DTO) | частично — только идея «request → command» |
| `src/book/book.controller.ts`, `src/loan/loan.controller.ts` | controller | request-response | `spike/files/book.controller.ts` | форма-только, **тело метода другое** |
| `src/shared/app-result.ts` | utility | — | нет аналога (`spike/shared/prepare-result.ts`, `spike/shared/errors.ts` — старые, другая механика) | нет — строить по D-17 |
| `src/shared/pipeline.ts` | utility | — | нет аналога | нет — строить по D-17 |
| `src/shared/app-error.filter.ts` | middleware (NestJS filter) | event-driven | нет аналога (`@Catch` не встречается в репозитории) | нет — строить по D-17, образец структуры Nest-декоратора — `spike/files/book.controller.ts` (как выглядит класс с одним декоратором NestJS) |
| `src/book/book.module.ts`, `src/loan/loan.module.ts`, `src/app.module.ts` | config (NestJS module) | — | нет аналога в spike | нет — стандартный NestJS boilerplate, свобода исполнителя (D-09) |
| `src/main.ts`, `src/app.ts` | config/bootstrap | — | нет аналога | нет — стандартный NestJS bootstrap |
| `test/smoke.ts` | test | request-response (HTTP smoke) | нет аналога (`spike/run.ts` — непригоден по сути, но используется как образец имя-по-суффиксу схемы и структуры CLI-скрипта на верхнем уровне) | нет — строить по D-18 |
| `package.json`, `tsconfig.json`, `README.md` | config/docs | — | `spike/package.json` (образец: `private`, точные версии без `^`) | частично |

## Pattern Assignments

### `src/book/book.entity.ts`, `src/loan/loan.entity.ts` (model)

**Аналог (форма):** `spike/files/book.entity.ts`
```ts
export interface Book {
  id: string;
  title: string;
  pageCount: number;
}
```
Из аналога берём только форму: один `export interface`, без импортов, без методов. Поля — свои, по D-11:
```ts
export interface Book { id: string; title: string; author: string }
export interface Loan { id: string; bookId: string; memberId: string; issuedAt: string }
```

---

### `src/book/*.repo-result.ts`, `src/loan/*.repo-result.ts` (model, type alias)

**Аналог:** нет — строить по D-12. Форма дана человеком дословно в CONTEXT.md:
```ts
// find-book-by-id.repo-result.ts
import type { Book } from './book.entity';
export type FindBookByIdResult = Book | undefined;
```
Единственный импорт — `import type` сущности. Никакого аналога в спайке для этого вида файла не существует (в спайке возвращаемый тип репозитория пишется прямо в сигнатуре метода, не выносится в отдельный файл) — не пытаться искать аналог, брать форму целиком из D-12.

---

### `src/book/book.repository.ts`, `src/loan/loan.repository.ts` (repository, CRUD)

**Аналог (форма класса и хранилища):** `spike/files/book.repository.ts`
```ts
@Injectable()
export class BookRepository {
  private readonly items = new Map<string, Book>();

  async findById(id: string): Promise<Book | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Book): Promise<Book> {
    this.items.set(entity.id, entity);
    return entity;
  }
}
```
Из аналога копируем: `@Injectable()`, `private readonly items = new Map<string, X>()`, тело метода (`this.items.get/set`). **Не копируем**: возвращаемый тип — в аналоге `Promise<Book | undefined>`, а по D-13 должен быть `Promise<FindBookByIdResult>` (тип из отдельного repo-result-файла, с импортом `import type`). Никакой бизнес-логики, никаких `throw` — это уже совпадает с аналогом (в репозитории спайка тоже нет `throw`).

---

### `src/book/create-book.service.ts`, `src/book/get-book.service.ts`, `src/loan/create-loan.service.ts` (service)

**Аналог (форма класса, DI, разбиение на методы):** `spike/files/book.service.ts`, `spike/files/loan.service.ts`
```ts
@Injectable()
export class BookService {
  constructor(private readonly bookRepository: BookRepository) {}

  async findById(id: string): Promise<Book> {
    const book = await this.bookRepository.findById(id);
    if (!book) throw new NotFoundError('book');
    return book;
  }
}
```
Из аналога берём только: `@Injectable()`, конструктор с репозиториями через `private readonly`, несколько методов в одном классе (в `LoanService` виден composable-паттерн нескольких шагов — `findById` → `extend`, концептуально похоже на цепочку шагов D-14).

**Это НЕ копируется и прямо противоречит CONTEXT.md:** `if (!book) throw new NotFoundError(...)` — сервисы фазы 4 не бросают исключений и не содержат `try/catch`/`if` (D-03, D-14). Вместо этого — ровно один публичный метод `execute`, тело которого `Pipeline.start<Ctx>().step(...).step(...).run({ cmd })`, шаги — приватные методы, возвращающие `ok(...)`/`err(...)`. Пример дан дословно в D-03:
```ts
async execute(cmd: CreateLoanCommand): AppResult<CreatedLoanDto> {
  return Pipeline.start<CreateLoanCtx>()
    .step((ctx) => this.resolveBook(ctx))
    .step((ctx) => this.insertLoan(ctx))
    .run({ cmd });
}
```
Шапка файла — по D-14: экспортируемые `{Action}{Entity}Command`, DTO результата, неэкспортируемые `{Action}{Entity}Ctx` (и его расширения `extends`).

---

### `src/book/*.mapper.ts`, `src/loan/create-loan.mapper.ts` (mapper)

**Аналог:** нет прямого — в спайке запрос/ответ не разделены на отдельный маппер-файл (контроллер вызывает сервис напрямую с DTO-классом). Форма целиком из D-15:
```ts
export interface GetBookRequest { id: string }
export function toGetBookCommand(req: GetBookRequest): GetBookCommand { ... }
```
Единственный импорт — `import type` команды из файла сервиса. Без класса, без констант.

---

### `src/book/book.controller.ts`, `src/loan/loan.controller.ts` (controller)

**Аналог (декораторы, форма класса):** `spike/files/book.controller.ts`
```ts
@Controller("books")
export class BookController {
  constructor(private readonly bookService: BookService) {}

  async findOne(id: string) {
    return prepareResult(await this.bookService.findById(id));
  }
}
```
Из аналога берём: `@Controller(...)`, конструктор с сервисами через `private readonly`, по одному публичному методу на маршрут. Декораторы маршрутов (`@Post()`, `@Get(':id')`, `@Body()`, `@Param()`) не встречаются буквально в этом файле — взять как общий паттерн NestJS (D-07), не из файла аналога.

**Это НЕ копируется:** `prepareResult(...)` — обёртка из старой механики, упраздняется. Вместо неё — ровно два выражения на метод (D-16):
```ts
@Post()
async create(@Body() req: CreateBookRequest): Promise<CreateBookResponse> {
  const result = await this.createBook.execute(toCreateBookCommand(req));
  return this.toCreateBookResponse(unwrap(result));
}
```
Шапка — экспортируемые `{Action}{Entity}Response`, плюс приватный маппер `to{Action}{Entity}Response` на каждый публичный метод.

---

### `src/shared/app-result.ts`, `src/shared/pipeline.ts` (shared, без вида)

**Аналог:** нет. В спайке есть `spike/shared/prepare-result.ts` и `spike/shared/errors.ts` (не прочитаны отдельно — по словам из `book.controller.ts`/`book.service.ts` видно, что механика другая: `prepareResult()` оборачивает успешный результат на границе контроллера, `NotFoundError`/`ConflictError` — бросаемые исключения). Эта механика **заменяется** Result-обёрткой D-17, которая не бросает исключения внутри сервиса, а возвращает `Result<T>` как значение. Строить файлы целиком по тексту D-17 (`AppError`, `Ok<T>`, `Err`, `Result<T>`, `AppResult<T>`, `ok()`, `err()`, `AppErrorException`, `unwrap()`; `Pipeline<In, Cur>` с `start`/`step`/`run`) — там дана полная сигнатура каждой функции и класса.

---

### `src/shared/app-error.filter.ts` (middleware/filter)

**Аналог:** нет. `@Catch(...)` не встречается ни в одном файле репозитория. Строить по D-17: `@Catch(AppErrorException)`, `not-found → 404`, `conflict → 409`, тело `{ error: { kind, message } }`. Форма декоратора NestJS (один декоратор над классом, `export class`) можно сверить по аналогии с `@Controller`/`@Injectable` в `spike/files/book.controller.ts`/`book.repository.ts`, но саму логику фильтра аналог не показывает.

---

### `test/smoke.ts` (test)

**Аналог:** нет прямого — `spike/run.ts` тестирует другую систему (отправка вопросов в Jev) и неприменим по содержанию, но даёт образец: верхнеуровневый скрипт без фреймворка, `async function main()`, `await main()` в конце файла, явный `process.exit`/`process.exitCode` при ошибке. Использовать эту же форму (простой скрипт, без тест-фреймворка) для smoke-теста по D-18: `NestFactory.create` через `createApp()` из `src/app.ts`, `listen(0)`, встроенный `fetch`, ненулевой код выхода при любом расхождении.

---

## Shared Patterns

### Декораторы NestJS
**Источник (форма):** `spike/files/book.controller.ts`, `spike/files/book.repository.ts`, `spike/files/book.service.ts`
**Применить к:** все `*.controller.ts`, `*.service.ts`, `*.repository.ts`
Паттерн: один декоратор прямо над `export class`, конструктор принимает зависимости через `private readonly`, без сеттеров, без публичных полей.

### Имя файла → вид по суффиксу
**Источник:** `spike/run.ts`, функция `kindFromFileName` (строки 233-239)
```ts
function kindFromFileName(fileName: string): string {
  const parts = fileName.split(".");
  if (parts.length < 3) {
    throw new Error(`Cannot determine kind from file name "${fileName}": expected "<name>.<kind>.ts"`);
  }
  return parts[parts.length - 2];
}
```
**Применить к:** все файлы `nest-library/src/**`. Имя файла обязано разбираться этой же схемой (`<имя>.<вид>.ts`), чтобы следующая фаза переиспользовала `spike/run.ts` без переписывания (канонический реф. из CONTEXT.md).

### Отсутствие комментариев
**Источник:** нет TS-аналога с таким же правилом в коде; подтверждается `frontmatter comments: false` во всех спеках спайка (упомянуто в CLAUDE.md MEMORY и в D-10 контекста).
**Применить к:** все исходные файлы `nest-library/src/**` и `test/smoke.ts` — ноль комментариев, пояснения только в `README.md`.

### package.json — точные версии без `^`
**Источник:** `spike/package.json` (не прочитан построчно в этой сессии, упомянут в D-06 и каноническом реф. CONTEXT.md как образец `private`, точные версии).
**Применить к:** `nest-library/package.json`.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `src/shared/app-result.ts` | utility | — | Старая механика (`prepareResult`, брошенные ошибки) замещена Result-обёрткой; строить по D-17 целиком |
| `src/shared/pipeline.ts` | utility | — | Класса `Pipeline` нигде в репозитории нет; строить по D-17/D-03 (пример дан дословно) |
| `src/shared/app-error.filter.ts` | middleware | event-driven | `@Catch` не встречается в репозитории; строить по D-17 |
| `*.repo-result.ts` (4 файла) | model | — | Вид файла не существует в спайке (тип возврата репозитория там пишется инлайн); строить по D-12 |
| `*.mapper.ts` (3 файла) | utility | transform | Разделение request→command не встречается в спайке; строить по D-15 |
| `test/smoke.ts` | test | request-response | Нет HTTP-smoke-теста в репозитории; `spike/run.ts` даёт только общую форму CLI-скрипта, не контент; строить по D-18 |
| `src/*.module.ts`, `src/main.ts`, `src/app.ts` | config | — | Стандартный NestJS boilerplate без аналога в спайке; свобода исполнителя (D-09, Claude's Discretion) |

## Metadata

**Analog search scope:** `spike/files/`, `spike/run.ts`, `spike/package.json` (упомянут, не вычитан построчно)
**Files scanned:** весь список `spike/files/*.ts` (ls), подробно прочитаны: `book.controller.ts`, `book.service.ts`, `book.repository.ts`, `book.entity.ts`, `create-book.dto.ts`, `loan.service.ts`, `run.ts`
**Pattern extraction date:** 2026-10-06
