---
phase: 261016-lba
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261016-lba]
files_modified:
  - nest-library/src/modules/book/application/commands/create-book.context.ts
  - nest-library/src/modules/book/application/queries/get-book.context.ts
  - nest-library/src/modules/book/application/queries/list-books.context.ts
  - nest-library/src/modules/book/application/commands/create-book.command-handler.ts
  - nest-library/src/modules/book/application/queries/get-book.query-handler.ts
  - nest-library/src/modules/book/application/queries/list-books.query-handler.ts
  - nest-library/src/modules/loan/application/commands/create-loan.context.ts
  - nest-library/src/modules/loan/application/queries/get-loan.context.ts
  - nest-library/src/modules/loan/application/queries/list-loans.context.ts
  - nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts
  - nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts
  - nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts
  - docs/architecture.md
  - nest-library/README.md
  - .claude/skills/symmetry/examples.md
  - .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs

estimate:
  tokens: 70000
  raw_tokens: 70000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "Контексты шагов каждого из шести сценариев живут в своём виде `*.context.ts` рядом со своим обработчиком (решение человека 2026-10-16): ровно шесть файлов — `nest-library/src/modules/{book,loan}/application/commands/create-<m>.context.ts`, `…/application/queries/get-<m>.context.ts`, `…/application/queries/list-<m>s.context.ts`; в каждом ровно две строки `export type` (всего 12): первый контекст держит вход под его ключом (`{ command: Create<M>Command }`, `{ query: Get<M>Query }`, `{ query: List<M>sQuery }`), второй написан пересечением с первым (`Added<M>Context`, `Found<M>Context`, `Listed<M>sContext`); импорты только типов; файл выдач — зеркало файла книг заменой предмета — пункты К1, К2, К3 `check-code.cjs`"
    - "Шапка сценария пустая: в шести `*-handler.ts` между последней строкой импорта и `@Injectable()` ровно одна пустая строка, объявлений `type`/`interface`/`const`/`function`/`enum` верхнего уровня нет; каждый обработчик берёт свои два контекста одной строкой `import type { <Первый>, <Второй> } from \"./<сценарий>.context\";` сразу после строки импорта типа своего входа и открывает цепочку `Pipeline.start<<Первый>>()`; импорт типа сущности ушёл из обоих обработчиков команд; остальное в обработчиках (импорты, порядок методов, параметры `ctx`, тела) прежнее, кроме имён контекстов с полным словом `Context` — К4, К5, К7"
    - "Слово `Context` целиком, без сокращения, в коде и в документах: подстроки `Ctx` нет ни в одном `.ts` под `nest-library/src` и `nest-library/test` (К6) и нет в `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md` и файлах `.claude/skills` (Д1); в правиле «Роли шагов сценария названы в самом пайплайне» (`docs/architecture.md:254` на базе) стоит `Pipeline.start<CreateLoanContext>()`, остальной текст строки прежний — правка добавлена оркестратором на ревизии плана под тем же решением, в SUMMARY одной строкой"
    - "`npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 90 files`, последняя `SMOKE PASSED 83/83`; в `nest-library/src` 90 файлов `.ts`; `nest-library/test/smoke.ts` и `nest-library/test/check-imports.ts` против базы `b0c1670` не изменены — К8, К9"
    - "Документы тем же решением, двадцать шесть видов: `docs/architecture.md` — строка статуса (90 файлов в `src/`, 92 с прогоном и проверкой импортов), дерево §1 с `*.context.ts` после обработчиков в `commands/` и `queries/`, строки видов обработчиков «в шапке ничего, контексты шагов — в `*.context.ts` рядом», подраздел `### Обе стороны` со строкой `*.context.ts`, правило **«В шапке сценария ничего»** вместо прежнего правила о шапках, `Pipeline.start<CreateLoanContext>()` в правиле ролей шагов; README — описание папок, каталог двадцати шести видов, подраздел `### Обе стороны` с шестью путями, счёт `context` 6, итого 64, итог 64 + 26 = 90 и 92; `examples.md` — строка 3, три строки `context` в таблице примера 2, нарушение «контексты шагов в шапке сценария вместо `*.context.ts`» — Д2–Д7"
    - "Проверки описания по документам зелёные: обороты прежнего правила и прежнего счёта в `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`, `.claude/skills` не встречаются; `context.ts` есть в каждом из трёх документов; «В шапке сценария ничего» — одна строка; `### Обе стороны` — по одному разу в двух документах; `docs/wire-contract.md`, `.claude/skills/symmetry/SKILL.md`, прочие файлы `docs/` и ведомость `06-REVIEW-DISPOSITION.md` не тронуты — Д1, Д8"
  artifacts:
    - path: "nest-library/src/modules/book/application/commands/create-book.context.ts"
      provides: "контексты шагов сценария «создать книгу»"
      contains: "export type AddedBookContext = CreateBookContext & { book: Book };"
    - path: "nest-library/src/modules/book/application/queries/get-book.context.ts"
      provides: "контексты шагов сценария «дать книгу»"
      contains: "export type FoundBookContext = GetBookContext & { view: BookView };"
    - path: "nest-library/src/modules/book/application/queries/list-books.context.ts"
      provides: "контексты шагов сценария «список книг»"
      contains: "export type ListedBooksContext = ListBooksContext & { page: Page<BookView> };"
    - path: "nest-library/src/modules/loan/application/commands/create-loan.context.ts"
      provides: "контексты шагов сценария «выдать книгу»"
      contains: "export type AddedLoanContext = CreateLoanContext & { loan: Loan };"
    - path: "nest-library/src/modules/loan/application/queries/get-loan.context.ts"
      provides: "контексты шагов сценария «дать выдачу»"
      contains: "export type FoundLoanContext = GetLoanContext & { view: LoanView };"
    - path: "nest-library/src/modules/loan/application/queries/list-loans.context.ts"
      provides: "контексты шагов сценария «список выдач»"
      contains: "export type ListedLoansContext = ListLoansContext & { page: Page<LoanView> };"
    - path: "docs/architecture.md"
      provides: "двадцать шесть видов, подраздел «Обе стороны», правило «В шапке сценария ничего»"
      contains: "- **В шапке сценария ничего** (решение 2026-10-16)."
    - path: "nest-library/README.md"
      provides: "каталог двадцати шести видов, строка *.context.ts с шестью путями, счёт 64 и 90/92"
      contains: "`query-handler` 4, `context` 6, `view` 2,"
    - path: ".planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs"
      provides: "программа сверки инвариантов квика: стадии book, code, docs"
      contains: "CHECK OK"
  key_links:
    - from: "nest-library/src/modules/book/application/commands/create-book.command-handler.ts"
      to: "nest-library/src/modules/book/application/commands/create-book.context.ts"
      via: "импорт типов контекстов одной строкой сразу после импорта типа команды"
      pattern: 'import type \{ CreateBookContext, AddedBookContext \} from "\./create-book\.context";'
    - from: "nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts"
      to: "nest-library/src/modules/loan/application/commands/create-loan.context.ts"
      via: "цепочка Pipeline открывается первым контекстом из файла контекстов"
      pattern: 'Pipeline\.start<CreateLoanContext>\(\)'
    - from: "nest-library/src/modules/{book,loan}/application/queries/*.query-handler.ts"
      to: "nest-library/src/modules/{book,loan}/application/queries/*.context.ts"
      via: "импорт типов контекстов сценария чтения"
      pattern: 'import type \{ (Get|List)\w+Context, (Found|Listed)\w+Context \} from "\./[a-z-]+\.context";'
    - from: "docs/architecture.md"
      to: "docs/wire-contract.md §12"
      via: "правило «В шапке сценария ничего» — без оговорок, как правило вида в имени файла"
      pattern: '- \*\*В шапке сценария ничего\*\*'
