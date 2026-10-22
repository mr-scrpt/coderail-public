# Phase 1: Первые вероятности от Jev по одной спеке - Research

**Researched:** 2026-10-01
**Domain:** Node.js SDK для TypeSafe/Jev (System One), сборка вопросов Noul из текста спеки, разовый CLI-скрипт
**Confidence:** HIGH для фактов SDK (проверены реальным запуском кода против настоящего API), MEDIUM для фактов из официальной документации, LOW/ASSUMED для негарантированных свойств (детерминизм, лимиты без явных цифр)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** В спеке 6–7 правил, по одному на каждую договорённость контроллера из ТЗ приложения B: класс `{Entity}Controller` с `@Controller(...)`; конструктор принимает только `{Entity}Service`; каждый метод делает ровно один вызов сервиса и возвращает `prepareResult(await this.{entityCamel}Service.x(...))`; в методах нет условий и логики; нет `try/catch`; Members — закрытый список (imports + один класс), как правило `CTL-FM`. Формат записи — `docs/spec-format.md` §3–4: `CTL-<n> · <о чём>: <утверждение>` + DO/DON'T, настоящее время, без отрицаний, английский.
- **D-02:** Правила вида «each method …» входят в спеку сразу. Это известное слабое место Jev (не считает элементы), и узнать его надо в фазе 1, а не после написания ещё четырёх спек и двадцати файлов.
- **D-03:** Members проверяется как обычное правило: один вопрос `CTL-FM` на весь список («The file contains only: imports and one class `{Entity}Controller`»). Перечисление деклараций по одной (spec-format §6) требует разбора кода и в фазе 1 не делается.
- **D-04:** 10–15 файлов контроллера вместо 3–4: около 5 чистых (или меньше), остальные с посеянными нарушениями. — Reversibility: reversible.
- **D-05:** Большинство файлов с нарушениями — ровно одно нарушение на файл. 2–3 файла — по два-три нарушения сразу.
- **D-06:** Нарушения покрывают все правила спеки хотя бы одним файлом каждое. Обязательные случаи из приложения B: лишняя функция верхнего уровня (Members), `if` внутри одного из нескольких методов, `try/catch` в методе, два вызова сервиса в одном методе, неверное имя класса, отсутствующий декоратор, лишняя зависимость в конструкторе.
- **D-07:** Раскладка — разные сущности библиотеки в одной папке: `spike/files/book.controller.ts`, `author.controller.ts`, `member.controller.ts`, `category…`, `branch…`, `reservation…`, `loan…`; при нехватке имён — `publisher`, `genre`, `shelf`, `fine`, `review`. Имя файла задаёт `{Entity}`. Рядом один `spike/expected.json`: имя файла → массив id нарушенных правил (пустой для чистого).
- **D-08:** В проверке участвуют ровно двое: наш скрипт (детерминированный код, без модели) и Jev. Больших языковых моделей в проверке нет.
- **D-09:** Скрипт умеет несколько вариантов подачи файла (поле `state`): (1) голый текст файла; (2) объект `{ file, kind, code }`; (3) текст с номерами строк `L001 …`. Каждый файл прогоняется во всех вариантах, результаты печатаются рядом. — Reversibility: reversible (флаг).
- **D-10:** Разбор кода через ts-morph и exact в фазе 1 НЕ строятся. Зависимости скрипта — только `@typesafe-ai/sdk` (RUN-05).
- **D-11:** На каждое правило два вопроса в одном запросе. Первый — `instructions` = утверждение правила; `criteria.true` = утверждение + DO-пример; `criteria.false` = фраза после DON'T + DON'T-пример; низкая вероятность = нарушение. Второй — отдельный вопрос «the file contains <фраза после DON'T>» с DON'T-примером как критерием; высокая вероятность = нарушение.
- **D-12:** Текст вопроса — ровно текст правила из спеки после подстановки `{Entity}` / `{entity}` / `{entityCamel}`, без добавочной рамки или преамбулы от скрипта. Воспроизводимость байт в байт — RUN-02.
- **D-13:** Файл целиком в `state`, все вопросы спеки одним запросом в `jev-1.13.0` с явным пиннингом; ключ из `TYPESAFE_API_KEY`, запасной путь `fish -c 'echo $TYPESAFE_API_KEY'`; без ключа — явная ошибка и ненулевой код выхода, не пустая таблица (RUN-03).
- **D-14:** Вывод — таблица в терминал (строка = файл, колонка = правило, две колонки на правило) с пометкой ожидания из `expected.json`, плюс суммарная стоимость и время. Та же таблица — в markdown в `spike/results/`, рядом JSON с сырыми вопросами и ответами — для byte-diff двух прогонов и переиспользования в фазе 3.
- **D-15:** Пороги 0.3 / 0.7 в фазе 1 не превращаются в вердикты — печатаются только числа и ожидание.

### Claude's Discretion

- Способ запуска одной командой (например `node --experimental-strip-types spike/run.ts` на Node 22.6+, без флага на Node 23.6+); проверить локальную версию Node, не добавлять зависимостей сверх SDK.
- Разбор markdown спеки построчно/регулярками внутри скрипта, без библиотек.
- Таблица Decisions в спеке controller: скорее не нужна; добавлять только если без неё правило не записать.
- `{entities}` из приложения B: множественное число из имени файла не выводится; нового плейсхолдера не вводить.
- Длина скрипта: ~150–200 строк вместо ~100 — допустимо, пока это один файл без архитектуры.
- Конкретное распределение нарушений по сущностям, порядок колонок, формат timestamp в именах результатов.

