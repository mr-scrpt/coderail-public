---
phase: 261014-jfm
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261014-jfm]
files_modified:
  - CLAUDE.md
  - .claude/skills/symmetry/SKILL.md
  - .claude/skills/symmetry/examples.md
  - .claude/CLAUDE.md
  - .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs
  - .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-skills-table.cjs

estimate:
  tokens: 40000
  raw_tokens: 40000
  tasks: 2
  confidence: low

must_haves:
  truths:
    - "Любая сессия Claude Code и любой агент GSD в этом репозитории видят правило «Симметрия решений» в корневом `CLAUDE.md`: файл ручной (маркеров `<!-- GSD:` в нём нет), не длиннее 40 строк, вступление и каждое правило — по одному абзацу, первое правило — «Симметрия решений», его абзац — дословно четыре фразы владельца из `<symmetry_quick_draft>` плюс указатель «Порядок проверки: `.claude/skills/symmetry/SKILL.md`.»; `check-symmetry.cjs` печатает `SYMMETRY OK`"
    - "Скил `.claude/skills/symmetry/SKILL.md` читается и Claude Code, и агентами GSD: frontmatter открывается `---` на первой строке и состоит ровно из двух однострочных ключей `name: symmetry` и `description` длиной 1–1500 знаков, который разбирается как простое значение YAML (нет `: `, ` #`, начального служебного знака); файл не длиннее 100 строк; абзац правила в нём слово в слово тот же, что в корневом `CLAUDE.md`; есть порядок перед новым решением, порядок при обзоре кода, что считать нарушением, что нет, и ссылка `[examples.md](examples.md)`"
    - "`examples.md` держит три примера, и каждое утверждение в нём верно на живом дереве: (1) `LoanBookPortQuery.exists(bookId: string): Promise<boolean>` и шаг `ensureBookExists` — записанная форма проверки наличия, шаг `ensureBookFree` с `LoanPortMutation.findActiveByBookId`, который берёт сущность и отбрасывает её, — форма нарушения (не исправляется в этом квике); (2) 14 пар файлов записи `book`/`loan` одного вида, все файлы существуют; (3) у `loan` нет видов `criteria`, `query`, `view`, `constant-sort-keys`, `constant-sort-columns` и маршрута чтения, и это не нарушение; всё это сверяет `check-symmetry.cjs`"
    - "Раздел «Project Skills» в `.claude/CLAUDE.md` — таблица `| Skill | Description | Path |` в точности такая, какую пишет `generateSkillsSection` (`.claude/gsd-core/bin/lib/profile-output.cjs:467-472`) по frontmatter скила, со строкой `symmetry` и путём `` `.claude/skills/symmetry/SKILL.md` ``; весь остальной файл байт в байт как в `48c9bea`; `check-skills-table.cjs` печатает `SKILLS TABLE OK`"
    - "В git вне `.planning/` с `48c9bea` изменились ровно четыре пути: `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`, `.claude/skills/symmetry/examples.md`; под `.claude/` отслеживаются ровно три файла, служебные файлы GSD остаются вне git; `.planning/config.json` (с `agent_skills: {}`), `nest-library/` и `docs/` не изменены — `check-skills-table.cjs`"
    - "Код не тронут и по-прежнему зелёный: `npm --prefix nest-library run smoke` печатает `IMPORTS PASSED 70 files` и последней строкой `SMOKE PASSED 39/39`"
  artifacts:
    - path: "CLAUDE.md"
      provides: "ручной корневой файл сквозных правил; первое правило «Симметрия решений» с указателем на скил"
      contains: "## Симметрия решений"
    - path: ".claude/skills/symmetry/SKILL.md"
      provides: "скил symmetry: правило, порядок перед новым решением и при обзоре, нарушения и не-нарушения, ссылка на примеры"
      contains: "name: symmetry"
    - path: ".claude/skills/symmetry/examples.md"
      provides: "три примера из nest-library, сверенные с кодом на 48c9bea"
      contains: "## 1. Проверка наличия"
    - path: ".claude/CLAUDE.md"
      provides: "таблица Project Skills в формате generateSkillsSection со строкой symmetry"
      contains: "| Skill | Description | Path |"
    - path: ".planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs"
      provides: "проверка текстов правила, скила и примеров и сверка примеров с живым деревом"
      contains: "SYMMETRY OK"
    - path: ".planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-skills-table.cjs"
      provides: "проверка таблицы Project Skills против 48c9bea и формата генератора, точной области коммитов и неизменности config.json, nest-library, docs"
      contains: "SKILLS TABLE OK"
  key_links:
    - from: "CLAUDE.md, раздел «Симметрия решений»"
      to: ".claude/skills/symmetry/SKILL.md"
      via: "последняя фраза абзаца правила"
      pattern: "Порядок проверки: `\\.claude/skills/symmetry/SKILL\\.md`\\."
    - from: ".claude/skills/symmetry/SKILL.md"
      to: ".claude/skills/symmetry/examples.md"
      via: "ссылка Markdown в разделе «Примеры»"
      pattern: "\\[examples\\.md\\]\\(examples\\.md\\)"
    - from: ".claude/CLAUDE.md, раздел между <!-- GSD:skills-start source:skills/ --> и <!-- GSD:skills-end -->"
      to: ".claude/skills/symmetry/SKILL.md frontmatter description"
      via: "строка таблицы `| symmetry | <description> | \\`.claude/skills/symmetry/SKILL.md\\` |`, которую generateSkillsSection строит так же"
      pattern: "\\| symmetry \\| Симметрия решений"
    - from: ".claude/skills/symmetry/examples.md, пример 1"
      to: "nest-library/src/modules/loan/application/loan-book.port-query.ts и create-loan.mutation.ts"
      via: "имена `exists(bookId: string): Promise<boolean>`, `ensureBookExists`, `ensureBookFree`, `findActiveByBookId`, сверяемые check-symmetry.cjs с кодом"
      pattern: "ensureBookFree"
---

<objective>
Выполнить решение владельца 2026-10-14 (`.planning/phases/06-privesti-etalon-k-kontraktu-provoda/.continue-here.md`, блоки `<current_state>` и `<symmetry_quick_draft>`): правило «Симметрия решений» становится сквозным правилом проекта, которое видит каждая сессия и каждый агент.

