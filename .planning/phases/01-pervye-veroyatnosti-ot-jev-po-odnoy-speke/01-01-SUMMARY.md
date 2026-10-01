---
phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke
plan: 01
subsystem: spike
tags: [typesafe, jev, noul, controller-spec, cli-script]

requires: []
provides:
  - "Рабочий сквозной срез spike: `node spike/run.ts` печатает настоящие вероятности от `jev-1.13.0` по правилам спеки controller для двух пробников"
  - "Контракт правил: спека в `spike/controller.md`, вопрос Noul собирается из текста спеки без добавлений"
  - "Отрицательный путь RUN-03: отсутствие ключа — явная ошибка и ненулевой код выхода, не пустая/нулевая таблица"
affects: [01-02, 01-03, phase-3-thresholds]

actuals:
  tokens: 5300
  tasks: 3
  commits: 2
  plan_head_before: 4cfdc2a9040178924ec622f5015b30dbf95250df
  plan_head_after: c3b977b6da33b340314403cbb4aff9db86e772ef

tech-stack:
  added: ["@typesafe-ai/sdk@0.6.0"]
  patterns:
    - "Спека вида = один markdown-файл (frontmatter + Members + Rules + Example), скрипт читает его как единственный источник правил — ни одной копии текста правила в коде"
    - "Один вопрос Noul на правило: statement как есть, DO/DON'T как criteria.true/false, без преамбулы и роли судьи"
    - "Резолв секрета: process.env → fish fallback → собственная проверка непустоты ДО создания клиента SDK (пустой apiKey в конструкторе не бросает, падает только на запросе)"

key-files:
  created:
    - spike/package.json
    - spike/package-lock.json
    - spike/controller.md
    - spike/files/book.controller.ts
    - spike/files/author.controller.ts
    - spike/run.ts
    - .planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-USER-SETUP.md
  modified:
    - .gitignore
    - .planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-01-PLAN.md

key-decisions:
  - "Пакет @typesafe-ai/sdk@0.6.0 одобрен человеком на checkpoint:human-verify (Task 1) несмотря на вердикт SUS (too-new) — остальные признаки легитимности совпали"
  - "Тонкий срез (tracer) подтверждён настоящим прогоном против jev-1.13.0, а не заглушкой: реальные вероятности разошлись по CTL-FM между чистым (0.93) и сломанным (0.19) файлом"
  - "Task 3 не потребовал изменений кода: резолв ключа, написанный в Task 2, уже удовлетворял всем критериям отрицательного пути RUN-03 (проверка непустоты до создания клиента, .trim() на оба источника, без утечки PermissionDeniedError/403)"

requirements-completed: [RUN-01, RUN-02, RUN-03, RUN-04, RUN-05]