---

<objective>
Контексты шагов в своём виде `*.context.ts` — решение человека 2026-10-16: «да, делаем отдельно и для запросов и для мутаций». Правило §6 `docs/architecture.md` о шапках держало одно исключение — контексты шагов в шапке сценария; исключение снимается, и правило становится без оговорок, как правило «вид — часть имени через точку» (`docs/wire-contract.md` §12): каждый тип живёт в своём виде, шапка сценария пустая. Слово `Context` пишется целиком, без сокращения — по правилу имён без сокращений (решение 2026-10-16 по полям зависимостей).

Purpose: правило симметрии проекта (корневой `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`): один вопрос — одна форма во всех модулях; форма меняется везде одним записанным решением — оба модуля, обе стороны (команды и запросы чтения) и документы вместе.

Output: шесть новых файлов `*.context.ts` (по три на модуль), правка шапок шести обработчиков (переездов нет), три документа и программа сверки `check-code.cjs` в папке квика. Три коммита: книги (tracer), выдачи, документы; `check-code.cjs` в коммиты не входит (факт 9).
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.claude/skills/symmetry/SKILL.md

Факты сняты при планировании 2026-10-16 живым наблюдением на HEAD `b0c1670` (полный хэш `b0c16701e928c6b65523e899a971c899c0c506b5`); рабочее дерево по `nest-library/`, `docs/`, `.claude/skills/`, `CLAUDE.md`, `.claude/CLAUDE.md` чистое. База всех сравнений — `b0c1670`: коммит плана трогает только `.planning/`.

**Факт 1. Сейчас.** В `nest-library/src` 84 файла `.ts`, в `nest-library/test` два; прогон `IMPORTS PASSED 84 files`, `SMOKE PASSED 83/83`. Контексты шагов объявлены двумя строками `type …Ctx = …;` в шапке каждого из шести обработчиков, между импортами и классом:

| Обработчик | Строки шапки | Строка импорта входа (место новой строки — сразу после неё) |
|---|---|---|
| `nest-library/src/modules/book/application/commands/create-book.command-handler.ts` | 16–17 | 11: `import type { CreateBookCommand } from "./create-book.command";` |
| `nest-library/src/modules/book/application/queries/get-book.query-handler.ts` | 15–16 | 11: `import type { GetBookQuery } from "./get-book.query";` |
| `nest-library/src/modules/book/application/queries/list-books.query-handler.ts` | 16–17 | 12: `import type { ListBooksQuery } from "./list-books.query";` |
| `nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts` | 21–22 | 11: `import type { CreateLoanCommand } from "./create-loan.command";` |
| `nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts` | 15–16 | 11: `import type { GetLoanQuery } from "./get-loan.query";` |
| `nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts` | 15–16 | 11: `import type { ListLoansQuery } from "./list-loans.query";` |

Подстрока `Ctx` в `nest-library/src` и `nest-library/test` есть только в этих шести файлах (38 мест: по 6, в обработчике команды выдачи 8) — имена контекстов в шапке, в `Pipeline.start<…>()` и в подписях приватных шагов; параметры шагов пишутся строчными (`ctx`) и замену с учётом регистра не задевают. Тип сущности в обработчиках команд нужен только второму контексту: `create-book.command-handler.ts:7` `import type { Book } from "../../domain/book.entity";` и `create-loan.command-handler.ts:8` `import type { Loan } from "../../domain/loan.entity";` — после переезда контекстов эти импорты мёртвые и уходят. В обработчиках запросов чтения проекция (`BookView`, `LoanView`) и `Page` остаются в подписях `execute` и `toView`/`toPage`, их импорты остаются. `nest-library/tsconfig.json` — `strict` без `noUnusedLocals`: оставленный мёртвый импорт `tsc` не поймает, его ловит пункт К5 программы сверки. `nest-library/test/check-imports.ts` смотрит только на слои, папку `api/` и адаптер в пути: `application` → тот же модуль (`domain`, `application`) и `shared/kernel` разрешены, новые импорты файлов контекстов под правило подпадают, файл не меняется.

**Факт 2. Всё проверено на копии.** Репозиторий склонирован в scratchpad (проект не тронут), на клоне сделаны ровно правки задач 1–3. После книг: `tsc` — код 0, `IMPORTS PASSED 87 files`, `SMOKE PASSED 83/83`. После выдач: `IMPORTS PASSED 90 files`, `SMOKE PASSED 83/83` (прогон длится меньше секунды). Все проверки описания по коду зелёные: `grep -rn "Ctx" nest-library/src nest-library/test` пуст; `grep -rn -E "^(export )?(type|interface|const|function|enum) " nest-library/src/modules --include='*-handler.ts'` пуст; строк `export type` в `*.context.ts` — 12; `find` даёт ровно шесть путей пункта (2) описания; файлов в `src` — 90. Каждый файл контекстов книг с заменой `Book` → `Loan`, `book` → `loan` равен файлу выдач байт в байт. Проверки описания по документам зелёные: запрещённые обороты не встречаются; `context.ts` — строк 6 в `docs/architecture.md`, 3 в README, 5 в `examples.md`; «В шапке сценария ничего» — 1; `### Обе стороны` — 1 и 1; пары «Счёт по видам» README равны счёту дерева (26 видов, 64 файла видов, 26 вне каталога, 90 в `src`). Набросок пунктов К2 и К7 (факт 5) на клоне — зелёный, на нетронутом дереве — красный; шаг (2) пункта К7 убирает ровно по одной строке у обработчиков команд и ни одной у обработчиков запросов.

**Факт 3. Тексты шести файлов контекстов.** Порядок строк импорта описание не задаёт (перечисляет типы), он взят у соседних файлов: сначала дальние пути (`shared/kernel`, `domain`), потом свои в папке, проекция раньше запроса — как в `nest-library/src/modules/book/application/ports/book.queries.ts:1-5` и `get-book.query-handler.ts:9-11`; выдачи — зеркало книг (так же, как `loan.queries.ts:1-5`). Две строки `export type` — это прежние строки шапки с приставкой `export` и полным словом `Context`, в прежнем порядке, без пустой строки между ними. Файлы выдач — тексты книг с заменой `Book` → `Loan` и `book` → `loan` (с учётом регистра); путь — тот же с заменой предмета. В конце файла — перевод строки.

Блок `lba-create-book` → `nest-library/src/modules/book/application/commands/create-book.context.ts`:

```
import type { Book } from "../../domain/book.entity";
import type { CreateBookCommand } from "./create-book.command";

export type CreateBookContext = { command: CreateBookCommand };
export type AddedBookContext = CreateBookContext & { book: Book };
```

Блок `lba-get-book` → `nest-library/src/modules/book/application/queries/get-book.context.ts`:

```
import type { BookView } from "./book.view";
import type { GetBookQuery } from "./get-book.query";

export type GetBookContext = { query: GetBookQuery };
export type FoundBookContext = GetBookContext & { view: BookView };
```

Блок `lba-list-books` → `nest-library/src/modules/book/application/queries/list-books.context.ts`:

```
import type { Page } from "../../../../shared/kernel/page";
import type { BookView } from "./book.view";
import type { ListBooksQuery } from "./list-books.query";

export type ListBooksContext = { query: ListBooksQuery };
export type ListedBooksContext = ListBooksContext & { page: Page<BookView> };
```

