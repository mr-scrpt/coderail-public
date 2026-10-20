---
phase: 261015-pts
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261015-pts]
files_modified:
  - nest-library/src/modules/book/application/ports/book.port-query.ts
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts
  - nest-library/src/modules/book/api/book.api.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/app.module.ts
  - nest-library/test/smoke.ts
  - nest-library/test/check-imports.ts
  - docs/architecture.md
  - nest-library/README.md
  - .claude/skills/symmetry/examples.md
  - .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs
files_deleted:
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts
  - nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts

estimate:
  tokens: 115000
  raw_tokens: 115000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "`POST /loans` отвечает как раньше (случаи 42–49 прогона зелёные), но вопрос «есть ли книга» идёт через публичный API книг: в модуле выдач нет ни адаптера над таблицей книг, ни строки, ведущей в модуль книг; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 85 files`, последняя `SMOKE PASSED 83/83`"
    - "Книги отдают наружу ровно одно: `nest-library/src/modules/book/api/book.api.ts` — интерфейс `BookApi` с единственным методом `existsById(id: string): Promise<boolean>` и токен `BOOK_API`, без импортов; `book.module.ts` привязывает токен фабрикой к читающему порту книг (у порта новый метод `existsById`, третья форма §4) и экспортирует только его"
    - "Связь порта выдач с API книг есть только в сборке: `app.module.ts` вызывает `LoanModule.register` один раз; во время работы `BOOK_PORT_QUERY`, `BOOK_API` и `LOAN_BOOK_PORT_QUERY` — один и тот же объект `MemoryBookRepositoryQuery`, а подмена `BOOK_PORT_QUERY` в тестовом модуле доходит и до `BOOK_API`, и до порта выдач — `check.cjs code` печатает `CHECK OK code`"
    - "Проверка импортов знает зону `api`: временные файлы дают `cross-module` (слой выдач → API книг), `api-only-from-module` (слой книг → свой API) и `api` (API → слой своего модуля); после их удаления — `IMPORTS PASSED 85 files`"
    - "Документы тем же решением: `docs/architecture.md` (статус, §1, подраздел «Связи между модулями» в §2, §3, §6 — двадцать семь видов и таблица «Публичный API модуля», §9), `nest-library/README.md`, примеры 1 и 3 скила симметрии; `docs/wire-contract.md` и ведомость `06-REVIEW-DISPOSITION.md` не тронуты — `check.cjs docs` печатает `CHECK OK docs`"
  artifacts:
    - path: "nest-library/src/modules/book/api/book.api.ts"
      provides: "публичный API книг: интерфейс и токен, без импортов"
      contains: 'export const BOOK_API = Symbol("BookApi");'
    - path: "nest-library/src/modules/book/book.module.ts"
      provides: "привязка BOOK_API к читающему порту книг и единственный экспорт модуля"
      contains: "exports: [BOOK_API]"
    - path: "nest-library/src/modules/loan/loan.module.ts"
      provides: "динамический модуль выдач, внешний порт получает из сборки"
      contains: 'static register(wiring: { imports: NonNullable<DynamicModule["imports"]>; providers: Provider[] }): DynamicModule'
    - path: "nest-library/src/app.module.ts"
      provides: "сборка: единственное место связи порта выдач с API книг"
      contains: "LoanModule.register("
    - path: "nest-library/test/check-imports.ts"
      provides: "зона api и причины api-only-from-module, api"
      contains: '"api-only-from-module"'
    - path: "docs/architecture.md"
      provides: "правило связей между модулями и механика Nest"
      contains: "### Связи между модулями"
    - path: "nest-library/README.md"
      provides: "каталог двадцати семи видов, счёт 60 + 25 = 85"
      contains: "## Каталог двадцати семи видов файлов"
    - path: ".planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs"
      provides: "сверка кода, связей во время работы и документов; входит в коммит каждой из трёх задач (факт 9)"
      contains: "CHECK OK"
  key_links:
    - from: "nest-library/src/app.module.ts"
      to: "BOOK_API из nest-library/src/modules/book/api/book.api.ts"
      via: "провайдер LOAN_BOOK_PORT_QUERY в LoanModule.register, фабрика с аннотациями типов"
      pattern: 'useFactory: \(books: BookApi\): LoanBookPortQuery => books'
    - from: "nest-library/src/modules/book/book.module.ts"
      to: "BOOK_PORT_QUERY (MemoryBookRepositoryQuery)"
      via: "провайдер BOOK_API фабрикой от читающего порта книг"
      pattern: 'useFactory: \(books: BookPortQuery\): BookApi => books'
    - from: "nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts (без изменений)"
      to: "LOAN_BOOK_PORT_QUERY из провайдеров сборки"
      via: "LoanModule.register добавляет wiring.providers к своим провайдерам"
      pattern: '\.\.\.wiring\.providers'
    - from: "nest-library/test/check-imports.ts zoneOf"
      to: "nest-library/src/modules/<m>/api/*"
      via: "третий сегмент пути"
      pattern: 'parts\[2\] === "api"'
---

<objective>
Связи между модулями по решению человека 2026-10-15: книги отдают публичный API, выдачи получают его в сборке. Правило: модуль владеет своими таблицами, чужую таблицу никто не читает; у чужого хранится только идентификатор, а факт на момент события копируется в свою запись; модуль отдаёт наружу только публичный API в папке `api/`; потребитель объявляет свой порт и из соседа не импортирует ничего ни на одном уровне; связывает порт потребителя с API владельца только сборка (`app.module.ts`); много связей сквозь модули означает, что модули надо слить. Квик по существу закрывает IN-01 второго обзора фазы 6 (выдачи читали таблицу книг своим литералом имени, `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md:118`); ведомость `06-REVIEW-DISPOSITION.md` не трогать.

Purpose: правило симметрии проекта (корневой `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`) и образцы человека — Cockburn (порты объявляет приложение, адаптеры подключает конфигуратор), Seemann (Composition Root), Spring Modulith (внутренние пакеты модуля закрыты, наружу только API), Vault (модуль получает `SystemView` от ядра при монтировании и не импортирует другой модуль), Shopify (компонент владеет своими данными исключительно), eshop (строка заказа хранит копию имени и цены товара).

Output: новый файл `book.api.ts`, правки шести файлов кода и двух программ `test/`, удаление двух файлов выдач, правила зоны `api` в проверке импортов; три документа; программа сверки `check.cjs` в папке квика. Три коммита, в каждом — `check.cjs` со своими пунктами (факты 9 и 10): tracer «связь через API в сборке», правила зоны `api` в проверке импортов, документы.
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.claude/skills/symmetry/SKILL.md

Факты сняты при планировании 2026-10-15 живым наблюдением на HEAD `fbe6a97` (рабочее дерево по `nest-library/`, `docs/`, `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/` чистое). База всех сравнений — `fbe6a97`: коммит плана трогает только `.planning/`.

