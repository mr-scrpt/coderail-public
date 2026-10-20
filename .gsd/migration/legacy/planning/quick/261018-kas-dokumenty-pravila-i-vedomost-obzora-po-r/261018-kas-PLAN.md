---
phase: 261018-kas
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261018-kas]
files_modified:
  - CLAUDE.md
  - .claude/CLAUDE.md
  - .claude/skills/strict-gsd/SKILL.md
  - .claude/skills/strict-gsd/examples.md
  - docs/architecture.md
  - docs/wire-contract.md
  - nest-library/README.md
  - .claude/skills/symmetry/examples.md
  - .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md
  - .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs

estimate:
  tokens: 55000
  raw_tokens: 55000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "Решение (1) по WR-05: строка 3 корневого `CLAUDE.md` говорит «Файл не генерируется GSD и правится только через `/gsd-quick`:» и больше не говорит «ведётся вручную»; остальной текст строки 3 прежний; блок «GSD Workflow Enforcement» в `.claude/CLAUDE.md` не тронут"
    - "Решение (2) по IN-04: у правила «Строго по GSD» есть скил `.claude/skills/strict-gsd/` той же формы, что `symmetry`: frontmatter `name: strict-gsd` и `description`, разделы «Правило», «Порядок перед каждым шагом», «Что считать нарушением», «Что не нарушение», «Примеры», рядом `examples.md` с тремя примерами из истории проекта, каждая ссылка файл:строка сверена с файлом; абзац «Строго по GSD» в `CLAUDE.md` кончается «Порядок проверки: `.claude/skills/strict-gsd/SKILL.md`.» той же формой, что абзац симметрии; таблица «Project Skills» в `.claude/CLAUDE.md` перечисляет `symmetry` и следом `strict-gsd` с тем же описанием, что во frontmatter"
    - "Решение (3) b: в `docs/`, `nest-library/README.md`, `CLAUDE.md` и `.claude/skills/` порты хранилища названы одним словом — «порт записи» и «порт чтения»: ни одного «пишущий/читающий порт» ни в каком падеже, числе и регистре и ни одного «порт … читающий»; 28 замен факта 6, сверх них текст трёх документов прежний"
    - "Решение (4) d: `docs/wire-contract.md` в абзаце о единственном `throw` одной фразой записывает, почему деталь своя и называется `HttpReplier` (GitLab `lib/api/bulk_imports.rb:117-121`, eshop `src/Ordering.API/Apis/OrdersApi.cs:45-48`, решение 2026-10-18)"
    - "Решение (5) e: `nest-library/README.md` говорит, что у срезов страницы `readOffsetPage` общий предел, а не свой"
    - "Решение (6): в ведомости `06-REVIEW-DISPOSITION.md` у каждой из девяти находок записано решение (WR-01 skipped, IN-03 deferred, семь fixed) с источником, frontmatter и таблица говорят одно и то же, `open: 0`; CR-01, WR-06, `total`, `recorded` и пояснения под таблицей прежние. Решение (7): параметр `ctx` и пример `Pipeline.start<CreateLoanContext>()` не тронуты"
    - "`npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — `IMPORTS PASSED 90 files` и `SMOKE PASSED 85/85`; `node .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs` — `CHECK PASSED`; против `4cc0b0b` изменены ровно десять путей `files_modified` (плюс служебные файлы квика), под `nest-library/src` и `nest-library/test` ничего; три коммита"
  artifacts:
    - path: "CLAUDE.md"
      provides: "строка 3 о том, как правится файл; ссылка правила «Строго по GSD» на его скил"
      contains: "Файл не генерируется GSD и правится только через `/gsd-quick`:"
    - path: ".claude/skills/strict-gsd/SKILL.md"
      provides: "скил правила «Строго по GSD»: правило, порядок перед каждым шагом, нарушения"
      contains: "name: strict-gsd"
    - path: ".claude/skills/strict-gsd/examples.md"
      provides: "три примера из истории проекта со ссылками файл:строка"
      contains: "quick/steps/worktree-pre-dispatch-commit.md:16-55"
    - path: ".claude/CLAUDE.md"
      provides: "строка скила в таблице Project Skills"
      contains: "| strict-gsd |"
    - path: "docs/architecture.md"
      provides: "порты названы «порт записи» и «порт чтения»"
      contains: "**Порт записи узкий**"
    - path: "docs/wire-contract.md"
      provides: "причина слова HttpReplier"
      contains: "слово `HttpReplier` своё (решение 2026-10-18)"
    - path: "nest-library/README.md"
      provides: "один предел страницы на всё приложение"
      contains: "`readOffsetPage` с общим пределом"
    - path: ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md"
      provides: "решения по девяти находкам"
      contains: "open: 0"
    - path: ".planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs"
      provides: "программа сверки квика, пункты (а)–(ж)"
      contains: "CHECK PASSED"
  key_links:
    - from: "CLAUDE.md"
      to: ".claude/skills/strict-gsd/SKILL.md"
      via: "последняя фраза абзаца «Строго по GSD», та же форма, что у «Симметрии решений»"
      pattern: 'Порядок проверки: `\.claude/skills/strict-gsd/SKILL\.md`\.$'
    - from: ".claude/CLAUDE.md"
      to: ".claude/skills/strict-gsd/SKILL.md"
      via: "строка таблицы Project Skills сразу после строки symmetry, описание из frontmatter"
      pattern: '^\| strict-gsd \| .+ \| `\.claude/skills/strict-gsd/SKILL\.md` \|$'
    - from: ".claude/skills/strict-gsd/SKILL.md"
      to: ".claude/skills/strict-gsd/examples.md"
      via: "раздел «Примеры»"
      pattern: '\[examples\.md\]\(examples\.md\)'
    - from: ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md"
      to: ".planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md"
      via: "disposition каждого id во frontmatter равна ячейке Disposition его строки таблицы"
      pattern: '^open: 0$'
---

<objective>
Документы, правила и ведомость обзора по решениям человека 2026-10-18 — находки WR-05 и IN-04 обзора фазы 06, решения b, d, e и отметки по девяти находкам. Кода нет: `nest-library/src`, `nest-library/test` и `package*.json` не меняются.

Purpose: правило «Строго по GSD» получает свой скил той же формы, что «Симметрия решений» (шапка корневого `CLAUDE.md` обещает скил каждому правилу), шапка `CLAUDE.md` перестаёт спорить с правилом под ней, одна вещь в документах называется одним словом (правило симметрии), а ведомость обзора фазы 06 закрывается решениями человека, чтобы фаза могла идти к secure-phase и verify-work.

Output: правки четырёх документов и двух `CLAUDE.md`, новый скил `.claude/skills/strict-gsd/` (два файла), ведомость с девятью решениями и программа сверки `check-docs.cjs` в папке квика. Три коммита — по одному на задачу описания: правило и скил (tracer, задача 1), документы (задача 2), ведомость вместе с программой сверки (задача 3).
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.claude/skills/symmetry/SKILL.md

Факты сняты при планировании 2026-10-18 живым наблюдением на HEAD `4cc0b0b` (полный хэш `4cc0b0b638bad82a5df5a3a8cd85f467a4e04904`). Рабочее дерево по `docs/`, `nest-library/`, `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/` и `06-REVIEW-DISPOSITION.md` чистое. База всех сравнений — `4cc0b0b`: коммит плана до исполнителя трогает только папку квика. Номера строк — на базе; место правки искать по тексту «было», текст переносить байт в байт. Каждая «было» ниже встречается в своём файле ровно один раз и стоит на названной строке (проверено прогоном всех замен на копиях файлов базы).

