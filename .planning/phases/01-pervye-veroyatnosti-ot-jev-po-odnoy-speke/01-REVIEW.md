---
phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke
reviewed: 2026-10-01T15:31:54Z
depth: standard
files_reviewed: 22
files_reviewed_list:
  - .gitignore
  - spike/controller.md
  - spike/expected.json
  - spike/files/author.controller.ts
  - spike/files/book.controller.ts
  - spike/files/branch.controller.ts
  - spike/files/category.controller.ts
  - spike/files/copy.controller.ts
  - spike/files/fine.controller.ts
  - spike/files/genre.controller.ts
  - spike/files/loan.controller.ts
  - spike/files/member.controller.ts
  - spike/files/publisher.controller.ts
  - spike/files/reservation.controller.ts
  - spike/files/review.controller.ts
  - spike/files/shelf.controller.ts
  - spike/files/staff.controller.ts
  - spike/files/tag.controller.ts
  - spike/package.json
  - spike/package-lock.json
  - spike/results/2026-10-01T15-20-59-241Z.json
  - spike/results/2026-10-01T15-20-59-241Z.md
  - spike/run.ts
findings:
  critical: 1
  warning: 2
  info: 4
  total: 7
status: issues_found
---

# Phase 01: Code Review Report

**Reviewed:** 2026-10-01T15:31:54Z
**Depth:** standard
**Files Reviewed:** 22
**Status:** issues_found

## Summary

Обзор сфокусирован на `spike/run.ts` — единственном исполняемом коде — и на согласованности `spike/controller.md` ↔ `spike/expected.json` ↔ `spike/run.ts`. Файлы `spike/files/*.controller.ts` — посеянный тестовый корпус (10 из 15 файлов намеренно нарушают правила по `expected.json`), их «нарушения» не являются дефектами и не разбираются здесь. Файлы `spike/results/*` — зафиксированные артефакты прогона, тоже не являются кодом; они использовались как доказательная база для находок ниже.