**Факт 4. Правка обработчика — одна форма для всех шести.** (а) Удалить две строки `type …Ctx = …;` и пустую строку за ними: между последней строкой импорта и `@Injectable()` остаётся ровно одна пустая строка. (б) Сразу после строки импорта типа входа (таблица факта 1) вставить одну строку импорта контекстов, имена — в порядке объявления, как в описании: `import type { CreateBookContext, AddedBookContext } from "./create-book.context";`, `import type { GetBookContext, FoundBookContext } from "./get-book.context";`, `import type { ListBooksContext, ListedBooksContext } from "./list-books.context";`; у выдач — те же строки с заменой предмета (`CreateLoanContext, AddedLoanContext`, `GetLoanContext, FoundLoanContext`, `ListLoansContext, ListedLoansContext`). (в) Во всём файле `Ctx` → `Context` с учётом регистра (имена контекстов в `Pipeline.start<…>()` и в подписях приватных шагов); на клоне проверено: одна команда `sed -i 's/Ctx/Context/g'` ровно по трём обработчикам модуля задевает только эти имена. (г) В обработчике команды удалить строку импорта типа сущности (факт 1). Больше ничего: остальные импорты и их порядок, порядок методов, имена параметров `ctx`, тела методов не меняются — вопрос о переименовании параметров открыт у человека, квик его не решает. Начало обработчика команды книг после правки:

```
import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../../shared/kernel/app-result";
import { ok } from "../../../../shared/kernel/app-result";
import { Pipeline } from "../../../../shared/kernel/pipeline";
import { checkSchema } from "../../../../shared/kernel/schema-check";
import { bookNormalizer } from "../../domain/book.normalizer";
import { BOOK_INVALID_INPUT } from "../constants/book.constant-error-codes";
import { CreateBookCommandSchema } from "./create-book.command";
import type { CreateBookCommand } from "./create-book.command";
import type { CreateBookContext, AddedBookContext } from "./create-book.context";
import type { CreatedBookOutcome } from "./book.outcome";
import type { BookRepository } from "../ports/book.repository";
import { BOOK_REPOSITORY } from "../ports/book.repository";

@Injectable()
export class CreateBookCommandHandler {
  constructor(@Inject(BOOK_REPOSITORY) private readonly bookRepository: BookRepository) {}

  async execute(command: CreateBookCommand): AppResult<CreatedBookOutcome> {
    return Pipeline.start<CreateBookContext>()
```

**Факт 5. Программа сверки** `.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs` — по форме как `.planning/quick/261015-j00-storona-chteniya-u-vydach-toy-zhe-formoy/check.cjs`: `"use strict"`, только `node:fs`, `node:path`, `node:child_process`; `ROOT = path.resolve(__dirname, "../../..")`; `BASE = "b0c1670"`; `git` и `node` — через `spawnSync` без оболочки (`{ cwd: ROOT, encoding: "utf8" }`); программа ничего не меняет на диске. Аргумент — стадия `book`, `code` или `docs`; иначе `CHECK FAULT usage` и код 1. Стадия `book` проверяет модуль книг, `code` — оба модуля, `docs` — всё, что `code`, плюс пункты Д. Каждая находка — строка `CHECK FAULT <пункт> <что не так>`; итог — `CHECK OK <стадия>` и код 0 или `CHECK FAILED <стадия> <число находок>` и код 1. Программа меряет инварианты, выведенные из дерева и базы, а не дословные строки; дословны только требования описания. Стадии `book` и `code` — срезы после задач 1 и 2 (счёт К8 у них свой); итоговая стадия — `docs`. «Обработчики проверяемых модулей» — все `*.command-handler.ts` и `*.query-handler.ts` под `nest-library/src/modules/<m>/application/`.

- **К1 место.** Множество файлов `*.context.ts` во всём `nest-library/src` равно множеству путей `<папка>/<сценарий>.context.ts`, построенных по обработчикам `<папка>/<сценарий>.command-handler.ts` и `<папка>/<сценарий>.query-handler.ts` проверяемых модулей; найденные пути печатаются (на стадиях `code` и `docs` — ровно шесть путей пункта (2) описания).
- **К2 содержание.** В каждом файле контекстов только строки `import type { <Имя> } from "<путь>";` (одно имя на строку), пустые строки и ровно две строки `export type …`. Строки `export type` равны двум строкам `type …Ctx = …;` шапки его обработчика на базе (`git show b0c1670:<путь обработчика>`) с приставкой `export ` и заменой `Ctx` → `Context`, в том же порядке — так первый держит вход под ключом `command` или `query`, второй — пересечение с первым. Каждое импортированное имя встречается в строках `export type`; каждое имя с заглавной буквы из правых частей, не объявленное в самом файле, импортировано; путь импорта имени тот же, что у этого имени в обработчике на базе (файлы лежат в одной папке); строки импорта идут по убыванию числа `../` в пути.
- **К3 зеркало** (стадии `code`, `docs`). Текст каждого файла контекстов книг с заменой `Book` → `Loan` и `book` → `loan` равен тексту файла-двойника выдач байт в байт.
- **К4 пустая шапка.** В каждом обработчике проверяемых модулей нет строк, подходящих под `^(export )?(type|interface|const|function|enum) ` (проверка описания); между последней строкой, начинающейся с `import `, и строкой `@Injectable()` ровно одна строка, и она пустая.
- **К5 подключение.** В каждом обработчике ровно одна строка импорта из `./<сценарий>.context`, она начинается с `import type`, её имена — оба имени, экспортированные файлом контекстов, в порядке объявления; в файле есть `Pipeline.start<<первое имя>>()`; каждое имя из строк импорта обработчика встречается вне строк импорта (по границе слова) — мёртвых импортов нет.
- **К6 без сокращения.** Подстроки `Ctx` нет ни в одном `.ts` проверяемых модулей; на стадиях `code` и `docs` — ни в одном `.ts` под `nest-library/src` и `nest-library/test` (проверка описания).
- **К7 остальное не тронуто.** Для каждого обработчика проверяемых модулей ожидаемый текст строится из текста базы: (1) выбросить строки `type …Ctx = …;`; (2) выбросить строки импорта, ни одно имя которых больше не встречается вне строк импорта (по границе слова); (3) сразу после строки `import type { <Вход> } from "./…";`, где `<Вход>` — тип под ключом первого контекста, вставить строку импорта контекстов из К5; (4) заменить `Ctx` → `Context`; (5) серии из трёх и больше переводов строки свести к двум. Текущий текст равен построенному байт в байт; шаг (2) у обработчика команды убирает ровно одну строку, у обработчика запроса — ни одной.
- **К8 счёт и прогон.** Файлов `.ts` в `nest-library/src`: 84 плюс по три на проверяемый модуль (`book` — 87, `code` и `docs` — 90). `nest-library/dist` есть и свежий: для каждого `.ts` под `nest-library/src` и `nest-library/test` есть `.js` по тому же пути под `nest-library/dist` и он не старше исходника — иначе находка `build first`. `node nest-library/dist/test/check-imports.js` — код 0, последняя непустая строка stdout `IMPORTS PASSED <n> files` с тем же числом; `node nest-library/dist/test/smoke.js` с окружением процесса плюс `PORT=0` — код 0, последняя непустая строка stdout `SMOKE PASSED 83/83` (stderr не читать: случай 83 пишет туда журнал ошибки нарочно).
- **К9 область.** Изменённые пути — `git diff --name-only b0c1670 -- nest-library docs .claude/skills CLAUDE.md .claude/CLAUDE.md` плюс `git ls-files --others --exclude-standard --` с теми же путями, без путей с сегментом `node_modules` или `dist`. Стадия `book`: содержит шесть путей книг (три файла контекстов и три обработчика) и не выходит за 15 путей `files_modified` без `check-code.cjs`; `code`: содержит 12 путей кода и не выходит за те же 15; `docs`: равно этим 15 путям ровно. Не тронуты против базы (`git diff --quiet b0c1670 -- <путь>` — код 0): `nest-library/test/smoke.ts`, `nest-library/test/check-imports.ts`, `nest-library/package.json`, `nest-library/package-lock.json`, `nest-library/tsconfig.json`, `docs/wire-contract.md`, `.claude/skills/symmetry/SKILL.md`, `CLAUDE.md`, `.claude/CLAUDE.md`, `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md`.