**Факт 1. Сейчас.** `npm --prefix nest-library run build` — код 0; `npm --prefix nest-library run smoke` — `IMPORTS PASSED 90 files`, `SMOKE PASSED 85/85`. В свежем worktree нет `nest-library/node_modules` (в `.gitignore`) — перед сборкой `npm --prefix nest-library ci`. Из `.claude/` в git лежат только `.claude/CLAUDE.md` и `.claude/skills/symmetry/{SKILL.md,examples.md}`; всё остальное (`.claude/gsd-core/`, `.claude/agents/`, `.claude/commands/`, `.claude/hooks/` …) не отслеживается, поэтому в worktree исполнителя `.claude/gsd-core/` нет, а `git add` делается только по точным путям, никогда по папке `.claude`. `CLAUDE.md` — 11 строк и перевод строки в конце.

**Факт 2. `CLAUDE.md` — две правки, больше ничего** (решения (1) и (2)):
- Р1 строка 3, подстрока: «Файл ведётся вручную:» → «Файл не генерируется GSD и правится только через `/gsd-quick`:». Остальной текст строки — прежний.
- Р2 строка 11 (абзац «Строго по GSD», кончается «…записывается в SUMMARY или в файл продолжения.»): дописать в конец строки пробел и фразу «Порядок проверки: `.claude/skills/strict-gsd/SKILL.md`.» — та же форма, что в конце строки 7 («Порядок проверки: `.claude/skills/symmetry/SKILL.md`.»).

**Факт 3. `.claude/skills/strict-gsd/SKILL.md` целиком** (перевод строки в конце файла; форма — `.claude/skills/symmetry/SKILL.md`: frontmatter, заголовок по имени правила, «Правило» с абзацем из `CLAUDE.md` без последней фразы-ссылки и фразой о двух местах, порядок, нарушения, не нарушения, примеры). В `description` нет `: `, ` #` и `|` — значение остаётся простым скаляром YAML и ложится в ячейку таблицы без экранирования. Строка абзаца в разделе «Правило» равна строке 11 базового `CLAUDE.md` байт в байт.

```markdown
---
name: strict-gsd
description: Строго по GSD — любое изменение файлов проекта идёт только внутри команды GSD. Применять перед каждым шагом, который меняет файлы проекта или служебные записи (STATE.md, ведомость обзора, файл продолжения, SUMMARY), и перед запуском любой команды GSD. Шаг берётся из воркфлоу в .claude/gsd-core/workflows/ и из маршрута gsd-tools, а не по памяти; называются файл и строка, откуда он взят. Правка вне команды GSD запрещена, даже на одну строку.
---

# Строго по GSD

## Правило

Любое изменение файлов проекта идёт только через команду GSD (`/gsd-quick`, `/gsd-debug`, `/gsd-execute-phase` и остальные), даже на одну строку; правка «вручную» запрещена. Перед каждым шагом агент сверяет, что именно этот шаг предписан GSD: открывает воркфлоу в `.claude/gsd-core/workflows/` и спрашивает маршрут у `gsd-tools` (`query verification.status`, `query init.*`), а не действует по памяти, и называет файл и строку, откуда взят шаг. Служебные записи оркестратора (STATE.md, ведомость обзора, файл продолжения) делаются только там, где это предписывает шаг воркфлоу. Отклонение от воркфлоу допустимо только по прямому слову человека и записывается в SUMMARY или в файл продолжения.

Тот же текст стоит в корневом `CLAUDE.md`. Меняется правило — меняются оба места одним решением.

## Порядок перед каждым шагом

1. Назови команду GSD, внутри которой идёт шаг: `/gsd-quick`, `/gsd-debug`, `/gsd-execute-phase` и остальные. Команды нет — файлы проекта не меняются.
2. Открой воркфлоу этой команды в `.claude/gsd-core/workflows/` (и шаги в подпапках, например `quick/steps/`), найди шаг и назови файл и строку, откуда он взят.
3. Маршрут спроси у `gsd-tools` — `query init.*`, `query verification.status`, `query dispatch-isolation`, `query worktree.*`, — а не по памяти.
4. Служебные записи — `STATE.md`, ведомость обзора, файл продолжения, SUMMARY — делай только там, где их предписывает шаг.
5. Отклонение от воркфлоу — только по прямому слову человека и с записью в SUMMARY или в файл продолжения: что сделано не по шагу, по чьему слову и почему.

## Что считать нарушением

- правка файла проекта вне команды GSD, даже на одну строку;
- шаг без названного файла и строки воркфлоу;
- служебная запись не по шагу;
- отклонение без слова человека или без записи;
- исполнитель в worktree, который сам меняет `STATE.md` или `ROADMAP.md`: там их ведёт оркестратор (`.claude/gsd-core/workflows/quick.md:508-509`, `.claude/gsd-core/workflows/execute-plan.md:432-446` и `:489-494`).

## Что не нарушение

- чтение, поиск, запуск проверок и сборок, которые не меняют файлов;
- заметки агента вне репозитория;
- правки исполнителя внутри его worktree по плану квика.

## Примеры

Три примера из истории проекта — как правильно, как было бы нарушением и записанное отклонение: [examples.md](examples.md).
```

**Факт 4. `.claude/skills/strict-gsd/examples.md` целиком** (перевод строки в конце файла). Все ссылки сверены при планировании: `quick.md:300-343` — вызов `Agent(` … `subagent_type="gsd-planner"` (строка 340); `quick/steps/plan-checker-loop.md:12-21` — «Verify-command path probe» и `check verify-command-paths` (строка 20); `quick/steps/worktree-pre-dispatch-commit.md:16-55` — коммит плана до исполнителя («pre-dispatch artifacts», строка 46); `quick/steps/quick-verification.md:36` — `query verification.status … --pick status`; коммиты `d354860` (docs(261018-j8t): pre-dispatch artifacts …), `e22f9d5` (слияние), `4cc0b0b` (итог квика) — предки HEAD; `.continue-here.md:57` — «Оркестратор, 2026-10-14 (ворота), отклонения по слову человека: …»; `261016-lba-PLAN.md:296` — «Проверка плана (круг 1) подняла объём как предупреждение, не блокер; оркестратор решил план не делить»; `261016-lba-SUMMARY.md:83-85` — раздел «## Обоснование объёма (факт 11)», 16 путей при пороге 15.

```markdown
# Строго по GSD: примеры из истории проекта

Пути воркфлоу — от `.claude/gsd-core/workflows/` (GSD 1.16.0), остальные — от корня репозитория. Номера строк — на 2026-10-18.

## 1. Как правильно: каждый шаг квика назван файлом и строкой

Квик `261018-j8t` (2026-10-18, решения человека по WR-02, WR-03 и IN-02). Оркестратор шёл по `quick.md` и называл, откуда взят каждый шаг. Планировщика запустил по `quick.md:300-343` — вызов агента `gsd-planner` с блоками `planning_context`, `constraints` и `output`. Перед проверяющим плана прогнал пробу путей в командах проверки по `quick/steps/plan-checker-loop.md:12-21` (`check verify-command-paths`). План закоммитил до запуска исполнителя по `quick/steps/worktree-pre-dispatch-commit.md:16-55` — коммит `d354860` «docs(261018-j8t): pre-dispatch artifacts …». Статус проверки взял у маршрутизатора по `quick/steps/quick-verification.md:36` (`query verification.status … --pick status`), а не прочитал глазами. Файлы проекта менял только исполнитель в своём worktree по плану; слияние — `e22f9d5`, служебные записи — одним коммитом оркестратора `4cc0b0b`.

## 2. Нарушение: правка мимо команды

Было бы нарушением поправить `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md` вручную — вписать в находки решения человека, чтобы фиксер их подхватил. Обзор — запись проверяющего; решения человека по находкам исполняет `/gsd-quick`: так закрыты WR-06 (квик `261013-fx1`), CR-01 (квик `261014-cdk`), WR-02, WR-03 и IN-02 (квик `261018-j8t`), и отметки в ведомость `06-REVIEW-DISPOSITION.md` ставит тоже квик (`261018-kas`).

Так же было бы нарушением поправить `docs/architecture.md` «на одну строку» без команды: этой строки нет ни в плане, ни в SUMMARY, ни в проверке квика, и следующая сверка документов с кодом не знает, откуда она взялась. Одна строка — тоже `/gsd-quick`.

## 3. Записанное отклонение и записанное решение

Отклонение по слову человека записано в файл продолжения `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/.continue-here.md:57`: на воротах фазы 6 (2026-10-14) оркестратор не запустил хуки `verify:post` (`secure-phase`, `ui-review`), потому что команды GSD запускает человек, и прочитал `code_review_depth_overrides` с `--raw`. По записи видно, что сделано не по шагу, по чьему слову и где это записано.

Не отклонение, но запись той же формы — квик `261016-lba`: проверка плана (круг 1) подняла объём предупреждением — 16 путей при пороге 15. Предупреждение воркфлоу не останавливает; план не делили, и причина записана дважды: в плане (`.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-PLAN.md:296`, факт 11) и в SUMMARY разделом «Обоснование объёма» (`.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-SUMMARY.md:83-85`).
```

