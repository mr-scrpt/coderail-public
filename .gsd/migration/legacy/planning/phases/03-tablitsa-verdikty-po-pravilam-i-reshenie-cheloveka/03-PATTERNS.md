# Phase 3: Таблица, вердикты по правилам и решение человека — карта образцов

**Собрано:** 2026-10-04
**Проанализировано файлов:** 7 (создать/изменить)
**Найдено образцов:** 7 / 7 — весь код фазы — правки одного существующего файла `spike/run.ts` плюс детерминированный слой над его же структурами; внешних аналогов искать не нужно, лучший образец для каждого кусочка — соседний кусочек того же файла.

## Классификация файлов

| Новый/изменяемый файл | Роль | Поток данных | Ближайший образец | Качество совпадения |
|---|---|---|---|---|
| `spike/run.ts` → `runExample`/`main()` `--example`-ветка (CR-02, WR-03) | обработчик ошибок сети + подсчёт стоимости | request-response (сеть, последовательные запросы) | тот же файл: основной цикл `main()` строки ~940-991 | exact — тот же файл, та же задача, уже решённая в соседнем месте |
| `spike/expected.json` (правка D-06 + разметка `round`) | статический оракул (данные, не код) | CRUD (точечное редактирование записи) | тот же файл: существующие записи `{ violations, forInterest: true }` | exact |
| новый модуль вердиктов (режим `run.ts` или отдельный файл `spike/verdicts.ts`) | детерминированный трансформ (сервис/utility) | transform (чистая функция над уже сохранённым JSON) | `runExample` — единственное существующее место с тем же порогом 0.7/0.3 | role-match (разный контекст вызова, та же арифметика) |
| генератор таблиц «файл × правило» (замена `buildResultsTable`) | utility / рендер | transform → markdown | текущий `buildResultsTable` (`spike/run.ts:668-695`) | exact (заменяет предыдущую версию той же функции) |
| генератор сводной таблицы правил (`-verdicts.md`) | utility / рендер | transform → markdown | `saveResults` (`spike/run.ts:697-736`) — образец записи `.md`+`.json` рядом | role-match |
| `docs/spike-result.md` (записка) | документ (не код) | batch-отчёт | `docs/tz.md`/`docs/research.md` — стиль и структура русской прозы с разделами | role-match (жанр «документ для человека», не код) |
| `README.md` (правка WR-04, в конце фазы) | конфиг/документ верхнего уровня | — | текущий `README.md` (9 строк) — структура не меняется, меняется только контент | exact |

## Пояснение: почему аналоги — внутри `spike/run.ts`

В проекте нет других TypeScript-файлов такого рода (это spike, единственный скрипт ~1016 строк). Поиск по `controllers/`, `services/` и т. п. в остальном репозитории бессмыслен — их нет. Правильная стратегия для этой фазы: копировать стиль у соседних функций того же файла, а не искать аналог в чужом слое.

```bash
# подтверждено в сессии: единственный исходный TS-файл проекта
find spike -name '*.ts' -not -path '*/node_modules/*'
# → spike/run.ts
```

---

## Назначение образцов

### 1. CR-02 / WR-03 — обработка ошибок и стоимость в `runExample`

**Аналог:** основной цикл в `main()`, `spike/run.ts` (строки ориентировочно 940-991, обязательно перечитать актуальные номера после правки — research отмечает смещение строк).

**Паттерн обработки ошибок (копировать целиком, только заменить `break`/`records.push` на то, что нужно `runExample`):**
```typescript
} catch (err) {
  // WR-02 (01-REVIEW.md): the key is redacted in every branch except
  // APIConnectionError, whose raw message can embed it (issue #14) — that
  // branch still never prints `.message`, only the class name. APIError
  // carries a safe status code instead of its message.
  if (err instanceof APIError) {
    console.error(`${err.constructor.name}: status ${err.status}`);
  } else if (err instanceof APIConnectionError) {
    console.error(err.constructor.name);
  } else if (err instanceof TypeSafeError) {
    console.error(safeErrorText(err, apiKey));
  } else {
    console.error(safeErrorText(err, apiKey));
  }
  hadError = true;
  break;
}
```

