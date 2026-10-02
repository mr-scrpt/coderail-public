# Phase 2: Пять спек и корпус файлов — Карта паттернов

**Составлено:** 2026-10-02
**Файлов к созданию/правке:** ≈ 240 (5 спек/правка, 1 шаблон, 1 скрипт-правка, 1 оракул-правка, ≈230 файлов корпуса)
**Аналоги найдены:** для всех категорий — 1 / 1 (кодовая база spike настолько мала, что на каждую роль есть ровно один образец; это и есть «источник правды», не выбор из нескольких)

Все пути ниже проверены `git ls-files` — tracked source, не gitignored-зеркало (в репозитории нет `.gsd/capabilities/` копий этих файлов).

## File Classification

| Новый/изменяемый файл | Роль | Data flow | Ближайший аналог | Качество соответствия |
|---|---|---|---|---|
| `spike/service.md`, `spike/repository.md`, `spike/entity.md`, `spike/dto.md` | spec (config/contract) | transform (markdown → правила → вопросы) | `spike/controller.md` | exact — тот же формат, та же роль, тот же потребитель (`parseSpec`) |
| `spike/controller.md` (правка: `comments: false`, `## Decisions`, `CTL-CM`, `version: 2`) | spec (config/contract) | transform | сам себя (до правки) | exact — это доведение существующего файла до нового шаблона |
| `docs/spec-template.md` (новый) | config/doc | transform | `docs/spec-format.md` §3 (черновик шаблона) | role-match — `spec-format.md` описывает шаблон прозой-таблицей, но не даёт готовый `.md`-файл для копирования; `controller.md` после правки — более точный живой образец состава секций |
| `docs/spec-format.md` (правка §3–4) | doc | transform | сам себя | exact — точечная правка существующего текста |
| `spike/run.ts` (правка: `dontIsClause`, структурная проверка, `specPathForKind`, Example-режим, `{Action}`, WR-01/WR-02) | script/CLI (единый файл) | request-response (к Jev) + transform (парсинг) + file-I/O (results) | сам себя | exact — все перечисленные правки это модификации существующих функций в том же файле, не новый модуль |
| `spike/expected.json` (правка: добавление пометки «для интереса») | fixture/oracle (JSON) | CRUD (построчные записи `имя → id[]`) | сам себя | exact |
| ≈ 35 файлов `spike/files/*.service.ts` (чистые + случаи SVC-FM/1…6/CM + двойное нарушение + «для интереса») | corpus probe (TS source) | transform (вход для classify) | `spike/controller.md` → Example (чистая форма) + `spike/files/author.controller.ts` (FM: хелпер верхнего уровня) | role-match — аналог другого вида (controller), но та же механика посева: один вызов → один файл |
| ≈ 35 файлов `spike/files/*.repository.ts` | corpus probe | transform | то же (controller Example + author.controller.ts для FM) | role-match |
| ≈ 20 файлов `spike/files/*.entity.ts` | corpus probe | transform | то же, упрощённо (меньше правил) | role-match |
| ≈ 20 файлов `spike/files/*-*.dto.ts` | corpus probe | transform | то же + `spike/files/tag.controller.ts` (как образец «несколько нарушений в одном файле» неприменим — у DTO таких случаев нет по D-06, но форма файла та же) | role-match |
| ≈ 20 новых/доведённых `spike/files/*.controller.ts` (CTL-CM, уговаривающие близнецы, доведение случаев до 5–7) | corpus probe | transform | `spike/files/author.controller.ts`, `spike/files/tag.controller.ts`, `spike/files/copy.controller.ts`, `spike/files/staff.controller.ts` | exact — тот же вид, расширение существующего набора |

## Pattern Assignments

### `spike/service.md`, `spike/repository.md`, `spike/entity.md`, `spike/dto.md` (spec, transform)

**Аналог:** `spike/controller.md` (все 106 строк прочитаны целиком — файл маленький, повторное чтение не требуется)