### Deferred Ideas (OUT OF SCOPE)

- Разбор кода через ts-morph: код перечисляет методы, Jev судит каждый — только если правила «each method …» на целом файле не разделяют; решение человека по данным.
- Exact — детерминированная проверка по AST — только по решению человека после таблицы фазы 3.
- Ловушки FILE-03 (уговаривающий комментарий, непривычная разрешённая форма) — фаза 2.
- Сумма корпуса «15–20 файлов» (FILE-01) станет ≈ 25–30 после D-04 — корректируется при планировании фазы 2.
- Вердикты по порогам 0.3 / 0.7 и записка — фаза 3.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| RUN-01 | Скрипт читает спеку из markdown, выделяет правила (id, квантор, утверждение, DO, DON'T) и подставляет имя из имени файла (`{Entity}`, `{entity}`, `{entityCamel}`) в текст правил и примеров | См. «Код: парсер спеки» и Pitfall «Casing предполагает однословную сущность»; имена сущностей в nest-library однословные, упрощённая casing-логика покрывает D-07 |
| RUN-02 | Из каждого правила — вопрос Noul; `instructions`/`criteria.true`/`criteria.false`; байт-в-байт воспроизводимость | См. «Verified: NoulQuestion shape» и «Code Examples: сборка вопроса»; воспроизводимость гарантирована самой природой чистой функции сборки текста, не зависит от Jev |
| RUN-03 | Файл целиком в `state`, все вопросы одним запросом в `jev-1.13.0`, ключ из `TYPESAFE_API_KEY`; без ключа — явная ошибка | См. «Verified: поведение при отсутствующем/пустом ключе» — ключевая находка: сам конструктор клиента НЕ ловит явно переданную пустую строку, собственная проверка в коде обязательна |
| RUN-04 | Печать вероятности по каждому правилу, суммарной стоимости и времени | См. «Verified: форма ответа» (`usage.input_tokens/output_tokens`, без поля cost) и «Don't Hand-Roll: расчёт стоимости» |
| RUN-05 | Один TypeScript-файл ~100 строк в `spike/`, одна команда, зависимость только SDK | См. «Verified: запуск TS на Node 26.8.2 без флагов» и «Package Legitimacy Audit» |
</phase_requirements>

## Summary

Официальный Node-SDK `@typesafe-ai/sdk` (версия 0.6.0, опубликован 2026-09-15) даёт ровно ту форму, что нужна D-09–D-14: `new TypeSafeClient()` читает `TYPESAFE_API_KEY` из окружения, `client.systemOne({ state, questions, model })` отправляет один запрос с файлом в `state` и картой именованных вопросов `questions` (не массив — объект `{id: NoulQuestion}`), поле `model: "jev-1.13.0"` пиннит версию как требует A6/D-13. Всё это проверено не только по докам, но и реальным запуском: два идентичных запроса к `api.typesafe.ai` с ключом из текущей сессии вернули ответ `{ model, answers: {id: {type:"noul", noul: number}}, usage: {input_tokens, output_tokens} }` — без поля стоимости (считать самим по цене $0.042/1M входных токенов) и без confidence у Noul, как и документировано.

Главная находка фазы, расходящаяся с наивным ожиданием: SDK НЕ бросает исключение, если в конструктор явно передать пустую строку как `apiKey` (`new TypeSafeClient({ apiKey: "" })` не кидает). Исключение `TypeSafeError` кидается синхронно только когда `apiKey` вообще не передан И переменная окружения `TYPESAFE_API_KEY` отсутствует или пуста. Если скрипт читает ключ резервным путём через `fish -c 'echo $TYPESAFE_API_KEY'` и fish тоже вернёт пустую строку (переменная нигде не задана), а скрипт передаст её конструктору как есть — ошибки при создании клиента не будет; она вылезет только при реальном сетевом запросе как `PermissionDeniedError` (HTTP 403), а не `AuthenticationError` — это задокументированная путаница в самом SDK (issue #8 в `typesafe-ai/skills`, issue #14 в `typesafe-sdk-js`). Для RUN-03 («явная ошибка, а не пустая таблица») это значит: скрипт обязан сам проверить непустоту ключа ДО создания клиента, не полагаясь на конструктор.

**Primary recommendation:** использовать `@typesafe-ai/sdk@0.6.0` как есть (без обёрток), с собственной явной проверкой ключа до `new TypeSafeClient(...)`, одним запросом `systemOne({ state, questions, model: "jev-1.13.0" })` на файл, где `questions` — объект на 2 вопроса на правило (D-11), и считать стоимость вручную из `usage.input_tokens * 0.042 / 1_000_000` (output бесплатен).

## Architectural Responsibility Map

> Это не многоуровневое веб-приложение: вся логика spike — один Node-процесс. Стандартные веб-уровни (Browser/SSR/API/CDN/DB) здесь неприменимы буквально; ниже — адаптация той же идеи под CLI-скрипт плюс внешний сервис.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Разбор markdown спеки, извлечение правил | Локальный CLI-скрипт (`spike/run.ts`) | — | Единственный процесс; никакого сервера нет |
| Подстановка имени (`{Entity}`/`{entity}`/`{entityCamel}`) | Локальный CLI-скрипт | — | Чистая текстовая трансформация, детерминизм обязателен (RUN-02) |
| Сборка вопросов Noul (`instructions`/`criteria`) | Локальный CLI-скрипт | — | Текст правила как есть становится вопросом — ТЗ инвариант 8 |
| Отправка запроса и получение вероятностей | Внешний сервис (TypeSafe `api.typesafe.ai` через `@typesafe-ai/sdk`) | Локальный CLI-скрипт (вызывающая сторона) | Единственная точка выхода в сеть; вся классификация — там, не в коде (ТЗ §7) |
| Чтение `TYPESAFE_API_KEY` | ОС-окружение (process env / fish universal vars) | Локальный CLI-скрипт (резервное чтение через `fish -c`) | Ключ не хранится в репозитории; скрипт только читает |
| Чтение файлов-пробников и спеки | Файловая система (`spike/files/`, `spike/controller.md`) | Локальный CLI-скрипт | Входные данные — локальные файлы, вне какого-либо проекта (CONTEXT.md) |
| Печать таблицы в терминал | Локальный CLI-скрипт (stdout) | — | RUN-04, человек читает глазами |
| Сохранение результатов (markdown + raw JSON) | Файловая система (`spike/results/`) | Локальный CLI-скрипт | D-14: нужно для byte-diff двух прогонов и переиспользования в фазе 3 |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@typesafe-ai/sdk` | 0.6.0 (latest на npm, опубликован 2026-09-15) [VERIFIED: npm view @typesafe-ai/sdk version] | Единственный клиент к Jev/System One: `TypeSafeClient`, `noul()`, типы `SystemOneRequest`/`SystemOneResult` | Официальный SDK вендора (`github.com/typesafe-ai/typesafe-sdk-js`), единственная зависимость, разрешённая CONTEXT.md/CLAUDE.md |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:child_process` (`execSync`) | встроено в Node ≥22 | Резервное чтение ключа: `fish -c 'echo $TYPESAFE_API_KEY'` | Когда `process.env.TYPESAFE_API_KEY` пуст/не задан (D-13) |
| `node:fs` | встроено | Чтение спеки, файлов-пробников, запись `spike/results/*.md`/`*.json` | Везде, где скрипт читает/пишет локальные файлы |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Ничего — CONTEXT.md и CLAUDE.md явно запрещают любые зависимости сверх SDK | Markdown-парсер (`remark`), CLI-фреймворк, табличные библиотеки | Не рассматривались намеренно: «ни пакетов, ни ядра, ни CLI, ни DSL» — любое предложение сверх ТЗ допустимо только как предложение с обоснованием, не как дефолт |

**Installation:**
```bash
cd spike
npm init -y
npm pkg set type=module
npm install @typesafe-ai/sdk@0.6.0
```

**Version verification:** проверено `npm view @typesafe-ai/sdk version` → `0.6.0`; предыдущие версии `0.0.0-bootstrap.0`, `0.5.7`. Пакет опубликован 2026-09-15 (две недели до момента исследования, 2026-10-01) — соответствует тому, что Jev вообще вышел в ранний доступ 2026-09-15 (research.md §1).

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@typesafe-ai/sdk` | npm | ~2 недели (опубликован 2026-09-15) | 1 290 930/нед | `github.com/typesafe-ai/typesafe-sdk-js` | **SUS** (`too-new`) | Flagged — планировщик должен добавить `checkpoint:human-verify` перед `npm install` |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** `@typesafe-ai/sdk` — причина «too-new» чисто механическая (весь продукт TypeSafe/Jev и его SDK существуют ~2 недели на момент исследования, research.md §1 подтверждает дату раннего доступа 2026-09-15). У пакета: MIT-лицензия, официальный GitHub-репозиторий вендора, мейнтейнеры с адресами `@typesafe.ai`, нет `postinstall`-скрипта, 1.29M загрузок в неделю, и — что важнее голого реестра — пакет реально протестирован в этом исследовании прямым запуском (см. «Verified» блоки ниже): импорт, конструктор, реальный HTTP-запрос к `api.typesafe.ai` и разбор ответа отработали именно так, как описывает код пакета. Тем не менее по протоколу вердикт `SUS` не понижается вручную — планировщик обязан поставить `checkpoint:human-verify` перед шагом установки.

## Architecture Patterns

### System Architecture Diagram

```
spike/controller.md (спека)          spike/files/*.controller.ts (10–15 файлов)
        |                                          |
        v                                          v
  [1] parse spec: rules[] {id, quantifier, statement, DO, DON'T}
        |
        v
  [2] for each probe file: derive {Entity}/{entity}/{entityCamel} from filename
        |
        v
  [3] substitute placeholders into every rule's statement + DO + DON'T
        |
        v
  [4] assemble questions map (2 Noul per rule, D-11):
        { "<ruleId>_stmt": noul(statement, {true: statement+DO, false: dontPhrase+DON'T}),
          "<ruleId>_dont": noul(`The file contains ${dontPhrase}`, {true: DON'T}) }
        |
        v
  [5] resolveApiKey(): process.env.TYPESAFE_API_KEY -> fish fallback -> explicit non-empty check
        |                                   (no key => exit 1, RUN-03)
        v
  [6] client.systemOne({ state: fileText (or variant per D-09), questions, model: "jev-1.13.0" })
        |
        v                                    [external: api.typesafe.ai]
  [7] response { model, answers: {id: {noul: p}}, usage: {input_tokens, output_tokens} }
        |
        v
  [8] compute cost = usage.input_tokens * 0.042 / 1e6; accumulate per-file and total
        |
        v
  [9] print table to stdout (file x rule, two columns/rule, expected-mismatch marker from expected.json)
        |
        v
  [10] write spike/results/<ts>.md (same table) + spike/results/<ts>.json (raw questions+answers)
```

### Recommended Project Structure
```
spike/
├── package.json          # {"type":"module","dependencies":{"@typesafe-ai/sdk":"0.6.0"}}
├── controller.md          # спека controller (план 01-01)
├── files/                 # 10–15 проб: book.controller.ts, author.controller.ts, ...
├── expected.json          # {"book.controller.ts": [], "author.controller.ts": ["CTL-3"], ...}
├── run.ts                 # весь скрипт (план 01-02)
└── results/
    ├── <timestamp>.md
    └── <timestamp>.json
```

### Pattern 1: явная проверка ключа до создания клиента
**What:** не полагаться на `TypeSafeClient`, самостоятельно проверить непустоту ключа.
**When to use:** всегда, в начале `run.ts`, до первого `new TypeSafeClient(...)`.
**Example:**
```typescript
// Source: verified locally against @typesafe-ai/sdk@0.6.0 (see "Verified" section below)
import { execSync } from "node:child_process";
import { TypeSafeClient } from "@typesafe-ai/sdk";

function resolveApiKey(): string {
  const fromEnv = process.env.TYPESAFE_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  let fromFish = "";
  try {
    fromFish = execSync(`fish -c 'echo $TYPESAFE_API_KEY'`, { encoding: "utf8" }).trim();
  } catch {
    // fish missing or failed — fromFish stays empty, fall through to the error below
  }
  if (!fromFish) {
    console.error(
      "TYPESAFE_API_KEY is not set (checked process.env and `fish -c 'echo $TYPESAFE_API_KEY'`). " +
      "Restart Claude Code from a fish shell or export the key before running."
    );
    process.exit(1);
  }
  return fromFish;
}

const apiKey = resolveApiKey();
const client = new TypeSafeClient({ apiKey }); // constructor will NOT catch a falsy value passed here
```

### Pattern 2: один запрос на файл, карта вопросов (не массив)
**What:** `questions` — объект `{ [id: string]: NoulQuestion }`, не массив; каждому правилу — два ключа (D-11).
**When to use:** ровно один `systemOne()`-вызов на файл, по всем правилам спеки сразу (RUN-03/A6).
**Example:**
```typescript
// Source: verified locally — real request/response round-trip against api.typesafe.ai
import { noul } from "@typesafe-ai/sdk";

const questions: Record<string, ReturnType<typeof noul>> = {};
for (const rule of rules) {
  questions[`${rule.id}_stmt`] = noul(rule.statement, {
    true: `${rule.statement}\n${rule.doExample}`,
    false: `${rule.dontPhrase}\n${rule.dontExample}`,
  });
  questions[`${rule.id}_dont`] = noul(`The file contains ${rule.dontPhrase}`, {
    true: rule.dontExample,
  });
}

const response = await client.systemOne({
  state: fileText,          // D-09 variant (1): raw file text
  questions,
  model: "jev-1.13.0",      // explicit pin — default would be "jev-latest"
});

for (const [id, answer] of Object.entries(response.answers)) {
  console.log(id, answer.noul); // 0..1 probability
}
const cost = (response.usage.input_tokens * 0.042) / 1_000_000; // output tokens are free
```

### Anti-Patterns to Avoid
- **Полагаться на конструктор `TypeSafeClient` для обнаружения пустого ключа:** конструктор кидает только когда опция `apiKey` вообще не передана И env-переменная пуста/отсутствует; явная пустая строка проходит молча и падает позже как `PermissionDeniedError` при реальном запросе — не `AuthenticationError`. Ловить обе ошибки или проверять заранее.
- **Не пиннить `model`:** без явного `model: "jev-1.13.0"` SDK уйдёт на `jev-latest` (дефолт клиента), что ломает воспроизводимость порогов A6/D-13.
- **Передавать `questions` как массив:** API ожидает объект-карту `{id: Question}`; ключи становятся идентификаторами ответов в `response.answers`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|--------------|-----|
| Расчёт стоимости запроса | Свой счётчик токенов (tiktoken-подобный) | `response.usage.input_tokens * 0.042 / 1_000_000` (output бесплатен) [VERIFIED: local execution] | `usage` — единственный авторитетный источник числа токенов; цена `$0.042`/1M входных подтверждена в `models.md` и research.md §1 |
| Повтор при 429/5xx | Свой retry-цикл с backoff | Встроенный `client.retry` (поле `RetryPolicy` на `TypeSafeClient`) [CITED: unpkg.com/@typesafe-ai/sdk@0.6.0/dist/index.d.mts] | SDK уже несёт политику повторов; объём фазы 1 (10–15 запросов) далеко ниже лимита 40 запросов/с — ручной retry не нужен и не был протестирован |
| Проверка byte-в-byte воспроизводимости вопроса | Сравнение строк внутри скрипта во время прогона | Сохранение сырого `questions`-объекта в `spike/results/<ts>.json` на каждый прогон + внешний `diff` двух файлов (D-14) | Воспроизводимость — свойство чистой функции сборки текста; верификация постфактум проще и честнее встроенной самопроверки |

**Key insight:** в этой фазе единственное место, где НЕЛЬЗЯ избежать ручного кода — проверка непустоты ключа до создания клиента: это ровно тот один доказанный разрыв между ожидаемым и реальным поведением SDK (см. Pitfall 1).

## Common Pitfalls

### Pitfall 1: Пустая строка как `apiKey` не кидает исключение при создании клиента
**What goes wrong:** `new TypeSafeClient({ apiKey: "" })` не бросает ошибку; она прилетает только на `systemOne()` как `PermissionDeniedError` (HTTP 403, сообщение `"403 Must supply an API key!..."`), а не `AuthenticationError`, которую логично было бы ловить.
**Why it happens:** задокументированный баг/несоответствие (issue #14 в `typesafe-ai/typesafe-sdk-js`, issue #8 в `typesafe-ai/skills`): конструктор проверяет только «опция не передана и env пуст»; явно переданное пустое значение считается «настроено намеренно».
**How to avoid:** в `resolveApiKey()` явно проверять непустоту строки ДО вызова `new TypeSafeClient(...)` и завершать процесс с ненулевым кодом и понятным сообщением (как того требует RUN-03), не полагаясь на обработку исключений SDK.
**Warning signs:** если скрипт вместо явной ошибки печатает `PermissionDeniedError` из глубины стека после сетевого запроса — проверка ключа отсутствует или неверна. [VERIFIED: local execution against @typesafe-ai/sdk 0.6.0, three constructor variants tested with Bash/node]

### Pitfall 2: модель по умолчанию — `jev-latest`, не `jev-1.13.0`
**What goes wrong:** если забыть передать `model` в `systemOne()`, SDK использует `defaultModel` клиента, который по умолчанию резолвится в `jev-latest` — не тот же самый зафиксированный `jev-1.13.0`, от которого зависят пороги (A6/§11/13).
**Why it happens:** `TypeSafeClientConfig.defaultModel` падает на `"jev-latest"`, если явно не задан ни в конфиге клиента, ни в самом запросе.
**How to avoid:** всегда передавать `model: "jev-1.13.0"` в объекте запроса `systemOne()` (так и было протестировано вживую — ответ эхом вернул `"model": "jev-1.13.0"`).
**Warning signs:** в ответе `response.model` не равен ожидаемой версии.

### Pitfall 3: `criteria` у `NoulQuestion` — опциональное поле
**What goes wrong:** тип `NoulQuestion.criteria` допускает `undefined`/`null`; если забыть передать `true`/`false`, Jev отвечает на голый вопрос без явной границы между «да» и «нет» из DO/DON'T спеки — это не даёт того байт-в-байт контракта, что требует RUN-02/D-11/D-12.
**Why it happens:** `noul(instructions, criteria?)` — второй аргумент опционален по сигнатуре SDK.
**How to avoid:** всегда вызывать `noul(statement, { true: ..., false: ... })` с обоими полями, собранными из DO/DON'T текста спеки без добавочной рамки (D-12).
**Warning signs:** вопрос без `criteria` в сохранённом `spike/results/*.json`.

### Pitfall 4: «each method …» — известная слабость Jev на счёте элементов
**What goes wrong:** правила-кванторы «each method …» (D-02, например «each method makes exactly one service call») могут не разделять чистые и нарушенные файлы, потому что модель не считает вхождения (research.md §1: «не считает: символы, вхождения, элементы длинного списка»).
**Why it happens:** официально задокументированное ограничение модели jev-1.13 («model jaggedness»), не баг SDK.
**How to avoid:** не чинить это в фазе 1 (разбор кода через ts-morph — осознанно отложен, D-10); просто зафиксировать результат в таблице — это и есть сигнал для решения человека после фазы 2/3.
**Warning signs:** вероятность по such-правилам не расходится между чистым файлом и файлом с нарушением именно этого правила, при том что по другим правилам того же файла расхождение есть.

### Pitfall 5: ключ с переводом строки может утечь в текст ошибки
**What goes wrong:** по issue #14 (`typesafe-sdk-js`), ключ с символом перевода строки отклоняется локально `Headers.append`, и SDK оборачивает это в `APIConnectionError`, **вставляя весь ключ в текст сообщения**, прежде чем повторить попытку.
**Why it happens:** открытый баг обработки ошибок в SDK 0.6.0 (не относится к нормальному сценарию; срабатывает только если ключ случайно содержит `\n`, например из-за неаккуратного парсинга вывода `fish -c`).
**How to avoid:** всегда `.trim()` значение, полученное из `fish -c 'echo ...'`, и не логировать `error.message` сырым для `APIConnectionError` без разбора; этого достаточно для фазы 1, отдельной санитизации не требуется, если ключ берётся через `.trim()`.
**Warning signs:** в выводе ошибки видна подстрока, похожая на реальный API-ключ.

### Pitfall 6: неоднозначность ESM-определения `.ts`-файла вне Node 26
**What goes wrong:** на данной машине (Node 26.8.2) `node run.ts` с `import`-синтаксисом отрабатывает даже без `package.json` с `"type": "module"` — Node сам распознаёт ESM-синтаксис. Это не гарантия для всех версий ≥22, под которые годится CONTEXT.md/CLAUDE.md требование «Node ≥ 22».
**Why it happens:** type stripping стабилизировался только в Node 24.12/25.2; на Node 22.6–23.5 требуется `--experimental-strip-types`, и поведение автоопределения модуля могло отличаться.
**How to avoid:** положить `spike/package.json` с `"type": "module"` явно (простая, однострочная мера), а командой запуска указать фактическую версию Node, на которой проверялось (здесь — 26.8.2, без флагов).
**Warning signs:** `SyntaxError: Cannot use import statement outside a module` на более старой версии Node.

## Code Examples

### Полный минимальный цикл: один файл, один запрос, печать и стоимость
```typescript
// Source: verified locally — actual round-trip against api.typesafe.ai, 2026-10-01
import { noul, TypeSafeClient, type Usage } from "@typesafe-ai/sdk";

const client = new TypeSafeClient({ apiKey /* из resolveApiKey(), см. Pattern 1 */ });