**Факт 1. Сейчас.** В `nest-library/src` 86 файлов `.ts`, файлов видов 61, видов 26; прогон `IMPORTS PASSED 86 files`, `SMOKE PASSED 83/83`. Шаг `ensureBookExists` сценария `nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts` спрашивает порт выдач `LoanBookPortQuery` (`nest-library/src/modules/loan/application/ports/loan-book.port-query.ts`: `existsById(id: string): Promise<boolean>`, токен `LOAN_BOOK_PORT_QUERY`); реализация — адаптер `memory-loan-book.repository-query.ts` над таблицей книг по своему литералу имени из `memory-loan-book.record.ts`. `BookModule` ничего не экспортирует, `LoanModule` — статический модуль с привязкой `LOAN_BOOK_PORT_QUERY` к этому адаптеру. После квика: 85 файлов в `src` (87 с прогоном и проверкой), файлов видов 60, видов 27 (новый вид `api`: в имени `book.api.ts` три части, вид — предпоследняя), вне каталога по-прежнему 25. Сценарий выдачи, порт выдач `loan-book.port-query.ts` и случаи прогона не меняются.

**Факт 2. Форма описания задачи проверена на копии.** При планировании `nest-library` скопирован в scratchpad (проект не тронут), на копии сделаны ровно правки задачи 1. Итог: `tsc` — код 0; `IMPORTS PASSED 85 files`; `SMOKE PASSED 83/83`; в собранном `AppModule` три токена `BOOK_PORT_QUERY`, `BOOK_API`, `LOAN_BOOK_PORT_QUERY` дают один объект класса `MemoryBookRepositoryQuery`; при `overrideProvider(BOOK_PORT_QUERY).useValue(stub)` и `BOOK_API`, и `LOAN_BOOK_PORT_QUERY` дают `stub`. Три временных файла шага 4 задачи 2 дали ровно четыре строки:
- `IMPORT VIOLATION src/modules/book/api/probe-api-source.ts -> ../application/ports/book.port-query (api)`
- `IMPORT VIOLATION src/modules/book/application/probe-own-api.ts -> ../api/book.api (api-only-from-module)`
- `IMPORT VIOLATION src/modules/loan/application/ports/probe-book-api.ts -> ../../../book/api/book.api (cross-module)`
- `IMPORTS FAILED 3 violations in 88 files`

Временный файл прямо в `modules/loan/application/` с путём импорта `../../../book/api/book.api` дал `(unresolved)`: от корня `application/` этот путь ведёт в `src/book/api/book.api`, которого нет. Путь из описания задачи верен на уровень глубже — поэтому первый временный файл лежит в `application/ports/` (внутри `application/`). Без нового правила со стороны цели второй временный файл получал бы метку `(application)`, а не `(api-only-from-module)`.

**Факт 3. Прогон.** `nest-library/test/smoke.ts:239-242` объявляет `failingBookPort: BookPortQuery` объектом с методами `getBook` и `listBooks`; новый метод интерфейса без строки в этом объекте не компилируется. Поэтому прогон получает ровно одну строку — `existsById` с тем же отказом `Promise.reject(new Error(STORAGE_FAILURE))`; случаи, их имена и `TOTAL_CASES = 83` не меняются. Подмена `BOOK_PORT_QUERY` (`smoke.ts:245-248`) доходит до `BOOK_API` через фабрику — это проверяет пункт C7 `check.cjs`, а не новый случай прогона.

**Факт 4. Образцы формы в коде.**
- Метод проверки наличия в адаптере: `existsByBookId` в `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts:50-52` — `async`, после метода списка, через пустую строку.
- Порт с токеном в одном файле: `loan-book.port-query.ts` (интерфейс, пустая строка, `export const … = Symbol("…")`, импортов нет) — та же форма у `book.api.ts`.
- Пары импортов значения и типа из одного файла — двумя строками (`import { MEMORY_STORE } …` и `import type { MemoryStore } …`); типы Nest — через `import type` (`nest-library/src/shared/infrastructure/http/http-replier.ts:1`: `import type { Provider } from "@nestjs/common";`).
- Самая длинная строка в `check-imports.ts` и `*.module.ts` — 124 знака; длиннее не писать.

**Факт 5. Проверка импортов сейчас** (`nest-library/test/check-imports.ts`): `zoneOf` (строки 28–58) берёт зону модуля из третьего сегмента пути (`domain`, `application`, `infrastructure`, иначе `outside`); `packageViolates` (95–103); `relativeViolates` (105–134) — сначала `cross-module` между модулями, затем правило по зоне источника; свободные файлы (строка 156) — корень `src`, `bootstrap/`, `*.module.ts`; они остаются свободными (описание задачи). Сейчас файл в `modules/book/api/` получил бы `outside-table`.

**Факт 6. Места в документах** (номера строк на `fbe6a97`). `docs/architecture.md`: строка статуса 12; §1 — абзац 29, дерево 31–49, таблица импортов 68–74, абзац 76; §2 — 78–84; §3 — абзац 105; §6 — 147, таблица HTTP 181–189, «Сборка» 191; §9 — 228–237. `nest-library/README.md`: 30 (раскладка модуля), 39 (правило и проверка импортов), 48 (строка `POST /loans`), 52 (абзац о двух портах), 231 (заголовок каталога), 247 (абзац стороны чтения), 254–255 (`port-query`, `repository-query`), 263 (`record`), 269–277 (HTTP), 279 («Сборка»), 288 (счёт по видам), 298–300 (модули), 328 (итог). `.claude/skills/symmetry/examples.md`: 3, 9, 58. В `docs/wire-contract.md` удаляемые файлы не упоминаются.

**Факт 7. Источники сверены при планировании.** `vault/mount.go:1824` (репозиторий Vault в `/home/mr/Hellkitchen/selfspace/references/vault`) — `func (c *Core) newLogicalBackend(ctx context.Context, entry *MountEntry, sysView logical.SystemView, view logical.Storage)`. eshop `src/Ordering.API/Application/Commands/CreateOrderCommandHandler.cs:42-45` — цикл `order.AddOrderItem(item.ProductId, item.ProductName, item.UnitPrice, …)`. Shopify — Kirsten Westeinde, «Deconstructing the Monolith: Designing Software that Maximizes Developer Productivity», Shopify Engineering, 2019-02-21: «Each component defined a clean dedicated interface with domain boundaries expressed through a public API and took exclusive ownership of its associated data». Spring Modulith, справочник, раздел Fundamentals: базовый пакет модуля — API-пакет, единственный, на который разрешены ссылки других модулей; подпакеты внутренние, «must not be referred to from other modules»; проверка — `ApplicationModules.of(Application.class).verify()`. Seemann — Composition Root (статья в блоге ploeh 2011-07-28 и книга «Dependency Injection in .NET», 2011): единственное место приложения, где модули собираются вместе, у точки входа.

**Факт 8. Worktree.** В свежем worktree нет `nest-library/node_modules` и `nest-library/dist` (оба в `.gitignore`). Два удаления объявлены в `files_deleted` — по ним страж уборки worktree их пропустит.

**Факт 9. Коммит программы сверки** (ревизия плана 2026-10-15 по замечанию проверяющего: у `check.cjs` не было владельца коммита). `check.cjs` входит в коммит каждой задачи плана: задача 1 создаёт её со стадией `code`, задача 2 дописывает пункт C9, задача 3 — стадию `docs`. Основание в воркфлоу: исполнитель коммитит каждую задачу атомарно (`.claude/gsd-core/workflows/quick.md:505`), а запрет на коммит у него касается только SUMMARY.md, STATE.md и PLAN.md (`quick.md:508`); список файлов итогового коммита оркестратора (`quick.md:685-692`) программы сверки не содержит, а при исполнителе в worktree незатреканный файл не переходит в основную ветку слиянием (`quick.md:524-536` сливает ветку worktree, то есть её коммиты). Это расхождение с формой квиков 261015-cxd и 261015-j00 (там программа оставалась незатреканной до коммита оркестратора, `261015-j00-PLAN.md` факт 7) — причина записана здесь, по правилу симметрии корневого `CLAUDE.md`.

