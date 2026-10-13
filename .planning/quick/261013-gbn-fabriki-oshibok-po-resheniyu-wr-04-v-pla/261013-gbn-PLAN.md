---
phase: 261013-gbn
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261013-gbn, WR-04]
files_modified:
  - nest-library/src/shared/kernel/app-error.ts
  - nest-library/src/modules/book/application/get-book.query.ts
  - nest-library/src/shared/kernel/schema-check.ts
  - nest-library/src/shared/infrastructure/http/validation-exception-factory.ts
  - nest-library/src/shared/infrastructure/http/app-error-filter.ts
  - nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts
  - nest-library/src/modules/loan/application/create-loan.mutation.ts
  - nest-library/src/shared/kernel/error-reasons.ts
  - nest-library/src/modules/book/application/book.constant-error-codes.ts
  - nest-library/src/modules/loan/application/loan.constant-error-codes.ts
  - docs/wire-contract.md
  - .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-factories.cjs
  - .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-cleanup.cjs

estimate:
  tokens: 35000
  raw_tokens: 35000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "`npm --prefix nest-library run build` завершается с кодом 0; `npm --prefix nest-library run smoke` завершается с кодом 0 и последней строкой `SMOKE PASSED 36/36` — поведение не изменилось, это чистая перестройка плюс документы"
    - "В `shared/kernel/app-error.ts` есть `AppErrors` — девять фабрик, по одной на код, имя кода в camelCase (`validationFailed`, `notFound`, `alreadyExists`, `failedPrecondition`, `aborted`, `forbidden`, `unauthorized`, `internal`, `unavailable`), подпись `(message: string, opts: AppErrorOptions): AppError`, где `AppErrorOptions = AppErrorOrigin & { readonly fieldViolations?: ReadonlyArray<AppFieldViolation> }`; код ставит фабрика, больше никто"
    - "`grep -rn 'code: \"' nest-library/src` находит строки только в `nest-library/src/shared/kernel/app-error.ts` — девять строк, по одной на код; все девять прежних мест собирают ошибку вызовом `AppErrors.<фабрика>(...)`"
    - "Причина и домен передаются только константами из наборов (`ERROR_REASONS`, `FIELD_REASONS`, `APP_ERROR_DOMAIN`, `*_ERROR_REASONS`, `*_ERROR_DOMAIN`, `*_INVALID_INPUT`): в `nest-library/src` нет ни одной строки вида `reason:` или `domain:` со строковым литералом; тип `reason` и `domain` в модели остаётся `string`, `app-error.ts` по-прежнему ничего не импортирует"
    - "Экспортов `ErrorReason`, `BookErrorReason`, `LoanErrorReason` больше нет; `FieldReason` остаётся"
    - "Фильтр отвечает как раньше: 400 → `MALFORMED_REQUEST` с тем же сообщением, 404 → `ROUTE_NOT_FOUND`, остальное → `INTERNAL`; `problem-details.ts`, `http-replier.ts`, `test/smoke.ts`, `package.json`, `package-lock.json` не изменены; единственный `throw` — в `http-replier.ts`, единственный файл с `new Map` — `memory-store.ts`"
    - "`docs/wire-contract.md` §10: строка про `shared/kernel/app-error.ts` называется «модель ошибки и фабрики по коду»; §6: одна строка о том, что ошибку собирает только фабрика, а причина и домен — константы из наборов"
  artifacts:
    - path: "nest-library/src/shared/kernel/app-error.ts"
      provides: "модель ошибки и девять фабрик AppErrors, единственное место, где пишется код ошибки"
      contains: "export const AppErrors = {"
    - path: "nest-library/src/shared/infrastructure/http/app-error-filter.ts"
      provides: "INTERNAL_ERROR и ERROR_BY_HTTP_STATUS, собранные фабриками, поведение прежнее"
      contains: "AppErrors.internal("
    - path: "docs/wire-contract.md"
      provides: "§6 правило сборки ошибки фабрикой, §10 строка «модель ошибки и фабрики по коду»"
      contains: "модель ошибки и фабрики по коду"
    - path: ".planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-factories.cjs"
      provides: "машинная проверка кода: литерал кода только в фабриках, карта вызовов, константы причин и доменов, инварианты, область правки"
      contains: "FACTORIES OK"
    - path: ".planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-cleanup.cjs"
      provides: "машинная проверка удалённых типов, текста §6 и §10, точного набора изменённых файлов"
      contains: "CLEANUP OK"
  key_links:
    - from: "nest-library/src/modules/book/application/get-book.query.ts GetBookQuery.findBook"
      to: "nest-library/src/shared/kernel/app-error.ts AppErrors.notFound"
      via: "err(AppErrors.notFound(..., { reason: BOOK_ERROR_REASONS.BOOK_NOT_FOUND, domain: BOOK_ERROR_DOMAIN }))"
      pattern: "AppErrors\\.notFound\\("
    - from: "nest-library/src/shared/kernel/schema-check.ts checkSchema"
      to: "nest-library/src/shared/kernel/app-error.ts AppErrors.validationFailed"
      via: "err(AppErrors.validationFailed(issue.message, { reason: origin.reason, domain: origin.domain, fieldViolations: [...] }))"
      pattern: "AppErrors\\.validationFailed\\(issue\\.message"
    - from: "nest-library/src/shared/infrastructure/http/app-error-filter.ts INTERNAL_ERROR"
      to: "nest-library/src/shared/infrastructure/http/problem-details.ts toProblemDetails (ветка INTERNAL, не меняется)"
      via: "AppErrors.internal(\"Internal server error\", { reason: ERROR_REASONS.INTERNAL_ERROR, domain: APP_ERROR_DOMAIN })"
      pattern: "AppErrors\\.internal\\(\"Internal server error\""
    - from: "docs/wire-contract.md §10"
      to: "nest-library/src/shared/kernel/app-error.ts"
      via: "строка таблицы «модель ошибки и фабрики по коду»"
      pattern: "модель ошибки и фабрики по коду"