coverage:
  - id: D1
    description: "Одна команда `node spike/run.ts` печатает настоящие вероятности jev-1.13.0 по каждому правилу спеки controller для чистого и сломанного файла, плюс total cost и total time"
    requirement: "RUN-03, RUN-04"
    verification:
      - kind: other
        ref: "TYPESAFE_API_KEY=$(fish -c 'echo $TYPESAFE_API_KEY') node spike/run.ts --files book.controller.ts,author.controller.ts (Task 2, real run)"
        status: pass
    human_judgment: true
    rationale: "Разрыв вероятностей чистого/сломанного файла — суждение человека по Core Value проекта; уже рассмотрено и одобрено на tracer feedback checkpoint в Task 2 (ответ «approved»)"
  - id: D2
    description: "Текст вопроса для пары «правило + файл» воспроизводится байт в байт между прогонами --dry-run"
    requirement: "RUN-02"
    verification:
      - kind: other
        ref: "cmp двух прогонов node spike/run.ts --dry-run --files book.controller.ts (plan-level verify #3)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Без TYPESAFE_API_KEY (ни в окружении, ни через fish) скрипт печатает сообщение с именем переменной и завершается ненулевым кодом — не пустой таблицей и не нулями; PermissionDeniedError/403 не утекает, потому что проверка стоит до создания клиента"
    requirement: "RUN-03"
    verification:
      - kind: other
        ref: "env -u TYPESAFE_API_KEY с подложным fish, печатающим пустую строку — node spike/run.ts --files book.controller.ts (Task 3, acceptance_criteria)"
        status: pass
      - kind: other
        ref: "тот же env, node spike/run.ts --dry-run --files book.controller.ts (Task 3, acceptance_criteria — --dry-run остаётся рабочим без ключа)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Правила и их текст живут только в spike/controller.md; имя сущности подставлено из имени файла без неподставленных плейсхолдеров"
    requirement: "RUN-01"
    verification:
      - kind: other
        ref: "grep на bookService и отсутствие {Entity}/{entity}/{entityCamel} в JSON --dry-run (plan-level verify #3)"
        status: pass
    human_judgment: false
  - id: D5
    description: "spike/controller.md укладывается в бюджет 1500 токенов (≤6000 байт), id правил не повторяются, ≥6 строк DON'T с фразой «что ломается»"
    requirement: "RUN-01"
    verification:
      - kind: other
        ref: "структурные grep/wc-гейты из plan-level verify #2 (Members/Rules/Example, CTL-FM, ≥6 заголовков, уникальные id, ≥6 DON'T, ≤6000 байт)"
        status: pass
    human_judgment: false

duration: ~неизвестно (две сессии исполнителя, разделённые двумя человеческими чекпоинтами)
completed: 2026-10-01
status: complete
---

# Phase 1 Plan 1: Сквозной срез spike — спека controller, два пробника, реальные вероятности от jev-1.13.0 Summary

**`node spike/run.ts` печатает настоящие вероятности от `jev-1.13.0` по семи правилам спеки controller для чистого и сломанного файла (CTL-FM 0.93 vs 0.19), с byte-identical `--dry-run` и явным отказом без ключа — весь контракт фазы 1 проверен на двух файлах, прежде чем писать корпус из пятнадцати.**

## Performance

- **Tasks:** 3 (Task 1 — checkpoint:human-verify, approved; Task 2 — tracer, DONE + tracer feedback checkpoint approved; Task 3 — auto, DONE, no code change needed)
- **Files created:** 7 (включая 01-USER-SETUP.md)
- **Files modified:** 2 (`.gitignore`, план — однострочная правка верификационной команды)
- **Execution spanned two separate executor sessions**, разделённых двумя human-approved чекпоинтами (package-legitimacy gate и tracer feedback gate) — поэтому точное суммарное время не измерялось единым таймером.

## Accomplishments