**Факт 5. `.claude/CLAUDE.md` — одна новая строка, больше ничего** (форма квика `261014-jfm`, коммит `a0618fb`; формат строки — `generateSkillsSection`, `.claude/gsd-core/bin/lib/profile-output.cjs:467-472`). Сразу после строки 53 (единственная строка, начинающаяся с `| symmetry |`) и до строки `<!-- GSD:skills-end -->` вставить строку: `| strict-gsd | ` + значение `description` из факта 3 дословно + ` | ` + `` `.claude/skills/strict-gsd/SKILL.md` `` + ` |`. Блоки `GSD:project`, `GSD:stack`, `GSD:conventions`, `GSD:architecture`, `GSD:workflow` (в том числе «GSD Workflow Enforcement» — текст самого GSD, решение (1)) и `GSD:profile` — байт в байт прежние.

**Факт 6. Документы: замены «было → стало»** (подстрока внутри строки; порядок внутри файла — сверху вниз).

Решение (3) b, слова портов — 28 замен в трёх файлах (23 строчными и 5 сверх них, см. факт 10, Д1):
- П1 `docs/architecture.md:105`: «привязан фабрикой к своему читающему порту» → «привязан фабрикой к своему порту чтения».
- П2 `docs/architecture.md:105`: «та же третья форма читающего порта, `existsById`» → «та же третья форма порта чтения, `existsById`».
- П3 `docs/architecture.md:152`: «**Пишущий порт узкий**» → «**Порт записи узкий**».
- П4 `docs/architecture.md:152`: «третья форма метода читающего порта, ниже.» → «третья форма метода порта чтения, ниже.».
- П5 `docs/architecture.md:154`: «**Читающий порт** имеет» → «**Порт чтения** имеет».
- П6 `docs/architecture.md:154`: «идут мимо пишущего порта:» → «идут мимо порта записи:».
- П7 `docs/architecture.md:156`: «Третья форма метода читающего порта — проверка наличия» → «Третья форма метода порта чтения — проверка наличия».
- П8 `docs/architecture.md:156`: «всегда на читающем порте:» → «всегда на порте чтения:».
- П9 `docs/architecture.md:156`: «проверку наличия пишущий порт не несёт» → «проверку наличия порт записи не несёт».
- П10 `nest-library/README.md:45`: «через узкий пишущий порт» → «через узкий порт записи».
- П11 `nest-library/README.md:46`: «читает одну книгу через читающий порт,» → «читает одну книгу через порт чтения,».
- П12 `nest-library/README.md:48`: «два своих читающих порта выдач отвечают» → «два своих порта чтения выдач отвечают».
- П13 `nest-library/README.md:48`: «пишущий порт выдач только добавляет выдачу» → «порт записи выдач только добавляет выдачу».
- П14 `nest-library/README.md:49`: «читает одну выдачу через читающий порт,» → «читает одну выдачу через порт чтения,».
- П15 `nest-library/README.md:52`: «на своём читающем порте модуля `loan`» → «на своём порте чтения модуля `loan`».
- П16 `nest-library/README.md:52`: «(третья форма метода читающего порта, раздел 4» → «(третья форма метода порта чтения, раздел 4».
- П17 `nest-library/README.md:52`: «Пишущие порты обоих модулей держат только `add`.» → «Порты записи обоих модулей держат только `add`.».
- П18 `nest-library/README.md:52`: «за ним — читающий порт книг)» → «за ним — порт чтения книг)».
- П19 `nest-library/README.md:311`: «к читающему порту книг и его экспорт» → «к порту чтения книг и его экспорт».
- П20 `.claude/skills/symmetry/examples.md:7`: «Записанная форма — третья форма метода читающего порта:» → «Записанная форма — третья форма метода порта чтения:».
- П21 `.claude/skills/symmetry/examples.md:7`: «абзац «Третья форма метода читающего порта»» → «абзац «Третья форма метода порта чтения»» (цитата абзаца П7, после П7 совпадает с ним).
- П22 `.claude/skills/symmetry/examples.md:9`: «метод `existsById` читающего порта книг» → «метод `existsById` порта чтения книг».
- П23 `.claude/skills/symmetry/examples.md:9`: «Оба порта читающие, оба отвечают да или нет» → «Оба — порты чтения, оба отвечают да или нет».
- П24 `.claude/skills/symmetry/examples.md:9`: «Пишущие порты `book` и `loan` держат только `add`.» → «Порты записи `book` и `loan` держат только `add`.».
- П25 `.claude/skills/symmetry/examples.md:11`: «спрашивал пишущий порт выдач, сегодня `LoanRepository`» → «спрашивал порт записи выдач, сегодня `LoanRepository`».
- П26 `.claude/skills/symmetry/examples.md:11`: «искателе на пишущем порте и абзац» → «искателе на порте записи и абзац».
- П27 `.claude/skills/symmetry/examples.md:13`: «с пишущего порта книг ушло» → «с порта записи книг ушло».
- П28 `.claude/skills/symmetry/examples.md:60`: «у выдач на один читающий порт больше» → «у выдач на один порт чтения больше».

Не менять: `docs/architecture.md:285` «Тонкий читающий слой мимо репозитория» — пересказ Greg Young в §9, это слой, а не наш порт (факт 10, Д1). Совпадений слов портов в `docs/wire-contract.md`, прочих `docs/*.md`, `CLAUDE.md` и `.claude/skills/symmetry/SKILL.md` нет.

Решение (5) e:
- Р3 `nest-library/README.md:54`: «тот же срез страницы `readOffsetPage` со своим пределом;» → «тот же срез страницы `readOffsetPage` с общим пределом;» (предел один на всё приложение — `PAGINATION.maxPageSize = 100`, `docs/architecture.md:154`).

Решение (4) d:
- Р4 `docs/wire-contract.md:256` (абзац «В боевом в домене, сценариях и адаптерах `throw` нет вообще. …, который понимает только исключения.», одна строка): дописать в конец строки пробел и фразу «Отдельной детали для этого в образцах нет: GitLab пишет if/else в каждом маршруте (`lib/api/bulk_imports.rb:117-121`: `present` при успехе, `render_api_error!` при отказе), eshop — `TypedResults.Ok()` / `TypedResults.Problem(...)` прямо в маршруте (`src/Ordering.API/Apis/OrdersApi.cs:45-48`); у нас это вынесено в одну деталь ради единственного `throw`, слово `HttpReplier` своё (решение 2026-10-18).» Ссылки сверены в `/home/mr/Hellkitchen/selfspace/references`: `gitlab/lib/api/bulk_imports.rb` 117 `if response.success?`, 118 `present …`, 120 `render_api_error!(…)`, 121 `end`; `eshop/src/Ordering.API/Apis/OrdersApi.cs` 45 `return TypedResults.Problem(…)`, 48 `return TypedResults.Ok();`.