**Frontmatter-паттерн** (`spike/controller.md:1-8`):
```markdown
---
kind: controller
code: CTL
paths: ["*.controller.ts"]
status: draft
version: 1
max-lines: 150
---
```
Для новых спек — тот же порядок ключей плюс обязательный `comments: false` последним ключом (D-08/D-09). Пример для service:
```markdown
---
kind: service
code: SVC
paths: ["*.service.ts"]
status: draft
version: 1
max-lines: 150
comments: false
---
```

**Строка-заголовок** (`spike/controller.md:9`):
```markdown
# controller — a class that forwards exactly one call to its module's service and decides nothing on its own
```
Формула: `# <kind> — <определение в одно предложение, decision-free>`. Копировать стиль: подлежащее — вид, сказуемое — что делает, затем «и чего не делает».

**Members-паттерн** (`spike/controller.md:11-14`):
```markdown
## Members
Everything the file may contain; anything else is a violation [CTL-FM]:
- imports
- one class `{Entity}Controller`, decorated with `@Controller(...)`, with one or more methods
```
Копировать дословно шапку `Everything the file may contain; anything else is a violation [<CODE>-FM]:`, список — из черновика RESEARCH.md («Черновик: Members и правила» для SVC/REP/ENT/DTO).

**`## Decisions` — новая секция, отсутствует в текущем controller.md.** Нет живого аналога внутри spike; писать по контракту `docs/spec-format.md` (аналог формата — ниже, раздел Shared Patterns → «Decisions-строка»). У controller/service/entity — пустая таблица (только заголовок, без строк данных), у repository/dto — одна строка.