Состав probe-корпуса и `expected.json` взаимно согласованы (15/15 файлов, без расхождений по ключам), секреты никуда не утекают (`TYPESAFE_API_KEY` не встречается ни в одном committed-артефакте), резолюция ключа и основной путь обработки ошибок API сделаны аккуратно (`APIConnectionError` сознательно не печатает `.message` — комментарий про issue #14 подтверждён корректным кодом).

Главная находка — реальный функциональный баг в `buildQuestions()` (`spike/run.ts:159-162`): шаблон `_dont`-вопроса жёстко оборачивает фразу после `DON'T —` в «The file contains {phrase}», но `spec-format.md` (строка 144) и фактический текст `controller.md` определяют эту фразу как «одну фразу о том, что ломается» (объяснительное предложение), а не как именную группу, подходящую после «The file contains». В результате инструкции, которые реально ушли в Jev и сохранены в `spike/results/2026-10-01T15-20-59-241Z.json`, грамматически разорваны для 6 из 7 правил («The file contains a second class steals the file's single classification; a missing decorator leaves the class unregistered» и т.п.) — это бьёт прямо по Core Value spike'а (надёжность различения Jev по тексту правил).

## Critical Issues

### CR-01: `_dont`-инструкции грамматически разорваны для 6 из 7 правил — ломает собственно измеряемую величину

**File:** `spike/run.ts:159-162` (конструкция), первопричина в типизации правил `spike/controller.md:24,34,40,55,64,73`, подтверждено в `spike/results/2026-10-01T15-20-59-241Z.json:43`

**Issue:**
```ts
const dontPhrase = rule.dontPhrase ?? `not: ${rule.statement}`;
const dontInstructions = `The file contains ${dontPhrase}`;
const dontTrue = rule.dontExample ?? dontPhrase;
questions[`${rule.id}_dont`] = noul(dontInstructions, { true: dontTrue });
```
`dontPhrase` для CTL-1…CTL-6 — это ровно та фраза, что стоит после `DON'T —` в `controller.md`, например (CTL-1, `controller.md:24`):
```
DON'T — a second class steals the file's single classification; a missing decorator leaves the class unregistered
```
По `docs/spec-format.md:144` эта строка — «фраза о том, что ломается», то есть законченная клауза с собственным подлежащим и сказуемым, а не именная группа вида «что-то, что файл содержит». Код же буквально подставляет её после «The file contains », считая её именной группой (комментарий в `run.ts:153-158` ссылается на «литеральную форму из appendix A1», но `docs/tz.md:162` (A1) этого шаблона не предписывает — он описан только для случая отдельного вопроса «ответ "да" = нарушение», без фиксированной обёртки текста).

Результат зафиксирован в уже сохранённом прогоне (`spike/results/2026-10-01T15-20-59-241Z.json:43`, `CTL-1_dont.instructions`):
```
"The file contains a second class steals the file's single classification; a missing decorator leaves the class unregistered"
```
Аналогично разорваны инструкции `CTL-2_dont` … `CTL-6_dont` (все, кроме `CTL-FM_dont`, чья фраза синтезирована кодом как именная группа «something other than: …» и поэтому единственная грамматически корректна). Это 6 из 7 правил × все 15 файлов × все 3 варианта состояния — то есть ровно половина всех измеряемых столбцов таблицы построена на некорректно сформулированном вопросе. Поскольку единственная цель spike'а — проверить, «надёжно ли Jev по тексту правил отличает нарушение от соблюдения», испорченный текст вопроса ставит под сомнение валидность уже собранных `_dont`-вероятностей в `spike/results/2026-10-01T15-20-59-241Z.{json,md}` — таблицу по `_dont`-колонкам нельзя использовать как показательную без повторного прогона после фикса.

**Fix:** привести шаблон в соответствие с фактической грамматикой DON'T-фразы, а не притворяться, что это именная группа. Два варианта:
```ts
// Вариант A — не навязывать подлежащее "The file", раз фраза уже клауза:
const dontInstructions = rule.dontPhrase
  ? dontPhrase
  : `The file contains ${dontPhrase}`; // fallback-ветка (`not: ${statement}`) остаётся именной группой

// Вариант B — грамматически корректный коннектор:
const dontInstructions = rule.dontPhrase
  ? `The file does this: ${dontPhrase}`
  : `The file contains ${dontPhrase}`;
```
Либо переписать DON'T-фразы в `controller.md` как именные группы под текущий шаблон run.ts — но это противоречит явной конвенции `spec-format.md:144` («фраза о том, что ломается»), поэтому правильнее чинить `run.ts`. После фикса обязательно перезапустить spike и заменить/дополнить `spike/results/*`, иначе в репозитории останется артефакт, построенный на баге.

## Warnings

### WR-01: при ошибке API посреди многофайлового прогона все уже оплаченные результаты теряются

**File:** `spike/run.ts:403-446` (цикл), `spike/run.ts:456` (сохранение)
**Issue:** `saveResults()` вызывается только после того, как весь двойной цикл `for (file) for (variant)` отработал без исключений (`run.ts:456`, в конце `main()`). Внутри цикла при ошибке `catch`-блок (`run.ts:431-444`) печатает диагностику и вызывает `process.exit(1)` (`run.ts:443`) — без сохранения `records`, накопленных до этого момента. При 15 файлах × 3 варианта = 45 запросов вероятность сетевого сбоя/429 где-то посередине не нулевая; авария на 44-м запросе из 45 выбрасывает все уже оплаченные и уже полученные ответы, не оставляя даже частичного артефакта для отладки причины сбоя.
**Fix:** сохранять то, что уже накоплено, перед `process.exit(1)`, либо через `try/finally`:
```ts
try {
  // existing loop body
} finally {
  if (records.length > 0) {
    const { mdPath, jsonPath } = saveResults(records, ruleIds, expected, variants, totalCost, Date.now() - startedAt);
    console.log(`partial results saved: ${mdPath}, ${jsonPath}`);
  }
}
```

### WR-02: редакция ошибки от утечки ключа покрывает только `APIConnectionError`, не остальные ветки

**File:** `spike/run.ts:431-444`
**Issue:** Комментарий (`run.ts:432-433`) прямо говорит: «APIConnectionError's raw message can embed the key (issue #14) — never print err.message for it», и для этого типа код корректно печатает только `err.constructor.name` (`run.ts:437`). Но ветки `TypeSafeError` (`run.ts:438-439`, печатает `err.message` как есть) и финальный `else` (`run.ts:440-442`, печатает `String(err)`) не проходят такую же проверку. Любая ошибка, не распознанная SDK как `APIError`/`APIConnectionError`/`TypeSafeError` (например низкоуровневая ошибка `fetch`/`undici`, ошибка в обработке ответа), попадёт в `else`-ветку и будет напечатана целиком — без гарантии, что в её тексте не всплывёт ключ или заголовок `Authorization`. Это прямо нарушает требование «никогда не печатать значение TYPESAFE_API_KEY», которое в APIConnectionError-ветке соблюдено осознанно, а в остальных — нет.
**Fix:** применить ту же осторожность ко всем веткам, а не только к одной:
```ts
function safeErrorText(err: unknown): string {
  const text = err instanceof Error ? err.message : String(err);
  return apiKey ? text.replaceAll(apiKey, "[REDACTED]") : text;
}
```
и использовать `safeErrorText(err)` вместо прямого `err.message` / `String(err)` в ветках `TypeSafeError` и `else`.

## Info

### IN-01: поле `quantifier` парсится и прокидывается, но нигде не используется

**File:** `spike/run.ts:31,65,88,93,132`
**Issue:** `quantifier` («file» / «class» / «each method» и т.д.) извлекается из заголовка каждого правила (`run.ts:88`), кладётся в `Rule` (`run.ts:65,93`) и копируется при подстановке имени сущности (`run.ts:132`), но ни в `buildQuestions()`, ни где-либо ещё не читается. По `docs/tz.md:165` («Noul на правило (или на единицу для `each`)») квантор в теории должен влиять на то, строится ли вопрос «на файл» или «на единицу» — в run.ts это осознанно не реализовано (комментарий D-10: «разбор кода — решение человека после spike»), так что отсутствие потребления, скорее всего, намеренно. Тем не менее сейчас это выглядит как недостроенная половина функциональности — стоит явно отметить в коде, что поле читается только «на будущее», или убрать его из `Rule`, чтобы не создавать впечатление забытой логики.
**Fix:** добавить комментарий у поля `quantifier` в интерфейсе `Rule` (`run.ts:29-36`), поясняющий, что оно намеренно не используется в spike (per D-10), либо убрать поле до момента, когда квантор реально понадобится.

### IN-02: `readExpected()` — единственный путь без контролируемой ошибки

**File:** `spike/run.ts:238-241`
**Issue:** Все остальные точки отказа в скрипте дают явное, понятное сообщение: отсутствующая секция спеки (`run.ts:41`), пустой список Members (`run.ts:61`), отсутствие заголовков правил (`run.ts:82`), отсутствие ключа (`run.ts:224-229`), некорректный `--variant` (`run.ts:366`). `readExpected()` же просто делает `readFileSync` + `JSON.parse` без try/catch (`run.ts:239-240`) — если `spike/expected.json` отсутствует или содержит невалидный JSON (вполне вероятно при ручном редактировании человеком, который по дизайну принимает решения по этой таблице), упадёт сырой stack trace вместо осмысленного сообщения, как у остальных функций чтения.
**Fix:**
```ts
function readExpected(): Record<string, string[]> {
  let text: string;
  try {
    text = readFileSync(EXPECTED_PATH, "utf8");
  } catch {
    throw new Error(`Cannot read ${EXPECTED_PATH}. Create it or restore it from git.`);
  }
  try {
    return JSON.parse(text) as Record<string, string[]>;
  } catch (err) {
    throw new Error(`spike/expected.json is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
}
```

### IN-03: `spike/package.json` не фиксирует требование Node ≥ 22

**File:** `spike/package.json`
**Issue:** `.claude/CLAUDE.md` явно называет ограничение стека «Node ≥ 22», но `package.json` не содержит поля `engines`. При запуске на более старой версии Node скрипт либо упадёт с непонятной ошибкой на каком-то встроенном API, либо — хуже — тихо отработает с отличающимся поведением, вместо явного отказа на старте.
**Fix:**
```json
{
  "name": "coderail-spike",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22" },
  "dependencies": {
    "@typesafe-ai/sdk": "^0.6.0"
  }
}
```

### IN-04: синтезированная статья-утверждение CTL-FM не дословна из спеки, хотя комментарий обещает обратное

**File:** `spike/run.ts:25-27,54-66`
**Issue:** Комментарий в начале блока парсинга спеки (`run.ts:25-26`) формулирует инвариант: «Rule text lives only in the markdown; nothing here duplicates a rule's wording (invariant 8)». Для `CTL-FM` это не совсем так: `parseMembersRule()` (`run.ts:54-66`) не берёт текст правила из `controller.md` дословно, а пересобирает его в коде:
```ts
const statement = `The file contains only: ${items.join("; ")}. Anything else is a violation.`;
```
тогда как в `controller.md:12` написано иначе: «Everything the file may contain; anything else is a violation [CTL-FM]:». Это не баг (список пунктов действительно берётся из markdown, а не выдумывается), но стоит поправить комментарий или сам синтез, чтобы код не противоречил собственной заявленной инвариантности — иначе при следующей спеке кто-то по аналогии решит, что весь текст CTL-FM-правила можно безопасно редактировать только в run.ts, забыв, что формулировка списка должна остаться в markdown.
**Fix:** либо явно пометить в комментарии, что для CTL-FM текст правила частично синтезируется в коде (отступление от invariant 8, обоснованное тем, что Members — не `### CTL-<n>`-правило), либо выровнять синтезированную фразу с реальной формулировкой из `controller.md:12`.

---

_Reviewed: 2026-10-01T15:31:54Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
