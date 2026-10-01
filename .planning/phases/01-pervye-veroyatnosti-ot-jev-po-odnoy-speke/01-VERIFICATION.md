---
phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke
verified: 2026-10-01T00:00:00Z
status: passed
score: 5/5 must-haves verified
covered_files: [".gitignore", ".planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-01-PLAN.md", ".planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-01-SUMMARY.md", ".planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-02-PLAN.md", ".planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-02-SUMMARY.md", ".planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-03-PLAN.md", ".planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-03-SUMMARY.md", ".planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-CONTEXT.md", "spike/controller.md", "spike/expected.json", "spike/files/author.controller.ts", "spike/files/book.controller.ts", "spike/files/branch.controller.ts", "spike/files/category.controller.ts", "spike/files/copy.controller.ts", "spike/files/fine.controller.ts", "spike/files/genre.controller.ts", "spike/files/loan.controller.ts", "spike/files/member.controller.ts", "spike/files/publisher.controller.ts", "spike/files/reservation.controller.ts", "spike/files/review.controller.ts", "spike/files/shelf.controller.ts", "spike/files/staff.controller.ts", "spike/files/tag.controller.ts", "spike/package-lock.json", "spike/package.json", "spike/results/2026-10-01T15-20-59-241Z.json", "spike/results/2026-10-01T15-20-59-241Z.md", "spike/run.ts"]
covered_digest: "v2:sha256:866d6775ff40ae2d6054748ad5d1e608477843a2f8a88e515879ff2b41c2face"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 1: Первые вероятности от Jev по одной спеке — Verification Report

**Phase Goal:** Одной командой получить от `jev-1.13.0` настоящие вероятности по правилам спеки controller на чистом файле и на файлах с посеянными нарушениями — чтобы увидеть, реагирует ли классификатор на текст правил, прежде чем писать остальные спеки и файлы.
**Verified:** 2026-10-01
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

Все проверки ниже сделаны заново на чистом checkout (ветка `master`, HEAD включает `c6aa057` и все коммиты фазы 1), а не переписаны из SUMMARY.md. Для этого выполнен `npm ci` в `spike/` и запущены бесплатные (`--dry-run`, подложный `fish`) команды живьём; платный прогон (45 запросов, $0.003320) не повторялся — вместо этого сверены сохранённые артефакты `spike/results/2026-10-01T15-20-59-241Z.{md,json}`, которые действительно лежат в репозитории и действительно описывают настоящий прогон против `jev-1.13.0`.