---

<objective>
Выполнить решение человека по находке WR-04 (`.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md`, абзац **Decision (human, 2026-10-13)** в разделе **Fix:** находки WR-04 — он главнее исходного предложения обозревателя про объединение типов, то предложение отменено):

1. (WR-04 п.1) В `shared/kernel/app-error.ts` завести `AppErrors` — по фабрике на каждый из девяти кодов, имя — код в camelCase; подпись `(message, opts: AppErrorOrigin & { fieldViolations? }) => AppError`; код ставит фабрика, больше никто.
2. (WR-04 п.2) Все девять рукописных литералов ошибки собрать через фабрики; после правки `grep -rn 'code: "' nest-library/src` находит только `app-error.ts`.
3. (WR-04 п.3) Причина и домен — только константы из наборов; строкового литерала причины или домена вне файлов наборов нет.
4. (WR-04 п.4) Удалить неиспользуемые экспорты типов `ErrorReason`, `BookErrorReason`, `LoanErrorReason`; `FieldReason` используется и остаётся.
5. (WR-04 п.5) `docs/wire-contract.md`: строка §10 про `app-error.ts` — «модель ошибки и фабрики по коду»; в §6 одна строка: ошибка собирается только фабрикой, причина и домен — константы из наборов.

Тип `reason` и `domain` остаётся `string` (решение WR-04): закрыть их объединением значило бы импортировать файлы модулей в `shared/kernel`, а по `docs/architecture.md` §1 ядро не импортирует из проекта ничего.

Вне этой задачи (поздние квики по таблице Human decisions, НЕ делать): две семьи в фильтре, `Logger`, новые причины `PAYLOAD_TOO_LARGE`/`UNSUPPORTED_MEDIA_TYPE`, нейтральный `detail` для 400 (CR-01, WR-01, IN-03); узкий порт выдач и проверка импортов (WR-05); пустые значения (WR-02); пробельные строки (IN-01); переименование `findByBookId` (IN-02); канонический токен (IN-04). Импорты из `modules/book` в `create-loan.mutation.ts` и связка `BookModule` остаются как есть — их убирает WR-05. README не трогать: решение называет только §6 и §10 `wire-contract.md`.

Purpose: WR-04 — первая из пяти оставшихся правок обзора; CR-01, WR-02, WR-05 и WR-06 строятся на фабриках. Единообразие сборки ошибки держит машинерия, а правило «причина и домен только из наборов» потом проверит спека.
Output: фабрики в ядре, девять мест на фабриках, три мёртвых экспорта удалены, §6 и §10 контракта обновлены, две проверочные программы в каталоге задачи.
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.claude/CLAUDE.md
@.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md
@docs/wire-contract.md
@docs/architecture.md
@nest-library/src/shared/kernel/app-error.ts
@nest-library/src/shared/kernel/schema-check.ts
@nest-library/src/shared/infrastructure/http/app-error-filter.ts

Факты, снятые при планировании (2026-10-13, HEAD `b11adaf`, живое наблюдение):

