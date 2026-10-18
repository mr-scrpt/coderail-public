---
phase: 261018-kas
plan: 01
subsystem: документы, правила проекта, ведомость обзора фазы 06
tags: [strict-gsd, skill, claude-md, port-terms, http-replier, review-ledger, symmetry, docs]
requires: [261018-j8t]
provides:
  - "строка 3 корневого `CLAUDE.md` говорит «Файл не генерируется GSD и правится только через `/gsd-quick`:» (WR-05)"
  - "скил `.claude/skills/strict-gsd/` (SKILL.md, examples.md) по форме `symmetry`; абзац «Строго по GSD» кончается ссылкой на него; строка в таблице Project Skills (IN-04)"
  - "порты хранилища в документах названы одним словом — «порт записи» и «порт чтения», 28 замен (решение b)"
  - "причина слова `HttpReplier` одной фразой в `docs/wire-contract.md` (решение d); общий предел страницы в README (решение e)"
  - "ведомость обзора фазы 06: девять решений, `open: 0` (решение 6)"
  - "программа сверки `check-docs.cjs`, пункты (а)-(ж)"
affects: [CLAUDE.md, .claude/CLAUDE.md, docs/architecture.md, docs/wire-contract.md, nest-library/README.md, .claude/skills/symmetry/examples.md]
tech-stack:
  added: []
  patterns: ["у каждого правила корневого CLAUDE.md свой скил той же формы", "одна вещь — одно слово во всех документах"]
key-files:
  created:
    - .claude/skills/strict-gsd/SKILL.md
    - .claude/skills/strict-gsd/examples.md
    - .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs
  modified:
    - CLAUDE.md
    - .claude/CLAUDE.md
    - docs/architecture.md
    - docs/wire-contract.md
    - nest-library/README.md
    - .claude/skills/symmetry/examples.md
    - .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md
key-decisions:
  - "Скил правила «Строго по GSD» назван `strict-gsd`, не `gsd-strict`: префикс `gsd-` зарезервирован GSD (решение оркестратора, Д3)"
  - "Слов портов 28, не 23: заменены все, проверка без учёта регистра и в обоих порядках слов (Д1)"
  - "IN-03 отложена в фазу 7; сама фаза и вопрос ещё не записаны — это `/gsd-phase` и `/gsd-capture` по слову человека (раздел «Отложенные шаги»)"
requirements-completed: [QUICK-261018-kas]
status: complete
estimate:
  tokens: 55000
  raw_tokens: 55000
  tasks: 3
  confidence: low
actuals:
  tokens: 14800
  tasks: 3
  commits: 3
plan_head_before: f80f0a12f2d454197c344149ad990aabff04178c
plan_head_after: ca75af5d49ffacc78c53e8a01a5535d85e04e7e1
duration: около 25 минут
completed: 2026-10-18
---

# Phase 261018-kas Plan 01: Документы, правила и ведомость обзора по решениям человека Summary

Правило «Строго по GSD» получило скил `strict-gsd` той же формы, что «Симметрия решений»; шапка `CLAUDE.md` перестала спорить с правилом под ней; порты в документах названы одним словом; ведомость обзора фазы 06 закрыта девятью решениями (`open: 0`). Кода нет: `nest-library/src`, `nest-library/test` и `package*.json` не менялись.

## Что сделано

Три коммита, по одному на задачу; сообщения без строк атрибуции.

| Задача | Коммит | Пути |
|--------|--------|------|
| 1 (tracer): скил `strict-gsd`, строка 3 и ссылка в `CLAUDE.md`, строка таблицы скилов | `24d1558` | `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/strict-gsd/SKILL.md`, `.claude/skills/strict-gsd/examples.md` |
| 2: документы — порты, `HttpReplier`, предел страницы | `469b90e` | `docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md` |
| 3: ведомость обзора и программа сверки | `ca75af5` | `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md`, `.planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs` |

Разница с базой плана: `git diff --name-status f80f0a1 HEAD` — ровно десять путей `files_modified` (семь изменённых и три новых: два файла скила и `check-docs.cjs`), под `nest-library/src`, `nest-library/test`, `package*.json`, `06-REVIEW.md`, `.claude/skills/symmetry/SKILL.md`, `STATE.md`, `ROADMAP.md` ничего.

Tracer задачи 1: сквозной путь шапка `CLAUDE.md` → абзац правила со ссылкой → `SKILL.md` → `examples.md` → строка таблицы `.claude/CLAUDE.md` проверен обеими командами `verify` (`RULE LINKED`, `SKILL LISTED`, код 0) до перехода к задаче 2. Строка абзаца в разделе «Правило» скила равна строке 11 базового `CLAUDE.md` байт в байт (проверено `grep -cxF` — 1).

## Красные доказательства