**Факт 10. Размер плана** (ревизия плана 2026-10-15 по замечанию проверяющего о размере задачи 1). Квик — один план (`.claude/gsd-core/workflows/quick.md:325`: «Create a SINGLE plan with 1-3 focused tasks»), поэтому размер снят нарезкой внутри плана на три среза: задача 1 — tracer «связь через API в сборке»; задача 2 — правила зоны `api` в проверке импортов с красным доказательством; задача 3 — документы. В задаче 1 из проверки импортов остаётся одна ветка `zoneOf`: без неё `book.api.ts` получает `outside-table` (факт 5) и прогон задачи 1 красный. Каждая задача сначала дописывает свои пункты в `check.cjs` и показывает их красными, потом правит, проверяет сборкой, прогоном и `check.cjs` и коммитит — обрыв посреди плана оставляет дерево на зелёном коммите предыдущей задачи. Пороги уровня плана нарезка не снимает: путей в `files_modified` 12 и два удаления при пороге предупреждения проверяющего 10; оценка 115 000 токенов при бюджете 100 000 (`gsd_run query estimate-check --tokens 115000 --calibrated`: `over_budget: true`, отношение 1,15, уверенность low — замеров калибровки ноль). Снять их можно только вторым квиком или урезанием описания задачи; ни то, ни другое план не делает. В SUMMARY — фактическое число путей каждого коммита и дошёл ли исполнитель до конца в одном запуске.

**Покрытие описания задачи.**

| Пункт описания | Где |
|---|---|
| (1) `existsById` в порте и адаптере книг | задача 1, шаг 2 |
| (2) `book.api.ts`: `BookApi`, `BOOK_API`, без импортов | задача 1, шаг 2 |
| (3) `book.module.ts`: провайдер `BOOK_API` и `exports: [BOOK_API]` | задача 1, шаг 2 |
| (4) `loan-book.port-query.ts` без изменений | задача 1, шаг 3; C5 |
| (5) удалить два файла выдач | задача 1, шаг 3; C1 |
| (6) `LoanModule.register`, без привязки порта книги, grep пуст | задача 1, шаг 3; C5 |
| (7) `app.module.ts`, прогон с подменой, 83 случая | задача 1, шаги 4–5, 7; C6–C8 |
| (8) зона `api` в проверке импортов, красное доказательство, 85 файлов | задача 1, шаг 6 (зона); задача 2, шаги 2 и 4 (правила, красное доказательство); C9 |
| (9) `docs/architecture.md`: статус, §1, §2, §3, §6, §9 | задача 3, A1–A8; D1–D6 |
| (10) `nest-library/README.md` | задача 3, R1–R11; D7–D9 |
| (11) `examples.md`: строка 3, примеры 1 и 3 | задача 3, E1–E3; D10 |
| `wire-contract.md` и ведомость не трогать | D11 |
| Проверка описания | `<verification>` |
</context>

<tasks>

<task type="tracer">
  <name>Задача 1: выдача спрашивает книгу через публичный API книг, связь только в сборке; проверка импортов узнаёт папку api</name>
  <files>.planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs, nest-library/src/modules/book/application/ports/book.port-query.ts, nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts, nest-library/src/modules/book/api/book.api.ts, nest-library/src/modules/book/book.module.ts, nest-library/src/modules/loan/loan.module.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts (удалить), nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts (удалить), nest-library/src/app.module.ts, nest-library/test/smoke.ts, nest-library/test/check-imports.ts</files>
  <read_first>nest-library/src/modules/book/book.module.ts, nest-library/src/modules/book/application/ports/book.port-query.ts, nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts, nest-library/src/modules/loan/loan.module.ts, nest-library/src/modules/loan/application/ports/loan-book.port-query.ts, nest-library/src/modules/loan/application/mutations/create-loan.mutation.ts, nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.repository-query.ts, nest-library/src/app.module.ts, nest-library/src/shared/infrastructure/http/http-replier.ts, nest-library/test/check-imports.ts, nest-library/test/smoke.ts (строки 1–12 и 235–250)</read_first>
  <precondition>`git diff --quiet fbe6a97 HEAD -- nest-library docs CLAUDE.md .claude/CLAUDE.md .claude/skills` даёт код 0 и `git status --porcelain -- nest-library docs .claude/skills` печатает пусто: с базы плана эти пути никто не менял. Иначе остановиться и записать вывод в SUMMARY.</precondition>
  <action>
Шаг 0. Если в checkout нет `nest-library/node_modules` — `npm --prefix nest-library ci` (факт 8). Проверить предусловие двумя командами из `<precondition>`. Собрать нетронутое дерево: `npm --prefix nest-library run build`.

Шаг 1. Программа сверки (сначала проверка, потом код). Написать `.planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs` — CommonJS, только встроенные модули `node:` и пакеты из `nest-library/node_modules`; корень репозитория — `path.resolve(__dirname, "../../..")`, от текущего каталога не зависит; константа базы `fbe6a97`; аргумент — стадия `code` или `docs`. Стадии — таблица «имя стадии → список пунктов», чтобы задачи 2 и 3 дописывали свои пункты, не трогая готовых (факт 10); стадия, которой в таблице нет, — находка `CHECK FAULT stage <имя>`. Каждый пункт — отдельная функция; исключение внутри пункта становится его находкой, программа не падает со стеком. Находка — строка `CHECK FAULT <id> <подробность>`; в конце `CHECK OK <стадия>` и код 0, если находок нет, иначе код 1. Списки путей и ожидаемые строки — константами в самой программе. Git зовётся через `child_process.execFileSync` с `cwd` корня. Пункты стадии `code` этой задачи — C1–C8, C10, C11 (C9 дописывает задача 2):
- C1 дерево: `nest-library/src/modules/book/api/book.api.ts` есть; двух удаляемых файлов из `files_deleted` нет; файлов `.ts` под `nest-library/src` ровно 85.
- C2 API книг: в `book.api.ts` нет строки, начинающейся с `import`; есть строки `export interface BookApi {`, `  existsById(id: string): Promise<boolean>;` и `export const BOOK_API = Symbol("BookApi");`; между открывающей и закрывающей скобкой интерфейса ровно одна непустая строка.
- C3 порт и адаптер книг: в `book.port-query.ts` подстрока `existsById` ровно одна, строка `  existsById(id: string): Promise<boolean>;` стоит сразу за строкой с `listBooks(`; в `memory-book.repository-query.ts` есть `async existsById(id: string): Promise<boolean> {` и следующая непустая строка `return this.table.has(id);`.
- C4 модуль книг: в `book.module.ts` есть `useFactory: (books: BookPortQuery): BookApi => books`, `inject: [BOOK_PORT_QUERY]` и `exports: [BOOK_API]`, подстрока `exports:` ровно одна.
- C5 модуль выдач: ни один файл под `nest-library/src/modules/loan` не совпадает с регулярным выражением из пункта (6) описания — `modules/book`, `BookModule`, `MEMORY_LOAN_BOOK` или имя таблицы книг в двойных кавычках (каждое совпадение — путь:строка в находке); `loan.module.ts` содержит `@Module({})`, `static register(wiring: { imports: NonNullable<DynamicModule["imports"]>; providers: Provider[] }): DynamicModule`, `...wiring.imports`, `...wiring.providers` и не содержит токена порта книги выдач; `loan-book.port-query.ts` не изменён с базы (`git diff --quiet`).
- C6 сборка: в `app.module.ts` подстрока `LoanModule.register` ровно одна; есть `imports: [BookModule]`, `useFactory: (books: BookApi): LoanBookPortQuery => books`, `inject: [BOOK_API]`, `AppConfigModule`.
- C7 связи во время работы: если `PORT` не задан — выставить `"0"` (схема окружения требует порт); подключить `reflect-metadata` и `@nestjs/testing` из `nest-library/node_modules`, `AppModule` и токены `BOOK_PORT_QUERY`, `BOOK_API`, `LOAN_BOOK_PORT_QUERY` из `nest-library/dist/src/…`. (а) Собрать `Test.createTestingModule({ imports: [AppModule] }).compile()`; через `get(token, { strict: false })` все три токена дают один и тот же объект, имя его конструктора `MemoryBookRepositoryQuery`; печать `WIRING real OK`. (б) Собрать тот же модуль с `.overrideProvider(BOOK_PORT_QUERY).useValue(stub)`, где `stub` — объект с тремя асинхронными методами `getBook`, `listBooks`, `existsById`; `BOOK_API` и `LOAN_BOOK_PORT_QUERY` дают ровно `stub`; печать `WIRING override OK`. Оба модуля закрыть в `finally`.
- C8 прогон: `git diff --numstat fbe6a97 -- nest-library/test/smoke.ts` даёт одну добавленную и ноль удалённых строк, добавленная строка — `  existsById: () => Promise.reject(new Error(STORAGE_FAILURE)),`; строка `const TOTAL_CASES = 83;` на месте.
- C10 пакеты: `git diff --quiet fbe6a97 -- nest-library/package.json nest-library/package-lock.json` — код 0.
- C11 объём: изменённые с базы пути под `nest-library` (`git diff --name-only fbe6a97 -- nest-library` плюс `git ls-files --others --exclude-standard -- nest-library`) — ровно десять путей задачи 1 (восемь файлов из `<files>` задачи 1 без `check.cjs` и два удаления).