1. (п. 1 задачи) Новый корневой `CLAUDE.md`, ведётся вручную, не длиннее 40 строк, только сквозные правила по абзацу на правило; первое и пока единственное — «Симметрия решений». Текст — черновик владельца (Приложение A). Абзац правила — дословно, вместе с указателем на скил; во вступлении к фразе «Файл ведётся вручную» добавлено одно уточнение формата файла (одно правило — один раздел из одного абзаца, подробности в скиле), чтобы формат держал сам файл.
2. (п. 2) Скил `.claude/skills/symmetry/SKILL.md` не длиннее 100 строк, frontmatter `name` и `description` (до 1500 знаков), и рядом `examples.md` с тремя примерами из `nest-library` (Приложения B и C). Заготовка владельца заполнена; выбор планировщика, записанный здесь: добавлен короткий раздел «Порядок при обзоре кода» (описание скила обещает применение «и при обзоре кода», а следующий шаг владельца — проверка симметрии эталона по этому скилу), и третий пример «что не нарушение», чтобы правило не толкало к карго-культу.
3. (п. 3) В `.claude/CLAUDE.md` раздел «Project Skills» — таблица `| Skill | Description | Path |` в формате `generateSkillsSection` (`.claude/gsd-core/bin/lib/profile-output.cjs:467-472`); остальной файл байт в байт.
4. (п. 4) `.planning/config.json` не трогать: `agent_skills` не нужен, агенты GSD сами читают каждый `SKILL.md` из `.claude/skills/` (`.claude/gsd-core/references/project-skills-discovery.md`), запись в `agent_skills` дала бы двойную загрузку.
5. (п. 5) В git — только `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`, `.claude/skills/symmetry/examples.md` и правка `.claude/CLAUDE.md`; остальное в `.claude/` остаётся вне git.

Вне задачи (НЕ делать): исправлять `ensureBookFree`, порт выдач, `takeById` или §4 `docs/architecture.md` — это предмет проверки симметрии эталона и квика 6, решает владелец; добавлять в `CLAUDE.md` другие правила; запускать `generate-claude-md`, `/gsd-profile-user` или любую перегенерацию `.claude/CLAUDE.md` (она переписала бы все шесть управляемых разделов); трогать `nest-library/`, `docs/`, `.planning/config.json`.

Purpose: правила проекта до сих пор жили только в `docs/architecture.md` и в памяти сессий; асимметрии (две формы проверки наличия в одном сценарии, два противоречащих абзаца §4) проходили обзоры. Правило в корневом `CLAUDE.md` грузится в каждую сессию, а скил даёт порядок проверки и примеры тем, кто пишет и проверяет код.
Output: корневой `CLAUDE.md`, скил `symmetry` с примерами, строка скила в таблице `.claude/CLAUDE.md`, две проверочные программы в каталоге задачи.
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.claude/CLAUDE.md
@docs/architecture.md
@nest-library/src/modules/loan/application/create-loan.mutation.ts

Факты сняты при планировании (2026-10-14, HEAD `48c9bea`, живое наблюдение):