Задача 1, обе команды `verify` на базе до правки:

```
exit1=1   (RULE LINKED не напечатано)
exit2=1   (SKILL.md не существует)
```

Задача 2, команда `verify` до правки:

```
bad=28 pos=12
exit=1
```

Запретных совпадений 28, вхождений «порт… записи/чтения» 12; после правки — `ONE TERM 35`, код 0 (12 прежних + 23 замены строчными = 35; пять замен с заглавной и сказуемым — «Порт…»/«Порты…»/«порты чтения» — в этот счёт не входят, см. Д1).

Задача 3, шаг 1: `check-docs.cjs` на дереве после задач 1 и 2 (до правки ведомости и до коммита программы), дословно:

```
CHECK NOTE (б) .claude/gsd-core is not in this checkout, workflow anchors not checked
CHECK FAULT (е) .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md differs from base plus the planned edits; first difference at line 8
CHECK FAULT (е) ledger still has «    disposition: open»
CHECK FAULT (е) ledger table still has «| open |»
CHECK FAULT (е) ledger lacks the line «open: 0»
CHECK FAULT (е) frontmatter of WR-01 is not «disposition: skipped»
CHECK FAULT (е) table row of WR-01 has disposition «open», frontmatter says «skipped»
CHECK FAULT (е) frontmatter of WR-02 is not «disposition: fixed»
CHECK FAULT (е) table row of WR-02 has disposition «open», frontmatter says «fixed»
CHECK FAULT (е) frontmatter of WR-03 is not «disposition: fixed»
CHECK FAULT (е) table row of WR-03 has disposition «open», frontmatter says «fixed»
CHECK FAULT (е) frontmatter of WR-04 is not «disposition: fixed»
CHECK FAULT (е) table row of WR-04 has disposition «open», frontmatter says «fixed»
CHECK FAULT (е) frontmatter of WR-05 is not «disposition: fixed»
CHECK FAULT (е) table row of WR-05 has disposition «open», frontmatter says «fixed»
CHECK FAULT (е) frontmatter of IN-01 is not «disposition: fixed»
CHECK FAULT (е) table row of IN-01 has disposition «open», frontmatter says «fixed»
CHECK FAULT (е) frontmatter of IN-02 is not «disposition: fixed»
CHECK FAULT (е) table row of IN-02 has disposition «open», frontmatter says «fixed»
CHECK FAULT (е) frontmatter of IN-03 is not «disposition: deferred»
CHECK FAULT (е) table row of IN-03 has disposition «open», frontmatter says «deferred»
CHECK FAULT (е) frontmatter of IN-04 is not «disposition: fixed»
CHECK FAULT (е) table row of IN-04 has disposition «open», frontmatter says «fixed»
CHECK FAULT (ж) .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md is not in the diff 4cc0b0b..HEAD
CHECK FAULT (ж) .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs is not in the diff 4cc0b0b..HEAD
CHECK FAULT (ж) not committed: ?? .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs
CHECK FAILED 25
exit=1
```

Сбои ровно по пунктам (е) и (ж); пункты (а)-(д) прошли.

## Проверки после правок

Сборка `npm --prefix nest-library run build` (после `npm --prefix nest-library ci`: в worktree не было `node_modules`):

```
> build
> tsc
exit=0
```

Прогон `npm --prefix nest-library run smoke` (код выхода 0): первая строка результата `IMPORTS PASSED 90 files`, последняя `SMOKE PASSED 85/85`. Между ними журнал ошибок хранилища со стеком — это ожидаемые сценарии отказа хранилища (`SMOKE 85 GET /books/:id storage failure 500 OK`), как в прежних прогонах.

`check-docs.cjs` после коммита 3, дословно:

```
CHECK NOTE (б) .claude/gsd-core is not in this checkout, workflow anchors not checked
CHECK PASSED
exit=0
```

Заметка `CHECK NOTE (б)` ожидаема (Д6): в worktree нет `.claude/gsd-core/` (не в git). Якоря воркфлоу сверены мной отдельно по главному дереву, только чтением: `quick.md:340,508,509`, `quick/steps/plan-checker-loop.md:12,20`, `quick/steps/quick-verification.md:36`, `quick/steps/worktree-pre-dispatch-commit.md:16,46`, `execute-plan.md:433,490` — каждая строка содержит названную подстроку. В главном дереве проверяющий запускает программу и получает `CHECK PASSED` без заметки.

Осталось на проверяющего: полный прогон `check-docs.cjs` в главном дереве после слияния.

## Список 28 замен слов портов «было → стало»

Файл:строка — на базе `4cc0b0b` (число строк при замене не менялось). Замены сверх 23 из описания отмечены звёздочкой (Д1).