Пункт C9 пишет задача 2, стадию `docs` (D1–D12) — задача 3, каждая первым своим шагом. Запустить `node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs code` на нетронутом дереве: код 1 и строки `CHECK FAULT`; первые строки вывода — в SUMMARY как красное доказательство задачи 1. Код 0 на нетронутом дереве — ошибка программы: исправить её, а не дерево.

Шаг 2. Книги (пункты 1–3 описания).
- `nest-library/src/modules/book/application/ports/book.port-query.ts`: в интерфейс `BookPortQuery` после `listBooks` строка `existsById(id: string): Promise<boolean>;` — третья форма метода читающего порта (`docs/architecture.md` §4), как `existsByBookId` у выдач.
- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book.repository-query.ts`: после метода `listBooks`, через пустую строку, метод `async existsById(id: string): Promise<boolean>`, тело — одна строка, возврат `this.table.has(id)` (форма факта 4).
- Новый `nest-library/src/modules/book/api/book.api.ts`: интерфейс `BookApi` с единственным методом `existsById(id: string): Promise<boolean>`, пустая строка, `export const BOOK_API = Symbol("BookApi");`. Импортов нет (файлам `api/` разрешён только `shared/kernel`, а этому не нужен и он). Типы свои: интерфейс не выводится из порта книг.
- `nest-library/src/modules/book/book.module.ts`: импорты — после двух строк `shared` пара `import { BOOK_API } from "./api/book.api";` и `import type { BookApi } from "./api/book.api";`, сразу за строкой импорта `BOOK_PORT_QUERY` строка `import type { BookPortQuery } from "./application/ports/book.port-query";`. В `providers` сразу за привязкой `BOOK_PORT_QUERY` одной строкой провайдер `{ provide: BOOK_API, useFactory: (books: BookPortQuery): BookApi => books, inject: [BOOK_PORT_QUERY] }`; после массива `providers` — `exports: [BOOK_API]`; больше модуль не экспортирует ничего.

Шаг 3. Выдачи (пункты 4–6 описания).
- `nest-library/src/modules/loan/application/ports/loan-book.port-query.ts` не трогать.
- Удалить через `git rm` `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts` и `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts`.
- `nest-library/src/modules/loan/loan.module.ts` — динамический модуль. Импорты: `import { Module } from "@nestjs/common";` и следом `import type { DynamicModule, Provider } from "@nestjs/common";`; импорты токена порта книги выдач и удалённого адаптера убрать, остальные оставить в прежнем порядке. Класс `LoanModule` с пустым `@Module({})` и статическим методом `register(wiring: { imports: NonNullable<DynamicModule["imports"]>; providers: Provider[] }): DynamicModule`, который возвращает `{ module: LoanModule, imports: [MemoryPersistenceModule, ...wiring.imports], controllers: [LoanController], providers: [provideHttpReplier(), привязка LOAN_PORT_MUTATION, привязка LOAN_PORT_QUERY, CreateLoanMutation, GetLoanQuery, ListLoansQuery, ...wiring.providers] }` — привязки и классы те же, что сейчас, в том же порядке. Привязки порта книги выдач в файле нет: её даёт сборка.

Шаг 4. Сборка (пункт 7). `nest-library/src/app.module.ts`: импорты по пути — `Module`, `AppConfigModule`, пара `BOOK_API` и `import type { BookApi }` из `./modules/book/api/book.api`, `BookModule`, пара `LOAN_BOOK_PORT_QUERY` и `import type { LoanBookPortQuery }` из `./modules/loan/application/ports/loan-book.port-query`, `LoanModule`. `@Module({ imports: [AppConfigModule, BookModule, LoanModule.register({ imports: [BookModule], providers: [{ provide: LOAN_BOOK_PORT_QUERY, useFactory: (books: BookApi): LoanBookPortQuery => books, inject: [BOOK_API] }] })] })`, разбитый по строкам не длиннее 124 знаков; объект провайдера — одной строкой. Аннотации типов фабрики оставить: они заставляют компилятор проверить, что форма API книг подходит под порт выдач. `LoanModule.register` в файле ровно один раз.

Шаг 5. Прогон (факт 3). `nest-library/test/smoke.ts`: в объект `failingBookPort` после строки `listBooks` одна строка `  existsById: () => Promise.reject(new Error(STORAGE_FAILURE)),`. Больше в файле ничего не менять: случаи, их имена и `TOTAL_CASES` прежние.

Шаг 6. Проверка импортов узнаёт папку `api` (часть пункта 8; правила зоны — задача 2). `nest-library/test/check-imports.ts`, `zoneOf`: в ветке `modules` перед проверкой `domain` — путь `modules/<m>/api/*` (`parts.length >= 4 && parts[2] === "api"`) даёт `zone("api", module)`. Больше в этом файле в задаче 1 ничего не менять. Без этой ветки `book.api.ts` получает `outside-table` (факт 5) и прогон красный — поэтому она в tracer (факт 10).

Шаг 7. `npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 85 files`, последняя `SMOKE PASSED 83/83`; `node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs code` — строки `WIRING real OK`, `WIRING override OK`, `CHECK OK code`. Находку чинить в коде, а не ослаблением пункта.

Шаг 8. Закоммитить ровно одиннадцать путей: десять путей задачи 1 (восемь файлов из `<files>` без `check.cjs` и два удаления) и `check.cjs` (факт 9) — сообщением `feat(quick-261015-pts): books expose a public API, loans get the book port from the composition root` со строками атрибуции, которые даёт исполнителю его системное напоминание. После коммита `git ls-files --error-unmatch .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs` — код 0.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs code</automated>
  </verify>
  <done>Красное доказательство `check.cjs code` на нетронутом дереве — в SUMMARY. Сборка — код 0; прогон — `IMPORTS PASSED 85 files` и `SMOKE PASSED 83/83`; `check.cjs code` печатает `WIRING real OK`, `WIRING override OK`, `CHECK OK code`. Коммит `feat(quick-261015-pts): books expose …` содержит ровно одиннадцать путей, среди них `check.cjs`; `git ls-files --error-unmatch` по `check.cjs` — код 0.</done>
</task>

<task type="auto">
  <name>Задача 2: проверка импортов стережёт папку api — причины api и api-only-from-module, красное доказательство временными файлами</name>
  <files>.planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs, nest-library/test/check-imports.ts</files>
  <read_first>nest-library/test/check-imports.ts, .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs</read_first>
  <action>
Шаг 1. Пункт C9 (сначала проверка). Дописать в стадию `code` программы `check.cjs` пункт C9 проверки импортов: в `check-imports.ts` есть `parts[2] === "api"`, `zone("api", module)`, `source.kind === "application" || source.kind === "api"`, `source.kind === "api"` в правиле источника и `"api-only-from-module"`. Готовые пункты C1–C8, C10, C11 не менять. Запустить `node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs code` на дереве коммита задачи 1: код 1, находки только с меткой C9; первые строки вывода — в SUMMARY как красное доказательство задачи 2.

Шаг 2. Правила зоны `api` (пункт 8 описания). `nest-library/test/check-imports.ts` (ветка `zoneOf` уже есть с задачи 1):
- `packageViolates`: для зоны `api` пакеты как у `application` — условие `source.kind === "application" || source.kind === "api"`;
- `relativeViolates`: после проверки `cross-module` и объявления `sameModule` и `kernel`, до правил по зоне источника — (а) источник `api`: разрешён только `shared/kernel`, иначе причина `"api"`; (б) цель `api` того же модуля при источнике `domain`, `application` или `infrastructure` — причина `"api-only-from-module"`. Между модулями по-прежнему `cross-module` (проверка выше), правила `shared` и свободные файлы (корень, `bootstrap/`, `*.module.ts`) не меняются. Строки не длиннее 124 знаков (условие (б) можно вынести в именованную константу).

Шаг 3. `npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 85 files`, последняя `SMOKE PASSED 83/83`; `check.cjs code` — `WIRING real OK`, `WIRING override OK`, `CHECK OK code`.

Шаг 4. Красное доказательство проверки импортов (пункт 8). Временные файлы создаются только после сборки шага 3 и удаляются до любой следующей сборки, чтобы в `dist/` не попали. Создать три файла, в каждом — один импорт типа и один экспорт псевдонима этого типа:
- `nest-library/src/modules/loan/application/ports/probe-book-api.ts` — тип `BookApi` из `../../../book/api/book.api` (путь из описания; файл в `application/ports/`, а не в корне `application/` — факт 2);
- `nest-library/src/modules/book/application/probe-own-api.ts` — тип `BookApi` из `../api/book.api`;
- `nest-library/src/modules/book/api/probe-api-source.ts` — тип `BookPortQuery` из `../application/ports/book.port-query` (третий файл добавлен планировщиком: доказывает правило источника `api`).
Запустить `npm --prefix nest-library run check:imports` без пересборки: ровно четыре строки факта 2, код не 0. Удалить все три файла, повторить — `IMPORTS PASSED 85 files`; `git status --porcelain -- nest-library` не показывает ни одного временного файла. Вывод обоих запусков — в SUMMARY.

Шаг 5. Закоммитить ровно два пути — `nest-library/test/check-imports.ts` и `check.cjs` (факт 9) — сообщением `feat(quick-261015-pts): import check guards the api folder — api-only-from-module and api rules` со строками атрибуции.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs code</automated>
  </verify>
  <done>Красное доказательство C9 на дереве коммита задачи 1 — в SUMMARY. Сборка — код 0; прогон — `IMPORTS PASSED 85 files` и `SMOKE PASSED 83/83`; `check.cjs code` печатает `CHECK OK code`. Временные файлы дали ровно строки факта 2 (`api`, `api-only-from-module`, `cross-module`, `IMPORTS FAILED 3 violations in 88 files`) и удалены; `git status --porcelain -- nest-library` пуст. Коммит `feat(quick-261015-pts): import check …` содержит ровно два пути.</done>
</task>

<task type="auto">
  <name>Задача 3: документы тем же решением — architecture.md, README, примеры скила симметрии</name>
  <files>.planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs, docs/architecture.md, nest-library/README.md, .claude/skills/symmetry/examples.md</files>
  <read_first>docs/architecture.md, nest-library/README.md (строки 19–55 и 225–343), .claude/skills/symmetry/examples.md, .claude/skills/symmetry/SKILL.md, .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs</read_first>
  <action>
Первый шаг — стадия `docs` (сначала проверка). Дописать в `check.cjs` стадию `docs` — пункты D1–D12 ниже; стадию `code` не менять. Запустить `node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs docs` на дереве коммита задачи 2: код 1 и строки `CHECK FAULT`; первые строки вывода — в SUMMARY как красное доказательство задачи 3.

Правки — только перечисленные; остальной текст файлов байт в байт. `docs/wire-contract.md`, `.claude/skills/symmetry/SKILL.md`, `CLAUDE.md`, `.claude/CLAUDE.md` и `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md` не трогать. Правки, не названные в описании задачи, но нужные, чтобы документ не противоречил коду, помечены «следствие» — перечислить их в SUMMARY.

`docs/architecture.md` (пункт 9):
- A1 статус, строка 12: «двадцать шесть видов, 86 файлов в `src/` (88 с прогоном и проверкой импортов)» → «двадцать семь видов, 85 файлов в `src/` (87 с прогоном и проверкой импортов)»; остальной текст строки прежний.
- A2 §1, абзац строки 29 (следствие): «правило импортов ниже смотрит только на слой и на адаптер (`http`, `persistence`)» → «правило импортов ниже смотрит только на слой, на папку публичного API `api/` и на адаптер (`http`, `persistence`)».
- A3 §1, дерево модуля: сразу после строки `  <module>.module.ts` строка `  api/` и `*.api.ts`, где `*.api.ts` стоит в той же колонке, что `*.entity.ts` в строке `domain/`.
- A4 §1, таблица «Откуда | Куда можно»: после строки `modules/*/infrastructure` строка `` | `modules/*/api` | только `shared/kernel` | ``. Сразу после таблицы, перед абзацем «Первый слой назван `kernel`», новый абзац: папку `api/` модуля импортируют только файлы сборки — `<module>.module.ts` своего модуля и `app.module.ts`; импорт своего `api/` из `domain`, `application` или `infrastructure` того же модуля — нарушение `api-only-from-module`, из другого модуля — `cross-module`, как всякий импорт из чужого модуля; сам файл `api/` импортирует из проекта только `shared/kernel` (нарушение `api`); подробно — §2, «Связи между модулями». В абзаце обязательна подстрока «импортируют только файлы сборки».
- A5 §2, в конце раздела (после абзаца «Форма порта определяется назначением разговора…») подраздел `### Связи между модулями`. Первой строкой — решение человека 2026-10-15, по существу закрывает IN-01 второго обзора фазы 6 (выдачи читали таблицу книг своим литералом имени). Затем правило — шесть пунктов списка дословно: «модуль владеет своими таблицами, чужую таблицу никто не читает»; «у чужого хранится только идентификатор, а факт на момент события копируется в свою запись»; «модуль отдаёт наружу только публичный API в папке `api/`»; «потребитель объявляет свой порт и из соседа не импортирует ничего ни на одном уровне»; «связывает порт потребителя с API владельца только сборка (`app.module.ts`)»; «много связей сквозь модули означает, что модули надо слить». Затем механика Nest: (а) владелец — в `api/<module>.api.ts` интерфейс и токен того, что он отдаёт, типы свои; в `<module>.module.ts` токен привязан фабрикой к своему читающему порту (`useFactory: (books: BookPortQuery): BookApi => books`, `inject: [BOOK_PORT_QUERY]`) и экспортируется только он (`exports: [BOOK_API]`); метод API — та же третья форма читающего порта, `existsById` (§4); (б) потребитель — свой порт в `application/ports/` (`loan-book.port-query.ts`), адаптера у этого порта в модуле нет; модуль динамический: пустой `@Module({})` и статический `register(wiring)`, который принимает от сборки модули-источники (`imports`) и привязки внешних портов (`providers`) и добавляет их к своим; (в) сборка — `app.module.ts` вызывает `LoanModule.register({ imports: [BookModule], providers: [привязка LOAN_BOOK_PORT_QUERY фабрикой от BOOK_API] })`; аннотации типов фабрики (`(books: BookApi): LoanBookPortQuery => books`) заставляют компилятор проверить, что форма API владельца подходит под порт потребителя; (г) API есть только у модуля, у которого есть потребитель: сегодня одна связь — выдачи спрашивают у книг «есть ли книга», у выдачи хранится только `bookId`; у выдач API нет, соседи у них ничего не спрашивают, и это различие от вопроса, а не нарушение симметрии; (д) соблюдение проверяет `npm run check:imports` (`cross-module`, `api-only-from-module`, `api`, §1). Затем образцы списком: Cockburn — порты объявляет приложение, адаптеры к ним подключает конфигуратор; Seemann — Composition Root; Spring Modulith — внутренние пакеты модуля закрыты, наружу только API-пакет; Vault — модуль получает `SystemView` от ядра при монтировании (`vault/mount.go:1824`) и никогда не импортирует другой модуль; Shopify — компонент владеет своими данными исключительно и говорит с соседями через публичный API; eshop — строка заказа хранит копию имени и цены товара на момент заказа (`src/Ordering.API/Application/Commands/CreateOrderCommandHandler.cs:42-45`). Факты об источниках — факт 7.
- A6 §3, в конец абзаца «Технология хранения рождается в общей машинерии…» (строка 105) предложение: «Хранилище общее только как технология: таблицу читает только модуль, которому она принадлежит, чужую таблицу не читает никто (§2, «Связи между модулями»).»
- A7 §6: «Двадцать шесть видов.» → «Двадцать семь видов.». Между таблицей «### HTTP» и «### Сборка» подраздел `### Публичный API модуля` с таблицей `| Вид | Что в нём |` и строкой `*.api.ts`: интерфейс и токен того, что модуль отдаёт соседям; лежит в `modules/<module>/api/`; типы свои, импорт только `shared/kernel`; импортируют его только файлы сборки (§1, §2).
- A8 §9, после последнего пункта четыре пункта списка по факту 7: Mark Seemann (Composition Root, 2011); Spring Modulith (справочник, Fundamentals; `ApplicationModules.verify()`); HashiCorp Vault (`vault/mount.go:1824`, `newLogicalBackend`, `SystemView`); Shopify Engineering (Kirsten Westeinde, «Deconstructing the Monolith», 2019, цитата об исключительном владении данными).

`nest-library/README.md` (пункт 10):
- R1 строка 30 (следствие): «`<module>.module.ts` лежит в корне модуля» → «`<module>.module.ts` и папка `api/` (публичный API модуля: интерфейс и токен того, что модуль отдаёт соседям; есть только у модуля, у которого есть потребитель, — сегодня у книг) лежат в корне модуля».
- R2 строка 39 (следствие): к первому предложению добавить «; `modules/*/api` — только `shared/kernel`»; в описание проверки после «импорт из чужого модуля и из соседнего адаптера запрещён,» вставить «файл `api/` модуля импортируют только файлы сборки (импорт своего `api/` слоем своего модуля — `api-only-from-module`),».
- R3 строка `POST /loans` (48): «есть ли книга (`existsById`)» → «есть ли книга (`existsById`; реализацию этого порта даёт сборка из публичного API книг)».
- R4 абзац строки 52: предложение «Модуль книги модулю выдач ничего не отдаёт — порт объявляет тот, кому он нужен (раздел 2).» заменить на: «Порт объявляет тот, кому он нужен (раздел 2): книги отдают выдачам только публичный API `nest-library/src/modules/book/api/book.api.ts` (метод `existsById`, за ним — читающий порт книг), привязку порта выдач к этому API делает сборка `nest-library/src/app.module.ts` (`LoanModule.register`), модуль выдач из модуля книг не импортирует ничего, а таблицу книг читает только модуль книг (подраздел «Связи между модулями» раздела 2 `docs/architecture.md`).»
- R5 заголовок 231: «## Каталог двадцати семи видов файлов».
- R6 абзац 247: «поэтому `port-query` и `repository-query` у выдач имеют по два члена.» → «поэтому `port-query` у выдач имеет два члена; адаптера у этого порта в модуле выдач нет — реализацию даёт сборка из публичного API книг.»
- R7 строки каталога: у `*.repository-query.ts` (255) и `*.record.ts` (263) убрать члены — удалённые файлы выдач (вместе с запятой перед ними); строка `*.port-query.ts` (254) остаётся: все её члены живы.
- R8 между таблицей «### HTTP» и «### Сборка» подраздел `### Публичный API модуля`, таблица `| Вид | Слой | Что в нём | Члены |`, строка: `*.api.ts`; слой `api` (папка модуля); интерфейс и токен того, что модуль отдаёт соседям, типы свои, импорт только `shared/kernel`, импортируют его только файлы сборки; один член: API есть только у модуля, у которого есть потребитель, — книги отвечают выдачам «есть ли книга»; член `nest-library/src/modules/book/api/book.api.ts`.
- R9 счёт по видам (288): `repository-query` 3 → 2, `record` 3 → 2, после «`controller` 2,» вставить «`api` 1,»; «Итого 61 файл видов.» → «Итого 60 файлов видов.».
- R10 «Модули и точки входа» (298–300): `app.module.ts` — корневой модуль и единственное место связей между модулями: собирает `AppConfigModule`, `BookModule` и `LoanModule.register(...)`, где порт книги у выдач привязывается фабрикой к публичному API книг `BOOK_API`; `book.module.ts` (следствие) — к прежнему описанию добавить привязку публичного API `BOOK_API` к читающему порту книг и его экспорт, единственный экспорт модуля; `loan.module.ts` — модуль выдачи, динамический: `register` принимает от сборки модули-источники и привязку внешнего порта книги; импорт технологии хранения, привязка своих портов к адаптерам, реплаер.
- R11 итог (328): «Итог: 61 файл видов + 25 вне каталога = 86 в `src/`» → «Итог: 60 файлов видов + 25 вне каталога = 85 в `src/`»; «88 файлов `.ts` в проекте» → «87 файлов `.ts` в проекте». Строка 292 («Двадцать пять файлов…») прежняя.