Сверено прогоном на копиях базы: после П1–П28 и Р3 по `docs/`, `nest-library/README.md`, `CLAUDE.md`, `.claude/skills/symmetry/` совпадений `(пишущ|читающ)[а-яё]*\s+порт` (без учёта регистра) — 0, `порт[а-яё]*\s+(пишущ|читающ)` — 0; совпадений `порт(а|у|е|ом)? (записи|чтения)` с учётом регистра — 35 (было 12, плюс 23 замены строчными; П3, П5, П17, П23, П24 дают «Порт…»/«порты…» и в этот счёт не входят).

**Факт 7. Ведомость `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md`** (решение (6); тексты Source — из описания квика дословно, кроме хвоста IN-03 (факт 10, Д8), хэши IN-01 — из `261015-pts-SUMMARY.md:48-50` и слияния `1223882`; все хэши — предки HEAD).

Frontmatter: в блоке каждого id строка `    disposition: open` (строки 8, 12, 16, 20, 24, 28, 32, 36, 40) получает значение: WR-01 `skipped`, WR-02 `fixed`, WR-03 `fixed`, WR-04 `fixed`, WR-05 `fixed`, IN-01 `fixed`, IN-02 `fixed`, IN-03 `deferred`, IN-04 `fixed`; строка 50 `open: 9` → `open: 0`. Строки `id`, `severity`, `title` (кавычки и экранирование прежние), блоки CR-01 и WR-06, `phase`, `review`, `titles`, `total: 11`, `recorded: 2026-10-14T15:28:50.683Z` — прежние.

Таблица: строки 59–67 целиком заменить девятью строками ниже (порядок прежний); строки CR-01 и WR-06 (68–69), заголовок таблицы и три абзаца пояснений под ней (71–73) — прежние.

```text
| WR-01 | warning | skipped | решение человека 2026-10-18: тип и форму проверяет только край, внутри тип не перепроверяется (GitLab app/models/project.rb:684-690, Nomulus RequestParameters.java:70,92); код не менялся, фраза в docs/architecture.md §6 — quick 261018-j8t |
| WR-02 | warning | fixed | quick 261018-j8t: b4fe262 (merge e22f9d5); readOffsetPage проверяет skip (VALUE_NOT_ALLOWED, поле skip); verified 6/6; smoke 85/85 |
| WR-03 | warning | fixed | quick 261018-j8t: 580c4a5 (merge e22f9d5); normalizeUuid для id книги, id и bookId выдачи; smoke cases 83–84; verified 6/6 |
| WR-04 | warning | fixed | quick 261015-j00: 9d37fcb; padded loan (case 49) и padded ids в пути (cases 81, 82) |
| WR-05 | warning | fixed | quick 261018-kas: CLAUDE.md строка 3 «не генерируется GSD, правится только через /gsd-quick» |
| IN-01 | info | fixed | quick 261015-pts: bb60550, a9ff33c, 4e91d26 (merge 1223882); имя таблицы "books" в одном месте |
| IN-02 | info | fixed | quick 261018-j8t: 075261c (merge e22f9d5); в pipeline.ts экспортируется только Pipeline |
| IN-03 | info | deferred | решение человека 2026-10-18: в фазу 7 вместе с транзакцией и идемпотентностью (уникальность при «проверил → записал»: ключ в записи или транзакция); фазы 7 в ROADMAP ещё нет и вопрос ещё не записан — впереди /gsd-phase и /gsd-capture по слову человека (261018-kas-SUMMARY.md, «Отложенные шаги») |
| IN-04 | info | fixed | quick 261018-kas: скил .claude/skills/strict-gsd, ссылка в CLAUDE.md |
```

В ячейках нет `|`. «83–84» — с коротким тире (U+2013), «→» — U+2192, кавычки «» и `"books"` — как в описании. Факты под источниками сверены: литерал `"books"` как имя таблицы в `nest-library/src` один — `MEMORY_BOOK_TABLE` в `memory-book.record.ts:1` (второй `"books"` — маршрут `@Controller("books")`); WR-01 — фраза «решение 2026-10-18 по WR-01 и WR-02» в `docs/architecture.md:262` (§6), GitLab `app/models/project.rb:684-690` (`validates :name`, `validates :path`), Nomulus `RequestParameters.java:70` и `:92` (`BadRequestException` на краю).