Стадия `docs` (плюс все пункты К на двух модулях):
- **Д1 запрещённые обороты.** В `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md` и во всех файлах под `.claude/skills` нет подстрок «в шапке только», «Типы не копятся», «двадцать пять», «двадцати пяти», «84 файл», «86 файл», «58 файл» (проверка описания), а без учёта регистра — «двадцать пять» и «двадцати пяти». Подстроки `Ctx` нет ни в одном из этих файлов — в том числе в `docs/architecture.md`, `nest-library/README.md` и `.claude/skills/symmetry/examples.md` (решение оркестратора на ревизии, факт 8). Строка `docs/architecture.md`, начинающаяся с `- **Роли шагов сценария названы в самом пайплайне**`, ровно одна и равна такой же строке базы (`git show b0c1670:docs/architecture.md`) с заменой фрагмента `Pipeline.start<Ctx>()` на `Pipeline.start<CreateLoanContext>()` байт в байт.
- **Д2 правило.** `context.ts` — не меньше одной строки в каждом из `docs/architecture.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md` (проверка описания). Строка `docs/architecture.md`, содержащая «В шапке сценария ничего», ровно одна (проверка описания), начинается с `- **В шапке сценария ничего**` и содержит `*.context.ts`, «пересечение», «без оговорок», «решение 2026-10-16» и `docs/wire-contract.md` §12.
- **Д3 «Обе стороны».** Заголовок `### Обе стороны` — ровно один в `docs/architecture.md` и ровно один в README (проверка описания); в обоих стоит после `### Сторона чтения` и перед `### Домен, хранение, словари`; под ним одна таблица той же формы, что у соседних подразделов документа, с одной строкой данных вида `*.context.ts`. В README слой строки — `application`, а пути колонки «Члены» — ровно множество путей К1. В `docs/architecture.md` каждое упомянутое имя `<папка>/<имя>.context.ts` существует под `nest-library/src/modules/loan/application/`.
- **Д4 строки видов и дерево.** Строки таблиц, начинающиеся с ``| `*.command-handler.ts` |`` и ``| `*.query-handler.ts` |``, в `docs/architecture.md` и в README содержат «в шапке ничего, контексты шагов — в `*.context.ts` рядом». В дереве §1 `docs/architecture.md` в строке папки `commands/` `*.context.ts` стоит сразу после `*.command-handler.ts`, в строке `queries/` — сразу после `*.query-handler.ts`. Строка README, начинающаяся с «Модули лежат в», содержит «контексты его шагов» ровно дважды.
- **Д5 счёт.** По дереву: вид — предпоследний элемент имени через точку (файлы без него и `*.module.ts` — вне каталога); видов 26, файлов видов 64, вне каталога 26, в `src` 90, в `test` 2. `docs/architecture.md`: строка статуса содержит «двадцать шесть видов, <src> файлов в `src/` (<src + test> с прогоном и проверкой импортов)» с числами дерева; строка §6 начинается с «Двадцать шесть видов.». README: заголовок `## Каталог двадцати шести видов файлов`; пары «`<вид>` <n>» строки «Счёт по видам:» — 26 пар, равны счёту дерева по каждому виду, `context` стоит сразу после `query-handler`; «Итого <сумма> файла видов.»; строка «Итог: <сумма> файла видов + <вне каталога> вне каталога = <src> в `src/`… — <src + test> файла `.ts` в проекте.» с числами дерева.
- **Д6 пример симметрии.** Строка 3 `examples.md` содержит `261016-lba` и `*.context.ts`. В таблице примера 2 строк вида `context` три; у каждой оба пути существуют, путь выдач — путь книг с заменой предмета; строка с `create-book.context.ts` идёт сразу за строкой `command-handler`, строки с `get-book.context.ts` и `list-books.context.ts` (в этом порядке) — сразу за последней строкой `query-handler`. Абзац, начинающийся с «Нарушением была бы», содержит «контексты шагов в шапке сценария вместо `*.context.ts`».
- **Д7 живые пути.** Каждый путь вида `nest-library/src/….ts` в README и в `examples.md` существует.
- **Д8 нетронутое.** `git diff --name-only b0c1670 -- docs` печатает ровно `docs/architecture.md`; пункты нетронутости К9 — тоже.

**Факт 6. Тексты документов** (номера строк на `b0c1670`; место искать по тексту; переносить байт в байт; каждая замена находит ровно одно место — проверено на клоне).

`docs/architecture.md`:
- Строка 12: фрагмент «двадцать пять видов, 84 файла в `src/` (86 с прогоном и проверкой импортов)» → «двадцать шесть видов, 90 файлов в `src/` (92 с прогоном и проверкой импортов)»; остальной текст строки прежний.
- §1, дерево, строки 38–39 целиком (отступы и колонка прежние):

```
    commands/          *.command.ts  *.command-handler.ts  *.context.ts  *.outcome.ts
    queries/           *.query.ts  *.query-handler.ts  *.context.ts  *.view.ts
```

- §6, строка 188: начало «Двадцать пять видов.» → «Двадцать шесть видов.»; остальное прежнее.
- Строка 195 (`*.command-handler.ts`): фрагмент «в шапке только контексты шагов; роли шагов названы» → «в шапке ничего, контексты шагов — в `*.context.ts` рядом; роли шагов названы».
- Строка 204 целиком:

```
| `*.query-handler.ts` | обработчик запроса чтения: сценарий чтения на `Pipeline` с ролями `normalize` / `validate` / `step` / `map`, в шапке ничего, контексты шагов — в `*.context.ts` рядом |
```

- Между таблицей «Сторона чтения» (последняя строка — `*.queries.ts`, 206) и заголовком `### Домен, хранение, словари` (208) — новый подраздел; пустые строки до и после, как у соседних подразделов:

```
### Обе стороны

| Вид | Что в нём |
|---|---|
| `*.context.ts` | контексты шагов одного сценария; файл назван по сценарию и лежит рядом с ним — `commands/create-loan.context.ts` у обработчика команды, `queries/get-loan.context.ts` и `queries/list-loans.context.ts` у обработчиков запросов чтения; первый контекст держит вход под его ключом (`{ command: CreateLoanCommand }`, `{ query: GetLoanQuery }`), каждый следующий написан пересечением и добавляет то, что принёс шаг (`type AddedLoanContext = CreateLoanContext & { loan: Loan }`) |
```

- «Правила, общие для нескольких видов», строка 249 (третий пункт, прежнее правило о шапках) целиком:

```
- **В шапке сценария ничего** (решение 2026-10-16). Между импортами и классом обработчика нет ни типов, ни констант, ни функций. Контексты шагов живут в своём виде `*.context.ts` рядом со сценарием и написаны через пересечение, а не через наследование интерфейсов. Прежде контексты были единственным исключением из правила «тип живёт в своём виде»; исключение снято, и правило верно без оговорок, как правило вида в имени файла (`docs/wire-contract.md` §12).
```

- Строка 254 (правило «Роли шагов сценария названы в самом пайплайне»): фрагмент `Pipeline.start<Ctx>()` → `Pipeline.start<CreateLoanContext>()` (имя первого контекста сценария выдачи, как в подразделе `### Обе стороны`); остальной текст строки не менять (факт 8).
- §4, §8 и остальные разделы не трогать.

`nest-library/README.md`:
- Строка 30: фрагмент «`commands/` (команда, обработчик команды и выход записи), `queries/` (запрос чтения, обработчик и проекция)» → «`commands/` (команда, обработчик команды, контексты его шагов и выход записи), `queries/` (запрос чтения, обработчик, контексты его шагов и проекция)».
- Строка 231: `## Каталог двадцати шести видов файлов`.
- Строка 240 (`*.command-handler.ts`): фрагмент «шаги, `map`; в шапке только контексты шагов |» → «шаги, `map`; в шапке ничего, контексты шагов — в `*.context.ts` рядом |».
- Строка 251 целиком:

```
| `*.query-handler.ts` | `application` | обработчик запроса чтения: сценарий чтения на `Pipeline`: `normalize`, `validate`, шаги, `map`; в шапке ничего, контексты шагов — в `*.context.ts` рядом | `nest-library/src/modules/book/application/queries/get-book.query-handler.ts`, `nest-library/src/modules/book/application/queries/list-books.query-handler.ts`, `nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts`, `nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts` |
```

- Между таблицей «Сторона чтения» (последняя строка — `*.queries.ts`, 253) и заголовком `### Домен, хранение, словари` (255) — новый подраздел (порядок путей: сначала команды книг и выдач, потом запросы книг, потом выдач — как в строках `*.command.ts` и `*.query.ts`):

```
### Обе стороны

| Вид | Слой | Что в нём | Члены |
|---|---|---|---|
| `*.context.ts` | `application` | контексты шагов одного сценария, файл назван по сценарию и лежит рядом с ним; первый контекст — вход под его ключом, следующие — пересечения | `nest-library/src/modules/book/application/commands/create-book.context.ts`, `nest-library/src/modules/loan/application/commands/create-loan.context.ts`, `nest-library/src/modules/book/application/queries/get-book.context.ts`, `nest-library/src/modules/book/application/queries/list-books.context.ts`, `nest-library/src/modules/loan/application/queries/get-loan.context.ts`, `nest-library/src/modules/loan/application/queries/list-loans.context.ts` |
```

- Строка 292: фрагмент «`query-handler` 4, `view` 2,» → «`query-handler` 4, `context` 6, `view` 2,»; «Итого 58 файлов видов.» → «Итого 64 файла видов.»; остальное прежнее.
- Строка 333 целиком:

```
Итог: 64 файла видов + 26 вне каталога = 90 в `src/`, плюс прогон `nest-library/test/smoke.ts` и проверка импортов `nest-library/test/check-imports.ts` — 92 файла `.ts` в проекте.
```

- Абзац «Двадцать шесть файлов `src` не принадлежат…» (296) не трогать.

`.claude/skills/symmetry/examples.md`:
- Строка 3: второе предложение → «Код описан на состоянии после квика `261016-lba` (2026-10-16: контексты шагов в своём виде `*.context.ts`).»; первое прежнее.
- Таблица примера 2: сразу за строкой `command-handler` (23) — строка:

```
| `context` | `nest-library/src/modules/book/application/commands/create-book.context.ts` | `nest-library/src/modules/loan/application/commands/create-loan.context.ts` |
```

  сразу за второй строкой `query-handler` (29) — две строки:

```
| `context` | `nest-library/src/modules/book/application/queries/get-book.context.ts` | `nest-library/src/modules/loan/application/queries/get-loan.context.ts` |
| `context` | `nest-library/src/modules/book/application/queries/list-books.context.ts` | `nest-library/src/modules/loan/application/queries/list-loans.context.ts` |
```

- Строка 47: после фрагмента «проекция чтения в `dto` вместо `view`, » вставить «контексты шагов в шапке сценария вместо `*.context.ts`, »; остальное прежнее.

**Факт 7. Номера строк описания — ориентир, сверены с деревом.** Описание называет `docs/architecture.md` 36–38 и 203, `nest-library/README.md` 29 и 250; на `b0c1670` это строки 38–39 (дерево `commands/` и `queries/`), 204 (`*.query-handler.ts`; 203 — `*.query.ts`), README 30 (описание папок) и 251 (`*.query-handler.ts`; 250 — `*.query.ts`). Строки 12, 188, 195, 249 architecture и 231, 240, 292, 333 README совпадают. Строку 254 architecture описание не называет — её добавил оркестратор на ревизии плана (факт 8). `docs/wire-contract.md` слов «Ctx», «контекст», «шапк» и счёта видов и файлов не содержит — не трогается, §13 тоже. `.claude/skills/symmetry/SKILL.md:17` перечисляет виды с «и остальные» — не трогается.

**Факт 8. Строка 254 — закрыта в этом квике (решение оркестратора на ревизии плана).** `docs/architecture.md:254` — правило «Роли шагов сценария названы в самом пайплайне» — пишет `Pipeline.start<Ctx>()` как обозначение типа контекста. Строка лежит в §6, в разделе «Правила, общие для нескольких видов», который квик и так правит (правило «В шапке сценария ничего»); оставить там сокращение после решения «слово Context целиком» значит оставить мёртвую форму после смены решения (`.claude/skills/symmetry/SKILL.md`). Поэтому оркестратор на ревизии плана (проверка плана, круг 1, пункт 4) внёс правку под тем же решением человека, нового решения нет: фрагмент `Pipeline.start<Ctx>()` → `Pipeline.start<CreateLoanContext>()`, остальной текст строки прежний (факт 6, задача 3 шаг 1, пункт Д1). На `b0c1670` фрагмент встречается в `docs/architecture.md` ровно один раз (`grep -c` при ревизии — 1); других мест `Ctx` в файле, кроме строки 249, которую задача 3 заменяет целиком, нет; в `docs/wire-contract.md`, README, `examples.md` и `SKILL.md` сокращения нет. Счёт `context.ts` по документам (факт 2) правка не меняет: в ней слово с заглавной буквы. Исполнитель записывает в SUMMARY одной строкой, что эта правка добавлена оркестратором на ревизии плана под тем же решением (слово Context без сокращений), чтобы человек мог возразить. Имена параметров `ctx` — открытый вопрос человека (описание), квик их не трогает.

**Факт 9. Окружение исполнителя.** В свежем worktree нет `nest-library/node_modules` и `nest-library/dist` (оба в `.gitignore`) — сначала `npm --prefix nest-library ci`; прогон и К8 читают `dist`, поэтому перед прогоном — сборка. Песочница не пускает составные команды (`&&`, `;`, `|`, heredoc, `bash <файл>`): каждая команда — одна простая; вся составная логика — в `check-code.cjs`, запуск `node <путь> <стадия>`. В коммит добавлять только названные пути (`git add <пути>`, не `git add -A`). Коммиты без строк атрибуции (правило человека). `check-code.cjs` в коммиты кода и документов не входит: остаётся незатреканной в папке квика, её забирает итоговый коммит оркестратора вместе с SUMMARY (как в квиках `261015-cxd` и `261015-j00`). Программы проверки прежних квиков могут покраснеть — ожидаемо по описанию, их не чинить.