`.claude/skills/symmetry/examples.md` (пункт 11):
- E1 строка 3: «Код описан на состоянии после квика `261015-j00` (2026-10-15).» → то же с `261015-pts`.
- E2 пример 1, строка 9: фрагмент «; адаптер — » с путём удаляемого адаптера выдач заменить на: «; адаптера у этого порта в модуле выдач нет — реализацию он получает в сборке `nest-library/src/app.module.ts` из публичного API книг `nest-library/src/modules/book/api/book.api.ts`, за которым стоит метод `existsById` читающего порта книг `nest-library/src/modules/book/application/ports/book.port-query.ts` — у книг тот же вопрос решён той же формой.»; остальной текст строки прежний.
- E3 пример 3, последний пункт списка (строка 58): «у выдач на один читающий порт больше: `nest-library/src/modules/loan/application/ports/loan-book.port-query.ts` отвечает на другой вопрос — есть ли книга (пример 1) — и остаётся портом выдач, двойника у книг не имеет; адаптера у выдач у него нет — реализацию даёт сборка из API книг. Зеркально у книг есть `nest-library/src/modules/book/api/book.api.ts` без двойника у выдач: API есть только у модуля, у которого есть потребитель, а выдачам соседи вопросов не задают (`docs/architecture.md` §2, «Связи между модулями»).» Пункт остаётся последней строкой файла.