1. **Дерево.** Корневого `CLAUDE.md` нет, каталога `.claude/skills/` нет. `git ls-files .claude` — только `.claude/CLAUDE.md` (74 строки; раздел навыков — строки 47–52: строка 47 `<!-- GSD:skills-start source:skills/ -->`, 48 пустая, 49 `## Project Skills`, 50 пустая, 51 фраза-заглушка `No project skills found. Add skills to any of: …`, 52 `<!-- GSD:skills-end -->`). В основной копии в `.claude/` лежат неотслеживаемые служебные файлы GSD (`agents/`, `commands/`, `gsd-core/`, `hooks/`, `scripts/`, `settings.local.json`, `.gsd-profile`, `gsd-file-manifest.json`, `gsd-install-state.json`); в worktree исполнителя их нет вовсе. Ни один из новых путей не попадает под `.gitignore` (`git check-ignore` молчит).
2. **Генератор GSD.** `generateSkillsSection` (`profile-output.cjs:429-475`) обходит `.claude/skills/*/SKILL.md` (каталоги `gsd-*` пропускает), берёт из frontmatter однострочные `name` и `description`, экранирует `\` и `|`, и пишет `| Skill | Description | Path |`, `|-------|-------------|------|` и по строке `| <name> | <description> | \`.claude/skills/<dir>/SKILL.md\` |`. Тело раздела — `## Project Skills`, пустая строка, таблица; `detectManualEdit` сравнивает тела после `trim()`, поэтому пустая строка после маркера начала (как в нынешнем файле) не мешает. Проба планировщика: настоящий `generateSkillsSection` из `.claude/gsd-core`, запущенный на копии репозитория со `SKILL.md` из Приложения B, выдал ровно три строки Приложения F, `hasFallback: false`. Корневой `CLAUDE.md` без маркеров `<!-- GSD:` генератор не трогает никогда (`profile-output.cjs`, комментарий #1098).
3. **Claude Code** (code.claude.com/docs/en/skills): frontmatter читается, только если `---` стоит первой строкой; если YAML между маркерами не разбирается, скил грузится без полей; `description` вместе с `when_to_use` урезается в списке скилов до 1536 знаков; `SKILL.md` советуют держать короче 500 строк, подробности — в соседних файлах со ссылкой из `SKILL.md`. Лимиты владельца строже: 100 строк и 1500 знаков. Claude Code грузит оба файла — `./CLAUDE.md` и `./.claude/CLAUDE.md`.
4. **config.** `.planning/config.json` строка 85: `"agent_skills": {}` — остаётся как есть.
5. **Код для примеров** (`nest-library/src/modules/loan/`): `application/loan-book.port-query.ts:2` — `exists(bookId: string): Promise<boolean>;`; `infrastructure/persistence/memory-loan-book.repository-query.ts:16-17` — `exists` отвечает `return this.table.has(bookId);`; `application/create-loan.mutation.ts` — шаги `ensureBookExists` (строки 38–48, `await this.books.exists(ctx.command.bookId)`) и `ensureBookFree` (строки 50–60, `const activeLoan = await this.loans.findActiveByBookId(ctx.command.bookId); return activeLoan ? err(…) : ok(ctx);` — сущность используется только как «есть или нет»); `application/loan.port-mutation.ts:5` — `findActiveByBookId(bookId: string): Promise<Loan | undefined>;`; `infrastructure/persistence/memory-loan.repository-mutation.ts:24-27` — собирает сущность через `memoryLoanMapperPersistence.toLoan(record)`; `infrastructure/http/loan.controller.ts` — только `@Post()`. `docs/architecture.md` §4: строка 89 — абзац о «намеренно поименованном искателе» на пишущем порте с примером «найти активную выдачу по книге» и причиной «решение по бизнес-правилу принимается на сущности»; строка 93 — абзац «Третья форма метода читающего порта». У `book` есть виды `criteria`, `query`, `view`, `constant-sort-keys`, `constant-sort-columns`, у `loan` — нет.
6. **Прогон.** В основной копии `npm --prefix nest-library run smoke` печатает `IMPORTS PASSED 70 files` и последней строкой `SMOKE PASSED 39/39`. `smoke` запускает собранный `dist/`, поэтому `build` всегда раньше; в worktree нет ни `node_modules`, ни `dist/`.
7. **Проба планировщика.** На свежем клоне `48c9bea` файлы Приложений A–C и программы Приложений D–E дали `SYMMETRY OK`; `check-skills-table.cjs` до коммитов — красный (четыре причины: нет коммитов, не отслеживаются, незакоммиченная правка), после двух коммитов задач — `SKILLS TABLE OK`, в том числе при неотслеживаемом `.claude/agents/` и изменённом `.planning/STATE.md`. Обе программы краснеют на порче: изменённая фраза правила, `: ` в `description`, лишний ключ `when_to_use`, 42 строки в `CLAUDE.md`, второй абзац у правила, переименованный раздел, строка таблицы примеров с разными видами, команда оболочки в тексте, лишний пробел в чужом разделе `.claude/CLAUDE.md`, правленая строка таблицы навыков, закоммиченный `.claude/agents/a.md`, `agent_skills` в config.
8. **Песочница worktree.** Составные команды с `git`, heredoc и `bash file` отклоняются: каждая команда — одна; файлы писать инструментом записи; проверки — `node <файл>`. `gsd-tools` в worktree нет и не нужен.
</context>

<tasks>

<task type="tracer">
  <name>Задача 1: сквозной путь правила — корневой `CLAUDE.md` ведёт к скилу `symmetry`, скил к примерам, примеры сверены с живым кодом</name>
  <files>CLAUDE.md, .claude/skills/symmetry/SKILL.md, .claude/skills/symmetry/examples.md, .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs</files>
  <read_first>
    - этот план: Приложения A, B, C, D (тексты файлов дословно)
    - docs/architecture.md (§4, строки 83–104; §6, строки 123–135)
    - nest-library/src/modules/loan/application/create-loan.mutation.ts
  </read_first>
  <action>
Каждый файл этой задачи — дословно содержимое своего приложения: все строки между открывающим и закрывающим ограждением из четырёх обратных кавычек, без самих ограждений, с одним переводом строки в конце файла. Ничего не дописывать, не переводить, не «улучшать»: тексты A–C — слова владельца и сверенные с кодом примеры, программа D проверена планировщиком (факт 7).

Шаг 1. Создать `.planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs` = Приложение D. Запустить `node .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs` до создания остальных файлов: ожидается код 1 и строки `SYMMETRY FAULT missing file CLAUDE.md` и такие же про `SKILL.md` и `examples.md` — первые три строки вывода записать в SUMMARY как красное доказательство.

Шаг 2. Создать корневой `CLAUDE.md` = Приложение A (п. 1 задачи). Абзац «Симметрия решений» — дословно из черновика владельца, включая последнюю фразу-указатель на скил.

Шаг 3. Создать `.claude/skills/symmetry/SKILL.md` = Приложение B (п. 2). Frontmatter — с первой строки, ровно два ключа `name` и `description`, каждый в одну строку, без кавычек; других ключей (`when_to_use`, `allowed-tools` и прочих) не добавлять.

Шаг 4. Создать `.claude/skills/symmetry/examples.md` = Приложение C (п. 2). Пример 1 описывает `ensureBookFree` как форму нарушения и НЕ исправляет её: код `nest-library/` и `docs/architecture.md` в этой задаче не меняются.

Шаг 5. Запустить проверку из `<verify>`: `SYMMETRY OK`, код 0. Если упала строка с префиксом `live tree:` — дерево разошлось с `48c9bea`; остановиться и сообщить, не правя ни код, ни проверку, ни примеры.

Шаг 6. Коммит ровно трёх путей: команда добавления в индекс с явными путями `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`, `.claude/skills/symmetry/examples.md` (никогда не `.claude` целиком, не `-A`, не `.`), затем коммит с темой `docs(quick-261014-jfm): root CLAUDE.md with the symmetry rule and the symmetry skill` и последним абзацем из двух строк `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>` и `Claude-Session: https://claude.ai/code/session_019Wheeh8BGDHqNJprFzEbB1`. Проверочную программу и SUMMARY не коммитить: каталог задачи коммитит оркестратор вместе с итогом квика.
  </action>
  <verify>
    <automated>node .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs</automated>
  </verify>
  <done>
    - `check-symmetry.cjs` печатает `SYMMETRY OK`: корневой `CLAUDE.md` не длиннее 40 строк, ручной, по абзацу на правило, первое — «Симметрия решений» с дословным текстом владельца и указателем на скил; `SKILL.md` не длиннее 100 строк, frontmatter `name: symmetry` и однострочный `description` 1–1500 знаков, безопасный для YAML; абзац правила совпадает слово в слово; ссылка на `examples.md`; в `examples.md` три примера, 14 пар файлов одного вида, все пути существуют, утверждения о коде верны; ни в одном из трёх файлов нет блоков кода и команд оболочки.
    - Красное доказательство шага 1 записано в SUMMARY.
    - Коммит задачи содержит ровно `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`, `.claude/skills/symmetry/examples.md`.
  </done>
</task>

<task type="auto">
  <name>Задача 2: таблица «Project Skills» в `.claude/CLAUDE.md` называет скил `symmetry` в формате генератора; в git ровно четыре пути; прогон по-прежнему 39/39</name>
  <files>.claude/CLAUDE.md, .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-skills-table.cjs</files>
  <precondition>`nest-library/node_modules` существует, или `npm ci --prefix nest-library` из корня checkout завершается с кодом 0; коммит `48c9bea` — предок HEAD</precondition>
  <read_first>
    - этот план: Приложения E и F
    - .claude/CLAUDE.md (строки 45–54)
  </read_first>
  <action>
Шаг 0 (зависимости). Если каталога `nest-library/node_modules` нет (свежий worktree), выполнить `npm ci --prefix nest-library`; если есть — пропустить. Пакетов не добавлять, `package.json` и `package-lock.json` не меняются.

Шаг 1. Создать `.planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-skills-table.cjs` = Приложение E дословно (те же правила копирования, что в задаче 1).

Шаг 2 (п. 3 задачи). В `.claude/CLAUDE.md` заменить строку 51 — фразу-заглушку, которая начинается с `No project skills found.` и кончается `with a \`SKILL.md\` index file.` — ровно тремя строками Приложения F (заголовок таблицы, разделитель, строка `symmetry`). Замена точечная, инструментом правки по всей строке-заглушке: маркеры раздела, заголовок `## Project Skills`, пустые строки вокруг и все остальные 73 строки файла остаются байт в байт; пробелов в конце строк нет. Описание в строке таблицы — значение `description` из `SKILL.md` без изменений (в нём нет `|` и `\`, экранировать нечего). Генератор GSD не запускать.

Шаг 3. Запустить `check-symmetry.cjs` — по-прежнему `SYMMETRY OK`.

Шаг 4. Коммит ровно одного пути `.claude/CLAUDE.md` (явный путь, не `.claude` целиком): тема `docs(quick-261014-jfm): .claude/CLAUDE.md lists the symmetry skill in Project Skills`, последний абзац — те же две строки `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>` и `Claude-Session: https://claude.ai/code/session_019Wheeh8BGDHqNJprFzEbB1`.

Шаг 5. Прогнать проверки из `<verify>` по порядку. `check-skills-table.cjs` сверяет состояние после коммита: до него он законно красный (незакоммиченная правка, неотслеживаемые файлы). При `SKILLS TABLE FAULT` про область коммитов — найти лишний или недостающий путь и поправить индекс и коммиты, а не программу.

Шаг 6. В SUMMARY записать: выбор планировщика (раздел «Порядок при обзоре кода» в `SKILL.md`, третий пример «что не нарушение», уточнение формата во вступлении `CLAUDE.md`); что `agent_skills` в `.planning/config.json` намеренно не заполнен (двойная загрузка); что пример 1 описывает открытую асимметрию `ensureBookFree` и два абзаца §4, решение — за владельцем при проверке симметрии эталона; вывод `smoke` (строки `IMPORTS PASSED 70 files` и `SMOKE PASSED 39/39`).
  </action>
  <verify>
    <automated>node .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-skills-table.cjs</automated>
    <automated>node .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs</automated>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
  </verify>
  <done>
    - `check-skills-table.cjs` печатает `SKILLS TABLE OK`: `.claude/CLAUDE.md` равен версии `48c9bea`, в которой одна строка-заглушка заменена тремя строками таблицы, построенными из frontmatter `SKILL.md` по правилам `generateSkillsSection`; тело раздела совпадает с тем, что записал бы генератор (после `trim()`, как в `detectManualEdit`); вне `.planning/` с `48c9bea` изменились ровно `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`, `.claude/skills/symmetry/examples.md`; `git ls-files .claude` — ровно три файла; незакоммиченных правок вне `.planning/` нет; `.planning/config.json`, `nest-library/`, `docs/` как в `48c9bea`.
    - `check-symmetry.cjs` — `SYMMETRY OK`; `build` — код 0; `smoke` — строка `IMPORTS PASSED 70 files` и последняя `SMOKE PASSED 39/39`.
    - Два коммита задачи с областью `quick-261014-jfm`, каждый с двумя строками подписи в последнем абзаце.
  </done>
</task>

</tasks>

<appendices>

Правила копирования: файл = строки между ограждениями из четырёх обратных кавычек, без ограждений, плюс один перевод строки в конце. Обратные кавычки, кавычки-ёлочки, длинные тире и `§` внутри — часть текста.

### Приложение A — `CLAUDE.md` (корень репозитория, 7 строк)

````text
# coderail: сквозные правила

Замысел и ограничения проекта — в `.claude/CLAUDE.md` (ведёт GSD) и в `docs/`. Здесь только то, что действует всегда, для любого файла и любого решения. Файл ведётся вручную: одно правило — один раздел из одного абзаца, порядок проверки и примеры правила живут в его скиле в `.claude/skills/`.

## Симметрия решений

Один и тот же вопрос (есть ли запись, дать одну, дать список, записать, отказать) во всех модулях решается одной формой и теми же видами файлов. Перед новым решением найди, как тот же вопрос уже решён в соседнем модуле и в `docs/architecture.md`: повтори форму или измени её везде одним записанным решением. Похожее, но не одинаковое, считается нарушением. Расхождение допустимо только с записанной причиной. Порядок проверки: `.claude/skills/symmetry/SKILL.md`.
````

### Приложение B — `.claude/skills/symmetry/SKILL.md` (41 строка, `description` — 377 знаков)

````text
---
name: symmetry
description: Симметрия решений в коде эталона и будущих проектов. Применять перед тем, как добавить файл, метод порта, обработку ошибки или новую форму решения в любом модуле, и при обзоре кода. Шаг первый — найти, как тот же вопрос уже решён в соседнем модуле и в docs/architecture.md; повторить форму или изменить её везде одним записанным решением. Похожее, но не одинаковое — нарушение.
---

# Симметрия решений

## Правило

Один и тот же вопрос (есть ли запись, дать одну, дать список, записать, отказать) во всех модулях решается одной формой и теми же видами файлов. Перед новым решением найди, как тот же вопрос уже решён в соседнем модуле и в `docs/architecture.md`: повтори форму или измени её везде одним записанным решением. Похожее, но не одинаковое, считается нарушением. Расхождение допустимо только с записанной причиной.

Тот же текст стоит в корневом `CLAUDE.md`. Меняется правило — меняются оба места одним решением.

## Порядок перед новым решением

1. Назови вопрос словами: есть ли запись; дать одну; дать список; записать; отказать; проверить вход.
2. Найди тот же вопрос в соседних модулях — по видам файлов из §6 `docs/architecture.md` (`*.port-query.ts`, `*.port-mutation.ts`, `*.mutation.ts`, `*.query.ts` и остальные) — и в самом `docs/architecture.md`.
3. Повтори форму один в один: те же виды файлов, имена по образцу, та же форма метода, тот же способ отказа.
4. Форма не подходит — измени её везде одним решением и запиши причину в `docs/architecture.md`.
5. Образца нет — выбери форму по `docs/architecture.md` и эталонам корпораций, запиши её.

## Порядок при обзоре кода

1. Для каждого файла назови вопрос, на который он отвечает.
2. Найди тот же вопрос в соседнем модуле и в том же модуле: вид файла, имя, форма метода, способ отказа.
3. Расхождение без записанной причины — находка. Назови в ней оба места и форму, которую предлагаешь оставить; решает человек.

## Что считать нарушением

- два модуля отвечают на один вопрос разными формами;
- один вопрос в одном модуле решён двумя формами;
- копия формы «с небольшим отличием» без записанной причины;
- мёртвая форма, оставшаяся после смены решения.

## Что не нарушение

- различие, вытекающее из разного вопроса: симметрия ради симметрии не нужна, карго-культ запрещён.

## Примеры

Три примера из `nest-library` — два про форму и один про то, что нарушением не считается: [examples.md](examples.md).
````

### Приложение C — `.claude/skills/symmetry/examples.md` (40 строк)

````text
# Симметрия решений: примеры из nest-library

Пути — от корня репозитория. Код описан на коммите `48c9bea` (2026-10-14).

## 1. Проверка наличия: отдельный метод «есть ли» против «дай сущность и отбрось её»

Вопрос: есть ли запись. Записанная форма — третья форма метода читающего порта: отдельный метод с ответом да или нет (`docs/architecture.md`, §4, абзац «Третья форма метода читающего порта»).

Так сделано. Порт `LoanBookPortQuery` в `nest-library/src/modules/loan/application/loan-book.port-query.ts` объявляет `exists(bookId: string): Promise<boolean>`. Адаптер `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts` отвечает `this.table.has(bookId)`. Шаг `ensureBookExists` в `nest-library/src/modules/loan/application/create-loan.mutation.ts` получает только да или нет.

Форма нарушения. В том же сценарии шаг `ensureBookFree` задаёт вопрос того же рода — есть ли выдача этой книги — через пишущий порт: `findActiveByBookId(bookId: string): Promise<Loan | undefined>` в `nest-library/src/modules/loan/application/loan.port-mutation.ts`. Адаптер `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts` собирает целую сущность выдачи, а сценарий смотрит только, пришла ли она, и отбрасывает её. Один вопрос — «есть ли запись» — в одном модуле решён двумя формами. Причина, записанная в §4 для искателя на пишущем порте («решение по бизнес-правилу принимается на сущности»), к этому месту не подходит: сущность сценарий не читает. Сам §4 при этом держит обе формы — абзац о «намеренно поименованном искателе» с примером ровно про активную выдачу и абзац о третьей форме; это то же расхождение, только в документе.

На `48c9bea` не исправлено: решение принимает человек при проверке симметрии эталона. Исправлять одним решением — код и §4 вместе, а не одно место.

## 2. Один вопрос — одни и те же виды файлов в `book` и `loan`

Вопрос: записать. Оба модуля отвечают на него одним набором видов из §6 `docs/architecture.md`, имена собраны по одному образцу, меняется только предмет.

| Вид | `book` | `loan` |
|---|---|---|
| `entity` | `nest-library/src/modules/book/domain/book.entity.ts` | `nest-library/src/modules/loan/domain/loan.entity.ts` |
| `command` | `nest-library/src/modules/book/application/create-book.command.ts` | `nest-library/src/modules/loan/application/create-loan.command.ts` |
| `mutation` | `nest-library/src/modules/book/application/create-book.mutation.ts` | `nest-library/src/modules/loan/application/create-loan.mutation.ts` |
| `outcome` | `nest-library/src/modules/book/application/created-book.outcome.ts` | `nest-library/src/modules/loan/application/created-loan.outcome.ts` |
| `port-mutation` | `nest-library/src/modules/book/application/book.port-mutation.ts` | `nest-library/src/modules/loan/application/loan.port-mutation.ts` |
| `constant-error-codes` | `nest-library/src/modules/book/application/book.constant-error-codes.ts` | `nest-library/src/modules/loan/application/loan.constant-error-codes.ts` |
| `record` | `nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts` | `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts` |
| `mapper-persistence` | `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts` | `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts` |
| `repository-mutation` | `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts` | `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts` |
| `dto-request` | `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts` | `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts` |
| `dto-response` | `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.dto-response.ts` |
| `mapper-request` | `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts` |
| `mapper-response` | `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.mapper-response.ts` |
| `controller` | `nest-library/src/modules/book/infrastructure/http/book.controller.ts` | `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` |

Нарушением была бы похожая, но не та же форма: сценарий выдачи в файле другого вида или под именем не по образцу, выход сценария в `dto` вместо `outcome`, свой способ отказа вместо фабрик `AppErrors` из `nest-library/src/shared/kernel/app-error.ts`.

## 3. Не нарушение: у выдач нет сценария чтения

У `book` есть виды `criteria`, `query`, `view`, `constant-sort-keys` и `constant-sort-columns`, у `loan` их нет. Это не асимметрия: `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts` отвечает только на создание выдачи (`@Post()`), вопросов «дай одну» и «дай список» про выдачи в проекте нет. Заводить эти файлы ради симметрии — карго-культ. Появится вопрос — появятся и файлы, той же формы, что у книг.
````

### Приложение D — `.planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs`

Что проверяет: корневой `CLAUDE.md` (≤ 40 строк по счёту `wc -l`, первая строка — заголовок уровня 1, вступление и каждый раздел `## ` — по одной непустой строке, первый раздел «Симметрия решений», его абзац = фразы владельца + указатель); `SKILL.md` (≤ 100 строк, frontmatter ровно `name`/`description`, `name` = `symmetry`, длина `description` 1–1500 знаков, простое значение YAML, абзац правила ровно один раз, ссылка на примеры); `examples.md` (2–3 примера, строки таблицы — пара `book`/`loan` одного вида с подписью вида, не меньше 10 пар); во всех трёх: каждый путь в обратных кавычках существует, нет блоков кода, нет маркеров `<!-- GSD:`, нет команд оболочки в обратных кавычках; живое дерево: утверждения примеров о коде и §4 верны, `ensureBookFree` только проверяет наличие найденной выдачи, у `loan` нет видов чтения и маршрута `@Get(`.

````text
"use strict";
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..", "..", "..");
const faults = [];
const fault = (msg) => faults.push(msg);
const read = (rel) => {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) {
    fault(`missing file ${rel}`);
    return null;
  }
  return fs.readFileSync(abs, "utf8");
};
const exists = (rel) => fs.existsSync(path.join(ROOT, rel.replace(/\/$/, "")));
const newlineCount = (text) => (text.match(/\n/g) || []).length;

const RULE =
  "Один и тот же вопрос (есть ли запись, дать одну, дать список, записать, отказать) во всех модулях решается одной формой и теми же видами файлов. " +
  "Перед новым решением найди, как тот же вопрос уже решён в соседнем модуле и в `docs/architecture.md`: повтори форму или измени её везде одним записанным решением. " +
  "Похожее, но не одинаковое, считается нарушением. " +
  "Расхождение допустимо только с записанной причиной.";
const SKILL_PATH = ".claude/skills/symmetry/SKILL.md";
const EXAMPLES_PATH = ".claude/skills/symmetry/examples.md";
const SHELL_WORDS = ["git", "npm", "npx", "node", "rm", "curl", "wget", "bash", "sh", "sudo", "grep", "find", "sed", "fish", "chmod", "mv", "cp"];

function inlineCode(text) {
  return Array.from(text.matchAll(/`([^`\n]+)`/g), (m) => m[1]);
}

function commonTextChecks(rel, text) {
  if (text.includes("```")) fault(`${rel}: fenced code block found; instruction files carry no runnable blocks`);
  if (text.includes("<!-- GSD:")) fault(`${rel}: GSD section marker found`);
  for (const code of inlineCode(text)) {
    const first = code.trim().split(/\s+/)[0];
    if (code.includes(" ") && SHELL_WORDS.includes(first)) fault(`${rel}: inline shell command \`${code}\``);
    const looksLikePath = code.includes("/") && !code.includes(" ") && !code.includes("*") && !code.includes("(");
    if (looksLikePath && !exists(code)) fault(`${rel}: referenced path does not exist: ${code}`);
  }
}

function sections(text) {
  const out = [];
  let current = null;
  for (const line of text.split("\n")) {
    if (line.startsWith("## ")) {
      current = { heading: line.slice(3), body: [] };
      out.push(current);
    } else if (current && line.trim() !== "") {
      current.body.push(line);
    }
  }
  return out;
}

const root = read("CLAUDE.md");
if (root !== null) {
  if (!root.endsWith("\n")) fault("CLAUDE.md: no trailing newline");
  if (newlineCount(root) > 40) fault(`CLAUDE.md: ${newlineCount(root)} lines, limit 40`);
  const lines = root.split("\n");
  if (!lines[0].startsWith("# ")) fault("CLAUDE.md: first line is not a level-1 heading");
  const firstSection = root.indexOf("\n## ");
  const intro = lines.slice(1, firstSection === -1 ? lines.length : root.slice(0, firstSection).split("\n").length).filter((l) => l.trim() !== "");
  if (intro.length !== 1) fault(`CLAUDE.md: intro must be one paragraph, found ${intro.length} lines`);
  const secs = sections(root);
  if (secs.length < 1) fault("CLAUDE.md: no rule sections");
  if (secs.length >= 1 && secs[0].heading !== "Симметрия решений") fault(`CLAUDE.md: first rule is "${secs[0].heading}", expected "Симметрия решений"`);
  for (const s of secs) {
    if (s.body.length !== 1) fault(`CLAUDE.md: rule "${s.heading}" must be exactly one paragraph line, found ${s.body.length}`);
  }
  const sym = secs.find((s) => s.heading === "Симметрия решений");
  const expected = `${RULE} Порядок проверки: \`${SKILL_PATH}\`.`;
  if (!sym || sym.body[0] !== expected) fault("CLAUDE.md: symmetry paragraph differs from the owner's rule text plus the skill pointer");
  commonTextChecks("CLAUDE.md", root);
}

const skill = read(SKILL_PATH);
if (skill !== null) {
  if (!skill.endsWith("\n")) fault("SKILL.md: no trailing newline");
  if (newlineCount(skill) > 100) fault(`SKILL.md: ${newlineCount(skill)} lines, limit 100`);
  const lines = skill.split("\n");
  const close = lines.indexOf("---", 1);
  if (lines[0] !== "---" || close === -1) {
    fault("SKILL.md: frontmatter must open on line 1 with --- and close with ---");
  } else {
    const fm = lines.slice(1, close);
    const keys = fm.map((l) => (l.match(/^([a-z_-]+):/) || [])[1]);
    if (fm.length !== 2 || keys[0] !== "name" || keys[1] !== "description") fault(`SKILL.md: frontmatter must be exactly two one-line keys name and description, found ${JSON.stringify(keys)}`);
    const name = (fm[0] || "").replace(/^name:\s*/, "");
    const desc = (fm[1] || "").replace(/^description:\s*/, "");
    if (name !== "symmetry" || !/^[a-z0-9-]{1,64}$/.test(name)) fault(`SKILL.md: name must be "symmetry" (directory name), got "${name}"`);
    const len = Array.from(desc).length;
    if (len < 1 || len > 1500) fault(`SKILL.md: description length ${len}, allowed 1..1500`);
    if (/^[-?:,\[\]{}#&*!|>'"%@`]/.test(desc)) fault("SKILL.md: description starts with a YAML indicator character");
    if (desc.includes(": ") || desc.includes(" #") || desc.endsWith(":") || desc.includes("\t")) fault("SKILL.md: description is not a safe plain YAML scalar (contains ': ', ' #', tab or ends with ':')");
  }
  const body = lines.slice(close + 1);
  if (body.filter((l) => l === RULE).length !== 1) fault("SKILL.md: rule paragraph must appear exactly once, word for word as in CLAUDE.md");
  if (!skill.includes("[examples.md](examples.md)")) fault("SKILL.md: no link [examples.md](examples.md)");
  commonTextChecks("SKILL.md", skill);
}

const examples = read(EXAMPLES_PATH);
if (examples !== null) {
  const secs = sections(examples);
  if (secs.length < 2 || secs.length > 3) fault(`examples.md: ${secs.length} examples, expected 2..3`);
  commonTextChecks("examples.md", examples);
  const kindOf = (p) => {
    const parts = path.basename(p).split(".");
    return parts.length >= 3 ? parts[parts.length - 2] : null;
  };
  let pairRows = 0;
  for (const line of examples.split("\n").filter((l) => l.startsWith("|"))) {
    const paths = inlineCode(line).filter((c) => c.startsWith("nest-library/"));
    if (paths.length === 0) continue;
    if (paths.length !== 2) {
      fault(`examples.md: table row must cite one book file and one loan file: ${line}`);
      continue;
    }
    pairRows += 1;
    const [b, l] = paths;
    if (!b.startsWith("nest-library/src/modules/book/") || !l.startsWith("nest-library/src/modules/loan/")) fault(`examples.md: row order must be book then loan: ${line}`);
    if (kindOf(b) === null || kindOf(b) !== kindOf(l)) fault(`examples.md: row pairs different kinds ${kindOf(b)} / ${kindOf(l)}`);
    const label = (inlineCode(line)[0] || "");
    if (label !== kindOf(b)) fault(`examples.md: row label \`${label}\` is not the kind of its files (${kindOf(b)})`);
  }
  if (pairRows < 10) fault(`examples.md: only ${pairRows} book/loan rows, expected at least 10`);

  const CLAIMS = [
    ["nest-library/src/modules/loan/application/loan-book.port-query.ts", "exists(bookId: string): Promise<boolean>;"],
    ["nest-library/src/modules/loan/infrastructure/persistence/memory-loan-book.repository-query.ts", "return this.table.has(bookId);"],
    ["nest-library/src/modules/loan/application/create-loan.mutation.ts", "this.ensureBookExists(ctx)"],
    ["nest-library/src/modules/loan/application/create-loan.mutation.ts", "await this.books.exists(ctx.command.bookId)"],
    ["nest-library/src/modules/loan/application/create-loan.mutation.ts", "this.ensureBookFree(ctx)"],
    ["nest-library/src/modules/loan/application/create-loan.mutation.ts", "await this.loans.findActiveByBookId(ctx.command.bookId)"],
    ["nest-library/src/modules/loan/application/loan.port-mutation.ts", "findActiveByBookId(bookId: string): Promise<Loan | undefined>;"],
    ["nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts", "memoryLoanMapperPersistence.toLoan(record)"],
    ["nest-library/src/modules/loan/infrastructure/http/loan.controller.ts", "@Post()"],
    ["docs/architecture.md", "Третья форма метода читающего порта"],
    ["docs/architecture.md", "намеренно поименованный искатель"],
    ["docs/architecture.md", "решение по бизнес-правилу принимается на сущности"],
  ];
  for (const [rel, needle] of CLAIMS) {
    const text = read(rel);
    if (text !== null && !text.includes(needle)) fault(`live tree: ${rel} no longer contains ${needle}`);
  }
  const free = read("nest-library/src/modules/loan/application/create-loan.mutation.ts");
  if (free !== null) {
    const start = free.indexOf("private async ensureBookFree(");
    const end = free.indexOf("private async", start + 1);
    const bodyText = start === -1 ? "" : free.slice(start, end === -1 ? free.length : end);
    if (!/return activeLoan\s*\?/.test(bodyText) || /activeLoan\./.test(bodyText)) fault("live tree: ensureBookFree no longer just tests the found loan for presence");
  }
  const controller = read("nest-library/src/modules/loan/infrastructure/http/loan.controller.ts");
  if (controller !== null && controller.includes("@Get(")) fault("live tree: loan.controller.ts now has a read route, example 3 is stale");
  const kindsIn = (mod) => {
    const out = new Set();
    const walk = (dir) => {
      for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
        const rel = `${dir}/${e.name}`;
        if (e.isDirectory()) walk(rel);
        else if (kindOf(rel)) out.add(kindOf(rel));
      }
    };
    walk(`nest-library/src/modules/${mod}`);
    return out;
  };
  const bookKinds = kindsIn("book");
  const loanKinds = kindsIn("loan");
  for (const k of ["criteria", "query", "view", "constant-sort-keys", "constant-sort-columns"]) {
    if (!bookKinds.has(k)) fault(`live tree: book has no ${k} file, example 3 is stale`);
    if (loanKinds.has(k)) fault(`live tree: loan has a ${k} file, example 3 is stale`);
    if (!examples.includes(`\`${k}\``)) fault(`examples.md: example 3 does not name the kind ${k}`);
  }
  for (const id of ["exists(bookId: string): Promise<boolean>", "ensureBookExists", "ensureBookFree", "findActiveByBookId", "@Post()"]) {
    if (!examples.includes(id)) fault(`examples.md: does not name ${id}`);
  }
}

if (faults.length > 0) {
  for (const f of faults) console.log(`SYMMETRY FAULT ${f}`);
  process.exitCode = 1;
} else {
  console.log("SYMMETRY OK");
}
````

### Приложение E — `.planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-skills-table.cjs`

Что проверяет: `48c9bea` — предок HEAD; `.claude/CLAUDE.md` равен версии `48c9bea`, где единственная строка-заглушка заменена тремя строками таблицы, а строка `symmetry` построена из frontmatter `SKILL.md` теми же правилами, что в `generateSkillsSection` (экранирование `\` и `|`, путь в обратных кавычках); тело раздела между маркерами после `trim()` равно `## Project Skills` + пустая строка + таблица (так сравнивает `detectManualEdit`); `git diff --name-only 48c9bea HEAD` вне `.planning/` — ровно четыре пути; `git ls-files .claude` — ровно три файла; корневой `CLAUDE.md` отслеживается; незакоммиченных правок отслеживаемых файлов вне `.planning/` нет; `.planning/config.json`, `nest-library/`, `docs/` не отличаются от `48c9bea`.

````text
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..", "..", "..");
const BASE = "48c9bea";
const FALLBACK_LINE = "No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.";
const START = "<!-- GSD:skills-start source:skills/ -->";
const END = "<!-- GSD:skills-end -->";
const NEW_PATHS = ["CLAUDE.md", ".claude/CLAUDE.md", ".claude/skills/symmetry/SKILL.md", ".claude/skills/symmetry/examples.md"];
const TRACKED_CLAUDE = [".claude/CLAUDE.md", ".claude/skills/symmetry/SKILL.md", ".claude/skills/symmetry/examples.md"];

const faults = [];
const fault = (msg) => faults.push(msg);
const git = (...args) => {
  const r = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  return { code: r.status, out: r.stdout || "", err: r.stderr || "" };
};
const lines = (s) => s.split("\n").filter((l) => l !== "");
const sameSet = (a, b) => a.length === b.length && [...a].sort().join("\n") === [...b].sort().join("\n");

function skillRow() {
  const text = fs.readFileSync(path.join(ROOT, ".claude/skills/symmetry/SKILL.md"), "utf8");
  const fm = text.split("\n");
  const close = fm.indexOf("---", 1);
  const pick = (key) => {
    const line = fm.slice(1, close).find((l) => l.startsWith(`${key}:`));
    return line ? line.slice(key.length + 1).trim() : "";
  };
  const name = pick("name") || "symmetry";
  const desc = pick("description").replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\n/g, " ").trim();
  const safeName = name.replace(/\\/g, "\\\\").replace(/\|/g, "\\|");
  return `| ${safeName} | ${desc} | \`.claude/skills/symmetry/SKILL.md\` |`;
}

const ancestor = git("merge-base", "--is-ancestor", BASE, "HEAD");
if (ancestor.code !== 0) fault(`${BASE} is not an ancestor of HEAD`);

const base = git("show", `${BASE}:.claude/CLAUDE.md`);
if (base.code !== 0) {
  fault(`cannot read ${BASE}:.claude/CLAUDE.md`);
} else {
  const baseLines = base.out.split("\n");
  if (baseLines.filter((l) => l === FALLBACK_LINE).length !== 1) fault("base .claude/CLAUDE.md does not hold the fallback line exactly once");
  const table = ["| Skill | Description | Path |", "|-------|-------------|------|", skillRow()];
  const expected = baseLines.flatMap((l) => (l === FALLBACK_LINE ? table : [l])).join("\n");
  const live = fs.readFileSync(path.join(ROOT, ".claude/CLAUDE.md"), "utf8");
  if (live !== expected) {
    const a = live.split("\n");
    const b = expected.split("\n");
    const at = a.findIndex((l, i) => l !== b[i]);
    fault(`.claude/CLAUDE.md differs from base-with-table at line ${at + 1}: got ${JSON.stringify(a[at])}, expected ${JSON.stringify(b[at])}`);
  }
  const s = live.indexOf(START);
  const e = live.indexOf(END);
  if (s === -1 || e === -1 || e < s) {
    fault(".claude/CLAUDE.md: skills section markers missing");
  } else {
    const norm = (t) => t.trim().replace(/\n{3,}/g, "\n\n");
    const body = live.slice(s + START.length, e);
    if (norm(body) !== norm(`## Project Skills\n\n${table.join("\n")}`)) fault(".claude/CLAUDE.md: skills section is not what generate-claude-md would write (detectManualEdit would flag it)");
  }
}

const changed = lines(git("diff", "--name-only", BASE, "HEAD").out).filter((p) => !p.startsWith(".planning/"));
if (!sameSet(changed, NEW_PATHS)) fault(`committed change outside .planning/ since ${BASE} is ${JSON.stringify(changed)}, expected ${JSON.stringify(NEW_PATHS)}`);

const trackedClaude = lines(git("ls-files", "--", ".claude").out);
if (!sameSet(trackedClaude, TRACKED_CLAUDE)) fault(`tracked under .claude/ is ${JSON.stringify(trackedClaude)}, expected ${JSON.stringify(TRACKED_CLAUDE)}`);
if (lines(git("ls-files", "--", "CLAUDE.md").out).join() !== "CLAUDE.md") fault("root CLAUDE.md is not tracked");

const dirty = lines(git("diff", "--name-only", "HEAD").out).filter((p) => !p.startsWith(".planning/"));
if (dirty.length > 0) fault(`uncommitted tracked changes outside .planning/: ${JSON.stringify(dirty)}`);

if (git("diff", "--quiet", BASE, "--", ".planning/config.json").code !== 0) fault(".planning/config.json changed since base (agent_skills must stay as it was)");
if (git("diff", "--quiet", BASE, "--", "nest-library", "docs").code !== 0) fault("nest-library/ or docs/ changed since base");

if (faults.length > 0) {
  for (const f of faults) console.log(`SKILLS TABLE FAULT ${f}`);
  process.exitCode = 1;
} else {
  console.log("SKILLS TABLE OK");
}
````

### Приложение F — три строки вместо строки 51 в `.claude/CLAUDE.md`

````text
| Skill | Description | Path |
|-------|-------------|------|
| symmetry | Симметрия решений в коде эталона и будущих проектов. Применять перед тем, как добавить файл, метод порта, обработку ошибки или новую форму решения в любом модуле, и при обзоре кода. Шаг первый — найти, как тот же вопрос уже решён в соседнем модуле и в docs/architecture.md; повторить форму или изменить её везде одним записанным решением. Похожее, но не одинаковое — нарушение. | `.claude/skills/symmetry/SKILL.md` |
````

</appendices>

<threat_model>
## Trust Boundaries

Недоверенный ввод в задаче не появляется: ни сети, ни пользовательских данных, ни кода приложения. Одна настоящая граница — текст для агентов.

| Boundary | Description |
|----------|-------------|
| файлы инструкций → агенты ИИ | корневой `CLAUDE.md` и `SKILL.md` грузятся в каждую сессию Claude Code и в каждого агента GSD и исполняются как указания |
| рабочая копия → git | рядом с новыми файлами в `.claude/` лежат неотслеживаемые служебные файлы GSD с локальными настройками |
| реестр npm → `nest-library/node_modules` | `npm ci` в свежем worktree ставит пакеты по `package-lock.json` |

## STRIDE Threat Register

ASVS уровень 1, блокирующий порог — high.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-jfm-01 | Elevation of Privilege | `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`, `examples.md` (агент выполняет команду из текста инструкции, не думая) | medium | mitigate | Тексты заданы дословно в Приложениях A–C и не содержат команд; `check-symmetry.cjs` отказывает на любом блоке кода в тройных обратных кавычках и на коде в обратных кавычках, который начинается словом оболочки (`git`, `npm`, `rm`, `curl`, `sudo` и др.); шаги скила говорят «найди», «сравни», «запиши», решение по находке — за человеком |
| T-jfm-02 | Information Disclosure | git (служебные файлы GSD, `settings.local.json` с локальными разрешениями) | medium | mitigate | Добавление в индекс только явными путями, запрет `git add .claude`/`-A`/`.` в обоих шагах коммита; `check-skills-table.cjs` требует, чтобы `git ls-files .claude` был ровно три файла, а изменённые с `48c9bea` пути вне `.planning/` — ровно четыре |
| T-jfm-03 | Tampering | раздел «Project Skills» в `.claude/CLAUDE.md` (ручная строка разойдётся с генератором; перегенерация молча перепишет или пометит раздел) | low | mitigate | Строка строится по правилам `generateSkillsSection` из frontmatter скила, проба настоящим генератором совпала (факт 2); `check-skills-table.cjs` сравнивает весь файл с `48c9bea` плюс таблица и тело раздела по нормализации `detectManualEdit`; генератор в задаче не запускается |
| T-jfm-04 | Denial of Service | контекст агентов (большой `SKILL.md` грузится каждым агентом GSD при старте; двойная загрузка через `agent_skills`) | low | mitigate | `SKILL.md` ≤ 100 строк (41), `description` ≤ 1500 знаков (377; Claude Code режет на 1536), подробности — в `examples.md`, который грузится по ссылке; `.planning/config.json` не меняется — проверяет `check-skills-table.cjs` |
| T-jfm-05 | Repudiation | `examples.md` (пример утверждает о коде то, чего в нём нет, и учит неверной форме) | low | mitigate | `check-symmetry.cjs` сверяет каждое утверждение примеров с живым деревом: пути существуют, имена методов и строки кода на месте, `ensureBookFree` только проверяет наличие, у выдач нет видов чтения и маршрута `@Get(`; пары таблицы одного вида |
| T-jfm-SC | Tampering | `npm ci --prefix nest-library` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой целостности; `check-skills-table.cjs` требует, чтобы `nest-library/` не отличался от `48c9bea` |

## Детекторы (квик: область — описание задачи плюс тело плана)

- API coverage (`api-coverage.cjs --json`): `detected: false` — внешнего API задача не трогает; `COVERAGE.md` не нужен.
- Assumption-delta (`assumption-delta.cjs --json`): `detected: false` — форма идентичности ничего не обобщает; решения не требуется.
- Schema gate: файлов ORM-схем (Prisma, Drizzle, Payload, Supabase, TypeORM) в области нет — пропущен.
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm ci --prefix nest-library`, если нет `nest-library/node_modules`), после обоих коммитов:
1. `node .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-symmetry.cjs` — `SYMMETRY OK`.
2. `node .planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/check-skills-table.cjs` — `SKILLS TABLE OK`.
3. `npm --prefix nest-library run build` — код 0.
4. `npm --prefix nest-library run smoke` — строка `IMPORTS PASSED 70 files`, последняя строка `SMOKE PASSED 39/39`.
5. Красное доказательство: первые строки `check-symmetry.cjs` до создания файлов (задача 1, шаг 1) записаны в SUMMARY.
</verification>

<success_criteria>
- Корневой `CLAUDE.md` (7 строк) с правилом «Симметрия решений» дословно по черновику владельца и указателем на скил; файл ручной, генератор GSD его не трогает.
- Скил `symmetry` (41 строка) с примерами (три примера, все верны на `48c9bea`); асимметрия `ensureBookFree` описана как форма нарушения и оставлена владельцу.
- `.claude/CLAUDE.md`: раздел «Project Skills» — таблица генератора со строкой `symmetry`, остальное байт в байт.
- В git ровно четыре новых пути вне `.planning/`, `.planning/config.json` и код не тронуты, прогон 39/39.
- Два коммита `docs(quick-261014-jfm): …` с подписью из двух строк.
</success_criteria>

<output>
Create `.planning/quick/261014-jfm-pravilo-simmetrii-kak-skvoznoe-pravilo-p/261014-jfm-SUMMARY.md` when done (frontmatter `status: complete`)
</output>