- `grep -rn 'code: "' nest-library/src` — ровно девять строк: `modules/book/application/get-book.query.ts:33` (NOT_FOUND), `shared/infrastructure/http/validation-exception-factory.ts:49` (VALIDATION_FAILED), `shared/infrastructure/http/app-error-filter.ts:9` (INTERNAL), `:17` (VALIDATION_FAILED), `:23` (NOT_FOUND), `shared/kernel/schema-check.ts:30` (VALIDATION_FAILED), `modules/loan/application/create-loan.mutation.ts:44` (NOT_FOUND), `:55` (FAILED_PRECONDITION), `shared/infrastructure/persistence/memory/memory-read.ts:13` (VALIDATION_FAILED). С одинарными кавычками — ни одной. `problem-details.ts` держит таблицы по коду (`HTTP_STATUS_BY_CODE`, `TITLE_BY_CODE`) и строку `code: violation.reason` — под шаблон `code: "` не попадает и не меняется.
- `app-error.ts` (29 строк): `APP_ERROR_CODES` (девять кодов в порядке VALIDATION_FAILED, NOT_FOUND, ALREADY_EXISTS, FAILED_PRECONDITION, ABORTED, FORBIDDEN, UNAUTHORIZED, INTERNAL, UNAVAILABLE), `AppErrorCode`, `AppFieldViolation` и `AppError` (`reason: string`, `domain: string`), последняя строка — `export type AppErrorOrigin = Pick<AppError, "domain" | "reason">;`. Импортов нет.
- Мёртвые типы: `ErrorReason` — `shared/kernel/error-reasons.ts:11` (строка 10 пустая, файл кончается на 11); `BookErrorReason` — `modules/book/application/book.constant-error-codes.ts:10` (строки 9 и 11 — пустая и `BOOK_INVALID_INPUT`); `LoanErrorReason` — `modules/loan/application/loan.constant-error-codes.ts:11` (строки 10 и 12 — пустая и `LOAN_INVALID_INPUT`). `grep -rnw` по `nest-library/src` и `nest-library/test` находит каждый только в строке объявления. `FieldReason` используется в восьми местах.
- Строк `reason:`/`domain:` со строковым литералом в `nest-library/src` сейчас нет (в `test/smoke.ts` они есть — это ожидаемые значения провода, smoke не трогаем).
- `throw` в `src` — одна строка, `shared/infrastructure/http/http-replier.ts:17`; `new Map` — только в `shared/infrastructure/persistence/memory/memory-store.ts`. Комментариев в `src` нет.
- Стиль импортов: значение и тип из одного модуля — отдельными строками `import { … }` и `import type { … }`; двойные кавычки, отступ два пробела, висячие запятые в многострочных литералах.
- Каждое из девяти мест покрыто случаем smoke: `REQUEST_VALIDATION_FAILED` (край), `BOOK_INVALID`/`LOAN_INVALID` (схема), `MALFORMED_REQUEST` и `ROUTE_NOT_FOUND` (фильтр), `BOOK_NOT_FOUND` (книги и выдачи), `PAGE_REQUEST_INVALID` (машинерия страницы), `BOOK_ALREADY_LOANED`, путь INTERNAL (случай `GET /books/:id storage failure 500`). Текущий прогон: `SMOKE PASSED 36/36`.
- `nest-library/dist/` и `node_modules/` в `.gitignore`. Скрипт smoke запускает собранный `dist/test/smoke.js`, поэтому `build` всегда раньше `smoke`.
- `b11adaf` — HEAD на момент планирования; `nest-library/` и `docs/` с тех пор не менялись, коммит плана их не трогает, поэтому `git diff --name-only b11adaf -- <пути>` показывает ровно правки этой задачи (закоммиченные и нет).
</context>

<tasks>