Пункты стадии `docs` программы `check.cjs` (пишутся первым шагом этой задачи, до правок документов):
- D1 §2: в `docs/architecture.md` ровно одна строка `### Связи между модулями`, между `## 2. Владение портами` и `## 3. Хранилище`; её тело (до следующего заголовка `## `) содержит каждую подстроку: «модуль владеет своими таблицами», «чужую таблицу никто не читает», «факт на момент события копируется в свою запись», «только публичный API в папке `api/`», «из соседа не импортирует ничего ни на одном уровне», «только сборка (`app.module.ts`)», «модули надо слить», `LoanModule.register`, `BOOK_API`, `@Module({})`, `Cockburn`, `Seemann`, `Spring Modulith`, `SystemView`, `vault/mount.go:1824`, `Shopify`, `eshop`, `CreateOrderCommandHandler.cs:42-45`, `IN-01`.
- D2 §1: строка из `  api/`, пробелов и `*.api.ts` стоит сразу за строкой `  <module>.module.ts`; строка `` | `modules/*/api` | только `shared/kernel` | `` ровно одна; тело §1 содержит `api-only-from-module`, «импортируют только файлы сборки» и «на папку публичного API `api/`».
- D3 §3: тело содержит «Хранилище общее только как технология».
- D4 §6: тело содержит «Двадцать семь видов.»; `### Публичный API модуля` ровно один, после `### HTTP` и до `### Сборка`; есть строка, начинающаяся с `` | `*.api.ts` | ``.
- D5 счёт в статусе: `docs/architecture.md` содержит «двадцать семь видов, 85 файлов в `src/` (87 с прогоном и проверкой импортов)»; ни `docs/architecture.md`, ни `nest-library/README.md` не содержат подстрок «вадцать шесть видов» и «двадцати шести».
- D6 §9: в теле §9 есть пункты списка, содержащие `Seemann`, `Spring Modulith`, `Vault`, `Shopify` — каждый хотя бы в одном.
- D7 README: есть `## Каталог двадцати семи видов файлов`, `### Публичный API модуля`, строка, начинающаяся с `` | `*.api.ts` | `` и содержащая `nest-library/src/modules/book/api/book.api.ts`; есть «Итого 60 файлов видов.», «Итог: 60 файлов видов + 25 вне каталога = 85 в `src/`», «87 файлов `.ts` в проекте»; абзац о двух вопросах сценария выдачи содержит `nest-library/src/modules/book/api/book.api.ts`, `LoanModule.register` и «модуль выдач из модуля книг не импортирует ничего»; в списке «Модули и точки входа» строка `app.module.ts` содержит `LoanModule.register`, строка `loan.module.ts` — «динамический», строка `book.module.ts` — `BOOK_API`.
- D8 живой счёт видов: по `nest-library/src` (имена из трёх и более частей через точку, вид — предпоследняя часть, `module` — не вид) — 27 видов и 60 файлов; строка README, начинающаяся с «Счёт по видам:», разбирается на пары «вид — число» и равна живому счёту, число после «Итого» равно 60.
- D9 мёртвые пути: подстроки `memory-loan-book` нет ни в `nest-library/README.md`, ни в одном файле под `docs/` и `.claude/skills/` (проверка пункта описания); каждый путь вида `nest-library/src/….ts` в `nest-library/README.md`, `docs/architecture.md` и `.claude/skills/symmetry/examples.md` существует.
- D10 примеры скила: строка 3 содержит `261015-pts`; тело примера 1 (от `## 1.` до `## 2.`) содержит `nest-library/src/app.module.ts`, `nest-library/src/modules/book/api/book.api.ts` и `existsById`; последняя строка файла начинается с `- ` и содержит `loan-book.port-query.ts` и «двойника у книг не имеет».
- D11 не тронуто: `git diff --quiet fbe6a97 -- docs/wire-contract.md .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md CLAUDE.md .claude/CLAUDE.md .claude/skills/symmetry/SKILL.md` — код 0.
- D12 объём: изменённые с базы пути под `nest-library`, `docs`, `.claude/skills` (`git diff --name-only fbe6a97 -- …` плюс `git ls-files --others --exclude-standard -- …`) — ровно тринадцать: десять путей задачи 1 и три документа задачи 3 (`check-imports.ts` задачи 2 уже среди десяти).