**Функция редактирования ключа (вызывать как есть, не переопределять):**
```typescript
// spike/run.ts:599-602
function safeErrorText(err: unknown, apiKey: string): string {
  const text = err instanceof Error ? `${err.constructor.name}: ${err.message}` : String(err);
  return apiKey ? text.split(apiKey).join("[REDACTED]") : text;
}
```

**Паттерн подсчёта стоимости (WR-03, копировать формулу из основного цикла):**
```typescript
// spike/run.ts:962 (формула)
totalCost += (response.usage.input_tokens * COST_PER_MILLION_INPUT_TOKENS) / 1_000_000;
```
`runExample` сейчас (`spike/run.ts:762-803`) читает только `response.answers`, не `response.usage` — нужно добавить тот же накопитель и вернуть/напечатать как `total cost: $...` после `--example all`, по образцу вывода основного цикла:
```typescript
// spike/run.ts: вывод после основного цикла
console.log(`total cost: $${totalCost.toFixed(6)}`);
console.log(`total time: ${elapsedMs} ms`);
```

**Где применяется try/catch:** вызов `runExample` сейчас без защиты —
```typescript
// spike/run.ts:877-881 (до правки)
let anyFailed = false;
for (const k of kinds) {
  const failed = await runExample(client, k, specCache, variants);   // unguarded
  if (failed) anyFailed = true;
}
```
Обернуть либо этот вызов, либо (предпочтительнее по тексту review) каждый `client.systemOne` внутри `runExample` отдельно для каждого `v`, чтобы один плохой вариант не обрывал остальные — тот же принцип, что уже даёт `WR-01` основному циклу.

---

### 2. D-06 — правка `spike/expected.json`

**Аналог:** существующая форма записи с объектом (`forInterest`), а не просто массив:
```json
"account.controller.ts": { "violations": ["CTL-FM", "CTL-CM"], "forInterest": true }
```
Правка `notice.repository.ts`: заменить текущую запись (массив из одного id) на массив из двух:
```json
"notice.repository.ts": ["REP-D1", "REP-4"]
```
(Простой массив — стандартная форма для файлов без `forInterest`; объектная форма нужна только когда есть доп. поле.)

**Пометка круга (D-15, по аналогии с `forInterest`):** расширить объектную форму необязательным полем, не трогая `readExpected()`:
```json
"new-entity.controller.ts": { "violations": ["CTL-3"], "round": 2 }
```
Образец нормализации, под который это подгоняется (`spike/run.ts:617-642`, `readExpected`) уже обрабатывает и `string[]`, и `{violations, forInterest}` через `Array.isArray` — новое поле `round` читается тем же способом, что `forInterest === true`, без изменения формы нормализации.

---

### 3. Модуль вердиктов (новый код)

**Аналог порога 0.7/0.3:** `runExample`, `spike/run.ts:784,787`:
```typescript
if (!stmtAns || stmtAns.noul <= 0.7) { /* ...failures.push... */ }
if (!dontAns || dontAns.noul >= 0.3) { /* ...failures.push... */ }
```
Это зеркало нужной функции `cellClass` — в `runExample` проверяется «прошёл Example», в новом модуле нужна противоположная проверка «нарушил правило». Вынести оба употребления на общую константу порогов (не дублировать `0.3`/`0.7` как магические числа в двух местах — явное указание из RESEARCH.md).

**Вход для вердикта — структура, которую нельзя менять, только читать:**
```typescript
// spike/run.ts:650-659, RunRecord
{ file, variant, model, state, questions, answers: Record<string, {type:"noul", noul:number}>, usage, durationMs }
```
```typescript
// spike/run.ts:610-642, NormalizedExpected после readExpected()
{ violations: string[], forInterest: boolean }
```