**Факт 10. Детекторы и оценка.** API-coverage по тексту задачи — `detected: false` (внешнего API нет, матрица не нужна); assumption-delta — `skipped` (`phase_unresolved`: у квика нет раздела в ROADMAP); файлов схем ORM нет. `query estimate-calibration`: `factor 1`, `sample_count 0`, `confidence low`; `query estimate-check --tokens 70000 --calibrated`: бюджет 100000, `over_budget false`. `workflow.tdd_mode` — `false`, `workflow.human_verify_mode` — `end-of-phase`: проверки задач только `<automated>`, трассер без чекпоинта.

**Факт 11. Число файлов выше порога плана — превышение обосновано, план не делится.** В `files_modified` 16 путей (12 кода, 3 документа, программа сверки) при пороге 15 у проверки объёма. Причины: одно решение человека 2026-10-16 для обоих модулей и обеих сторон, а правило симметрии требует менять форму везде одним записанным решением — отдельные планы сливались бы по отдельности, и между слияниями в модулях стояли бы две формы шапки; правки механические (новые файлы по 5–6 строк, в обработчике 2–4 строки по факту 4); вся последовательность прогнана на клоне (факт 2); оценка 70 000 из 100 000; прецеденты — квики `261016-jhn` (23 + 9 путей), `261016-ffs` (31 + 10), `261015-j00` (28), исполнены одним планом по тому же правилу симметрии. `check-code.cjs` — программа сверки в каталоге квика, а не файл проекта: без неё путей проекта 15. Проверка плана (круг 1) подняла объём как предупреждение, не блокер; оркестратор решил план не делить. Исполнитель записывает это обоснование в SUMMARY отдельным пунктом.

**Покрытие описания задачи.**

| Пункт описания | Где |
|---|---|
| решение человека: контексты отдельно и для команд, и для запросов чтения; слово `Context` целиком | задачи 1 и 2; К1–К7 |
| (1) `commands/create-<m>.context.ts`: `Create<M>Context`, `Added<M>Context` через пересечение, импорты только типов | задача 1 шаг 2, задача 2 шаг 1; факт 3; К1–К3 |
| (2) `queries/get-<m>.context.ts`, `queries/list-<m>s.context.ts`; шесть путей | задача 1 шаг 2, задача 2 шаг 1; факт 3; К1–К3 |
| (3) шесть обработчиков: строки шапки удалены, один импорт контекстов, `…Ctx` → `…Context`, импорт сущности ушёл, остальное прежнее, между импортами и классом ничего | задача 1 шаг 3, задача 2 шаг 2; факт 4; К4–К7 |
| (4) `test/smoke.ts`, `test/check-imports.ts` не меняются; 83 случая; 90 файлов, `IMPORTS PASSED 90 files` | К8, К9; `<verify>` задач 1–3 |
| (5) `docs/architecture.md`: строка 12, дерево §1, «Двадцать шесть видов», строки 195 и 204, `### Обе стороны`, правило «В шапке сценария ничего»; §4, §8 и остальное не трогать | задача 3 шаг 1; факт 6; Д1–Д5 |
| (6) `nest-library/README.md`: строка 30, заголовок 231, строки 240 и 251, `### Обе стороны`, счёт 292, итог 333; абзац 296 прежний | задача 3 шаг 2; факт 6; Д3–Д5, Д7 |
| (7) `docs/wire-contract.md` и его §13 не трогать | К9, Д8 |
| (8) `examples.md`: строка 3, три строки `context`, абзац о нарушении | задача 3 шаг 3; факт 6; Д6, Д7 |
| (9) `SKILL.md` не трогать; ведомость `06-REVIEW-DISPOSITION.md` не трогать; программы прежних квиков могут покраснеть | К9; факт 9 |
| решение оркестратора на ревизии плана (то же решение «слово Context целиком»): `docs/architecture.md:254` `Pipeline.start<Ctx>()` → `Pipeline.start<CreateLoanContext>()`; сокращения нет в трёх документах | задача 3 шаги 1 и 5; факты 6 и 8; Д1 |
| коммиты без строк атрибуции | факт 9; шаги коммитов задач |
| проверки описания (`build`, `smoke`, `find`, четыре `grep` по коду, шесть по документам, нетронутость) | `<verify>` задач; К1, К2, К4, К6, К8, К9, Д1–Д4, Д8; `<verification>` |
</context>

<!-- planner-discipline-allow: Ctx -->
<!-- planner-discipline-allow: в шапке только -->
<!-- planner-discipline-allow: Типы не копятся -->
<!-- planner-discipline-allow: двадцать пять -->
<!-- planner-discipline-allow: двадцати пяти -->
<!-- planner-discipline-allow: 58 файл -->
<tasks>

<task type="tracer">
  <name>Задача 1 (tracer): книги — контексты шагов трёх сценариев в своём виде, программа сверки, сборка и прогон</name>
  <files>.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs, nest-library/src/modules/book/application/commands/create-book.context.ts, nest-library/src/modules/book/application/queries/get-book.context.ts, nest-library/src/modules/book/application/queries/list-books.context.ts, nest-library/src/modules/book/application/commands/create-book.command-handler.ts, nest-library/src/modules/book/application/queries/get-book.query-handler.ts, nest-library/src/modules/book/application/queries/list-books.query-handler.ts</files>
  <read_first>nest-library/src/modules/book/application/commands/create-book.command-handler.ts, nest-library/src/modules/book/application/queries/get-book.query-handler.ts, nest-library/src/modules/book/application/queries/list-books.query-handler.ts, nest-library/src/modules/book/application/ports/book.queries.ts, .planning/quick/261015-j00-storona-chteniya-u-vydach-toy-zhe-formoy/check.cjs (форма программы сверки)</read_first>
  <precondition>`git merge-base --is-ancestor b0c1670 HEAD` — код 0 (база программы сверки — предок ветки исполнителя).</precondition>
  <action>
Решение человека 2026-10-16 (контексты шагов в своём виде, слово Context целиком), пункты (1)–(4) описания для модуля `book`. Сквозной путь: маршруты `POST /books`, `GET /books/:id`, `GET /books` → контроллер → обработчики, чьи цепочки `Pipeline` открываются контекстами из новых файлов → порты книг; прогон 83/83 и проверка импортов доказывают, что сборка и правило слоёв принимают новые файлы.

Шаг 0. Если в checkout нет `nest-library/node_modules` — `npm --prefix nest-library ci` (факт 9). Проверить предусловие. Собрать нетронутое дерево и прогнать: `npm --prefix nest-library run build`, `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 84 files`, последняя `SMOKE PASSED 83/83`.

Шаг 1 (программа сверки, красное доказательство). Написать `.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs` по факту 5 целиком — все три стадии, пункты К1–К9 и Д1–Д8. На нетронутом дереве (после сборки шага 0) выполнить `node .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs book`, затем те же команды со стадиями `code` и `docs`: каждая должна дать код 1 и строки `CHECK FAULT` (как минимум К1 — нет файлов контекстов, К4 — типы в шапке, К6 — сокращение в именах, К8 — счёт 84); первые строки трёх выводов дословно — в SUMMARY как красные доказательства. Код 0 на нетронутом дереве — ошибка программы: исправить программу, а не дерево.