**Факт 8. Программа сверки** `.planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs`, CommonJS, только модули `node:fs`, `node:path`, `node:child_process`. Константы: `ROOT = path.resolve(__dirname, "../../..")`, `BASE = "4cc0b0b"`, `QUICK = ".planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r"`. Все пути — от `ROOT`, git зовётся через `execFileSync` с `cwd: ROOT`. Без аргументов (любой аргумент → `CHECK FAULT usage` и код 1). На каждый сбой — строка `CHECK FAULT (<пункт>) <что не так>`; заметка, не сбой, — `CHECK NOTE (<пункт>) <что>`; без сбоев — последняя строка `CHECK PASSED` и код 0, иначе последняя строка `CHECK FAILED <число сбоев>` и код 1. Базовый текст файла — `git show 4cc0b0b:<путь>`; не прочитался — сбой пункта. Замены из таблиц программы применяются к базовому тексту по порядку; если «было» встречается в базовом тексте не ровно один раз или не на названной строке — сбой пункта (так программа ловит и ошибку в собственной таблице). Пункты:
- (а) `CLAUDE.md` равен базовому с Р1 и Р2 факта 2; строка 3 содержит «Файл не генерируется GSD и правится только через `/gsd-quick`:» и не содержит «ведётся вручную»; строка 11 кончается «Порядок проверки: `.claude/skills/strict-gsd/SKILL.md`.».
- (б) скил. `.claude/skills/strict-gsd/SKILL.md`: строки 1–4 — `---`, `name: strict-gsd`, `description: <D>`, `---`; `D` непустое, не длиннее 1024 знаков, без `: `, ` #` и `|`; есть строка `# Строго по GSD`; заголовки уровня 2 — ровно пять и по порядку: «## Правило», «## Порядок перед каждым шагом», «## Что считать нарушением», «## Что не нарушение», «## Примеры»; в разделе «Правило» есть строка, равная строке 11 базового `CLAUDE.md`, и строка «Тот же текст стоит в корневом `CLAUDE.md`. Меняется правило — меняются оба места одним решением.»; в разделе «Порядок перед каждым шагом» пункты с `1.` по `5.`; в разделе «Примеры» есть `[examples.md](examples.md)`; файл содержит `quick.md:508-509`, `execute-plan.md:432-446`, `:489-494` и не длиннее 100 строк. `.claude/skills/strict-gsd/examples.md`: строка 1 — `# Строго по GSD: примеры из истории проекта`; заголовков уровня 2 ровно три, они начинаются с `## 1.`, `## 2.`, `## 3.`; файл содержит `quick.md:300-343`, `quick/steps/plan-checker-loop.md:12-21`, `quick/steps/worktree-pre-dispatch-commit.md:16-55`, `quick/steps/quick-verification.md:36`, `.continue-here.md:57`, `261016-lba-PLAN.md:296`, `261016-lba-SUMMARY.md:83-85`, `d354860`, `e22f9d5`, `4cc0b0b`. Коммиты `d354860`, `e22f9d5`, `4cc0b0b` — предки HEAD (`git merge-base --is-ancestor`). Якоря ссылок — строка файла с названным номером содержит подстроку: `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/.continue-here.md` 57 «отклонения по слову человека»; `.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-PLAN.md` 296 «Проверка плана (круг 1) подняла объём как предупреждение»; `.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-SUMMARY.md` 83 «## Обоснование объёма (факт 11)» и 85 «16 путей при пороге проверки объёма 15» — всегда; под `.claude/gsd-core/workflows/`: `quick.md` 340 `subagent_type="gsd-planner"`, 508 «Do NOT commit docs artifacts», 509 «Do NOT update ROADMAP.md»; `quick/steps/plan-checker-loop.md` 12 «Verify-command path probe», 20 «check verify-command-paths»; `quick/steps/quick-verification.md` 36 «query verification.status»; `quick/steps/worktree-pre-dispatch-commit.md` 16 «QUICK_PLAN_PARENT», 46 «pre-dispatch artifacts»; `execute-plan.md` 433 «Skip this step if running in parallel mode», 490 «Run this step only when NOT executing inside a git worktree» — только если папка `.claude/gsd-core/workflows` есть в checkout; нет её (worktree исполнителя, факт 1) — одна строка `CHECK NOTE (б) .claude/gsd-core is not in this checkout, workflow anchors not checked`, не сбой. `.claude/CLAUDE.md` равен базовому, в который сразу после единственной строки, начинающейся с `| symmetry |`, вставлена строка факта 5 с `D` из frontmatter; строка, начинающаяся с `| strict-gsd |`, ровно одна.
- (в) слова портов: `docs/architecture.md` равен базовому с П1–П9; `.claude/skills/symmetry/examples.md` — с П20–П28; `nest-library/README.md` — с П10–П19 и Р3. По всем файлам под `docs/` (рекурсивно), `nest-library/README.md`, `CLAUDE.md` и всем файлам под `.claude/skills/` (рекурсивно): совпадений `/(пишущ|читающ)[а-яё]*\s+порт/gi` — 0 и `/порт[а-яё]*\s+(пишущ|читающ)/gi` — 0; совпадений `/порт(а|у|е|ом)? (записи|чтения)/g` — не меньше 35. На каждый файл с запретным совпадением — отдельная строка сбоя с файлом и номером строки.
- (г) `docs/wire-contract.md` равен базовому, у которого к строке 256 дописаны пробел и фраза Р4; файл содержит «слово `HttpReplier` своё (решение 2026-10-18)».
- (д) `nest-library/README.md` содержит «`readOffsetPage` с общим пределом» и не содержит «со своим пределом».
- (е) ведомость равна базовой с правками факта 7 (девять значений `disposition` по id, `open: 0`, девять строк таблицы); и отдельно: нет строки `    disposition: open`, нет подстроки `| open |`, есть строки `open: 0`, `total: 11`, `recorded: 2026-10-14T15:28:50.683Z`; для каждого из девяти id значение `disposition` его блока во frontmatter равно ячейке Disposition его строки таблицы и значению факта 7; у CR-01 и WR-06 — `fixed` в обоих местах.
- (ж) границы: `git merge-base --is-ancestor 4cc0b0b HEAD` — код 0; множество `git diff --name-only 4cc0b0b HEAD` содержит все десять путей `files_modified` и, кроме них, только служебные пути квика и оркестратора: `<QUICK>/261018-kas-PLAN.md` (коммит плана до исполнителя), `<QUICK>/261018-kas-SUMMARY.md`, `<QUICK>/261018-kas-VERIFICATION.md`, `.planning/STATE.md` (итоговый коммит оркестратора); любой другой путь — сбой с этим путём (так ловится и правка под `nest-library/src`, `nest-library/test`, `package*.json`, `06-REVIEW.md`, `.claude/skills/symmetry/SKILL.md`); `git status --porcelain --` по десяти путям `files_modified` пуст — всё сверенное закоммичено.

**Факт 9. Коммиты** — три, по одному на задачу описания, сообщения на английском без строк атрибуции (правило человека, `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/.continue-here.md:56`; так во всех коммитах квиков с `261016-ffs`):
1. задача 1, 4 пути (`CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/strict-gsd/SKILL.md`, `.claude/skills/strict-gsd/examples.md`): `docs(quick-261018-kas): skill strict-gsd for the rule «Строго по GSD»; root CLAUDE.md is edited only through /gsd-quick`;
2. задача 2, 4 пути (`docs/architecture.md`, `docs/wire-contract.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md`): `docs(quick-261018-kas): one term for storage ports - write port and read port; reason for HttpReplier; one page limit in README`;
3. задача 3, 2 пути (`06-REVIEW-DISPOSITION.md`, `check-docs.cjs`): `docs(quick-261018-kas): phase 06 review ledger - nine findings decided, open 0; check program`.
SUMMARY, STATE.md и PLAN исполнитель не коммитит (`.claude/gsd-core/workflows/quick.md:508`), ROADMAP.md не трогает (`quick.md:509`).