Запустить `check.cjs docs` и `check.cjs code`, сборку и прогон. Находку `docs` чинить в документе, а не ослаблением пункта. Закоммитить ровно четыре пути — три документа и `check.cjs` (факт 9) — сообщением `docs(quick-261015-pts): links between modules in architecture §1-§3, §6, §9; README and symmetry examples` со строками атрибуции.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs code</automated>
    <automated>node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs docs</automated>
  </verify>
  <done>Красное доказательство `check.cjs docs` на дереве коммита задачи 2 — в SUMMARY. `check.cjs docs` печатает `CHECK OK docs`: подраздел «Связи между модулями» с шестью пунктами правила, механикой и образцами; §1, §3, §6, §9 и строка статуса тем же решением; README — двадцать семь видов, счёт по видам равен живому, 60 + 25 = 85, абзацы о портах выдач и модулях; примеры 1 и 3 скила; путей с удалёнными файлами нет нигде под `docs/`, `.claude/skills/` и в README; `wire-contract.md`, ведомость, `SKILL.md`, оба `CLAUDE.md` не тронуты; изменено ровно 13 путей. `check.cjs code` — `CHECK OK code`; прогон — `IMPORTS PASSED 85 files`, `SMOKE PASSED 83/83`. Коммит `docs(quick-261015-pts): …` содержит ровно четыре пути: три документа и `check.cjs`.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| модуль книг → модуль выдач (внутри процесса) | порт выдач получает объект книг из сборки; граница держится типом `BookApi` и проверкой импортов |