Шаг 2. Создать три файла контекстов книг текстами блоков `lba-create-book`, `lba-get-book`, `lba-list-books` факта 3 (байт в байт, перевод строки в конце файла).

Шаг 3. Править три обработчика книг ровно по факту 4: удалить две строки шапки и пустую строку за ними; сразу после строки импорта типа входа (таблица факта 1) вставить строку импорта контекстов; во всём файле заменить сокращённые имена контекстов полными (например, одной командой `sed -i 's/Ctx/Context/g'` по трём путям обработчиков — проверено на клоне); в `create-book.command-handler.ts` удалить строку импорта типа `Book` из `../../domain/book.entity`. Больше в обработчиках ничего не менять; комментариев о прежних именах не оставлять.

Шаг 4. `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 87 files`, последняя `SMOKE PASSED 83/83`; `node .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs book` — `CHECK OK book`.

Шаг 5. `git add` ровно шести путей кода книг из `<files>` (без `check-code.cjs`, факт 9); коммит без строк атрибуции: `refactor(quick-261016-lba): book step contexts in their own kind *.context.ts`.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs book</automated>
  </verify>
  <done>У книг три файла `*.context.ts` рядом с обработчиками (`create-book`, `get-book`, `list-books`), по две строки `export type` в каждом; шапки трёх обработчиков пустые, каждый импортирует свои два контекста одной строкой `import type` сразу после импорта типа входа; импорта `Book` в обработчике команды нет; слова `Ctx` в модуле книг нет; сборка — код 0, прогон `IMPORTS PASSED 87 files` и `SMOKE PASSED 83/83`; `check-code.cjs book` — `CHECK OK book`; красные выводы трёх стадий на нетронутом дереве записаны для SUMMARY; один коммит с шестью путями.</done>
</task>

<task type="auto">
  <name>Задача 2: выдачи той же формой — контексты шагов трёх сценариев в своём виде</name>
  <files>nest-library/src/modules/loan/application/commands/create-loan.context.ts, nest-library/src/modules/loan/application/queries/get-loan.context.ts, nest-library/src/modules/loan/application/queries/list-loans.context.ts, nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts, nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts, nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts</files>
  <read_first>nest-library/src/modules/loan/application/commands/create-loan.command-handler.ts, nest-library/src/modules/loan/application/queries/get-loan.query-handler.ts, nest-library/src/modules/loan/application/queries/list-loans.query-handler.ts, nest-library/src/modules/book/application/commands/create-book.context.ts, nest-library/src/modules/book/application/queries/get-book.context.ts, nest-library/src/modules/book/application/queries/list-books.context.ts</read_first>
  <action>
Решение человека 2026-10-16, пункты (1)–(4) описания для модуля `loan`, той же формой, что у книг в задаче 1 (правило симметрии: копируем и переименовываем, меняется только предмет).

Шаг 1. Создать три файла контекстов выдач: текст каждого — текст файла-двойника книг из задачи 1 с заменой `Book` → `Loan` и `book` → `loan` (с учётом регистра), путь — путь двойника с той же заменой (факт 3): `nest-library/src/modules/loan/application/commands/create-loan.context.ts`, `nest-library/src/modules/loan/application/queries/get-loan.context.ts`, `nest-library/src/modules/loan/application/queries/list-loans.context.ts`.

Шаг 2. Править три обработчика выдач ровно по факту 4, как в задаче 1 шаг 3: удалить две строки шапки и пустую строку за ними; сразу после строки импорта типа входа (таблица факта 1) вставить строку импорта контекстов (`CreateLoanContext, AddedLoanContext`, `GetLoanContext, FoundLoanContext`, `ListLoansContext, ListedLoansContext`); сокращённые имена контекстов во всём файле — полными; в `create-loan.command-handler.ts` удалить строку импорта типа `Loan` из `../../domain/loan.entity`. Конструктор с тремя полями, шаги `ensureBookExists`, `ensureBookFree`, `addLoan` и их порядок не меняются.

Шаг 3. `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 90 files`, последняя `SMOKE PASSED 83/83`; `node .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs code` — `CHECK OK code` (в том числе: шесть путей К1, зеркало К3, ни одного `Ctx` под `nest-library/src` и `nest-library/test`).

Шаг 4. `git add` ровно шести путей кода выдач из `<files>`; коммит без строк атрибуции: `refactor(quick-261016-lba): loan step contexts in their own kind *.context.ts`.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs code</automated>
  </verify>
  <done>Оба модуля одной формой: шесть файлов `*.context.ts` ровно по путям пункта (2) описания, 12 строк `export type`, файлы выдач — зеркало файлов книг; шесть шапок обработчиков пустые; слова `Ctx` нет во всём `nest-library/src` и `nest-library/test`; в `src` 90 файлов; сборка — код 0, прогон `IMPORTS PASSED 90 files` и `SMOKE PASSED 83/83`; `check-code.cjs code` — `CHECK OK code`; один коммит с шестью путями.</done>
</task>

<task type="auto">
  <name>Задача 3: документы тем же решением — двадцать шесть видов, «Обе стороны», правило «В шапке сценария ничего»</name>
  <files>docs/architecture.md, nest-library/README.md, .claude/skills/symmetry/examples.md</files>
  <read_first>docs/architecture.md, nest-library/README.md, .claude/skills/symmetry/examples.md</read_first>
  <action>
Решение человека 2026-10-16, пункты (5)–(9) описания. В русском тексте `*.context.ts` — «контексты шагов», файл назван по сценарию. Тексты и места — факт 6 (номера строк на `b0c1670`, место искать по тексту, переносить байт в байт); номера описания сверены с деревом в факте 7. Правится только названное.

Шаг 1. `docs/architecture.md`: строка статуса (двадцать шесть видов, 90 и 92 файлов); две строки дерева §1; начало §6 «Двадцать шесть видов.»; строка вида `*.command-handler.ts` и строка вида `*.query-handler.ts` — «в шапке ничего, контексты шагов — в `*.context.ts` рядом»; подраздел `### Обе стороны` между «Сторона чтения» и «Домен, хранение, словари»; третий пункт «Правил, общих для нескольких видов» — целиком текстом правила **«В шапке сценария ничего»** из факта 6; в строке правила «Роли шагов сценария названы в самом пайплайне» (254 на базе) фрагмент `Pipeline.start<Ctx>()` → `Pipeline.start<CreateLoanContext>()`, остальной текст строки не менять (решение оркестратора на ревизии плана под тем же решением человека, факт 8). §4, §8 и остальное не трогать.

Шаг 2. `nest-library/README.md`: описание папок `commands/` и `queries/` (строка 30); заголовок каталога двадцати шести видов; строки видов `*.command-handler.ts` и `*.query-handler.ts`; подраздел `### Обе стороны` с шестью путями; счёт по видам (`context` 6 после `query-handler` 4, «Итого 64 файла видов.»); строка итога (64 + 26 = 90, 92 файла). Абзац о двадцати шести файлах вне каталога не трогать.

Шаг 3. `.claude/skills/symmetry/examples.md`: второе предложение строки 3; строка `context` за строкой `command-handler` и две строки `context` за второй строкой `query-handler`; вставка о контекстах шагов в абзац о нарушении.

Шаг 4. `docs/wire-contract.md` (с §13), `.claude/skills/symmetry/SKILL.md`, прочие файлы `docs/`, оба `CLAUDE.md` и ведомость `06-REVIEW-DISPOSITION.md` не трогать. `npm --prefix nest-library run build`; `npm --prefix nest-library run smoke`; `node .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs docs` — `CHECK OK docs`. `git add` ровно трёх путей из `<files>`; коммит без строк атрибуции: `docs(quick-261016-lba): step contexts in their own kind - architecture, README, symmetry examples`.

