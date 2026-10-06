# Phase 4: Эталонный мини-проект новой архитектуры - Context

**Gathered:** 2026-10-06
**Status:** Ready for planning

Контекст собран не командой обсуждения, а из двух сообщений человека в чате 2026-10-06 (решение после записки `docs/spike-result.md`) и предложений агента, помеченных «предложение агента». Человек проверяет результат фазы глазами; всё, что он поправит при согласовании, меняется без спора.

<domain>
## Phase Boundary

В корне репозитория появляется маленький настоящий проект `nest-library/`: NestJS 11, TypeScript strict, хранилище в памяти, два модуля (`book`, `loan`), три маршрута (`POST /books`, `GET /books/:id`, `POST /loans`). Проект собирается `tsc`, запускается и проходит скрипт-прогон трёх маршрутов, включая случаи «не найдено» и «конфликт». Все файлы одной архитектуры и одной формы, **без единого посеянного нарушения** — это эталон, который человек проверит и согласует.

Зачем: спайк (фазы 1–3) показал, что классификатор надёжно ловит присутствие/отсутствие названной вещи на уровне файла, но правила спайка были игрушечные. Человек: «нам не удалось нормально проверить работу классификатора без сколько-нибудь реального проекта, потому что у нас нет реальных правил». Нужна архитектура с договорённостями по нескольким направлениям (шапка файла, импорты, обёртка ошибок вместо try/catch, пошаговое исполнение через Pipeline, типы на входе и выходе каждого слоя), которую потом будем проверять классификатором.

Не входит в фазу: спеки видов, корпус файлов с нарушениями, прогон классификатора, правка `docs/tz.md` (приложение B переписывается только после согласования эталона), любая связь с `spike/`. Человек: «пока без никаких ошибок, когда сделаешь, я проверю, всё согласуем, только тогда описываем правила и подключаем нашу систему проверок, то есть заводим под это отдельную фазу».

</domain>

<decisions>
## Implementation Decisions

### Что строим (слова человека)
- **D-01:** Три уровня: контроллер, сервис, репозиторий. У каждого уровня свой возвращаемый тип. «Для репозитория он будет лежать отдельно в файле на каждый метод». «Сервис это уже что-то более точечное, поэтому тип, который он возвращает, давай в нём и напишем. В сервисе будет класс и метод `execute`, а также ещё можно сделать несколько приватных методов: `execute` это именно главный метод, а в приватных можно, например, сделать получение данных из разных репозиториев».
- **D-02:** «В контроллере сделаем маппер, который будет возвращать тип `*Response`, и тоже опишем его в контроллере, а маппер отдельно: принимаем тип `*Request` и можно сделать из него команду, которая пойдёт в сервис». Прочтение агента: два маппера. Маппер «ответ» — приватный метод контроллера, тип `*Response` объявлен в шапке контроллера. Маппер «запрос → команда» — отдельный файл с типом `*Request` в шапке и одной функцией.
- **D-03:** Обёртка над ошибками в духе Result: сервисы не бросают исключений и не содержат `try/catch`; ошибка — значение. Пошаговое исполнение в `execute` через `Pipeline` ровно в такой форме (пример человека, имена сущностей заменены на библиотечные):
  ```ts
  async execute(cmd: CreateLoanCommand): AppResult<CreatedLoanDto> {
    return Pipeline.start<CreateLoanCtx>()
      .step((ctx) => this.resolveBook(ctx))
      .step((ctx) => this.insertLoan(ctx))
      .run({ cmd });
  }
  ```
- **D-04:** Договорённости описывают только то, что в файле должно быть (например «в шапке только интерфейсы-пропсы для конкретного метода»), а не то, чего не должно быть. Где-то импорты запрещены вовсе (файлы с одним типом). Это уже принцип формата спеки (`docs/spec-format.md` §4: Members — закрытый список), здесь он задаёт форму файлов.
- **D-05:** Мини-проект: два-три маршрута, «чтобы было и наглядно и легко было менять при согласовании, пока нарабатываем архитектуру». Выбрано три маршрута (D-08).