- `spike/controller.md` — спека вида controller по шаблону spec-format §3: frontmatter (`kind: controller`, `code: CTL`), строка-заголовок, `## Members` (CTL-FM, закрытый список, `anything else is a violation`), `## Rules` (CTL-1…CTL-6, каждое с обязательным DON'T и фразой «что ломается»), `## Example`. Укладывается в бюджет 1500 токенов.
- `spike/files/book.controller.ts` (чистый) и `spike/files/author.controller.ts` (одно посеянное нарушение CTL-FM — лишняя функция верхнего уровня рядом с классом).
- `spike/run.ts` — единственный скрипт: разбор `controller.md` построчно/регулярками (без второй копии правил в коде), подстановка `{Entity}/{entity}/{entityCamel}` из имени файла, сборка вопросов Noul один-в-один из текста спеки, резолв ключа (env → fish → явная проверка непустоты до создания клиента), один запрос `systemOne({ state, questions, model: "jev-1.13.0" })` на файл, печать вероятностей/стоимости/времени. Единственная зависимость — `@typesafe-ai/sdk@0.6.0`.
- **Настоящий прогон против jev-1.13.0** (Task 2, итог таблицы ниже) и **доказанный отрицательный путь** без ключа (Task 3): ненулевой код выхода, сообщение с именем `TYPESAFE_API_KEY`, без утечки `PermissionDeniedError`/403, при рабочем `--dry-run` без ключа.

## Реальные числа прогона (Task 2 — единственный платный прогон плана)

| Файл | model | CTL-FM_stmt | CTL-1…CTL-6 | Статус |
|---|---|---|---|---|
| `book.controller.ts` (чистый) | `jev-1.13.0` | **0.93** | 0.75–0.99 | все правила соблюдены |
| `author.controller.ts` (нарушение CTL-FM) | `jev-1.13.0` | **0.19** | 0.79–0.99 | CTL-FM корректно проваливается, остальные правила (не затронутые посеянным нарушением) остаются высокими |

- **total cost:** $0.000104 (2 файла, 2 запроса)
- **total time:** 748 ms

Разрыв по CTL-FM (0.93 против 0.19) рассмотрен человеком на tracer feedback checkpoint и одобрен («approved») — Core Value фазы 1 подтверждён на этих двух файлах: Jev по тексту правила надёжно отличает нарушение от соблюдения.

## Task Commits

1. **Task 1: Проверка легитимности пакета @typesafe-ai/sdk** — checkpoint:human-verify, `gate="blocking-human"`, без коммита (ничего не менялось до одобрения человека)
2. **Task 2: Сквозной срез — спека controller, два пробника, run.ts, реальные вероятности** — `7ab9b14` (feat), объединён в master слиянием `c3b977b`
3. **Task 3: Отсутствие ключа — явная ошибка и ненулевой код выхода** — изменений кода не потребовалось (см. Deviations); оба acceptance criteria доказаны командами, отдельного коммита кода нет

**Plan metadata:** коммит SUMMARY.md записывается следом за этим файлом (см. git log).

## Files Created/Modified

- `spike/package.json` — `"type": "module"`, единственная зависимость `@typesafe-ai/sdk@0.6.0`
- `spike/package-lock.json` — пиннинг версии SDK, под контролем версий (не в `.gitignore`)
- `spike/controller.md` — спека вида controller, единственный источник текста правил
- `spike/files/book.controller.ts` — чистый пробник
- `spike/files/author.controller.ts` — пробник с одним посеянным нарушением CTL-FM
- `spike/run.ts` — весь скрипт: разбор спеки → подстановка имени → сборка вопросов Noul → резолв ключа → запрос → печать
- `.gitignore` — добавлена строка `spike/node_modules/`
- `.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-01-PLAN.md` — однострочная правка верификационной команды Task 2 (см. Deviations)
- `.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-USER-SETUP.md` — зафиксирован единственный пункт user_setup (TYPESAFE_API_KEY), статус Complete

## Decisions Made

- Пакет `@typesafe-ai/sdk@0.6.0` одобрен человеком на Task 1 несмотря на вердикт SUS (`too-new`) — остальные признаки легитимности (MIT, официальный репозиторий вендора, мейнтейнеры на домене `typesafe.ai`, отсутствие postinstall) совпали, и сам исследователь фазы уже выполнил им запрос к `api.typesafe.ai`.
- Прогон Task 2 подтверждён настоящими числами от `jev-1.13.0`, а не моком — Core Value фазы проверен до написания оставшихся планов (01-02, 01-03).
- `spike/package-lock.json` сознательно оставлен под контролем версий (не добавлен в `.gitignore`) — это и есть пиннинг версии SDK, который ТЗ требует отдельно от пиннинга модели.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Исправлена verify-команда Task 2 — unescaped `$` как BRE-якорь конца строки**
- **Найдено во время:** Task 2 (предыдущая сессия исполнителя)
- **Проблема:** `<automated>grep -q 'total cost: $' ...</automated>` — непосредственно `$` в конце одинарных кавычек POSIX BRE трактуется grep как якорь конца строки, а не буквальный символ доллара; такой паттерн не мог совпасть ни с одной строкой вывода вида `total cost: $0.000104`
- **Исправление:** команда переписана на `grep -qF 'total cost: $'` (фиксированная строка, без интерпретации как regex)
- **Файлы изменены:** `.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-01-PLAN.md`
- **Верификация:** `grep -qF 'total cost: $' /tmp/coderail-tracer.log` прошла после правки на реальном выводе Task 2
- **Коммит:** часть `7ab9b14` (коммит Task 2)

**2. [Нет кода для Rule 1-3] Task 3 не потребовал изменений кода**
- **Найдено во время:** Task 3 (эта сессия)
- **Наблюдение:** резолв ключа, написанный в Task 2 (`resolveApiKey()`), уже реализовывал весь контракт Task 3: проверка непустоты `process.env.TYPESAFE_API_KEY` и `fish -c 'echo $TYPESAFE_API_KEY'` (оба через `.trim()`) происходит ДО `new TypeSafeClient(...)`, с явным сообщением, называющим `TYPESAFE_API_KEY`, и `process.exit(1)`; путь `--dry-run` стоит раньше резолва ключа и не завязан на него
- **Действие:** код не менялся; оба acceptance criteria Task 3 доказаны командами из плана дословно (см. ниже) — `git status --short` после прогонов пуст
- **Файлы изменены:** нет
- **Верификация:**
  - `env -u TYPESAFE_API_KEY` с подложным `fish`, печатающим пустую строку → `node spike/run.ts --files book.controller.ts` вышел кодом 1, в выводе есть `TYPESAFE_API_KEY`, нет `total cost:`, нет `PermissionDenied`/403
  - тот же `env` → `node spike/run.ts --dry-run --files book.controller.ts` вышел кодом 0, первый символ вывода — `{`
- **Коммит:** нет (без изменений кода) — это не считается отклонением от плана по сути, факт задокументирован для прозрачности

---

**Total deviations:** 1 авто-исправление, унаследованное из предыдущей сессии (Rule 1 — баг в verify-команде плана), плюс 1 задокументированное наблюдение без кода (Task 3 уже удовлетворён реализацией Task 2).
**Impact on plan:** Ноль scope creep. Оба отклонения — технические уточнения, не меняющие контракт фазы.

## Issues Encountered

None — оба человеческих чекпоинта (package-legitimacy, tracer feedback) одобрены без замечаний.

## User Setup Required

**Статус: Complete.** См. [01-USER-SETUP.md](./01-USER-SETUP.md) — единственный пункт, `TYPESAFE_API_KEY` в fish universal variables, уже был на месте и подтверждён рабочим прогоном в Task 2.

## Next Phase Readiness

- Сквозной срез (tracer) подтверждён настоящими числами: Core Value фазы 1 выполняется на этой паре файлов — можно писать 01-02 (больше ожидаемых ответов) и 01-03 (вторая формулировка вопроса, варианты подачи, сохранение результатов) без риска, что сам механизм не работает.
- `spike/results/` ещё не создан — его заведёт 01-03 (D-14).
- Блокеров нет.

---
*Phase: 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke*
*Completed: 2026-10-01*

## Self-Check: PASSED

- FOUND: spike/package.json
- FOUND: spike/package-lock.json
- FOUND: spike/controller.md
- FOUND: spike/files/book.controller.ts
- FOUND: spike/files/author.controller.ts
- FOUND: spike/run.ts
- FOUND: .planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/01-USER-SETUP.md
- FOUND: commit 7ab9b14 (Task 2) in git log --oneline --all
- Task 3 acceptance criteria re-verified live in this session: non-zero exit without key, `TYPESAFE_API_KEY` named in stderr, no `total cost:`/`PermissionDenied` leak, `--dry-run` still works without a key
- Plan-level verify steps 1, 2, 3, 5 re-run live in this session: all pass (step 4, the paid real run, was verified in Task 2 and approved at the tracer checkpoint — not re-run to avoid unnecessary spend)