**Пример реальной ячейки** (из `spike/results/2026-10-02T13-02-15-479Z.json`):
```json
// answers["CTL-FM_stmt"]
{ "type": "noul", "noul": 0.96 }
```

**Правило "не завязываться на длину массива":** строить множество "с нарушением" как `ruleId in expected[f].violations` (member-проверка), а не `violations.length === 2` — иначе `tag.controller.ts` (`["CTL-3","CTL-4","CTL-5"]`, 3 нарушения) выпадет из подсчёта. Это единственное отступление от буквального образца в коде: явный новый инвариант, не копия существующего паттерна.

---

### 4. Таблица «файл × правило» (замена `buildResultsTable`)

**Аналог/база для переписывания** (`spike/run.ts:668-695`):
```typescript
function buildResultsTable(records: RunRecord[], ruleIds: string[], expected: Record<string, NormalizedExpected>): string {
  const multiVariant = new Set(records.map((r) => r.variant)).size > 1;
  const header = ["probe", ...ruleIds.flatMap((id) => [`${id}_stmt`, `${id}_dont`])];
  const lines: string[] = [];
  lines.push(`| ${header.join(" | ")} |`);
  lines.push(`|${header.map(() => "---").join("|")}|`);
  for (const r of records) {
    const exp = expected[r.file];
    const forInterestMark = exp?.forInterest ? " †" : "";
    const rowLabel = (multiVariant ? `${r.file} [${r.variant}]` : r.file) + forInterestMark;
    const expectedRules = new Set(exp?.violations ?? []);
    const cells = ruleIds.flatMap((id) => {
      const mark = expectedRules.has(id) ? "*" : "";
      const stmtAns = r.answers[`${id}_stmt`];
      const dontAns = r.answers[`${id}_dont`];
      const stmtCell = stmtAns ? `${stmtAns.noul.toFixed(2)}${mark}` : "—";
      const dontCell = dontAns ? `${dontAns.noul.toFixed(2)}${mark}` : "—";
      return [stmtCell, dontCell];
    });
    lines.push(`| ${[rowLabel, ...cells].join(" | ")} |`);
  }
  lines.push("");
  lines.push("Legend: ...");
  return lines.join("\n");
}
```
**Что копировать буквально:** стиль построения markdown-таблицы (`header`/`lines.push`/join), формат ячейки `toFixed(2)` + маркер `*` для ожидания, легенда под таблицей.
**Что заменить по D-11:** одна функция на все виды → отдельная функция/вызов на пару (вид, вариант), группировка строк (чистые → по правилу в порядке спеки → несколько нарушений → `forInterest`) вместо порядка «как лежит в `records`», и новый значок исхода (`✓`/`✗`/`?`) рядом с парой чисел.

**Порядок id правил для группировки** (из `parseSpec`, `spike/run.ts:213-224`, подтверждён чтением пяти спек):
```
CTL: CTL-FM, CTL-1..6, CTL-CM   (8)
SVC: SVC-FM, SVC-1..6, SVC-CM   (8)
REP: REP-FM, REP-D1, REP-1..5, REP-CM   (8)
ENT: ENT-FM, ENT-1..3, ENT-CM   (5)
DTO: DTO-FM, DTO-D1, DTO-1..3, DTO-CM   (6)
```

---

### 5. Сводная таблица вердиктов + сохранение файлов результатов