| № | Файл:строка | Было | Стало |
|---|-------------|------|-------|
| П1 | `docs/architecture.md:105` | привязан фабрикой к своему читающему порту | привязан фабрикой к своему порту чтения |
| П2 | `docs/architecture.md:105` | та же третья форма читающего порта, `existsById` | та же третья форма порта чтения, `existsById` |
| П3* | `docs/architecture.md:152` | **Пишущий порт узкий** | **Порт записи узкий** |
| П4 | `docs/architecture.md:152` | третья форма метода читающего порта, ниже. | третья форма метода порта чтения, ниже. |
| П5* | `docs/architecture.md:154` | **Читающий порт** имеет | **Порт чтения** имеет |
| П6 | `docs/architecture.md:154` | идут мимо пишущего порта: | идут мимо порта записи: |
| П7 | `docs/architecture.md:156` | Третья форма метода читающего порта — проверка наличия | Третья форма метода порта чтения — проверка наличия |
| П8 | `docs/architecture.md:156` | всегда на читающем порте: | всегда на порте чтения: |
| П9 | `docs/architecture.md:156` | проверку наличия пишущий порт не несёт | проверку наличия порт записи не несёт |
| П10 | `nest-library/README.md:45` | через узкий пишущий порт | через узкий порт записи |
| П11 | `nest-library/README.md:46` | читает одну книгу через читающий порт, | читает одну книгу через порт чтения, |
| П12 | `nest-library/README.md:48` | два своих читающих порта выдач отвечают | два своих порта чтения выдач отвечают |
| П13 | `nest-library/README.md:48` | пишущий порт выдач только добавляет выдачу | порт записи выдач только добавляет выдачу |
| П14 | `nest-library/README.md:49` | читает одну выдачу через читающий порт, | читает одну выдачу через порт чтения, |
| П15 | `nest-library/README.md:52` | на своём читающем порте модуля `loan` | на своём порте чтения модуля `loan` |
| П16 | `nest-library/README.md:52` | (третья форма метода читающего порта, раздел 4 | (третья форма метода порта чтения, раздел 4 |
| П17* | `nest-library/README.md:52` | Пишущие порты обоих модулей держат только `add`. | Порты записи обоих модулей держат только `add`. |
| П18 | `nest-library/README.md:52` | за ним — читающий порт книг) | за ним — порт чтения книг) |
| П19 | `nest-library/README.md:311` | к читающему порту книг и его экспорт | к порту чтения книг и его экспорт |
| П20 | `.claude/skills/symmetry/examples.md:7` | Записанная форма — третья форма метода читающего порта: | Записанная форма — третья форма метода порта чтения: |
| П21 | `.claude/skills/symmetry/examples.md:7` | абзац «Третья форма метода читающего порта» | абзац «Третья форма метода порта чтения» |
| П22 | `.claude/skills/symmetry/examples.md:9` | метод `existsById` читающего порта книг | метод `existsById` порта чтения книг |
| П23* | `.claude/skills/symmetry/examples.md:9` | Оба порта читающие, оба отвечают да или нет | Оба — порты чтения, оба отвечают да или нет |
| П24* | `.claude/skills/symmetry/examples.md:9` | Пишущие порты `book` и `loan` держат только `add`. | Порты записи `book` и `loan` держат только `add`. |
| П25 | `.claude/skills/symmetry/examples.md:11` | спрашивал пишущий порт выдач, сегодня `LoanRepository` | спрашивал порт записи выдач, сегодня `LoanRepository` |
| П26 | `.claude/skills/symmetry/examples.md:11` | искателе на пишущем порте и абзац | искателе на порте записи и абзац |
| П27 | `.claude/skills/symmetry/examples.md:13` | с пишущего порта книг ушло | с порта записи книг ушло |
| П28 | `.claude/skills/symmetry/examples.md:60` | у выдач на один читающий порт больше | у выдач на один порт чтения больше |

Сверх замен портов: Р3 `nest-library/README.md:54` «со своим пределом;» → «с общим пределом;» (решение e) и Р4 `docs/wire-contract.md:256` — в конец строки дописана фраза о причине слова `HttpReplier` (решение d). `docs/architecture.md:285` («Тонкий читающий слой мимо репозитория», пересказ Greg Young) не тронута.

## Deviations from Plan

Расхождения описания человека с деревом решены планом (факт 10); ниже каждое отдельной строкой, чтобы человек мог возразить. При исполнении сам план с деревом не разошёлся: каждая «было» нашлась ровно один раз на своей строке, все ссылки и хэши сошлись.