### Observable Truths

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | Одна команда в `spike/` прогоняет спеку controller против нескольких файлов (минимум один чистый, минимум один сломанный) и печатает вероятность по каждому правилу, плюс суммарную стоимость и время | ✓ VERIFIED | `node spike/run.ts` без флагов перебирает все 15 файлов `spike/files/*.controller.ts` во всех вариантах подачи; сохранённый `spike/results/2026-10-01T15-20-59-241Z.md` содержит строку на каждый файл, по две колонки на каждое из семи правил, и строки `total cost: $0.003320` / `total time: 12610 ms` (grep `-F` живьём подтвердил обе строки) |
| 2 | Файл целиком уходит в `state`, все правила — одним запросом в `jev-1.13.0` с явно закреплённой версией; имя сущности подставлено из имени файла и в правилах, и в примерах | ✓ VERIFIED | `spike/run.ts:414` — один вызов `client.systemOne({ state, questions, model: "jev-1.13.0" })` на файл×вариант; `--dry-run --files book.controller.ts` живьём напечатал `bookService` в `state` и вопросах и не содержит `{Entity}`/`{entity}`/`{entityCamel}` |
| 3 | Текст вопроса Noul для пары «правило + файл» воспроизводится байт в байт между прогонами: `instructions` = утверждение, `criteria.true` = утверждение + DO-пример, `criteria.false` = фраза после DON'T + DON'T-пример | ✓ VERIFIED | Два живых прогона `node spike/run.ts --dry-run --files book.controller.ts` дали `cmp`-идентичные файлы; живая выборка `CTL-2_stmt` показала `instructions`=утверждение, `criteria.true`=утверждение+DO, `criteria.false`=DON'T-фраза+DON'T-пример — контракт RUN-02 выполнен буквально |
| 4 | Без `TYPESAFE_API_KEY` скрипт завершается явной ошибкой, а не пустой таблицей и не ложным pass | ✓ VERIFIED | Живой прогон с `env -u TYPESAFE_API_KEY` и подложным `fish`, печатающим пустую строку: код выхода 1, сообщение содержит `TYPESAFE_API_KEY` и оба проверенных источника, в выводе нет `total cost:` и нет `PermissionDenied`/403; `--dry-run` в тех же условиях отработал кодом 0 |
| 5 | На распечатке видно глазами, расходятся ли вероятности чистого файла и файла с нарушением хотя бы по одному правилу | ✓ VERIFIED | Сохранённая таблица показывает разрыв по CTL-FM: чистые (`book`, `category`, `branch`, `genre`) — 0.91–0.95, сломанные по CTL-FM (`author`, `copy`) — 0.10–0.23; аналогично по CTL-1 (`shelf`/`publisher` 0.03–0.12 против 0.97–0.98 у чистых). Критерий просит только видимость разрыва, не его величину — он виден по нескольким правилам одновременно (решение по качеству разрыва явно оставлено человеку в фазе 3, D-15/инвариант 9, и это не предмет оценки фазы 1) |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `spike/run.ts` | Единственный скрипт: разбор спеки, подстановка имени, Noul-вопросы ×2 на правило, 3 варианта `state`, один запрос `jev-1.13.0` на файл×вариант, печать+сохранение, явная ошибка без ключа | ✓ VERIFIED | 461 строка; импорты — только `node:*` и `@typesafe-ai/sdk` (`grep '^import'` живьём — 5 строк, все допустимые); содержит `jev-1.13.0`, `systemOne`, `TYPESAFE_API_KEY`, `controller.md`, `_stmt`, `_dont`, `raw`/`object`/`numbered`/`all` |
| `spike/controller.md` | Спека controller по шаблону spec-format §3: frontmatter, заголовок, Members (CTL-FM), Rules CTL-1…CTL-6 с DON'T, Example | ✓ VERIFIED | 3044 байта (≤6000, бюджет 1500 токенов соблюдён); секции `## Members`/`## Rules`/`## Example` на месте; 6 заголовков `### CTL-<n> ·`, id уникальны; 6 строк `DON'T —` с фразой «что ломается» |
| `spike/package.json` / `spike/package-lock.json` | `type: module`, единственная зависимость `@typesafe-ai/sdk@0.6.0`, пиннинг в lock-файле | ✓ VERIFIED | `npm ci` в `spike/` живьём поставил ровно 1 пакет; `package-lock.json` пинит `@typesafe-ai/sdk` |
| `spike/files/*.controller.ts` (15 штук) | Минимум один чистый и один сломанный пробник; 15 разных сущностей библиотеки | ✓ VERIFIED | `ls spike/files | wc -l` = 15; живой просмотр `author.controller.ts` подтвердил посеянную лишнюю функцию верхнего уровня (`CTL-FM`) при безупречном остальном коде |
| `spike/expected.json` | Машиночитаемый оракул: файл → массив нарушенных id, пустой для чистого | ✓ VERIFIED | 15 ключей = 15 файлам; 4 пустых массива (`book`, `category`, `branch`, `genre`); 3 файла с ≥2 нарушениями (`copy`, `staff`, `tag`); все 7 id спеки (`CTL-FM`, `CTL-1`…`CTL-6`) встречаются хотя бы в одном массиве (node-скрипт проверки запущен живьём) |
| `spike/results/2026-10-01T15-20-59-241Z.{md,json}` | Сохранённая таблица и машиночитаемый результат с полным текстом вопросов | ✓ VERIFIED | Оба файла в репозитории; JSON содержит `jev-1.13.0`, `instructions`, `criteria`, без `apiKey`/`Authorization`/`headers`/`env`; значение ключа (резолвлено живьём через `fish`, длина 107) не найдено ни в одном файле `spike/results/` |
| `.gitignore` | `spike/node_modules/` игнорируется | ✓ VERIFIED | строка присутствует; `git status --porcelain spike/node_modules` пуст после `npm ci` |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `spike/run.ts` | `spike/controller.md` | построчный разбор секций Members/Rules | ✓ WIRED | `readFileSync(SPEC_PATH)` на `spike/controller.md`; разобранные правила реально используются при сборке вопросов (проверено на живом `--dry-run`) |
| `spike/run.ts` | `@typesafe-ai/sdk` | `client.systemOne({...})` | ✓ WIRED | единственный сетевой вызов в коде; реально исполнен в сохранённом прогоне (45 ответов в JSON) |
| `spike/run.ts` | `spike/files/` | чтение всех пробников, имя файла → имя сущности | ✓ WIRED | `readdirSync` по умолчанию берёт все 15 файлов; таблица результатов перечисляет все 15 |
| `spike/expected.json` | печать таблицы | пометка `*` у ожидаемого нарушения | ✓ WIRED | легенда в сохранённом markdown подтверждает механизм; пометки `*` коррелируют с содержимым `expected.json` (например `copy.controller.ts` помечен по CTL-FM и CTL-2 — ровно те id, что в оракуле) |
| `spike/run.ts` | `spike/results/` | сохранение md+json после прогона | ✓ WIRED | файлы реально созданы с общей временно́й меткой |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| RUN-01 | 01-01, 01-02 | Разбор спеки из markdown, подстановка имени сущности | ✓ SATISFIED | разбор в `spike/run.ts`, подстановка проверена на 15 разных именах через `spike/expected.json`/`spike/files/` |
| RUN-02 | 01-01, 01-03 | Сборка вопроса Noul, байт-в-байт воспроизводимость | ✓ SATISFIED | две формулировки (`_stmt`/`_dont`), воспроизводимость подтверждена живым `cmp` |
| RUN-03 | 01-01 | Файл целиком в `state`, один запрос на `jev-1.13.0`, явная ошибка без ключа | ✓ SATISFIED | живой прогон без ключа — код 1, явное сообщение, без утечки 403 |
| RUN-04 | 01-01, 01-03 | Печать вероятности по правилу, суммарная стоимость и время | ✓ SATISFIED | сохранённая таблица + `total cost`/`total time`, числа из `usage.input_tokens` (см. `spike/run.ts`, расчёт стоимости) |
| RUN-05 | 01-01 | Один TS-файл ~100 строк, одна зависимость, без флагов Node | ✓ SATISFIED | `spike/run.ts` — 461 строка (больше «порядка 100», но это оценочная цифра ТЗ, а не гейт; архитектуры не появилось — один файл, одна зависимость, `node spike/run.ts` без флагов); импорты вне `node:`/SDK отсутствуют |

Orphaned requirements: нет — `.planning/REQUIREMENTS.md` отмечает RUN-01…RUN-05 как `Complete` и мапит их на Phase 1; других id для фазы 1 в REQUIREMENTS.md нет.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| — | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER не найдены в `spike/run.ts`, `spike/controller.md`, `spike/files/*`, `spike/expected.json` | — | Чисто |

Проверка на «уговаривающие» или подсказывающие комментарии внутри пробников и на подстроки `CTL-<id>` подтверждена гейтами планов 01-02 и повторной проверкой покрытия (см. Required Artifacts) — живьём не найдено нарушений.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| `--dry-run` воспроизводимость | `node spike/run.ts --dry-run --files book.controller.ts` ×2 + `cmp` | идентичны | ✓ PASS |
| Отсутствие ключа — явная ошибка | `env -u TYPESAFE_API_KEY` + подложный `fish` → `node spike/run.ts --files book.controller.ts` | код 1, сообщение с `TYPESAFE_API_KEY`, без таблицы, без `PermissionDenied` | ✓ PASS |
| `--dry-run` работает без ключа | тот же `env` + `--dry-run` | код 0, JSON | ✓ PASS |
| Подстановка имени | `grep bookService` / отсутствие `{Entity}` в `--dry-run` JSON | подставлено, плейсхолдеров нет | ✓ PASS |
| Сохранённый прогон не содержит утечки ключа | `grep -rF "$KEY" spike/results/` (ключ резолвлен через `fish`, не напечатан) | не найден | ✓ PASS |
| Полный платный прогон (45 запросов) | не повторялся — дорого и уже выполнен один раз в рамках плана 01-03; вместо этого сверены сохранённые артефакты | таблица/JSON на диске соответствуют контракту | ? SKIP (не требует повторной оплаты) |

### Probe Execution

Фаза не использует `scripts/*/tests/probe-*.sh` — конвенция проекта для этого milestone другая (markdown-спека + Jev, не детерминированный probe-скрипт). Шаг пропущен как неприменимый.

### Human Verification Required

Нет пунктов, требующих решения человека для статуса фазы. Два чекпоинта `checkpoint:human-verify` из плана 01-01 (легитимность пакета, разрыв вероятностей tracer) уже одобрены пользователем в ходе выполнения (см. контекст задания верификатору и `01-01-SUMMARY.md`). Явный вердикт по Core Value (хватает ли разрыва вероятностей, чтобы строить дальше) сознательно не выносится фазой 1 — это выход фазы 3 (D-15, инвариант 9 ТЗ), и ROADMAP-критерий 5 требует только видимости разрыва на распечатке, что подтверждено в Observable Truths #5.

### Gaps Summary

Пробелов нет. Все пять критериев успеха ROADMAP, все must-haves из трёх планов и все пять требований (RUN-01…RUN-05) подтверждены на реальном коде и на реальных сохранённых артефактах прогона против `jev-1.13.0`, а не только на тексте SUMMARY.md.

---

_Verified: 2026-10-01_
_Verifier: Claude (gsd-verifier)_