| реестр npm → `nest-library/node_modules` | `npm ci` в свежем worktree, пакеты ровно по `package-lock.json` |

## STRIDE Threat Register

ASVS уровень 1, блокирующий порог — high. Нумерация своя у квика, `T-pts-SC` зарезервирован. Новых маршрутов, входов с провода и хранимых данных квик не добавляет.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-pts-01 | Elevation of Privilege | фабрика `BOOK_API` в `book.module.ts` (отдаёт экземпляр читающего адаптера книг под типом `BookApi`) | low | accept | Решение человека — фабрика возвращает порт как есть. Во время работы объект несёт и `getBook`, `listBooks`, но выдачи видят только тип с одним методом и не могут импортировать из книг ничего, чтобы привести его к другому типу (`cross-module` проверки импортов, пункт C5); данные синтетические, в памяти |
| T-pts-02 | Tampering | `nest-library/test/check-imports.ts` (зона `api`) | low | mitigate | Красное доказательство тремя временными файлами (`cross-module`, `api-only-from-module`, `api`) и зелёный прогон 85 файлов после их удаления; пункт C9 сверяет правила в тексте программы; свободные файлы и правила `shared` не меняются |
| T-pts-03 | Denial of Service | сборка `app.module.ts` (привязка внешнего порта выдач) | low | mitigate | Забытая привязка роняет запуск Nest ошибкой разрешения зависимости, а не молча; пункт C7 проверяет, что порт выдач — тот же объект, что читающий порт книг, и что подмена в прогоне доходит до него; случаи 42–49 прогона идут этим путём |
| T-pts-SC | Tampering | `npm --prefix nest-library ci` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; пункт C10 требует, чтобы `package.json` и `package-lock.json` не менялись с `fbe6a97` |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm --prefix nest-library ci`, если нет `nest-library/node_modules`):
1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 85 files`, последняя `SMOKE PASSED 83/83`.
3. `node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs code` — `WIRING real OK`, `WIRING override OK`, `CHECK OK code`.
4. `node .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs docs` — `CHECK OK docs`.
5. Три коммита области `quick-261015-pts` в порядке: tracer (11 путей), проверка импортов (2 пути), документы (4 пути); `check.cjs` в каждом, `git ls-files --error-unmatch .planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/check.cjs` — код 0; три красных доказательства `check.cjs` и вывод временных файлов проверки импортов — в SUMMARY.

Проверки из описания задачи дословно (их же делают пункты `check.cjs`):
- `grep -rn "modules/book\|BookModule\|MEMORY_LOAN_BOOK\|\"books\"" nest-library/src/modules/loan` — пусто (C5);
- `grep -c "LoanModule.register" nest-library/src/app.module.ts` — 1 (C6);
- `grep -c "existsById" nest-library/src/modules/book/application/ports/book.port-query.ts` — 1 (C3);
- `test -e` для `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-book.repository-query.ts` и `nest-library/src/modules/loan/infrastructure/persistence/records/memory-loan-book.record.ts` — ложь (C1);
- `grep -c "### Связи между модулями" docs/architecture.md` — 1 (D1);
- `grep -rn "memory-loan-book" nest-library/README.md docs .claude/skills` — пусто (D9).
</verification>

<success_criteria>
- Решение человека 2026-10-15: книги отдают наружу только `api/book.api.ts` (`BookApi.existsById`, `BOOK_API`), выдачи объявляют свой порт и из книг не импортируют ничего, связь порта выдач с API книг — только в `app.module.ts` через `LoanModule.register`; адаптера выдач над таблицей книг и его формы записи больше нет.
- Проверка импортов знает зону `api` с причинами `api` и `api-only-from-module`, между модулями — `cross-module`; доказано временными файлами.
- Прогон без изменений случаев: `IMPORTS PASSED 85 files`, `SMOKE PASSED 83/83`; подмена читающего порта книг доходит до API и до порта выдач.
- Документы и примеры скила тем же решением; `docs/wire-contract.md` и ведомость не тронуты.
- Три коммита области `quick-261015-pts` (11, 2 и 4 пути), каждый со строками атрибуции в конце сообщения; `check.cjs` закоммичена планом и не зависит от шага вне плана (факт 9).
</success_criteria>

<output>
Create `.planning/quick/261015-pts-svyazi-mezhdu-modulyami-knigi-otdayut-pu/261015-pts-SUMMARY.md` when done.

В SUMMARY обязательно: три красных доказательства — первые строки `check.cjs code` на нетронутом дереве (задача 1), `check.cjs code` с находкой C9 на дереве коммита задачи 1 (задача 2), `check.cjs docs` на дереве коммита задачи 2 (задача 3); первая и последняя строки прогона после каждого коммита; строки `WIRING` и `CHECK OK` обеих стадий; вывод проверки импортов с тремя временными файлами и после их удаления; хэши трёх коммитов и число путей в каждом (ожидается 11, 2, 4).

Пункты на просмотр человеку: (1) IN-01 второго обзора закрыт по существу — выдачи больше не читают таблицу книг; отметку IN-01 в ведомости `06-REVIEW-DISPOSITION.md` квик не трогает — что в неё писать, решает человек; (2) `nest-library/test/smoke.ts` получил одну строку — `existsById` в объекте `failingBookPort`, без неё прогон не компилируется (факт 3); случаи и `TOTAL_CASES` прежние; (3) первый временный файл лежал в `modules/loan/application/ports/`, а не в корне `application/`: путь импорта из описания разрешается только оттуда, из корня он даёт `unresolved` (факт 2); третий временный файл (правило источника `api`) добавлен планировщиком; (4) `*.module.ts` остаются свободными для проверки импортов (по описанию), поэтому файл модуля, импортирующий соседа, проверка не поймает — сегодня `loan.module.ts` стережёт только поиск из пункта (6) описания (пункт C5); (5) правки документов сверх названных в описании, помеченные «следствие»: A2, R1, R2 и описание `book.module.ts` в R10, плюс в E3 записана причина различия «у книг есть API, у выдач нет» (правило симметрии требует записанной причины); (6) фабрика `BOOK_API` возвращает весь читающий адаптер книг под типом `BookApi` — граница по типу и по проверке импортов (T-pts-01, accept); (7) программы сверки прежних квиков (у них своя база и свой счёт 86 файлов и 61 файл видов) могут покраснеть — одной строкой, что это ожидаемо; (8) размер плана (факт 10): путей в `files_modified` 12 и два удаления при пороге предупреждения проверяющего 10, оценка 115 000 токенов при бюджете 100 000 с уверенностью low (замеров калибровки ноль); ревизия плана нарезала его на три задачи, пороги уровня плана остались — записать, дошёл ли исполнитель до конца в одном запуске, и если нет — на какой задаче оборвался; (9) `check.cjs` закоммичена в каждом из трёх коммитов — форма отличается от квиков 261015-cxd и 261015-j00, где программа оставалась незатреканной до коммита оркестратора; причина — факт 9.
</output>