- **Д1.** Слов портов не 23, а 28: ещё четыре стоят с заглавной (П3, П5, П17, П24) и одно сказуемым после слова «порта» (П23). Решение (3) требует оставить одно слово, поэтому заменены все 28, проверка без учёта регистра и в обоих порядках слов; порог счёта «не меньше 33» из описания в программе — «не меньше 35» (было 12 вхождений, а не 10, плюс 23). «Тонкий читающий слой» (`architecture.md:285`) — не порт, не менялся.
- **Д2.** Пример 3 скила: описание называло квик `261016-lba` «продолжением по слову человека», но записи говорят иное (`261016-lba-PLAN.md:296` — «оркестратор решил план не делить», `261016-lba-SUMMARY.md:83-85` — причина записана, слова человека нет). Записанное отклонение по слову человека в примере 3 — `.continue-here.md:57` (ворота фазы 6, 2026-10-14), `261016-lba` стоит рядом как «не отклонение, но запись той же формы».
- **Д3.** Имя скила `strict-gsd` вместо `gsd-strict` из описания, потому что префикс `gsd-` зарезервирован GSD: `generateSkillsSection` пропускает папки `gsd-*` (`.claude/gsd-core/bin/lib/profile-output.cjs:446-448`), и при пересборке `.claude/CLAUDE.md` строка скила из таблицы пропала бы; `legacy-cleanup.cjs:53-58` считает `skills/gsd-*` папками GSD; `install-engine.cjs:786-790` стирает `gsd-*` в папке навыков при глобальной установке. Решено оркестратором до проверки плана. Остальное в решении (2) без изменений.
- **Д4.** Пункт «исполнитель, который сам меняет STATE.md или ROADMAP.md» в разделе нарушений скила уточнён словами «в worktree»: по `execute-plan.md:432-446` и `:489-494` исполнитель фазы вне worktree сам двигает эти файлы, а в worktree их ведёт оркестратор (у квика — `quick.md:508-509`).
- **Д5.** Пункт (ж) допускает ещё три служебных пути (SUMMARY, VERIFICATION квика, `.planning/STATE.md`), чтобы программа проходила и в worktree исполнителя, и после итогового коммита оркестратора; файл плана допускается, но не требуется. Добавлено требование: все десять путей закоммичены.
- **Д6.** В worktree исполнителя нет `.claude/gsd-core/` (не в git): якоря воркфлоу программа там не проверяет и печатает `CHECK NOTE (б)`; проверяющий в главном дереве проверяет их полностью.
- **Д7.** Строка `README.md:45` — ячейка таблицы, поэтому «было» П10 взято без завершающего `|`.
- **Д8.** Хвост Source у IN-03: вместо «вопрос записывается через /gsd-capture» (читался бы как сделанное) записано, что фазы 7 в ROADMAP ещё нет и вопрос ещё не записан, впереди `/gsd-phase` и `/gsd-capture` по слову человека, со ссылкой на раздел «Отложенные шаги» этого SUMMARY. Решение человека («в фазу 7 вместе с транзакцией и идемпотентностью», «ключ в записи или транзакция») сохранено дословно.

Кроме того, по ходу исполнения программа сверки получила два небольших дополнения сверх текста факта 8, оба проверки, не правки файлов: хэши в строках Source ведомости проверяются как предки HEAD (пункт (е), по verification 6 плана) и проверяется запретное совпадение слов портов, разорванное переводом строки (пункт (в)). Оба проходят.

### Auto-fixed Issues

Нет. Правила 1-3 не применялись: в плане и дереве расхождений, кроме перечисленных Д1-Д8, не нашлось.

## Отложенные шаги

Два шага квик не выполняет: команды GSD запускает человек. Источник обоих — `.planning/STATE.md:33` на базе `4cc0b0b`. На этот раздел ссылается Source у IN-03 в ведомости.

- `/gsd-phase` — добавить фазу 7 (транзакция, идемпотентность, «проверил → записал», новые сущности); IN-03 отложена туда.
- `/gsd-capture` — записать вопрос IN-03: уникальность при «проверил → записал» — ключ в записи или транзакция.

## Known Stubs

Нет. Заглушек, пустых значений и «TODO» в созданных и изменённых файлах нет.

## Threat Flags

Нет. Квик не добавил ни кода, ни маршрутов, ни входов с провода, ни пакетов. `npm --prefix nest-library ci` поставил ровно `package-lock.json` (T-kas-SC); скил назван без префикса `gsd-` (T-kas-05); сверка пункта (ж) не пропускает другие пути в разницу.

## Self-Check: PASSED

- созданные файлы на месте: `.claude/skills/strict-gsd/SKILL.md`, `.claude/skills/strict-gsd/examples.md`, `.planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs` (проверено `check-docs.cjs`, пункты (б), (ж));
- коммиты `24d1558`, `469b90e`, `ca75af5` — предки HEAD, `git rev-list --count f80f0a1..HEAD` = 3;
- `CHECK PASSED`, сборка код 0, `IMPORTS PASSED 90 files`, `SMOKE PASSED 85/85`.