const fileText = `export class BookController {\n  constructor(private readonly bookService: BookService) {}\n}\n`;

const response = await client.systemOne({
  state: fileText,
  questions: {
    has_decorator: noul("The class BookController has the decorator @Controller", {
      true: "The class declaration is preceded by @Controller(...)",
      false: "There is no @Controller decorator above the class",
    }),
    ctor_single_dep: noul(
      "The constructor of BookController accepts exactly one parameter of type BookService",
      {
        true: "constructor(private readonly bookService: BookService) {}",
        false: "The constructor accepts zero, two, or more parameters, or a parameter of a different type",
      }
    ),
  },
  model: "jev-1.13.0",
});

// Observed real response shape (two identical calls, byte-identical both times):
// {
//   "model": "jev-1.13.0",
//   "answers": {
//     "has_decorator": { "type": "noul", "noul": 0.05 },
//     "ctor_single_dep": { "type": "noul", "noul": 0.99 }
//   },
//   "usage": { "input_tokens": 407, "output_tokens": 41 }
// }

const cost = (response.usage.input_tokens * 0.042) / 1_000_000;
console.log(`cost: $${cost.toFixed(6)}`);
```

### Нумерация строк для варианта D-09(3)
```python
# Source: https://docs.typesafe.ai/cookbooks/semantic_find.md
def line_id(i: int) -> str:
    return f"L{i:03d}"