<task type="tracer">
  <name>Задача 1: сквозной путь — фабрики AppErrors в ядре и ошибка «книга не найдена» через фабрику</name>
  <files>nest-library/src/shared/kernel/app-error.ts, nest-library/src/modules/book/application/get-book.query.ts</files>
  <read_first>
    - .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md (раздел «## Human decisions (2026-10-13)» и «### WR-04» целиком)
    - docs/architecture.md (§1, таблица правила импортов)
    - nest-library/src/shared/kernel/app-error.ts
    - nest-library/src/modules/book/application/get-book.query.ts
    - nest-library/src/modules/book/application/book.constant-error-codes.ts
  </read_first>
  <action>
Шаг 0 (зависимости). Если каталога `nest-library/node_modules` нет (свежий worktree) — сначала `npm ci --prefix nest-library`; если есть — пропустить. Пакетов не добавлять; `nest-library/package.json` и `package-lock.json` не меняются.

Шаг 1 (WR-04 п.1, `nest-library/src/shared/kernel/app-error.ts`). После последней строки (`export type AppErrorOrigin = ...;`) через пустую строку добавить экспортируемый тип `AppErrorOptions` = `AppErrorOrigin & { readonly fieldViolations?: ReadonlyArray<AppFieldViolation> }` — это подпись `opts` из решения, вынесенная в имя, чтобы не повторять её девять раз. Затем через пустую строку `export const AppErrors = { ... } as const;` — девять свойств в порядке `APP_ERROR_CODES`, каждое одной строкой ровно такого вида: имя, двоеточие, `(message: string, opts: AppErrorOptions): AppError => ({ code: "<КОД>", message, ...opts }),`. Пары имя → код: `validationFailed` → `VALIDATION_FAILED`, `notFound` → `NOT_FOUND`, `alreadyExists` → `ALREADY_EXISTS`, `failedPrecondition` → `FAILED_PRECONDITION`, `aborted` → `ABORTED`, `forbidden` → `FORBIDDEN`, `unauthorized` → `UNAUTHORIZED`, `internal` → `INTERNAL`, `unavailable` → `UNAVAILABLE`. Тело — форма боевого проекта владельца (код, сообщение, затем разворот `opts`). Интерфейсы `AppFieldViolation` и `AppError` не менять: `reason` и `domain` остаются `string` (решение WR-04: объединение типов потребовало бы импортов из модулей в ядро, против `docs/architecture.md` §1). В `app-error.ts` не появляется ни одного `import`. Комментариев нет.
<!-- planner-discipline-allow: code: " -->

Шаг 2 (WR-04 п.2, первое из девяти мест). Сначала `grep -rn 'code: "' nest-library/src` — вне `app-error.ts` должно быть девять строк из раздела фактов; если список другой — остановиться и сообщить. В `nest-library/src/modules/book/application/get-book.query.ts` добавить отдельной строкой `import { AppErrors } from "../../../shared/kernel/app-error";` рядом с импортами из `shared/kernel`. В `findBook` ветку отказа заменить на `err(AppErrors.notFound(<то же сообщение>, { reason: BOOK_ERROR_REASONS.BOOK_NOT_FOUND, domain: BOOK_ERROR_DOMAIN }))`: сообщение — та же шаблонная строка, что сейчас (book, id из критерия, not found), причина и домен — те же константы (WR-04 п.3). Остальной файл не трогать.

Коммит только кода: `refactor(quick-261013-gbn): add AppErrors factories, build the book not-found error through them`. Документы планирования (PLAN, SUMMARY, STATE) не коммитить.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>grep -n "AppErrors.notFound" nest-library/src/modules/book/application/get-book.query.ts</automated>
  </verify>
  <acceptance_criteria>
    - `npm --prefix nest-library run build` — код 0.
    - `npm --prefix nest-library run smoke` — код 0, последняя строка `SMOKE PASSED 36/36` (случай `GET /books/:id` с несуществующим UUID отвечает 404 с `type`, оканчивающимся на `/BOOK_NOT_FOUND`, теперь через фабрику).
    - `grep -n "export const AppErrors = {" nest-library/src/shared/kernel/app-error.ts` — одна строка; `grep -c 'code: "' nest-library/src/shared/kernel/app-error.ts` — `9`.
    - `grep -n "^import" nest-library/src/shared/kernel/app-error.ts` — пусто (код выхода 1).
    - `grep -c "AppErrors\." nest-library/src/modules/book/application/get-book.query.ts` — `1`.
  </acceptance_criteria>
  <done>Фабрики AppErrors есть в ядре, ядро по-прежнему ничего не импортирует; ошибка «книга не найдена» проходит сквозь фабрику, пайплайн, реплаер, фильтр и тело ошибки, smoke 36/36 подтверждает тот же ответ; код закоммичен.</done>
</task>

<task type="auto">
  <name>Задача 2: остальные восемь мест на фабриках и проверочная программа кода</name>
  <files>nest-library/src/shared/kernel/schema-check.ts, nest-library/src/shared/infrastructure/http/validation-exception-factory.ts, nest-library/src/shared/infrastructure/http/app-error-filter.ts, nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts, nest-library/src/modules/loan/application/create-loan.mutation.ts, .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-factories.cjs</files>
  <read_first>
    - nest-library/src/shared/kernel/app-error.ts (после задачи 1)
    - nest-library/src/shared/kernel/schema-check.ts
    - nest-library/src/shared/infrastructure/http/validation-exception-factory.ts
    - nest-library/src/shared/infrastructure/http/app-error-filter.ts
    - nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts
    - nest-library/src/modules/loan/application/create-loan.mutation.ts
  </read_first>
  <action>
WR-04 п.2 и п.3. Сначала `grep -rn 'code: "' nest-library/src`: вне `app-error.ts` ожидаются ровно восемь строк — `schema-check.ts:30`, `validation-exception-factory.ts:49`, `app-error-filter.ts:9`, `:17`, `:23`, `memory-read.ts:13`, `create-loan.mutation.ts:44`, `:55`. Если список другой — остановиться и сообщить. В каждом файле ниже — отдельной строкой значение-импорт `import { AppErrors } from "<относительный путь>/app-error";` рядом с имеющимися импортами из ядра; имеющиеся `import type` из `app-error` оставить, если тип ещё используется. Сообщения, причины, домены и порядок полей — прежние, причина и домен — только константы из наборов.

- `nest-library/src/shared/kernel/schema-check.ts` (путь импорта `./app-error`): литерал в `checkSchema` заменить на `err(AppErrors.validationFailed(issue.message, { reason: origin.reason, domain: origin.domain, fieldViolations: [{ field, reason, message: issue.message }] }))`. Импорт типа `AppErrorOrigin` остаётся.
- `nest-library/src/shared/infrastructure/http/validation-exception-factory.ts` (путь `../../kernel/app-error`): аргумент `new AppErrorException(...)` заменить на `AppErrors.validationFailed(violation.message, { reason: ERROR_REASONS.REQUEST_VALIDATION_FAILED, domain: APP_ERROR_DOMAIN, fieldViolations: [violation] })`.
- `nest-library/src/shared/infrastructure/http/app-error-filter.ts` (путь `../../kernel/app-error`; `import type { AppError }` остаётся): `INTERNAL_ERROR` = `AppErrors.internal("Internal server error", { reason: ERROR_REASONS.INTERNAL_ERROR, domain: APP_ERROR_DOMAIN })`; в `ERROR_BY_HTTP_STATUS` ключ `HttpStatus.BAD_REQUEST` → `AppErrors.validationFailed("Request body is malformed", { reason: ERROR_REASONS.MALFORMED_REQUEST, domain: APP_ERROR_DOMAIN })`, ключ `HttpStatus.NOT_FOUND` → `AppErrors.notFound("Route not found", { reason: ERROR_REASONS.ROUTE_NOT_FOUND, domain: APP_ERROR_DOMAIN })`. Аннотации типов констант, `toAppError`, класс `AppErrorFilter` не менять. Фильтр НЕ перестраивать: никакого `Logger`, новых статусов и причин — это CR-01, отдельная поздняя квик-задача.
- `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts` (путь `../../../kernel/app-error`): тело `refusePage` → `return err(AppErrors.validationFailed(message, { reason: ERROR_REASONS.PAGE_REQUEST_INVALID, domain: APP_ERROR_DOMAIN, fieldViolations: [{ field, reason, message }] }));`.
- `nest-library/src/modules/loan/application/create-loan.mutation.ts` (путь `../../../shared/kernel/app-error`): в `takeBook` отказ → `err(AppErrors.notFound(<то же сообщение>, { reason: LOAN_ERROR_REASONS.BOOK_NOT_FOUND, domain: LOAN_ERROR_DOMAIN }))`; в `ensureBookFree` отказ → `err(AppErrors.failedPrecondition(<то же сообщение>, { reason: LOAN_ERROR_REASONS.BOOK_ALREADY_LOANED, domain: LOAN_ERROR_DOMAIN }))`. Импорты из `modules/book` и конструктор не трогать (это WR-05).

Комментариев в коде нет.

Проверочная программа (пишется в каталог задачи, исполнитель её не коммитит): `.planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-factories.cjs` — CommonJS, только встроенные `node:fs`, `node:path`, `node:child_process`; пути от текущего каталога (корень checkout), сравнение путей в виде через `/`. Собирает все `.ts` под `nest-library/src` рекурсивно. Константа `KERNEL` = `nest-library/src/shared/kernel/app-error.ts`; константа `TEN` — десять путей из `files_modified` этого плана (все `nest-library/src/...`). Проверки, каждая печатает `FAIL: <что не так>`:
1. Литерал кода: строки, совпадающие с регулярным выражением «слово code, двоеточие, пробелы, открывающая кавычка любого из трёх видов», есть только в `KERNEL`; в `KERNEL` их ровно девять, и захваченные значения — ровно девять кодов `APP_ERROR_CODES`, каждый по разу.
2. Фабрики: в `KERNEL` есть строка `export const AppErrors = {`, строка, начинающаяся с `export type AppErrorOptions = AppErrorOrigin & {` и содержащая `fieldViolations?: ReadonlyArray<AppFieldViolation>`, строка `} as const;`; для каждой из девяти пар имя → код ровно одна строка, совпадающая с отступом и затем `<имя>: (message: string, opts: AppErrorOptions): AppError => ({ code: "<КОД>", message, ...opts }),`; в `KERNEL` нет строк, начинающихся с `import`; строк `readonly reason: string;` ровно две, `readonly domain: string;` — одна.
3. Карта вызовов: во всех файлах, кроме `KERNEL`, вхождения `AppErrors.<имя>(` подсчитаны по файлам и именам и в точности равны карте: `modules/book/application/get-book.query.ts` — notFound 1; `modules/loan/application/create-loan.mutation.ts` — notFound 1, failedPrecondition 1; `shared/kernel/schema-check.ts` — validationFailed 1; `shared/infrastructure/http/validation-exception-factory.ts` — validationFailed 1; `shared/infrastructure/persistence/memory/memory-read.ts` — validationFailed 1; `shared/infrastructure/http/app-error-filter.ts` — internal 1, validationFailed 1, notFound 1 (пути от `nest-library/src/`); других файлов с вызовами нет. В каждом из этих шести файлов есть строка, начинающаяся с `import { AppErrors } from "` и оканчивающаяся на `app-error";`.
4. Константы причин и доменов: ни одна строка в `nest-library/src` не совпадает с выражением «слово reason или domain, двоеточие, пробелы, открывающая кавычка любого из трёх видов».
5. Инварианты: файлы, где встречается слово `throw`, — ровно `shared/infrastructure/http/http-replier.ts`; файлы с `new Map` — ровно `shared/infrastructure/persistence/memory/memory-store.ts`.
6. Без комментариев: ни в одном файле из `TEN` нет строки, которая после обрезки пробелов начинается с `//` или `/*`.
7. Область правки: `spawnSync("git", ["diff", "--name-only", "b11adaf", "--", "nest-library"], { encoding: "utf8" })` — код 0, и каждый выведенный путь входит в `TEN` (подмножество: после задачи 2 три файла с типами ещё не тронуты); тем самым `test/smoke.ts`, `problem-details.ts`, `http-replier.ts`, `package.json`, `package-lock.json`, README не изменены.
Успех — печать `FACTORIES OK` и код 0; иначе все найденные `FAIL:` и код 1.

Коммит только кода: `refactor(quick-261013-gbn): build every AppError through the AppErrors factories`. Проверочную программу и документы планирования не коммитить.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-factories.cjs</automated>
  </verify>
  <acceptance_criteria>
    - `npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — код 0, последняя строка `SMOKE PASSED 36/36`.
    - Проверочная программа печатает `FACTORIES OK` и завершается с кодом 0.
    - `grep -rln 'code: "' nest-library/src` выводит ровно один путь: `nest-library/src/shared/kernel/app-error.ts`.
    - `grep -rc "AppErrors\." nest-library/src/shared/infrastructure/http/app-error-filter.ts` — `3`.
  </acceptance_criteria>
  <done>Все девять мест собирают ошибку фабриками, литерал кода остался только в ядре, причины и домены — константы наборов, фильтр отвечает как раньше; build, smoke 36/36 и FACTORIES OK зелёные; код закоммичен.</done>
</task>

<task type="auto">
  <name>Задача 3: удалить мёртвые экспорты типов причин, обновить §6 и §10 контракта провода</name>
  <files>nest-library/src/shared/kernel/error-reasons.ts, nest-library/src/modules/book/application/book.constant-error-codes.ts, nest-library/src/modules/loan/application/loan.constant-error-codes.ts, docs/wire-contract.md, .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-cleanup.cjs</files>
  <read_first>
    - nest-library/src/shared/kernel/error-reasons.ts
    - nest-library/src/modules/book/application/book.constant-error-codes.ts
    - nest-library/src/modules/loan/application/loan.constant-error-codes.ts
    - docs/wire-contract.md (§6 «Коды причин — как они заведены» и §10 «Что общее, а что прикладное»)
  </read_first>
  <action>
Шаг 1 (WR-04 п.4). Перед удалением подтвердить, что каждый тип нигде не используется: `grep -rnw <Имя> nest-library/src nest-library/test` для каждого из трёх имён должен дать ровно одну строку — само объявление; иначе остановиться и сообщить.
<!-- planner-discipline-allow: ErrorReason -->
<!-- planner-discipline-allow: BookErrorReason -->
<!-- planner-discipline-allow: LoanErrorReason -->
- `nest-library/src/shared/kernel/error-reasons.ts`: удалить строку `export type ErrorReason = ...` и пустую строку перед ней; файл кончается строкой `} as const;` и одним переводом строки.
- `nest-library/src/modules/book/application/book.constant-error-codes.ts`: удалить строку `export type BookErrorReason = ...` и одну из соседних пустых строк, чтобы между `} as const;` и `export const BOOK_INVALID_INPUT` осталась ровно одна пустая строка.
- `nest-library/src/modules/loan/application/loan.constant-error-codes.ts`: так же для `export type LoanErrorReason = ...`; между `} as const;` и `export const LOAN_INVALID_INPUT` — одна пустая строка.
`FieldReason` в `field-reasons.ts` не трогать. Константы наборов, `APP_ERROR_DOMAIN`, `*_ERROR_DOMAIN`, `*_INVALID_INPUT` остаются как есть.

Коммит кода: `refactor(quick-261013-gbn): drop unused reason type exports`.

Шаг 2 (WR-04 п.5, `docs/wire-contract.md`; проза по-русски, имена в коде по-английски).
- §10, таблица: строка, где во втором столбце `shared/kernel/app-error.ts`, становится ровно такой: первый столбец `модель ошибки и фабрики по коду`; второй — `общий слой, ` и путь `shared/kernel/app-error.ts` в обратных кавычках (как сейчас); третий — `девять кодов, причина, домен, нарушения по полям; ` и имя `AppErrors` в обратных кавычках, затем ` — по фабрике на каждый код`. Остальные строки таблицы и текст §10 не менять.
- §6: после абзаца «У каждой причины значение равно её ключу.» через пустую строку добавить один абзац одной строкой такого содержания: Ошибку приложения собирает только фабрика `AppErrors` из `shared/kernel/app-error.ts`, по фабрике на код (`AppErrors.notFound(message, { reason, domain })` и так далее); код ставит сама фабрика, причина и домен передаются только константами из наборов `ERROR_REASONS`, `FIELD_REASONS`, `APP_ERROR_DOMAIN`, `*_ERROR_REASONS`, `*_ERROR_DOMAIN` — строкового литерала причины или домена вне файлов наборов нет. Тип причины и домена остаётся `string`: закрыть его объединением значило бы импортировать в `shared/kernel` файлы модулей, против `docs/architecture.md` §1. (Имена в обратных кавычках — как в остальном документе.) Других правок в документе нет.

Коммит документа: `docs(quick-261013-gbn): wire-contract §6 and §10 name the AppErrors factories`.

Шаг 3. Проверочная программа (в каталог задачи, исполнитель её не коммитит): `.planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-cleanup.cjs` — CommonJS, встроенные модули, пути от корня checkout. Проверки, каждая печатает `FAIL: <что не так>`:
1. Ни в одном `.ts` под `nest-library/src` и `nest-library/test` нет целого слова (границы слова с обеих сторон) из трёх удалённых имён.
2. `nest-library/src/shared/kernel/field-reasons.ts` содержит `export type FieldReason =`; `error-reasons.ts` содержит `export const ERROR_REASONS = {` и `export const APP_ERROR_DOMAIN`; `book.constant-error-codes.ts` содержит `export const BOOK_ERROR_REASONS = {` и `export const BOOK_INVALID_INPUT`; `loan.constant-error-codes.ts` содержит `export const LOAN_ERROR_REASONS = {` и `export const LOAN_INVALID_INPUT`.
3. §10: участок `docs/wire-contract.md` от строки, начинающейся с `## 10. `, до строки, начинающейся с `## 11. `; строка участка, содержащая `` `shared/kernel/app-error.ts` ``, начинается с `| модель ошибки и фабрики по коду |` и содержит `AppErrors`; в участке нет подстроки `модель ошибки приложения, девять кодов`.
4. §6: участок от строки `## 6. ` до строки `## 7. `; в нём ровно одна строка с `AppErrors`, и она содержит каждую из подстрок: `shared/kernel/app-error.ts`, `ERROR_REASONS`, `FIELD_REASONS`, `APP_ERROR_DOMAIN`, `*_ERROR_REASONS`, `*_ERROR_DOMAIN`, `` `string` ``, `architecture.md`, `§1`.
5. Точный набор правок: `spawnSync("git", ["diff", "--name-only", "b11adaf", "--", "nest-library", "docs"], { encoding: "utf8" })` — код 0, и отсортированный список путей в точности равен отсортированному списку из десяти путей `nest-library/src/...` этого плана плюс `docs/wire-contract.md` (одиннадцать путей).
Успех — печать `CLEANUP OK` и код 0; иначе все `FAIL:` и код 1.

Документы планирования и проверочные программы не коммитить.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-cleanup.cjs</automated>
    <automated>node .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-factories.cjs</automated>
  </verify>
  <acceptance_criteria>
    - `npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — код 0, последняя строка `SMOKE PASSED 36/36`.
    - `check-cleanup.cjs` печатает `CLEANUP OK`, `check-factories.cjs` по-прежнему печатает `FACTORIES OK`; обе — код 0.
    - `grep -rnw "ErrorReason\|BookErrorReason\|LoanErrorReason" nest-library/src nest-library/test` — пусто (код выхода 1).
    - `grep -n "модель ошибки и фабрики по коду" docs/wire-contract.md` — одна строка.
    - `grep -n "export type FieldReason" nest-library/src/shared/kernel/field-reasons.ts` — одна строка.
  </acceptance_criteria>
  <done>Три мёртвых экспорта удалены, FieldReason на месте; §10 называет app-error.ts «модель ошибки и фабрики по коду», §6 фиксирует правило сборки ошибки фабрикой и констант причин и доменов; изменены ровно десять файлов кода и wire-contract.md; build, smoke 36/36, CLEANUP OK и FACTORIES OK зелёные; два коммита (код и документ).</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| приложение → клиент (тело ошибки) | ошибка приложения становится `type`, `detail`, `errors[]` ответа: рукописный код или причина уходят клиенту как машинное опознание ошибки |
| ветка INTERNAL фильтра → клиент | неизвестное исключение; внутренний текст не должен уйти наружу, `INTERNAL_ERROR` пересобирается в этой задаче |
| реестр npm → `node_modules` | `npm ci` в свежем worktree |

## STRIDE Threat Register

ASVS level 1, блокирующий порог — `high`.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-gbn-01 | Information Disclosure | `app-error-filter.ts` `INTERNAL_ERROR` → `toProblemDetails` (ветка INTERNAL) | medium | mitigate | Задача 2: `INTERNAL_ERROR` собирается `AppErrors.internal` с тем же сообщением, причиной и доменом; `problem-details.ts` не меняется (проверка 7 в `check-factories.cjs` и проверка 5 в `check-cleanup.cjs` — изменены только файлы плана); случай smoke `GET /books/:id storage failure 500` требует `about:blank`, общий `detail`, отсутствие текста исключения и `errors` |
| T-gbn-02 | Tampering | опознание ошибки на проводе (`code`, `reason`, `domain`) во всех девяти местах сборки | low | mitigate | Код ставит только фабрика: литерал кода в `src` есть лишь в `app-error.ts`, по одному на код (проверки 1–3 `check-factories.cjs`); причина и домен — только константы наборов (проверка 4); smoke сверяет `type` по причине в каждом случае отказа |
| T-gbn-03 | Tampering | таблица `ERROR_BY_HTTP_STATUS` фильтра | low | mitigate | Ключи, коды, причины и сообщения прежние (задача 2, перестройки фильтра нет); случаи smoke «неизвестный маршрут → 404 `ROUTE_NOT_FOUND`» и «битый JSON → 400 `MALFORMED_REQUEST`» ловят подмену статуса или причины |
| T-gbn-SC | Tampering | `npm ci --prefix nest-library` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; `package.json` и `package-lock.json` не меняются — охраняется проверкой области (проверка 7 `check-factories.cjs`, проверка 5 `check-cleanup.cjs`) |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm ci --prefix nest-library`, если нет `nest-library/node_modules`):

1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — код 0, последняя строка `SMOKE PASSED 36/36`.
3. `grep -rln 'code: "' nest-library/src` — ровно `nest-library/src/shared/kernel/app-error.ts`.
4. `node .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-factories.cjs` — `FACTORIES OK`, код 0.
5. `node .planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/check-cleanup.cjs` — `CLEANUP OK`, код 0.
6. Три коммита кода и один коммит документа со scope `quick-261013-gbn`; PLAN, SUMMARY, STATE и проверочные программы исполнителем не закоммичены.
</verification>

<success_criteria>
- Все пять пунктов решения WR-04 выполнены: фабрики `AppErrors` по одной на код в ядре; девять мест собраны фабриками, литерал кода только в `app-error.ts`; причина и домен только константами наборов, тип остаётся `string`; `ErrorReason`, `BookErrorReason`, `LoanErrorReason` удалены, `FieldReason` на месте; §6 и §10 `docs/wire-contract.md` обновлены.
- Поведение не изменилось: smoke 36/36, фильтр не перестроен, `throw` и `new Map` — каждый в своём единственном файле, комментариев в коде нет.
</success_criteria>

<output>
Create `.planning/quick/261013-gbn-fabriki-oshibok-po-resheniyu-wr-04-v-pla/261013-gbn-SUMMARY.md` when done
</output>