**Факт 10. Где описание не сошлось с деревом, и как план это решает** (каждый пункт — в SUMMARY отдельной строкой, чтобы человек мог возразить):
- Д1. Слов портов не 23, а 28. Поиск описания `пишущ[а-я]+ порт|читающ[а-я]+ порт` учитывает регистр и порядок слов и находит 23 места; ещё четыре стоят с заглавной (П3 «**Пишущий порт узкий**», П5 «**Читающий порт**», П17 и П24 «Пишущие порты») и одно сказуемым после слова «порта» (П23 «Оба порта читающие»). Описание само приводит пример «Пишущий порт узкий» → «Порт записи узкий», а решение (3) — «оставить одно» слово, поэтому план меняет все 28 и проверяет без учёта регистра и в обоих порядках слов. Порог счёта «не меньше 33» из описания в программе — «не меньше 35»: сейчас таких вхождений 12, а не 10, плюс 23 замены строчными. «Тонкий читающий слой мимо репозитория» (`docs/architecture.md:285`, пересказ Greg Young) — не порт, не меняется.
- Д2. Пример 3 скила. Описание называет квик `261016-lba` «продолжением по слову человека»; записи говорят иное: «Проверка плана (круг 1) подняла объём как предупреждение, не блокер; оркестратор решил план не делить» (`261016-lba-PLAN.md:296`), SUMMARY записывает причину (`261016-lba-SUMMARY.md:83-85`), слова человека там нет. План не выдумывает: записанное отклонение по слову человека в примере 3 — `.continue-here.md:57` (ворота фазы 6, 2026-10-14), а `261016-lba` стоит рядом как «не отклонение, но запись той же формы».
- Д3 (решено оркестратором до проверки плана, 2026-10-18). Имя `strict-gsd` выбрано вместо `gsd-strict` из описания, потому что префикс `gsd-` зарезервирован GSD: `generateSkillsSection` пропускает папки `gsd-*` («Skip GSD's own installed skills», `.claude/gsd-core/bin/lib/profile-output.cjs:446-448`), и при пересборке `.claude/CLAUDE.md` (её делает `/gsd-new-project`, `.claude/gsd-core/workflows/new-project.md:1103`) строка скила из таблицы пропала бы; `legacy-cleanup.cjs:53-58` считает `skills/gsd-*` папками GSD; `install-engine.cjs:786-790` стирает `gsd-*` в папке навыков при глобальной установке. Под именем без зарезервированного префикса скил видят и Claude Code, и генератор таблицы скилов. Остальное в решении (2) — без изменений: путь `.claude/skills/strict-gsd/`, форма скила `symmetry`, ссылка в `CLAUDE.md`, строка таблицы после `symmetry`.
- Д4. Пункт «исполнитель, который сам меняет STATE.md или ROADMAP.md» в разделе нарушений уточнён словами «в worktree»: по `.claude/gsd-core/workflows/execute-plan.md:432-446` и `:489-494` исполнитель фазы вне worktree сам двигает `STATE.md` и `ROADMAP.md`, а в worktree их ведёт оркестратор (у квика — `quick.md:508-509`). Без уточнения правило противоречило бы воркфлоу.
- Д5. Пункт (ж) описания («ровно … файл плана и `check-docs.cjs`») в программе допускает ещё три служебных пути — SUMMARY, VERIFICATION квика и `.planning/STATE.md`, — чтобы программа проходила и в worktree исполнителя, и после итогового коммита оркестратора (`quick.md`, шаг 8); файл плана допускается, но не требуется (он попадает в разницу коммитом до исполнителя). Добавлено требование: все десять путей закоммичены.
- Д6. В worktree исполнителя нет `.claude/gsd-core/` (не в git, факт 1): якоря ссылок на воркфлоу программа там не проверяет и печатает `CHECK NOTE (б)`; проверяющий в главном дереве проверяет их полностью. При планировании все ссылки сверены (факт 4).
- Д7. Строка `README.md:45` — ячейка таблицы, поэтому «было» П10 взято без завершающего `|`.
- Д8 (замечание проверяющего плана, круг 1). Хвост Source у IN-03 в описании — «вопрос записывается через /gsd-capture» — читался бы как сделанное, а квик `/gsd-capture` не запускает; фазы 7 в `.planning/ROADMAP.md` нет (там фазы 1–6 и 999.1, 999.2). Обе цели взяты из записанного плана человека (`.planning/STATE.md:33`: «затем /gsd-phase фаза 7 (транзакция, идемпотентность, «проверил → записал», новые сущности) и /gsd-capture четыре вопроса»), поэтому решение человека — «в фазу 7 вместе с транзакцией и идемпотентностью» и способ «ключ в записи или транзакция» — сохранено дословно, а хвост заменён словами о том, что оба шага впереди и идут по слову человека, со ссылкой на раздел «Отложенные шаги» SUMMARY этого квика. Оба шага квик не выполняет: команды GSD запускает человек.

**Факт 11. Не трогать:** `nest-library/src`, `nest-library/test`, `nest-library/package.json`, `nest-library/package-lock.json`; `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md`; `.planning/STATE.md`, `.planning/ROADMAP.md` (ведёт оркестратор); в `.claude/CLAUDE.md` — всё, кроме одной новой строки; `.claude/skills/symmetry/SKILL.md`; в `.claude/skills/symmetry/examples.md` и `docs/architecture.md` — всё, кроме П-замен; параметр `ctx` и пример `Pipeline.start<CreateLoanContext>()` в §6 (решение (7)). Изменённый `06-VERIFICATION.md` в главном дереве к квику не относится. Программы проверки прежних квиков могут покраснеть — ожидаемо, не чинить.

**Покрытие решений.** (1) WR-05 — задача 1, Р1, (а); (2) IN-04 — задача 1, факты 3–5, Р2, (а), (б); (3) b — задача 2, П1–П28, (в); (4) d — задача 2, Р4, (г); (5) e — задача 2, Р3, (д); (6) ведомость — задача 3, факт 7, (е); (7) не менять — факт 11, (в), (ж). Объём — 10 путей, порог не превышен.
</context>

<!-- planner-discipline-allow: ведётся вручную -->
<!-- planner-discipline-allow: вручную -->
<!-- planner-discipline-allow: со своим пределом -->
<!-- planner-discipline-allow: disposition: open -->
<!-- planner-discipline-allow: | open | -->
<tasks>

<task type="tracer">
  <name>Задача 1 (tracer): правило «Строго по GSD» получает скил strict-gsd — строка 3 и ссылка в CLAUDE.md, SKILL.md, examples.md, строка таблицы скилов</name>
  <files>CLAUDE.md, .claude/skills/strict-gsd/SKILL.md, .claude/skills/strict-gsd/examples.md, .claude/CLAUDE.md</files>
  <read_first>CLAUDE.md, .claude/skills/symmetry/SKILL.md, .claude/skills/symmetry/examples.md (строки 1-15 — форма примеров), .claude/CLAUDE.md (строки 47-54)</read_first>
  <precondition>`git merge-base --is-ancestor 4cc0b0b HEAD` — код 0, и `git diff --quiet 4cc0b0b -- CLAUDE.md .claude/CLAUDE.md .claude/skills docs nest-library .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md` — код 0 (ветка исполнителя стоит на базе, файлы квика не тронуты).</precondition>
  <action>
Решения человека (1) по WR-05 и (2) по IN-04, дословно: меняется только строка 3 корневого `CLAUDE.md` («не генерируется GSD», имелось в виду именно это); у правила «Строго по GSD» появляется короткий скил `.claude/skills/strict-gsd/` (имя папки без зарезервированного префикса `gsd-` — решение оркестратора, факт 10, Д3) по форме скила `symmetry`, а абзац правила кончается ссылкой на него, как абзац «Симметрии». Сквозной путь: шапка `CLAUDE.md` → абзац правила со ссылкой → `SKILL.md` → `examples.md` → строка таблицы «Project Skills» в `.claude/CLAUDE.md`, по которой агент находит скил при старте сессии.

Шаг 1 (красное). Проверить предусловие. Выполнить обе команды блока `verify` на базе — обе должны завершиться кодом 1 (на базе строки 3 и 11 прежние, скила нет). Коды выхода — для SUMMARY.

Шаг 2. `CLAUDE.md` — правки Р1 и Р2 факта 2, больше в файле ничего не менять.

Шаг 3. Создать `.claude/skills/strict-gsd/SKILL.md` и `.claude/skills/strict-gsd/examples.md` — тексты фактов 3 и 4 байт в байт, с переводом строки в конце. Перед записью сверить, что строка абзаца в разделе «Правило» совпадает со строкой 11 базового `CLAUDE.md` (`git show 4cc0b0b:CLAUDE.md`); не совпадает — записать расхождение в SUMMARY и взять строку базы. Имя скила `strict-gsd` — решение оркестратора (факт 10, Д3), пункт о worktree в разделе нарушений — уточнение плана (Д4), пример 3 — по записям, а не по описанию (Д2).

Шаг 4. `.claude/CLAUDE.md` — одна строка факта 5 сразу после строки `| symmetry |`; описание — значение `description` из записанного `SKILL.md` дословно. Остальной файл, в том числе блок «GSD Workflow Enforcement», не трогать (решение (1)).

Шаг 5. Обе команды `verify` — код 0, печатают `RULE LINKED` и `SKILL LISTED`. `git add` ровно четырёх путей из `files` (не папки `.claude`); коммит 1 факта 9.
  </action>
  <verify>
    <automated>node -e 'const fs=require("fs"); const l=fs.readFileSync("CLAUDE.md","utf8").split("\n"); if(!l[2].includes("Файл не генерируется GSD и правится только через `/gsd-quick`:")||l[2].includes("вручную")||!l[10].endsWith("Порядок проверки: `.claude/skills/strict-gsd/SKILL.md`.")) process.exit(1); console.log("RULE LINKED")'</automated>
    <automated>node -e 'const fs=require("fs"); const s=fs.readFileSync(".claude/skills/strict-gsd/SKILL.md","utf8"); const m=s.match(/^---\nname: strict-gsd\ndescription: (.+)\n---\n/); if(!m) process.exit(1); const t=fs.readFileSync(".claude/CLAUDE.md","utf8").split("\n"); const i=t.findIndex(function(x){return x.startsWith("| symmetry |")}); if(i===-1||t[i+1]!=="| strict-gsd | "+m[1]+" | `.claude/skills/strict-gsd/SKILL.md` |"||t.filter(function(x){return x.startsWith("| strict-gsd |")}).length!==1||!fs.existsSync(".claude/skills/strict-gsd/examples.md")) process.exit(1); console.log("SKILL LISTED")'</automated>
  </verify>
  <done>Строка 3 `CLAUDE.md` говорит «Файл не генерируется GSD и правится только через `/gsd-quick`:», остальной её текст прежний; абзац «Строго по GSD» кончается ссылкой на `.claude/skills/strict-gsd/SKILL.md`; `SKILL.md` и `examples.md` записаны текстами фактов 3 и 4; в `.claude/CLAUDE.md` ровно одна строка `| strict-gsd |`, сразу после `| symmetry |`, с описанием из frontmatter, остальной файл прежний; обе команды `verify` до правки — код 1, после — код 0; один коммит с четырьмя путями.</done>
</task>

<task type="auto">
  <name>Задача 2: документы — одно слово для портов (порт записи, порт чтения), причина слова HttpReplier, общий предел страницы в README</name>
  <files>docs/architecture.md, nest-library/README.md, .claude/skills/symmetry/examples.md, docs/wire-contract.md</files>
  <read_first>docs/architecture.md (строки 100-160), nest-library/README.md (строки 40-56 и 305-315), .claude/skills/symmetry/examples.md, docs/wire-contract.md (строки 250-258)</read_first>
  <action>
Решения человека (3) b, (4) d, (5) e, дословно: в документах одна вещь — одно слово, «порт записи» и «порт чтения» (решение 2026-10-16, совпадает с ролями видов файлов); слово `HttpReplier` остаётся, причина — одной фразой в `docs/wire-contract.md`; предел среза страницы в README — общий, один на всё приложение.

Шаг 1 (красное). Выполнить команду блока `verify` на дереве после задачи 1 — должна завершиться кодом 1. Число запретных совпадений по четырём файлам (сейчас 28) и число вхождений «порт… записи/чтения» (сейчас 12) — для SUMMARY, одной командой `node -e` с теми же регулярными выражениями.

Шаг 2. Замены П1–П28 факта 6 — каждая «было» байт в байт на своей строке, в порядке списка; падеж и порядок слов уже заданы в «стало», ничего не перефразировать. Строку `docs/architecture.md:285` (факт 6, «Не менять») не трогать. Если какая-то «было» не нашлась ровно один раз на своей строке — остановиться и записать в SUMMARY, что именно, не подбирать текст самому.

Шаг 3. Р3 факта 6 в `nest-library/README.md:54` и Р4 в `docs/wire-contract.md:256` (дописка в конец строки). Больше в этих четырёх файлах ничего не менять (решение (7): `ctx` и пример `Pipeline.start<CreateLoanContext>()` в §6 прежние).

Шаг 4. Команда `verify` — код 0, печатает `ONE TERM 35`. В SUMMARY — таблица всех 28 замен «было → стало» с файлом и строкой (из факта 6), пять замен сверх 23 из описания отмечены (факт 10, Д1). `git add` ровно четырёх путей из `files`; коммит 2 факта 9.
  </action>
  <verify>
    <automated>node -e 'const fs=require("fs"); const fl=["docs/architecture.md","docs/wire-contract.md","nest-library/README.md",".claude/skills/symmetry/examples.md"]; let bad=0; let pos=0; for (const f of fl) { const t=fs.readFileSync(f,"utf8"); bad+=(t.match(/(пишущ|читающ)[а-яё]*\s+порт|порт[а-яё]*\s+(пишущ|читающ)/gi)||[]).length; pos+=(t.match(/порт(а|у|е|ом)? (записи|чтения)/g)||[]).length; } const r=fs.readFileSync("nest-library/README.md","utf8"); const w=fs.readFileSync("docs/wire-contract.md","utf8"); if(bad!==0||Math.min(pos,35)!==35||!r.includes("`readOffsetPage` с общим пределом")||r.includes("со своим пределом")||!w.includes("слово `HttpReplier` своё (решение 2026-10-18)")) process.exit(1); console.log("ONE TERM "+pos)'</automated>
  </verify>
  <done>В `docs/architecture.md`, `nest-library/README.md`, `.claude/skills/symmetry/examples.md` внесены ровно П1–П28: нет ни одного «пишущий/читающий порт» ни в каком падеже, числе и регистре и ни одного «порта читающие»; вхождений «порт(а|у|е|ом) записи/чтения» — 35; README:54 говорит «`readOffsetPage` с общим пределом»; в `docs/wire-contract.md:256` дописана фраза Р4 с «слово `HttpReplier` своё (решение 2026-10-18)»; команда `verify` до правки — код 1, после — `ONE TERM 35`; один коммит с четырьмя путями.</done>
</task>

<task type="auto">
  <name>Задача 3: ведомость обзора фазы 06 — решения по девяти находкам, open 0; программа сверки check-docs.cjs</name>
  <files>.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md, .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs</files>
  <read_first>.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW-DISPOSITION.md, .planning/quick/261018-j8t-kod-etalona-po-resheniyam-cheloveka-2026/check-code.cjs (строки 1-60 — форма программы сверки: ROOT, git show, строки сбоев)</read_first>
  <action>
Решение человека (6): все девять открытых находок обзора фазы 06 получают решение — одновременно во frontmatter и в таблице, тексты Source дословно из описания (факт 7); `deferred` у IN-03 ставится вручную с причиной в Source, как велит пояснение под таблицей.

Шаг 1 (программа сверки, красное). Написать `check-docs.cjs` по факту 8 — все пункты (а)–(ж), без аргументов. Запустить `node .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs` на дереве после задач 1 и 2: должен быть код 1 и строки `CHECK FAULT` ровно по пунктам (е) (ведомость не равна ожидаемой, девять открытых находок) и (ж) (ведомость и `check-docs.cjs` не в разнице коммитов, `check-docs.cjs` не закоммичен); пункты (а)–(д) проходят; в worktree ожидаема строка `CHECK NOTE (б)` (факт 10, Д6). Строки сбоев дословно — для SUMMARY. Если краснеет другой пункт — сверить программу с фактами 2–8: ошибка программы правится в программе; файл правится, только если он расходится с фактами, и это записывается в SUMMARY.

Шаг 2. Ведомость — правки факта 7: девять значений `disposition` по id и `open: 0` во frontmatter, девять строк таблицы целиком. Остальное — `id`, `severity`, `title`, CR-01, WR-06, `total`, `recorded`, заголовок таблицы и три абзаца пояснений — байт в байт прежнее.

Шаг 3. Если в checkout нет `nest-library/node_modules` — `npm --prefix nest-library ci`. Сборка и прогон (блок `verify`): `IMPORTS PASSED 90 files`, `SMOKE PASSED 85/85` (код не менялся, прогон тот же). `git add` ровно двух путей из `files`; коммит 3 факта 9. После коммита программа сверки печатает `CHECK PASSED`, код 0.

Шаг 4. SUMMARY `.planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/261018-kas-SUMMARY.md` со `status: complete` во frontmatter (не коммитить, `quick.md:508`): по каждой задаче — файлы и хэш коммита; дословный вывод `npm --prefix nest-library run build`, `npm --prefix nest-library run smoke` (первая и последняя строки и код выхода) и `check-docs.cjs` целиком; три красных доказательства (коды выхода задачи 1, счёт 28 и 12 задачи 2, строки сбоев шага 1 этой задачи); таблица всех 28 замен слов портов «было → стало» с файлом и строкой; расхождения описания с деревом Д1–Д8 факта 10 — по строке на каждое, отдельно выделив Д1 (28 мест вместо 23), Д2 (пример 3 по записям), Д3 (имя скила `strict-gsd` выбрано вместо прежнего имени описания, потому что префикс `gsd-` зарезервирован GSD — дословная фраза для SUMMARY в факте 10), Д4 (нарушение «в worktree») и Д8 (хвост Source у IN-03), чтобы человек мог возразить; раздел `## Отложенные шаги` — два пункта, которые квик не выполняет и которые идут по слову человека: «`/gsd-phase` — добавить фазу 7 (транзакция, идемпотентность, «проверил → записал», новые сущности); IN-03 отложена туда» и «`/gsd-capture` — записать вопрос IN-03: уникальность при «проверил → записал» — ключ в записи или транзакция» (источник обоих — `.planning/STATE.md:33` на базе `4cc0b0b`), на этот раздел ссылается Source IN-03 в ведомости; если что-то из описания не сошлось с текстом при исполнении — записать, что именно, и остановиться, не придумывать.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs</automated>
  </verify>
  <done>Во frontmatter ведомости: WR-01 `skipped`, WR-02–WR-05 `fixed`, IN-01, IN-02, IN-04 `fixed`, IN-03 `deferred`, `open: 0`, `total: 11` и `recorded` прежние; в таблице те же значения и Source факта 7; CR-01 и WR-06 прежние; нет `open` ни во frontmatter, ни в таблице; сборка — код 0, прогон `IMPORTS PASSED 90 files` и `SMOKE PASSED 85/85`; `check-docs.cjs` — `CHECK PASSED`, а до правки ведомости давал сбои ровно по (е) и (ж); коммит с двумя путями, включая `check-docs.cjs`; SUMMARY написан по шагу 4, в нём раздел `## Отложенные шаги` с `/gsd-phase` и `/gsd-capture`, на который ссылается Source IN-03.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| решение человека → ведомость обзора | отметка `disposition` решает, считается ли находка закрытой; по ней ворота фазы 06 пускают дальше |
| `CLAUDE.md` ↔ `SKILL.md` | одно правило в двух местах; агенты читают оба при старте сессии и при планировании |
| `.claude/skills/` → инструменты GSD | GSD считает папки `gsd-*` в навыках своими; скил проекта назван без этого префикса |
| реестр npm → `nest-library/node_modules` | `npm ci` в свежем worktree только для сборки и прогона, пакеты ровно по `package-lock.json` |

## STRIDE Threat Register

ASVS уровень 1, блокирующий порог — high. Нумерация своя у квика, `T-kas-SC` зарезервирован. Кода, маршрутов, входов с провода, пакетов и хранимых данных квик не добавляет.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-kas-01 | Repudiation | `06-REVIEW-DISPOSITION.md` (неверная или неподтверждённая отметка закрывает фазу с нерешённой находкой или прячет решение человека) | medium | mitigate | Отметки и Source — из описания дословно, хэши сверены как предки HEAD (факт 7); пункт (е) сравнивает файл целиком с базой плюс правки, сверяет id frontmatter с таблицей и требует `open: 0` при прежних CR-01, WR-06, `total`, `recorded` |
| T-kas-02 | Tampering | правило «Строго по GSD» в `CLAUDE.md` и в `SKILL.md` (две копии разойдутся, агенты получат два разных правила) | low | mitigate | Пункт (б) требует строку раздела «Правило», равную строке 11 базового `CLAUDE.md`; скил сам говорит «меняются оба места одним решением»; пункт (а) сравнивает `CLAUDE.md` целиком с базой плюс Р1, Р2 |
| T-kas-03 | Tampering | документы (замена слова меняет смысл фразы или задевает соседний текст) | low | mitigate | Каждая «было» уникальна и стоит на своей строке, «стало» задано целиком (факт 6); пункты (в), (г) сравнивают три документа и `wire-contract.md` целиком с базой плюс замены |
| T-kas-04 | Repudiation | ссылки файл:строка в `examples.md` и `SKILL.md` (агент пойдёт по шагу, которого там нет) | low | mitigate | Все ссылки сверены при планировании (факт 4); пункт (б) проверяет якоря строк в `.planning/` всегда, а в `.claude/gsd-core/workflows/` — везде, где папка есть (главное дерево проверяющего) |
| T-kas-05 | Spoofing | скил проекта под префиксом `gsd-` (GSD принял бы его за свой: пересборка `.claude/CLAUDE.md` пропустила бы его, `profile-output.cjs:446-448`; `legacy-cleanup.cjs:53-58` и `install-engine.cjs:786-790` считают `skills/gsd-*` своими) | low | mitigate | Скил назван `strict-gsd` — без зарезервированного префикса (факт 10, Д3, решение оркестратора); пункт (ж) не пускает в разницу никакой другой путь под `.claude/skills/`, пункт (б) требует `name: strict-gsd` и ровно одну строку `| strict-gsd |` в таблице |
| T-kas-SC | Tampering | `npm --prefix nest-library ci` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; пункт (ж) не пускает `package*.json` в разницу |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm --prefix nest-library ci`, если нет `nest-library/node_modules`), каждая команда отдельно:
1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — первая строка `IMPORTS PASSED 90 files`, последняя `SMOKE PASSED 85/85`.
3. `node .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/check-docs.cjs` — `CHECK PASSED`, код 0. Это пункты (а)–(ж) описания с уточнениями факта 10 (28 мест и порог 35 — Д1; служебные пути и требование «всё закоммичено» — Д5; якоря воркфлоу только там, где есть `.claude/gsd-core` — Д6). В главном дереве после слияния строки `CHECK NOTE (б)` быть не должно.
4. Три коммита области `quick-261018-kas` в порядке факта 9: 4, 4 и 2 пути; строк атрибуции в сообщениях нет.
5. `nest-library/src`, `nest-library/test`, `package*.json`, `06-REVIEW.md`, `.claude/skills/symmetry/SKILL.md`, `STATE.md`, `ROADMAP.md` против `4cc0b0b` не изменены коммитами исполнителя (пункт (ж)).
6. Каждое утверждение Source ведомости опирается на файл или на названный будущий шаг: `grep -c '^## Отложенные шаги' .planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/261018-kas-SUMMARY.md` — 1, и в этом разделе есть `/gsd-phase` и `/gsd-capture` (на него ссылается Source IN-03, факт 7, Д8); хэши Source — предки HEAD (факт 7).
</verification>

<success_criteria>
- Шапка корневого `CLAUDE.md` не спорит с правилом под ней: файл «не генерируется GSD и правится только через `/gsd-quick`» (решение (1) по WR-05).
- У правила «Строго по GSD» есть скил `strict-gsd` той же формы, что `symmetry`, со ссылкой из абзаца правила и строкой в таблице скилов; три примера из истории проекта со сверенными ссылками файл:строка (решение (2) по IN-04).
- Порты в документах названы одним словом — «порт записи» и «порт чтения», 28 замен, остальной текст прежний (решение b).
- `docs/wire-contract.md` записывает причину слова `HttpReplier` (решение d); README говорит об общем пределе страницы (решение e).
- Ведомость обзора фазы 06: девять решений, `open: 0`, frontmatter и таблица совпадают (решение (6)); `ctx` и пример `Pipeline.start<CreateLoanContext>()` прежние (решение (7)).
- Сборка — код 0, прогон `IMPORTS PASSED 90 files` и `SMOKE PASSED 85/85`, `check-docs.cjs` — `CHECK PASSED`; три коммита; в SUMMARY три красных доказательства, таблица 28 замен, расхождения Д1–Д8 и раздел «Отложенные шаги» (`/gsd-phase` фаза 7, `/gsd-capture` вопрос IN-03 — оба по слову человека).
</success_criteria>

<output>
Create `.planning/quick/261018-kas-dokumenty-pravila-i-vedomost-obzora-po-r/261018-kas-SUMMARY.md` when done
</output>