DOCUMENT = "\n".join(f"{line_id(i)}| {line}" for i, line in enumerate(LINES))
# -> "L000| export class BookController {", "L001| ...", ...
```
Перенос на TypeScript для D-09 тривиален: `lines.map((line, i) => \`L${String(i).padStart(3, "0")}| ${line}\`).join("\n")`.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|---------------|--------|
| `node --experimental-strip-types file.ts` (обязательный флаг) | Type stripping включён по умолчанию | Node 23.6.0 (флаг снят по умолчанию); стабилизировано в 24.12.0/25.2.0 | На локальной машине (Node 26.8.2, выше CLAUDE.md-требования Node ≥ 22) `node spike/run.ts` работает без флагов [VERIFIED: local execution] |
| Jev доступен по waitlist (по старым сторонним гайдам) | Ранний доступ открыт без waitlist, ключи выдаются сразу на console.typesafe.ai | С 2026-09-15 | Не влияет на фазу 1 — ключ уже был получен и работает [VERIFIED: real API call succeeded] |

**Deprecated/outdated:** нет специфичных для этой фазы устаревших практик — сам продукт и SDK моложе месяца.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Вероятности Noul детерминированы между прогонами при идентичном `state`+`questions` | Pitfall/Open Questions | Низкий для RUN-02 (там про байт-в-байт ТЕКСТ вопроса, не про ответ), но если планировщик спутает «byte-diff двух прогонов» (D-14) с требованием идентичных вероятностей — ложная тревога на естественный джиттер модели |
| A2 | Встроенный `client.retry` (поле `RetryPolicy`) реально повторяет запросы при 429/5xx по умолчанию | Don't Hand-Roll | Низкий: объём фазы 1 (10–15 запросов) на два порядка меньше лимита 40 запросов/с; даже без повторов упавший единичный запрос будет виден в выводе как явная ошибка, что не противоречит RUN-03/RUN-04 |
| A3 | Вывод `{Entity}`/`{entity}`/`{entityCamel}` из имени файла простым изменением регистра первой буквы корректен, потому что все сущности nest-library однословные (book, author, member, category, branch, reservation, loan, publisher, genre, shelf, fine, review) | Architecture Patterns / Recommended Project Structure | Низкий в рамках фазы 1 (D-07 перечисляет только однословные сущности); станет проблемой только если фаза 2/далее введёт многословную сущность — тогда понадобится полноценный casing-алгоритм |
| A4 | SUS-вердикт `@typesafe-ai/sdk` («too-new») не является сигналом slopsquatting, а чисто следствие возраста всего продукта (~2 недели) | Package Legitimacy Audit | Низкий: подтверждено независимо — официальный репозиторий, мейнтейнеры `@typesafe.ai`, 1.29M загрузок/нед, да и сам пакет протестирован реальным запуском в этом исследовании; тем не менеевердикт остаётся `SUS` механически, checkpoint обязателен |

## Open Questions (RESOLVED)

1. **Достаточно ли встроенного `RetryPolicy` SDK при 10–15 последовательных запросах, или нужен явный `--timeout`/`maxRetries` в опциях `systemOne()`?**
   - What we know: поле `client.retry` существует в типах; дефолтные значения не раскрыты в публичных `.d.ts` (внутренние).
   - What's unclear: точные дефолтные тайминги/число попыток.
   - Recommendation: не инженерить заранее — объём фазы 1 на порядки ниже лимита 40 запросов/с; если реальный прогон упадёт на rate-limit, это будет видно по явной ошибке (не тихий pass) и станет поводом добавить `timeout` опцией вызова.
   - **RESOLVED для фазы 1:** встроенного `RetryPolicy` достаточно как есть — явные `timeout`/`maxRetries` в `systemOne()` не добавляются. 10–15 последовательных запросов на два порядка ниже документированного лимита 40 запросов/с. Дефолтные тайминги остаются неизвестными (ASSUMED, A2) — это принято осознанно: падение на rate-limit вылезет явной ошибкой, а не тихим pass (RUN-03), и тогда `timeout` добавляется опцией вызова.

2. **Есть ли жёсткий лимит числа вопросов в одном запросе или длины массива `examples`?**
   - What we know: ни в `advanced.md`, ни в ответах не найдено явной цифры; кукбук из research.md §1 называет 13 вопросов «пачкой» как рабочий пример.
   - What's unclear: формальный потолок.
   - Recommendation: при 6–7 правилах × 2 вопроса (D-11) = 12–14 вопросов на запрос — в пределах уже подтверждённого практикой диапазона; отдельного чанкинга не делать.
   - **RESOLVED для фазы 1:** документированного потолка нет ни по числу вопросов, ни по длине `examples` (уверенность LOW — ни один источник не называет цифры). 6–7 правил × 2 вопроса (D-11) = 12–14 вопросов на запрос, то есть внутри уже подтверждённого практикой диапазона (кукбук: пачка из 13); чанкинг не делается. Сигналом существования потолка считается 4xx на переросшем запросе — тогда правило пересматривается по факту, а не заранее.

3. **Будет ли `fish -c 'echo $TYPESAFE_API_KEY'` всегда доступен в среде исполнения фазы 1?**
   - What we know: в среде этого исследования `fish` установлен (`/usr/bin/fish`) и ключ реально резолвится через него; в этой же сессии ключ уже присутствовал и напрямую в `process.env.TYPESAFE_API_KEY` (длина 107 символов) — то есть к моменту планирования перезапуск Claude Code из fish, судя по всему, уже произошёл.
   - What's unclear: будет ли это верно в сессии исполнителя плана (другой процесс, другое окружение).
   - Recommendation: реализовать обе ветки (`process.env` в приоритете, `fish -c` как явный fallback) как и требует D-13, не полагаться только на один источник.
   - **RESOLVED:** на один источник не опираемся — реализуются обе ветки, как и требует D-13: `process.env.TYPESAFE_API_KEY` в приоритете, `fish -c 'echo $TYPESAFE_API_KEY'` явным fallback, и при пустых обоих — явная ошибка с ненулевым кодом выхода (RUN-03), а не пустая таблица. Доступность `fish` именно в сессии исполнителя остаётся непроверенной (проверено только в сессии исследования: `/usr/bin/fish`) — именно поэтому ветка «ключа нет» спроектирована как жёсткая ошибка, и неопределённость окружения перестаёт быть риском для прогона.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | весь скрипт (RUN-05) | ✓ | v26.8.2 (требование CLAUDE.md: ≥ 22) [VERIFIED: node --version] | — |
| npm | установка `@typesafe-ai/sdk` | ✓ | присутствует (npm view/install отработали) | — |
| `fish` shell | резервное чтение `TYPESAFE_API_KEY` (D-13) | ✓ | `/usr/bin/fish` [VERIFIED: which fish] | без fish — только `process.env`, явная ошибка при отсутствии обоих |
| `TYPESAFE_API_KEY` | весь запрос к Jev (RUN-03) | ✓ в текущей сессии исследования (и в `process.env`, и через `fish -c`) [VERIFIED: real API call succeeded with this key] | — | нет валидного fallback — это и есть явная ошибка по дизайну (RUN-03) |
| Сеть до `api.typesafe.ai` | весь запрос к Jev | ✓ (реальный HTTP-запрос прошёл, 292–402 мс) [VERIFIED: local execution] | — | — |
| `@typesafe-ai/sdk` на npm registry | установка зависимости | ✓ | 0.6.0 [VERIFIED: npm view] | — |

**Missing dependencies with no fallback:** нет.
**Missing dependencies with fallback:** нет — всё, что проверялось, доступно в среде исследования.

## Security Domain

> `security_enforcement: true`, `security_asvs_level: 1` (из `.planning/config.json`). Spike — локальный CLI-скрипт без сети входящих запросов, без пользовательского ввода извне, без хранения данных пользователей; большинство категорий ASVS неприменимо буквально. Применимые пункты — вокруг секрета (`TYPESAFE_API_KEY`).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-------------------|
| V2 Authentication | нет | скрипт не аутентифицирует пользователей |
| V3 Session Management | нет | сессий нет |
| V4 Access Control | нет | нет ролей/доступа |
| V5 Input Validation | да, узко | валидация самого ключа перед использованием: непустая строка, без управляющих символов/`\n` (см. Pitfall 5) — `apiKey.trim()` до передачи в `TypeSafeClient` |
| V6 Cryptography | нет | ключ не шифруется скриптом, передаётся как Bearer-токен самим SDK по HTTPS (`https://api.typesafe.ai`) |
| V14 Configuration (секреты) | да | ключ только из окружения (`TYPESAFE_API_KEY` / fish universal vars), никогда не хардкодится, не коммитится, не пишется в `spike/results/*.json` |

### Known Threat Patterns for этого стека

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|----------------------|
| Утечка ключа в текст ошибки при переводе строки в значении (issue #14) | Information Disclosure | `.trim()` значение ключа из `fish -c`; не печатать сырой `error.message` для `APIConnectionError` без разбора |
| Пустая строка как ключ молча принимается SDK, провал только на сетевом запросе | Information Disclosure / Denial of Service (ложный pass маскирует реальную проблему) | Собственная проверка непустоты до `new TypeSafeClient(...)` (Pattern 1) — это и есть требование RUN-03 |
| Ключ, случайно записанный в `spike/results/*.json` вместе с сырыми вопросами/ответами | Information Disclosure | Сохранять в JSON только `questions`/`answers`/`usage`/`model`, никогда объект конфигурации клиента или `process.env` целиком |

## Sources

### Primary (HIGH confidence — проверено локальным выполнением кода против настоящего API)
- `@typesafe-ai/sdk@0.6.0` — реальный `npm install` в изолированной scratch-папке, импорт, конструктор, два идентичных вызова `client.systemOne(...)` против `https://api.typesafe.ai` с ключом из текущей сессии — форма запроса/ответа, поведение при пустом/отсутствующем ключе, модельный пиннинг, cost-расчёт.
- `node --version` (v26.8.2) и прямой запуск `.ts`-файлов с `import`-синтаксисом без флагов — оба варианта (с `"type":"module"` в `package.json` и без) отработали идентично.

### Secondary (MEDIUM confidence — официальная документация, не исполнялось напрямую)
- [docs.typesafe.ai/api.md](https://docs.typesafe.ai/api.md) — форма HTTP-запроса (`state`, `model`, `questions`), три типа вопросов, 429-поведение.
- [docs.typesafe.ai/primitives/noul.md](https://docs.typesafe.ai/primitives/noul.md) — пример запроса/ответа Noul, отсутствие confidence у Noul.
- [docs.typesafe.ai/primitives/advanced.md](https://docs.typesafe.ai/primitives/advanced.md) — множественные вопросы одним запросом, гибкость формата `criteria`.
- [docs.typesafe.ai/models.md](https://docs.typesafe.ai/models.md) — пиннинг версии, лимиты 64k/32k, цена, rate limits.
- [docs.typesafe.ai/cookbooks/semantic_find.md](https://docs.typesafe.ai/cookbooks/semantic_find.md) — формат `L{i:03d}` для нумерации строк (D-09 вариант 3).
- [unpkg.com/@typesafe-ai/sdk@0.6.0/dist/index.d.mts](https://unpkg.com/@typesafe-ai/sdk@0.6.0/dist/index.d.mts) и `/dist/index.d.cts` — типы `TypeSafeClient`, `NoulQuestion`, `SystemOneRequest/Result`, `Usage`, иерархия ошибок.
- [github.com/typesafe-ai/typesafe-sdk-js/issues/14](https://github.com/typesafe-ai/typesafe-sdk-js/issues/14) — баг с пустым/переносом-строки ключом (подтверждено собственным тестом).
- [github.com/typesafe-ai/skills/issues/8](https://github.com/typesafe-ai/skills/issues/8) — расхождение 401 vs 403 для невалидного/отсутствующего ключа (подтверждено собственным тестом: пустой ключ дал именно 403/`PermissionDeniedError`).

### Tertiary (LOW confidence — не перепроверено напрямую, из общего веб-поиска)
- Timeline стабилизации Node.js type stripping (23.6.0 unflagged, 24.12.0/25.2.0 stable) — из агрегированных источников (Slashdot, nodejs.org changelog упоминания через поиск), не читано напрямую в release notes.
- `docs/research.md` §1 уже содержит и предшествующие факты про Jev (цена, лимиты, известные проблемы 1.13) — переиспользовано без повторной проверки, как и предписано заданием («не дублировать §1»).

## Metadata

**Confidence breakdown:**
- Standard stack (SDK API, форма запроса/ответа): HIGH — проверено реальным исполнением кода против продакшен-API, не только документацией
- Поведение при отсутствии/пустоте ключа (RUN-03): HIGH — три варианта сконструированы и исполнены локально, расхождение с наивным ожиданием найдено и задокументировано
- Лимиты запроса (число вопросов, размер examples): LOW — ни один источник не называет точных цифр, только отсутствие документированного потолка
- Детерминизм вероятностей между прогонами: LOW/ASSUMED — n=2 эмпирическое наблюдение, не формальная гарантия вендора

**Research date:** 2026-10-01
**Valid until:** ~2026-10-15 (SDK и модель моложе месяца, версии и поведение могут измениться быстрее, чем у устоявшихся библиотек; при явном расхождении с найденным здесь — перепроверить `npm view @typesafe-ai/sdk version` и `docs.typesafe.ai/models.md` заново)
<!-- gsd:state-version=149:1 -->