### Стек и расположение (предложение агента)
- **D-06:** Папка `nest-library/` в корне репозитория (имя из ТЗ, приложение B), со своим `package.json`, `tsconfig.json` (strict, `experimentalDecorators`, `emitDecoratorMetadata`, цель `dist/`), `.gitignore` (`node_modules/`, `dist/`). Зависимости: `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `reflect-metadata`, `rxjs`; dev: `typescript`, `@types/node`, `@types/express`. Без class-validator, без vitest, без ORM. Скрипты: `npm run build` (`tsc`), `npm start` (`node dist/src/main.js`), `npm run smoke` (`node dist/test/smoke.js`). Версии пиннятся точно (без `^`), как в спайке.
- **D-07:** Декораторы NestJS остаются (`@Controller`, `@Injectable`, `@Post`, `@Get`, `@Body`, `@Param`): ТЗ фиксирует NestJS 11, а декоратор — именованная вещь, которую классификатор ловит хорошо (`docs/spike-result.md` §7).
- **D-08:** Домен — библиотека (ТЗ, приложение B). Модули `book` и `loan`; модуля `member` нет, читатель — строка `memberId` в команде. Маршруты: `POST /books` (создать книгу), `GET /books/:id` (получить книгу; 404, если нет), `POST /loans` (выдать книгу читателю; 404, если книги нет; 409, если книга уже выдана — настоящее правило из ТЗ «нельзя выдать выданную книгу»). Возврата книги нет: трёх маршрутов хватает, чтобы показать простой сценарий, чтение и составной сценарий с двумя репозиториями.
- **D-09:** Папка модуля плоская: `src/book/` содержит все файлы книги, без подпапки `dto/`. Общий код — `src/shared/`. Файлы без вида (вне будущих спек): `src/main.ts`, `src/app.ts` (сборка приложения с глобальным фильтром, общая для `main` и smoke), `src/app.module.ts`, `src/book/book.module.ts`, `src/loan/loan.module.ts`, `src/shared/*`, `test/smoke.ts`.
- **D-10:** В исходных файлах нет комментариев (правило «в файле нет комментариев» классификатор проверяет на 100 %; объяснения живут в `nest-library/README.md`).

### Виды файлов и их форма (предложение агента по словам человека)
Имя файла — `<имя>.<вид>.ts`, вид по суффиксу (ТЗ §5; так же работает `spike/run.ts`, `kindFromFileName`). Имя сущности и действия берутся из имени файла.

- **D-11 — entity** — `{entity}.entity.ts`: один экспортируемый интерфейс `{Entity}`, без импортов, без методов.
  ```ts
  export interface Book { id: string; title: string; author: string }
  export interface Loan { id: string; bookId: string; memberId: string; issuedAt: string }
  ```
- **D-12 — repo-result** — `{method-words}.repo-result.ts`, по одному файлу на метод репозитория: один экспортируемый псевдоним типа с именем метода, импорт только `import type` сущности.
  ```ts
  // find-book-by-id.repo-result.ts
  import type { Book } from './book.entity';
  export type FindBookByIdResult = Book | undefined;
  ```
  Файлы: `insert-book`, `find-book-by-id`, `insert-loan`, `find-active-loan-by-book-id`.
- **D-13 — repository** — `{entity}.repository.ts`: без объявлений в шапке; `@Injectable() export class {Entity}Repository` с `private readonly items = new Map<string, {Entity}>()`; каждый метод `async`, тип возврата — `Promise<…Result>` из своего repo-result-файла; метод только читает/пишет `items`; без бизнес-правил, без `throw`, без Result-обёртки (репозиторий возвращает данные, решение «не найдено → ошибка» принимает шаг сервиса).
  ```ts
  @Injectable()
  export class BookRepository {
    private readonly items = new Map<string, Book>();
    async insert(book: Book): Promise<InsertBookResult> { this.items.set(book.id, book); return book; }
    async findById(id: string): Promise<FindBookByIdResult> { return this.items.get(id); }
  }
  ```
  `LoanRepository`: `insert(loan)`, `findActiveByBookId(bookId)` (первая выдача с этим `bookId`, либо `undefined`).
- **D-14 — service** — `{action}-{entity}.service.ts`, один сценарий на файл: шапка — только интерфейсы: экспортируемые `{Action}{Entity}Command` (вход) и DTO результата (`CreatedBookDto`, `BookDto`, `CreatedLoanDto`), и неэкспортируемые контексты шагов (`{Action}{Entity}Ctx` и его расширения через `extends`). Класс `@Injectable() export class {Action}{Entity}Service`; конструктор принимает только репозитории; ровно один публичный метод `async execute(cmd): AppResult<Dto>`, тело которого — одна цепочка `Pipeline.start<Ctx>().step(…)…run({ cmd })` (D-03); все шаги — приватные методы `private async x(ctx: A): AppResult<B>`, каждый возвращает `ok(...)` или `err(...)`. В файле нет `try/catch`, нет `throw`, нет `if` (достаточно тернарного выражения в шаге). Сценарии: `CreateBookService` (шаги `insertBook`, `toDto`), `GetBookService` (`resolveBook`, `toDto`), `CreateLoanService` (`resolveBook`, `ensureBookAvailable`, `insertLoan`, `toDto`) — последний показывает два репозитория и настоящее правило. Идентификаторы — `randomUUID()` из `node:crypto` в шаге сервиса.
- **D-15 — mapper** — `{action}-{entity}.mapper.ts`: шапка — один экспортируемый интерфейс `{Action}{Entity}Request`; одна экспортируемая функция `to{Action}{Entity}Command(req: {Action}{Entity}Request): {Action}{Entity}Command`; единственный импорт — `import type` команды из файла сервиса; без класса, без констант. Для `GET /books/:id` запрос — `GetBookRequest { id: string }` (объект параметров маршрута), команда — `GetBookCommand { bookId: string }`.
- **D-16 — controller** — `{entity}.controller.ts`: шапка — только экспортируемые интерфейсы `{Action}{Entity}Response`, по одному на метод; `@Controller('{entities}') export class {Entity}Controller`; конструктор принимает только сервисы сценариев (`private readonly createBook: CreateBookService`); каждый публичный метод с декоратором маршрута, тело — ровно два выражения:
  ```ts
  @Post()
  async create(@Body() req: CreateBookRequest): Promise<CreateBookResponse> {
    const result = await this.createBook.execute(toCreateBookCommand(req));
    return this.toCreateBookResponse(unwrap(result));
  }
  ```
  плюс приватный маппер `to{Action}{Entity}Response(dto): {Action}{Entity}Response` на каждый публичный метод (D-02). Без `try/catch`, без `if`, без логики.
- **D-17 — shared** (вне видов): `src/shared/app-result.ts` — `AppError { kind: 'not-found' | 'conflict'; message }`, `Ok<T>`, `Err`, `Result<T>`, `AppResult<T> = Promise<Result<T>>`, функции `ok(value)`, `err(kind, message)`, класс `AppErrorException extends Error` (несёт `AppError`), функция `unwrap(result)` (возвращает значение или бросает `AppErrorException` — единственное место, где ошибка превращается в исключение, на границе HTTP). `src/shared/pipeline.ts` — класс `Pipeline<In, Cur>`: `static start<In>()`, `step<Next>(fn: (ctx: Cur) => AppResult<Next>): Pipeline<In, Next>`, `run(input: In): AppResult<Cur>`; шаги выполняются по очереди, первая `err` останавливает цепочку и возвращается как есть. `src/shared/app-error.filter.ts` — `@Catch(AppErrorException)` глобальный фильтр: `not-found → 404`, `conflict → 409`, тело ответа `{ error: { kind, message } }`.

### Проверка и документ для согласования
- **D-18:** `test/smoke.ts` поднимает приложение в процессе (`NestFactory.create` через `createApp()` из `src/app.ts`, `listen(0)`, адрес из `app.getUrl()`), встроенным `fetch` проходит: `POST /books` → 201 и `id`; `GET /books/:id` → 200 с теми же полями; `GET /books/unknown` → 404; `POST /loans` с этой книгой → 201; тот же `POST /loans` повторно → 409; `POST /loans` с неизвестной книгой → 404. Любое расхождение — ненулевой код выхода. Это и есть приёмка фазы вместе с `npm run build`.
- **D-19:** `nest-library/README.md` на русском: как собрать и прогнать; таблица видов (суффикс → что в файле → что должно быть в шапке → что импортирует → главный метод); список всех файлов проекта по модулям; договорённости в форме «что должно быть». Помечен как черновик на согласование: после правок человека он станет основой для приложения B ТЗ v0.4 и спек следующей фазы.
- **D-20:** Планов в фазе как можно меньше (один-два): проект ≈ 25 маленьких файлов, и дробить его по волнам дороже, чем написать целиком. Исполнитель обязан запустить `npm install`, `npm run build`, `npm run smoke` и показать вывод; сеть для `npm` доступна (проверено 2026-10-06: `npm view @nestjs/core version` → 12.1.2; ставить NestJS 11.x по ТЗ).

### Claude's Discretion
- Точные имена полей ответов, тексты сообщений об ошибках, порт в `main.ts`, точные версии пакетов NestJS 11.x и TypeScript.
- Форма `app.module.ts`/`*.module.ts` (экспорт `BookRepository` из `BookModule` для `LoanModule`) — вне видов, лишь бы работало.

</decisions>

<specifics>
## Specific Ideas

- Пример `execute` с `Pipeline` дан человеком дословно (D-03) — форма цепочки сохраняется один в один, включая стрелочные обёртки `(ctx) => this.step(ctx)`.
- Каждый вид показан в проекте минимум дважды на разных сущностях (две книги-сценария и одна выдача; два репозитория; два контроллера; три маппера; четыре repo-result), чтобы при согласовании было видно, что форма повторяется, а не случайна.
- Имена «Command», «Dto», «Request», «Response», «Result» (repo), «AppResult» (сервис) закрепляются за уровнями: у каждого уровня своё слово, чтобы правило «метод возвращает тип с таким-то суффиксом» было видимо в тексте.

</specifics>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Замысел и ограничения
- `docs/tz.md` §5 — имя файла `<имя>.<вид>.ts`, вид по суффиксу, плейсхолдеры из имени файла; приложение B — домен библиотеки, NestJS 11, in-memory `Map`, правило «нельзя выдать выданную книгу» (старая таблица конвенций приложения B этой фазой **не** соблюдается — она переписывается после согласования)
- `docs/spike-result.md` §7–8 — что классификатор проверяет хорошо (названная вещь, видимая в тексте, уровень файла/класса) и плохо (поведение, «каждый метод», категории): форма файлов эталона должна состоять из видимых именованных вещей
- `docs/spec-format.md` §4 — Members как закрытый список: договорённости формулируются через «что есть», не через «чего нет»

### Существующий код
- `spike/run.ts` (`kindFromFileName`, `entityNamesFromFile`) — вид по суффиксу имени файла; имена файлов эталона обязаны разбираться этой же схемой, чтобы следующая фаза переиспользовала скрипт без переписывания
- `spike/package.json` — образец: `private`, точные версии

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `spike/run.ts` — читатель спек и отправитель вопросов в Jev; в этой фазе не трогается и не запускается, но задаёт схему имён файлов

### Established Patterns
- Спеки и тестовые файлы на английском, обсуждение и документы на русском (CLAUDE.md «Language»)
- Файлы без комментариев (frontmatter `comments: false` во всех спеках спайка)

### Integration Points
- Нет: `nest-library/` не зависит от `spike/` и наоборот. Связь появится в следующей фазе (спеки на виды эталона и прогон скриптом)

</code_context>

<deferred>
## Deferred Ideas

- Спеки на виды эталона (`controller`, `mapper`, `service`, `repository`, `repo-result`, `entity`), корпус файлов с посеянными нарушениями, прогон классификатора, таблица — **следующая фаза**, после согласования эталона человеком
- Переписывание приложения B ТЗ (v0.4) под новую архитектуру — после согласования, вместе со спеками
- Раздел 12 `docs/spike-result.md` (решение человека) и закрытие milestone 1 (`/gsd-verify-work 3`, `/gsd-complete-milestone`) — отдельным шагом, словами человека из чата
- Возврат книги (`returnedAt`), модуль `member`, валидация запросов (class-validator), e2e на vitest — не нужны для согласования архитектуры
- Судьба `spike/` (удалить / архивировать / что перенести в `docs/`) — решение человека, не этой фазы

</deferred>

---

*Phase: 04-etalonnyy-mini-proekt-novoy-arhitektury*
*Context gathered: 2026-10-06*