Шаг 5. В SUMMARY записать: красные доказательства задачи 1; выбор порядка импортов в файлах контекстов (факт 3); сверку номеров строк (факт 7); одной строкой — правка строки 254 (`Pipeline.start<CreateLoanContext>()`) добавлена оркестратором на ревизии плана под тем же решением (слово Context без сокращений), чтобы человек мог возразить (факт 8); обоснование объёма (факт 11); что `check-code.cjs` оставлена незатреканной для итогового коммита оркестратора (факт 9).
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs docs</automated>
  </verify>
  <done>`docs/architecture.md` описывает двадцать шесть видов и 90/92 файла, дерево §1 с `*.context.ts` после обработчиков, строки видов обработчиков «в шапке ничего, контексты шагов — в `*.context.ts` рядом», подраздел `### Обе стороны`, правило «В шапке сценария ничего» без оговорок со ссылкой на `docs/wire-contract.md` §12 и `Pipeline.start<CreateLoanContext>()` в правиле ролей шагов; подстроки `Ctx` в трёх документах нет; README — описание папок, каталог двадцати шести видов, подраздел `### Обе стороны` с шестью путями, счёт `context` 6, итого 64, итог 64 + 26 = 90 и 92; `examples.md` — состояние после `261016-lba`, три строки `context`, нарушение «контексты шагов в шапке сценария»; проверки описания по документам зелёные; `docs/wire-contract.md`, `SKILL.md`, прочие `docs/` и ведомость не тронуты; `check-code.cjs docs` — `CHECK OK docs`; коммит с тремя путями.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| клиент → `POST /books`, `GET /books(/:id)`, `POST /loans`, `GET /loans(/:id)` | вход с провода проверяют классы запроса и схемы команд и запросов чтения; квик их не трогает (не в `files_modified`), меняет только место объявления типов контекстов шагов и их имена |
| реестр npm → `nest-library/node_modules` | `npm ci` в свежем worktree, пакеты ровно по `package-lock.json` |

## STRIDE Threat Register

ASVS уровень 1, блокирующий порог — high. Нумерация своя у квика, `T-lba-SC` зарезервирован. Новых маршрутов, входов с провода, пакетов и хранимых данных квик не добавляет; типы контекстов существуют только при компиляции.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-lba-01 | Denial of Service | шесть обработчиков и шесть новых файлов контекстов (неверный тип контекста или мёртвый импорт ломает сборку или старт приложения) | low | mitigate | Сборка и прогон после каждого из трёх коммитов: `tsc` — 0, приложение поднимается, все шесть маршрутов отвечают (`SMOKE PASSED 83/83`); К7 `check-code.cjs` требует, чтобы обработчик отличался от базы только выносом контекстов и полным словом `Context`, К2 — чтобы типы контекстов были прежними строками шапки; К5 ловит мёртвые импорты |
| T-lba-02 | Tampering | проверка входа с провода (классы запроса, схемы, мапперы, шаги `normalize`/`validate`) | low | accept | Эти файлы квик не меняет — их нет в `files_modified`, К9 держит область ровно на 15 путях; тела шагов обработчиков не меняются (К7); случаи отказов прогона (`LENGTH_OUT_OF_RANGE`, `PAGE_SIZE_OUT_OF_BOUNDS`, `NOT_FOUND`, `FAILED_PRECONDITION`) зелёные |
| T-lba-SC | Tampering | `npm --prefix nest-library ci` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; К9 требует, чтобы `nest-library/package.json` и `nest-library/package-lock.json` совпадали с `b0c1670` |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm --prefix nest-library ci`, если нет `nest-library/node_modules`), каждая команда отдельно:
1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 90 files`, последняя `SMOKE PASSED 83/83`.
3. `node .planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/check-code.cjs docs` — `CHECK OK docs`. Это и есть проверки описания задачи: `find nest-library/src -name '*.context.ts'` — ровно шесть путей (К1); `grep -rn "Ctx" nest-library/src nest-library/test` пуст (К6); `grep -rn -E "^(export )?(type|interface|const|function|enum) " nest-library/src/modules --include='*-handler.ts'` пуст (К4); строк `export type` в `*.context.ts` — 12 (К2); `grep -rn "в шапке только\|Типы не копятся\|двадцать пять\|двадцати пяти\|84 файл\|86 файл\|58 файл"` по `docs/architecture.md docs/wire-contract.md nest-library/README.md .claude/skills` пуст (Д1); `grep -rn "Ctx"` по `docs/architecture.md nest-library/README.md .claude/skills/symmetry/examples.md` пуст, правило ролей шагов пишет `Pipeline.start<CreateLoanContext>()` (Д1, решение оркестратора на ревизии); `grep -c "context.ts"` по трём документам — не меньше 1 в каждом (Д2); `grep -c "В шапке сценария ничего" docs/architecture.md` — 1 (Д2); `grep -c "### Обе стороны"` по `docs/architecture.md` и README — 1 и 1 (Д3); `test/check-imports.ts`, `test/smoke.ts`, `docs/wire-contract.md`, `.claude/skills/symmetry/SKILL.md` против `b0c1670` не изменены (К9, Д8).
4. Три коммита области `quick-261016-lba` в порядке: книги (6 путей), выдачи (6 путей), документы (3 пути); строк атрибуции в сообщениях нет; `check-code.cjs` не закоммичена исполнителем.
5. Ведомость `06-REVIEW-DISPOSITION.md` не тронута (К9). Программы проверки прежних квиков могут покраснеть — ожидаемо по описанию, не чинить.
</verification>

<success_criteria>
- Оба модуля держат контексты шагов одной формой: по файлу `*.context.ts` на сценарий рядом с обработчиком (`create-<m>`, `get-<m>`, `list-<m>s`), первый контекст — вход под ключом, второй — пересечение; файлы выдач — зеркало книг.
- Шапки шести обработчиков пустые; контексты подключены одной строкой `import type` после импорта входа; импорт сущности ушёл из обработчиков команд; остальное в обработчиках прежнее; слова `Ctx` в коде нет.
- Сборка — код 0; прогон `IMPORTS PASSED 87 files` после книг и `IMPORTS PASSED 90 files` после выдач, `SMOKE PASSED 83/83` после каждого коммита; `test/` не тронут.
- `docs/architecture.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md` описывают двадцать шесть видов, подраздел «Обе стороны», правило «В шапке сценария ничего» без оговорок и счёт 64 / 90 / 92; `docs/wire-contract.md`, `SKILL.md`, прочие `docs/` и ведомость фазы 06 не тронуты.
- `check-code.cjs docs` — `CHECK OK docs`; красные выводы трёх стадий на нетронутом дереве записаны в SUMMARY.
- Слова `Ctx` нет и в документах: `docs/architecture.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md`; правило ролей шагов пишет `Pipeline.start<CreateLoanContext>()`.
- В SUMMARY записаны факты 3 (порядок импортов), 7 (сверка номеров строк), 8 (одной строкой: правка строки 254 добавлена оркестратором на ревизии плана под тем же решением), 9 (`check-code.cjs` незатреканная) и 11 (обоснование объёма: 16 путей при пороге 15, одно решение человека, механические правки, оценка 70 000 из 100 000, прецеденты).
</success_criteria>

<output>
Create `.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-SUMMARY.md` when done
</output>