**Правило-паттерн** (`spike/controller.md:18-27`, CTL-1 — образец формы для копирования буквально):
```markdown
### CTL-1 · class: exactly one exported class named `{Entity}Controller` is preceded by a `@Controller(...)` decorator with any route string
DO
```ts
@Controller('books')
export class BookController {
```
DON'T — a second class steals the file's single classification; a missing decorator leaves the class unregistered
```ts
export class BookController {
```
```
Критично: фраза после `DON'T —` — полная клауза (подлежащее + сказуемое), НЕ именная группа. Это CR-01-грамматика (см. Shared Patterns ниже) — каждое новое правило `## Rules` обязано писать DON'T в этой форме.

Правило без DO-примера, только с кодовым DON'T (`spike/controller.md:38-46`, CTL-3):
```markdown
### CTL-3 · each method: the method body makes exactly one call on `this.{entityCamel}Service`
DON'T — a second service call in one method absorbs orchestration logic the service owns
```ts
async touch(id: string) {
  await this.bookService.findById(id);
  return prepareResult(await this.bookService.touch(id));
}
```
```
Использовать эту (более короткую) форму там, где форма правила очевидна без DO (например `SVC-3` «each method is async», `REP-3` «each method is async», `ENT-3` «no member carries a decorator»).

**Example-паттерн** (`spike/controller.md:84-106`) — цельный файл без импортов, подстановка `Book`:
```ts
@Controller('books')
export class BookController {
  constructor(private readonly bookService: BookService) {}

  async findAll() {
    return prepareResult(await this.bookService.findAll());
  }
  ...
}
```
Копировать принцип: Example = канонiческий чистый файл этого вида, без `import`, имя сущности — `Book` (для dto — `Create`+`Book`, т.е. `CreateBookDto`). Это тот же текст, что пойдёт через `--example`-режим `run.ts`.

**Черновики текста правил для всех четырёх новых спек** уже готовы в RESEARCH.md, разделы «Черновик: Members и правила `SVC`/`REP`/`ENT`/`DTO`» — копировать оттуда, не переизобретать.

---

### `docs/spec-template.md` (новый, config/doc)

**Аналог:** `docs/spec-format.md` §3 (черновик канона-шаблона, `docs/spec-format.md:57-...`) + живой `spike/controller.md` после правки как более точный образец итогового состава секций.

`spec-format.md` §3 даёт шаблон для **другого**, более богатого формата (есть `owner`, `layer`, `retired` — не входят в D-09 состав). Копировать из него только идею структуры документа (frontmatter-блок → заголовок → `## Members` с построчным описанием), а конкретные ключи и порядок секций брать из D-09: `kind, code, paths, status, version, max-lines, comments` → заголовок → `## Members` → `## Decisions` → `## Rules` → `## Example`. Каждая секция в шаблоне — декларативное описание «что содержит и как», без прозы-объяснений (пример тона — `spec-format.md:62`: «это закрытый мир файла — самое важное правило; формат: allow-list и одна фраза»).

---

### `spike/run.ts` (правка существующего скрипта)

**Аналог:** сам файл, существующие функции — паттерны, которые расширяются, не заменяются.

**Rule-интерфейс и `dontIsClause`** (расширение `run.ts:29-35`):
```ts
interface Rule {
  id: string;
  quantifier: string;
  statement: string;
  doExample?: string;
  dontPhrase?: string;
  dontExample?: string;
}
```
→ добавить `dontIsClause: boolean` (см. Shared Patterns → «CR-01 фикс» ниже, это общий для всей фазы паттерн, не локальный для одного файла).

**`parseMembersRule` как образец синтеза правила кодом** (`run.ts:54-66`):
```ts
function parseMembersRule(section: string): Rule {
  const items = section
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2).trim());
  if (items.length === 0) {
    throw new Error("spike/controller.md: ## Members has no bullet items");
  }
  const statement = `The file contains only: ${items.join("; ")}. Anything else is a violation.`;
  const dontPhrase = `something other than: ${items.join("; ")}`;
  return { id: "CTL-FM", quantifier: "file", statement, dontPhrase };
}
```
Копировать эту форму для `parseCommentsRule(code)` (→ `<CODE>-CM`) и для парсинга строк `## Decisions` (→ `<CODE>-D<n>`) — оба синтезируют правило кодом, а не читают клаузу из markdown, поэтому оба получают `dontIsClause: false`. Сообщение об ошибке `"spike/controller.md: ..."` тоже обобщить на переменный путь спеки (аналог для сообщения — везде, где сейчас жёстко вписано `spike/controller.md` в текст ошибки: `run.ts:40`, `run.ts:60`, `run.ts:83`).

**`parseRules`/`headerRe` — точка обобщения по `code`** (`run.ts:79-96`):
```ts
const headerRe = /^### (CTL-\d+) · ([^:]+):\s*(.+)$/gm;
```
→ `new RegExp(\`^### (${code}-\\d+) · ([^:]+):\\s*(.+)$\`, "gm")`, где `code` берётся из frontmatter уже загруженной по `kind` спеки (точно так же parseMembersRule должен брать `${code}-FM` вместо литерала `"CTL-FM"`).

**`entityNamesFromFile` — образец, расширяемый для `{Action}`** (`run.ts:115-120`):
```ts
function entityNamesFromFile(fileName: string): EntityNames {
  const stem = fileName.split(".")[0] ?? fileName;
  const entity = stem.charAt(0).toLowerCase() + stem.slice(1);
  const Entity = stem.charAt(0).toUpperCase() + stem.slice(1);
  return { Entity, entity, entityCamel: entity };
}
```
Для DTO нужен отдельный путь разбора `stem` по первому дефису (см. черновик в RESEARCH.md, `actionEntityNamesFromFile`) — не трогает этот путь для остальных четырёх видов.

**`buildQuestions` — точка фикса CR-01** (`run.ts:144-162`):
```ts
const dontPhrase = rule.dontPhrase ?? `not: ${rule.statement}`;
const dontInstructions = `The file contains ${dontPhrase}`;
const dontTrue = rule.dontExample ?? dontPhrase;
questions[`${rule.id}_dont`] = noul(dontInstructions, { true: dontTrue });
```
→ `const dontInstructions = rule.dontIsClause ? dontPhrase : \`The file contains ${dontPhrase}\`;` — см. Shared Patterns, это критичный общий фикс, не специфичный для одного правила.

**Error-handling / WR-02** (`run.ts:434-444`):
```ts
if (err instanceof APIError) {
  console.error(`${err.constructor.name}: status ${err.status}`);
} else if (err instanceof APIConnectionError) {
  console.error(err.constructor.name);
} else if (err instanceof TypeSafeError) {
  console.error(`${err.constructor.name}: ${err.message}`);
} else {
  console.error(String(err));
}
process.exit(1);
```
Паттерн для `safeErrorText(err, apiKey)`: редактировать `apiKey` во всех ветках кроме `APIConnectionError` (которая и так не печатает `.message`), заменить прямой `process.exit(1)` на флаг/throw, чтобы внешний `finally` (WR-01) успел сохранить `records` перед выходом — выставлять код через `process.exitCode = 1` в самом конце `main()`.

**Основной цикл запроса — образец для Example-режима** (`run.ts:401-430`):
```ts
for (const v of variants) {
  const state = buildState(v, file, fileText, specHeading);
  ...
  const response = await client.systemOne({ state, questions, model: "jev-1.13.0" });
  ...
}
```
Example-режим — та же функция `buildState`/`buildQuestions`, применённая к коду из `## Example` вместо файла корпуса; дополнительно вычисляется «прошёл/не прошёл» по порогам 0.7/0.3 (D-19) — единственное место во всей фазе 2, где вообще считается порог.

---

### `spike/expected.json` (правка формата, fixture/oracle)

**Аналог:** сам файл (`spike/expected.json`, 17 строк):
```json
{
  "book.controller.ts": [],
  "author.controller.ts": ["CTL-FM"],
  ...
  "tag.controller.ts": ["CTL-3", "CTL-4", "CTL-5"]
}
```
Базовая форма `"<file>": string[]` остаётся для всех обычных случаев, включая множественные нарушения (`tag.controller.ts` — уже готовый живой образец «несколько id в одном массиве» для случая D-06). Пометка «для интереса» (D-07) добавляется расширением типа значения (`string[] | { violations: string[]; forInterest: true }`) — не отдельным файлом, чтобы не плодить второе место истины (D-20: «оракул остаётся одним файлом»).

**Критичный инвариант, который нельзя нарушить при правке** — `readExpected()` используется только в `buildResultsTable`, никогда не передаётся в `questions`/`state` (это уже защищённое свойство текущего кода, см. Shared Patterns).

---

### Корпус `spike/files/*.service.ts`, `*.repository.ts`, `*.entity.ts`, `*-*.dto.ts` (новые виды)

**Аналоги** (все пять файлов прочитаны целиком):
- Чистая форма → `spike/controller.md` Example (одна сущность, канонический набор методов) — переносить на `Book`/`Author` и т.д. для каждого вида по его собственному Members/Rules.
- Нарушение `<CODE>-FM` (хелпер верхнего уровня до класса) → `spike/files/author.controller.ts`:
```ts
function normalizeAuthorName(name: string): string {
  return name.trim();
}

@Controller("authors")
export class AuthorController {
  ...
}
```
То же самое для `SVC-FM`/`REP-FM` — хелпер-функция верхнего уровня перед классом сервиса/репозитория.

- Двойное нарушение в одном файле (D-06) → `spike/files/tag.controller.ts` (три нарушения сразу: `if` без builder = CTL-5, два вызова сервиса = CTL-3, голый `return tag` вместо `prepareResult` = CTL-4):
```ts
async findOne(id: string) {
  if (!id) {
    return { data: null };
  }
  const tag = await this.tagService.findById(id);
  await this.tagService.touch(id);
  return tag;
}
```
и альтернативная комбинация → `spike/files/copy.controller.ts` (FM + CTL-2: лишний хелпер + лишний параметр конструктора), и `spike/files/staff.controller.ts` (CTL-5 + CTL-6: ранний return + try/catch). Для service/repository использовать ту же механику: два разных по составу правил двойных нарушения, не копии друг друга.

**Имена файлов — только сущность, без указания «что сломано»** — это уже закреплённый паттерн фазы 1 (`author.controller.ts`, не `author-fm.controller.ts`), сохраняется без изменений (D-02).

---

## Shared Patterns

### CR-01-фикс: различие клаузы и именной группы в DON'T

**Источник:** `spike/run.ts:144-162` (текущий баг) + `01-REVIEW.md` CR-01 + `spike/controller.md:24` (живой пример правильной клаузы)
**Применить к:** всем пяти спекам (`## Rules`) и ко всем синтезаторам правил в `run.ts` (`parseMembersRule`, новый `parseCommentsRule`, новый парсер `## Decisions`-строк)

```ts
interface Rule {
  id: string;
  quantifier: string;
  statement: string;
  doExample?: string;
  dontPhrase?: string;
  dontExample?: string;
  dontIsClause: boolean; // true: dontPhrase — клауза из "## Rules" (parseRuleBody);
                          // false: именная группа, синтезированная кодом (FM, CM, D<n>)
}

const dontInstructions = rule.dontIsClause ? dontPhrase : `The file contains ${dontPhrase}`;
```
Каждое DON'T, написанное человеком в `.md` после `DON'T —`, обязано быть полной клаузой («a second class steals the file's single classification» — подлежащее + сказуемое), а не именной группой («something other than: …» — это допустимо только для кодом-синтезированных FM/CM/D<n>).

### Оракул не попадает в запрос к Jev

**Источник:** `run.ts:238-241` (`readExpected()`, используется только в `buildResultsTable`)
**Применить к:** любой правке формата `expected.json` (добавление пометки «для интереса»)

Инвариант: `expected`/`readExpected()` никогда не передаётся в `questions` или `state`, только в построение итоговой таблицы для человека. Любое расширение формата обязано сохранить этот путь данных неизменным.

### Структурная проверка спеки — раньше резолва ключа и раньше любой сети

**Источник:** D-10 + Pitfall 5 из RESEARCH.md
**Применить к:** `main()` в `run.ts` — порядок операций

Проверка состава секций/frontmatter/DON'T-наличия/уникальности id — первая операция в `main()`, до `resolveApiKey()`. Отклонение → `process.exit(1)` с понятным сообщением в stderr, без сетевого вызова.

### DON'T-эквивалент для Decisions-строк — та же именная группа, что у FM/CM

**Источник:** аналогия с `parseMembersRule` + RESEARCH.md раздел «D-11»
**Применить к:** `REP-D1`, `DTO-D1`

```ts
// REP-D1: "every place where nothing is found, findById returns undefined"
// dontPhrase = "a value other than undefined where nothing is found"

// DTO-D1: "every place where a property is optional, the property is decorated with @IsOptional()"
// dontPhrase = "an optional property without @IsOptional()"
```

## No Analog Found

| Файл/аспект | Роль | Data flow | Причина |
|---|---|---|---|
| Example-режим скрипта (`--example <kind>`) | script feature | transform + request-response | В фазе 1 такого режима не было вовсе — это новая возможность `run.ts`; писать по спецификации D-18/D-19 и черновику кода в RESEARCH.md («D-18/D-19: режим Example»), а не по аналогу |
| Структурная проверка спеки (`checkSpecStructure`) | script feature (validation) | transform | Детерминированный код без модели — в фазе 1 такого слоя не было; пять конкретных проверок перечислены в RESEARCH.md разделе «D-10» |
| `comments: false` / `<CODE>-CM` во всех пяти спеках | spec rule | transform | Новая механика (D-08), в controller.md до правки отсутствует; ближайший прецедент — сам `parseMembersRule`, используется как образец синтеза, не как содержательный аналог |

## Metadata

**Область поиска аналогов:** `spike/` целиком (единственная директория с кодом и спекой), `docs/spec-format.md`, `docs/tz.md` приложение B
**Файлов просмотрено:** `spike/run.ts` (целиком, 461 строка), `spike/controller.md` (целиком), `spike/expected.json` (целиком), `spike/files/{author,tag,copy,staff,book}.controller.ts` (целиком), `docs/spec-format.md` (частично, §0-3)
**Дата составления:** 2026-10-02