**Аналог:** `saveResults`, `spike/run.ts:697-736` — образец записи `.md` рядом с `.json`, не трогая JSON-контракт (`RunRecord[]`):
```typescript
function saveResults(records, ruleIds, expected, variants, totalCost, elapsedMs): { mdPath: string; jsonPath: string } {
  mkdirSync(RESULTS_DIR, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const table = buildResultsTable(records, ruleIds, expected);
  const mdLines = [`# spike run — ${timestamp}`, "", "model: jev-1.13.0", `variant: ${variants.join(", ")}`, "", table, "", `total cost: $${totalCost.toFixed(6)}`, `total time: ${elapsedMs} ms`, ""];
  writeFileSync(join(RESULTS_DIR, `${timestamp}.md`), mdLines.join("\n"), "utf8");
  const jsonPayload = { model: "jev-1.13.0", variants, timestamp, totalCostUsd: totalCost, totalTimeMs: elapsedMs, results: records };
  writeFileSync(join(RESULTS_DIR, `${timestamp}.json`), JSON.stringify(jsonPayload, null, 2) + "\n", "utf8");
  return { mdPath, jsonPath };
}
```
**Копировать:** `mkdirSync({recursive:true})`, формат timestamp, запись двух файлов рядом, подпись модели/варианта в заголовке `.md`. **Расширить (не переписывать JSON-контракт):** добавить рядом `<timestamp>-matrix-<kind>.md` (5 файлов) и `<timestamp>-verdicts.md` (одна сводная таблица) — отдельные вызовы `writeFileSync`, тот же стиль.

---

### 6. `docs/spike-result.md` (записка)

**Аналог жанра:** `docs/tz.md` и `docs/research.md` — русская проза с разделами, таблицами и явными цитатами/числами; не искать аналог в коде, это документ для человека. Сверить структуру с составом из D-18 (8 пунктов, включая обязательную находку про `run.ts` синтезирующий текст правил мимо спеки, и раздел «Решение человека» как плейсхолдер до чекпоинта).

**Ссылка на данные, не копия:** записка должна цитировать путь к конкретному `spike/results/<timestamp>.json`/`-verdicts.md`, а не встраивать полные матрицы — по образцу D-17 («самодостаточна по вердиктам; полные матрицы и JSON — ссылкой»).

---

### 7. `README.md` (WR-04)

**Аналог:** сам файл, 9 строк, структура (абзац-описание → «Состояние» → список `docs/`-ссылок) не меняется, меняется только текст «Состояние» (сейчас неверно: «три контура AST/классификатор/LLM-ревью» — должно быть `guidance`/`classify`/`exact`, см. `docs/tz.md` §7; «кода пока нет» — неверно). Правка делается в конце фазы, после известных результатов (не до).

---

## Общие (cross-cutting) паттерны

### Ключ никогда не печатается как есть
**Источник:** `safeErrorText`, `spike/run.ts:599-602`.
**Применить к:** любому новому catch-блоку в `runExample` (CR-02) и к любой verify-команде, которая может напечатать ошибку сети.

### Пороги 0.3/0.7 — одна константа, не два магических числа
**Источник:** `runExample`, `spike/run.ts:784,787` — сейчас единственное место с порогом; второй раз нужен в модуле вердиктов. Обе реализации должны ссылаться на общий источник числа, не дублировать литералы.

### Оракул только для чтения в сторону печати, никогда в `state`/`questions`
**Источник:** комментарий в `spike/run.ts` перед секцией `ExpectedEntry` — «Expected-violation oracle — read-only, print-side only. Never reaches `state` or `questions`...». Строго сохраняется и для модуля вердиктов: он читает `spike/expected.json` только для сверки, никогда не передаёт его в запрос.

### Markdown-таблица строится вручную (push строк), без библиотеки
**Источник:** `buildResultsTable`, весь стиль.
**Применить к:** генератору таблицы «файл × правило» и сводной таблице правил.

## Без аналога

Нет файлов без аналога — вся фаза это правки одного существующего скрипта плюс новый markdown-документ по образцу уже существующих `docs/*.md`. Единственный по-настоящему новый кусочек логики (member-проверка `ruleId in violations` вместо `length===2` для множественных нарушений) не имеет прямого аналога в коде — это явный новый инвариант, зафиксированный в RESEARCH.md («Находка: файл с тремя нарушениями»), а не пробел в поиске образцов.

## Метаданные

**Область поиска образцов:** `spike/run.ts` (единственный исходный TS-файл проекта), `spike/expected.json`, `docs/*.md`, `README.md`.
**Файлов просканировано:** 1 исходный скрипт (1016 строк) + 1 JSON-оракул (231 запись) + 2 документа.
**Дата извлечения:** 2026-10-04
