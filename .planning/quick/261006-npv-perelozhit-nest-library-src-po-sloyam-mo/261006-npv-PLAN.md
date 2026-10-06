---
phase: 261006-npv
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261006-npv]
files_modified:
  - nest-library/src/app.module.ts
  - nest-library/src/modules/book/book.module.ts
  - nest-library/src/modules/book/domain/book.entity.ts
  - nest-library/src/modules/book/application/create-book.service.ts
  - nest-library/src/modules/book/application/get-book.service.ts
  - nest-library/src/modules/book/infrastructure/book.repository.ts
  - nest-library/src/modules/book/infrastructure/insert-book.repo-result.ts
  - nest-library/src/modules/book/infrastructure/find-book-by-id.repo-result.ts
  - nest-library/src/modules/book/http/book.controller.ts
  - nest-library/src/modules/book/http/create-book.mapper.ts
  - nest-library/src/modules/book/http/get-book.mapper.ts
  - nest-library/src/modules/loan/loan.module.ts
  - nest-library/src/modules/loan/domain/loan.entity.ts
  - nest-library/src/modules/loan/application/create-loan.service.ts
  - nest-library/src/modules/loan/infrastructure/loan.repository.ts
  - nest-library/src/modules/loan/infrastructure/insert-loan.repo-result.ts
  - nest-library/src/modules/loan/infrastructure/find-active-loan-by-book-id.repo-result.ts
  - nest-library/src/modules/loan/http/loan.controller.ts
  - nest-library/src/modules/loan/http/create-loan.mapper.ts
  - nest-library/README.md

estimate:
  tokens: 45000
  raw_tokens: 45000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "`npm --prefix nest-library run build` на чистом `dist/` завершается с кодом 0"
    - "`npm --prefix nest-library run smoke` печатает `SMOKE PASSED 6/6` и завершается с кодом 0"
    - "в `nest-library/src` больше нет каталогов `book/` и `loan/` на верхнем уровне"
    - "все 18 файлов двух модулей лежат под `nest-library/src/modules/<module>/` в слоях `domain/`, `application/`, `infrastructure/`, `http/`, кроме `<module>.module.ts` в корне модуля"
    - "`nest-library/src/shared/`, `main.ts`, `app.ts`, `app.module.ts`, `test/smoke.ts` остались на своих местах"
    - "содержимое перенесённых файлов отличается от состояния `c03cd367dc21a76da492c05f7fa7a92f758963aa` только строками `import`"
    - "история каждого перенесённого файла прослеживается (`git log --follow`), потому что перенос сделан через `git mv`"
    - "`nest-library/README.md` перечисляет фактические пути файлов и содержит одну фразу о раскладке по слоям"
    - "ни в одном файле `nest-library/**/*.ts` не появилось комментариев"
  artifacts:
    - nest-library/src/modules/book/book.module.ts
    - nest-library/src/modules/book/domain/book.entity.ts
    - nest-library/src/modules/book/application/create-book.service.ts
    - nest-library/src/modules/book/application/get-book.service.ts
    - nest-library/src/modules/book/infrastructure/book.repository.ts
    - nest-library/src/modules/book/infrastructure/insert-book.repo-result.ts
    - nest-library/src/modules/book/infrastructure/find-book-by-id.repo-result.ts
    - nest-library/src/modules/book/http/book.controller.ts
    - nest-library/src/modules/book/http/create-book.mapper.ts
    - nest-library/src/modules/book/http/get-book.mapper.ts
    - nest-library/src/modules/loan/loan.module.ts
    - nest-library/src/modules/loan/domain/loan.entity.ts
    - nest-library/src/modules/loan/application/create-loan.service.ts
    - nest-library/src/modules/loan/infrastructure/loan.repository.ts
    - nest-library/src/modules/loan/infrastructure/insert-loan.repo-result.ts
    - nest-library/src/modules/loan/infrastructure/find-active-loan-by-book-id.repo-result.ts
    - nest-library/src/modules/loan/http/loan.controller.ts
    - nest-library/src/modules/loan/http/create-loan.mapper.ts
  key_links:
    - "`nest-library/src/app.module.ts` → `./modules/book/book.module` и `./modules/loan/loan.module` — единственное место, где bootstrap знает о модулях"
    - "`nest-library/src/modules/loan/loan.module.ts` → `../book/book.module` — межмодульный импорт; относительно нового места путь остаётся прежним"
    - "`nest-library/src/modules/loan/application/create-loan.service.ts` → `../../book/domain/book.entity` и `../../book/infrastructure/book.repository` — единственный межмодульный доступ loan к данным book"
    - "файлы в `modules/*/application/` и `modules/*/http/` → `../../../shared/app-result`, `../../../shared/pipeline` — глубина пути выросла на два уровня"
    - "`nest-library/test/smoke.ts` → `../src/app` — не меняется; smoke остаётся входом в проверку всех шести случаев"
---

<objective>
Переложить `nest-library/src` по слоям так, как человек согласовал 2026-10-06 (запись в `.planning/STATE.md`, раздел Decisions, `[Phase 4]`): модули `book` и `loan` переезжают в `nest-library/src/modules/<module>/` с папками `domain/`, `application/`, `infrastructure/`, `http/`; `<module>.module.ts` остаётся в корне своего модуля.

Purpose: эталонный мини-проект должен выглядеть так, как согласована архитектура, до того как на него начнут писать спеки и корпус файлов следующей фазы. Решение принято, этот план его только исполняет — новых архитектурных решений в нём нет.

Output: 18 файлов двух модулей на новых путях (перенос через `git mv`, история сохранена), поправленные относительные пути импортов, поправленный `nest-library/src/app.module.ts`, обновлённый раздел «Список файлов проекта» и одна новая фраза о слоях в `nest-library/README.md`. Сборка и smoke 6/6 зелёные.

Чего в плане нет (сознательно): переименований файлов, правок содержимого кроме строк `import`, переезда `shared/`, `main.ts`, `app.ts`, `app.module.ts`, изменений таблицы видов и счётчиков в README, правок исторических артефактов в `.planning/phases/04-*` (они описывают состояние на момент своей записи и переписыванию не подлежат).
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@nest-library/README.md
@nest-library/tsconfig.json

Карта импортов снята вживую на момент планирования (HEAD `c03cd367dc21a76da492c05f7fa7a92f758963aa`, рабочее дерево по `nest-library/` чистое). Полные таблицы «было → стало» встроены в задачи ниже — считать относительные пути заново не нужно, и не нужно читать все 18 файлов заранее.

Факты сборки, проверенные на том же HEAD до начала работы: `npm --prefix nest-library run build` → код 0; `npm --prefix nest-library run smoke` → шесть строк `SMOKE n ... OK`, затем `SMOKE PASSED 6/6`, код 0. Значит любое падение после переезда — следствие правок этого плана, а не исходного состояния.

Ограничения проекта, относящиеся к этим файлам:
- `nest-library/tsconfig.json` не содержит `paths`/алиасов: все импорты внутри проекта — относительные, и переезд файла обязательно меняет путь во всех его импортах, кроме импортов внутри той же новой папки.
- Договорённость README (раздел «Договорённости», последняя строка): ни в одном файле `nest-library/**/*.ts` нет комментариев. Ни один комментарий не добавляется и в этом плане.
- `nest-library/node_modules` и `nest-library/dist` в `.gitignore`, в свежем worktree их нет.
</context>

<tasks>

<task type="tracer">
  <name>Задача 1: модуль book по слоям — одна вертикаль сквозь все слои, сборка и smoke зелёные</name>
  <files>nest-library/src/modules/book/book.module.ts, nest-library/src/modules/book/domain/book.entity.ts, nest-library/src/modules/book/application/create-book.service.ts, nest-library/src/modules/book/application/get-book.service.ts, nest-library/src/modules/book/infrastructure/book.repository.ts, nest-library/src/modules/book/infrastructure/insert-book.repo-result.ts, nest-library/src/modules/book/infrastructure/find-book-by-id.repo-result.ts, nest-library/src/modules/book/http/book.controller.ts, nest-library/src/modules/book/http/create-book.mapper.ts, nest-library/src/modules/book/http/get-book.mapper.ts, nest-library/src/app.module.ts, nest-library/src/loan/loan.module.ts, nest-library/src/loan/create-loan.service.ts</files>

  <precondition>Рабочее дерево по `nest-library/` чистое до начала задачи (`git status --porcelain nest-library` не печатает ничего) — иначе гейт «изменились только строки import» поймает чужие правки. Если `nest-library/node_modules` отсутствует (свежий worktree), выполнить `npm --prefix nest-library ci` до проверок.</precondition>

  <action>
Это тракер: модуль `book` проходит через все четыре слоя сразу, и после задачи приложение целиком собирается и проходит smoke 6/6. Так раскладка проверяется сквозь стек на первом же коммите, а не после переезда обоих модулей.

Шаг 1 — создать папки слоёв:
`mkdir -p nest-library/src/modules/book/domain nest-library/src/modules/book/application nest-library/src/modules/book/infrastructure nest-library/src/modules/book/http`

Шаг 2 — перенести все десять файлов через `git mv` (только `git mv`, не `mv` и не создание копии: история файла должна следовать за ним). Имена файлов не меняются:

| из | в |
|---|---|
| `nest-library/src/book/book.entity.ts` | `nest-library/src/modules/book/domain/book.entity.ts` |
| `nest-library/src/book/create-book.service.ts` | `nest-library/src/modules/book/application/create-book.service.ts` |
| `nest-library/src/book/get-book.service.ts` | `nest-library/src/modules/book/application/get-book.service.ts` |
| `nest-library/src/book/book.repository.ts` | `nest-library/src/modules/book/infrastructure/book.repository.ts` |
| `nest-library/src/book/insert-book.repo-result.ts` | `nest-library/src/modules/book/infrastructure/insert-book.repo-result.ts` |
| `nest-library/src/book/find-book-by-id.repo-result.ts` | `nest-library/src/modules/book/infrastructure/find-book-by-id.repo-result.ts` |
| `nest-library/src/book/book.controller.ts` | `nest-library/src/modules/book/http/book.controller.ts` |
| `nest-library/src/book/create-book.mapper.ts` | `nest-library/src/modules/book/http/create-book.mapper.ts` |
| `nest-library/src/book/get-book.mapper.ts` | `nest-library/src/modules/book/http/get-book.mapper.ts` |
| `nest-library/src/book/book.module.ts` | `nest-library/src/modules/book/book.module.ts` |

После переноса каталог `nest-library/src/book/` должен исчезнуть.

Шаг 3 — поправить спецификаторы импортов строго по таблице. Менять только текст в кавычках после `from`; имена импортируемых сущностей, порядок строк, `import type` против `import`, кавычки (в проекте двойные) — всё без изменений. Спецификаторы, которых в таблице нет, не трогать (в частности `@nestjs/common` и прочие пакеты):

| файл (новый путь) | было | стало |
|---|---|---|
| `src/modules/book/book.module.ts` | `./book.controller` | `./http/book.controller` |
| `src/modules/book/book.module.ts` | `./book.repository` | `./infrastructure/book.repository` |
| `src/modules/book/book.module.ts` | `./create-book.service` | `./application/create-book.service` |
| `src/modules/book/book.module.ts` | `./get-book.service` | `./application/get-book.service` |
| `src/modules/book/domain/book.entity.ts` | — | импортов нет, файл не трогать |
| `src/modules/book/application/create-book.service.ts` | `../shared/app-result` | `../../../shared/app-result` |
| `src/modules/book/application/create-book.service.ts` | `../shared/pipeline` | `../../../shared/pipeline` |
| `src/modules/book/application/create-book.service.ts` | `./book.entity` | `../domain/book.entity` |
| `src/modules/book/application/create-book.service.ts` | `./book.repository` | `../infrastructure/book.repository` |
| `src/modules/book/application/get-book.service.ts` | `../shared/app-result` | `../../../shared/app-result` |
| `src/modules/book/application/get-book.service.ts` | `../shared/pipeline` | `../../../shared/pipeline` |
| `src/modules/book/application/get-book.service.ts` | `./book.entity` | `../domain/book.entity` |
| `src/modules/book/application/get-book.service.ts` | `./book.repository` | `../infrastructure/book.repository` |
| `src/modules/book/infrastructure/book.repository.ts` | `./book.entity` | `../domain/book.entity` |
| `src/modules/book/infrastructure/book.repository.ts` | `./insert-book.repo-result`, `./find-book-by-id.repo-result` | не меняются — файлы в той же папке |
| `src/modules/book/infrastructure/insert-book.repo-result.ts` | `./book.entity` | `../domain/book.entity` |
| `src/modules/book/infrastructure/find-book-by-id.repo-result.ts` | `./book.entity` | `../domain/book.entity` |
| `src/modules/book/http/book.controller.ts` | `../shared/app-result` | `../../../shared/app-result` |
| `src/modules/book/http/book.controller.ts` | `./create-book.service` (две строки: `CreatedBookDto` и `CreateBookService`) | `../application/create-book.service` |
| `src/modules/book/http/book.controller.ts` | `./get-book.service` (две строки: `BookDto` и `GetBookService`) | `../application/get-book.service` |
| `src/modules/book/http/book.controller.ts` | `./create-book.mapper`, `./get-book.mapper` (по две строки каждый) | не меняются — файлы в той же папке |
| `src/modules/book/http/create-book.mapper.ts` | `./create-book.service` | `../application/create-book.service` |
| `src/modules/book/http/get-book.mapper.ts` | `./get-book.service` | `../application/get-book.service` |
| `src/app.module.ts` | `./book/book.module` | `./modules/book/book.module` |

Шаг 4 — промежуточные правки в ещё не переехавшем модуле `loan`. Эти три спецификатора в задаче 2 изменятся второй раз; так и задумано — модуль `loan` пока лежит в `src/loan/`, и без этих правок приложение не соберётся:

| файл | было | стало (до задачи 2) |
|---|---|---|
| `src/loan/loan.module.ts` | `../book/book.module` | `../modules/book/book.module` |
| `src/loan/create-loan.service.ts` | `../book/book.entity` | `../modules/book/domain/book.entity` |
| `src/loan/create-loan.service.ts` | `../book/book.repository` | `../modules/book/infrastructure/book.repository` |

Шаг 5 — запустить проверку задачи **до коммита** (гейт «только строки import» сравнивает дерево с базовым коммитом `c03cd367dc21a76da492c05f7fa7a92f758963aa` и остаётся осмысленным и после коммита, но перед коммитом он дешевле в разборе). `rm -rf nest-library/dist` в команде обязателен: без него устаревший `dist/src/book/*.js` от прошлой сборки может скрыть сломанный импорт и дать зелёный smoke на нерабочем коде.

Шаг 6 — коммит одним изменением: `refactor(nest-library): move book module into layer folders`.

Комментарии в файлах `nest-library/**/*.ts` не добавлять ни в каком виде — договорённость README запрещает их во всём проекте.
  </action>

  <verify>
    <automated>[ ! -d nest-library/src/book ] && [ "$(find nest-library/src/modules/book -name '*.ts' | wc -l)" -eq 10 ] && ! grep -rq 'from "\.\./shared/' nest-library/src/modules && D=$(git diff c03cd367dc21a76da492c05f7fa7a92f758963aa -M30% -U0 -- nest-library/src) && [ -n "$D" ] && [ -z "$(printf '%s\n' "$D" | grep -E '^[+-][^+-]' | grep -vE '^[+-]import ')" ] && rm -rf nest-library/dist && npm --prefix nest-library run build && npm --prefix nest-library run smoke</automated>
  </verify>
  <!-- planner-discipline-allow: ../shared/ -->
  <!-- planner-discipline-allow: src/book/ -->

  <done>Каталога `nest-library/src/book/` нет; под `nest-library/src/modules/book/` ровно 10 файлов `.ts`; внутри `nest-library/src/modules/` не осталось ни одного импорта вида `../shared/...`; относительно `c03cd36` в `nest-library/src` изменились только строки `import` (и ни одна другая); сборка на чистом `dist/` даёт код 0; smoke печатает `SMOKE PASSED 6/6` и даёт код 0. Переезд сделан через `git mv` — `git log --follow -M30% nest-library/src/modules/book/http/book.controller.ts` показывает коммиты до переезда (для файлов с высокой долей изменённых строк, например `book.module.ts` и `insert-book.repo-result.ts`, нужен явный порог `-M30%` — дефолтный порог `git log --follow`/`git diff -M` не распознаёт переименование при такой доле правок).</done>
</task>

<task type="auto">
  <name>Задача 2: модуль loan по слоям — та же раскладка, межмодульные пути сведены к финальному виду</name>
  <files>nest-library/src/modules/loan/loan.module.ts, nest-library/src/modules/loan/domain/loan.entity.ts, nest-library/src/modules/loan/application/create-loan.service.ts, nest-library/src/modules/loan/infrastructure/loan.repository.ts, nest-library/src/modules/loan/infrastructure/insert-loan.repo-result.ts, nest-library/src/modules/loan/infrastructure/find-active-loan-by-book-id.repo-result.ts, nest-library/src/modules/loan/http/loan.controller.ts, nest-library/src/modules/loan/http/create-loan.mapper.ts, nest-library/src/app.module.ts</files>

  <action>
Расширение проверенной в задаче 1 раскладки на второй модуль. Схема слоёв та же.

Шаг 1 — создать папки слоёв:
`mkdir -p nest-library/src/modules/loan/domain nest-library/src/modules/loan/application nest-library/src/modules/loan/infrastructure nest-library/src/modules/loan/http`

Шаг 2 — перенести все восемь файлов через `git mv` (имена без изменений):

| из | в |
|---|---|
| `nest-library/src/loan/loan.entity.ts` | `nest-library/src/modules/loan/domain/loan.entity.ts` |
| `nest-library/src/loan/create-loan.service.ts` | `nest-library/src/modules/loan/application/create-loan.service.ts` |
| `nest-library/src/loan/loan.repository.ts` | `nest-library/src/modules/loan/infrastructure/loan.repository.ts` |
| `nest-library/src/loan/insert-loan.repo-result.ts` | `nest-library/src/modules/loan/infrastructure/insert-loan.repo-result.ts` |
| `nest-library/src/loan/find-active-loan-by-book-id.repo-result.ts` | `nest-library/src/modules/loan/infrastructure/find-active-loan-by-book-id.repo-result.ts` |
| `nest-library/src/loan/loan.controller.ts` | `nest-library/src/modules/loan/http/loan.controller.ts` |
| `nest-library/src/loan/create-loan.mapper.ts` | `nest-library/src/modules/loan/http/create-loan.mapper.ts` |
| `nest-library/src/loan/loan.module.ts` | `nest-library/src/modules/loan/loan.module.ts` |

После переноса каталог `nest-library/src/loan/` должен исчезнуть, и в `nest-library/src/` на верхнем уровне остаться должны только `modules/`, `shared/`, `app.module.ts`, `app.ts`, `main.ts`.

Шаг 3 — поправить спецификаторы импортов строго по таблице. Строки «было» для трёх межмодульных импортов — это промежуточное состояние, оставленное задачей 1:

| файл (новый путь) | было | стало |
|---|---|---|
| `src/modules/loan/loan.module.ts` | `../modules/book/book.module` | `../book/book.module` |
| `src/modules/loan/loan.module.ts` | `./loan.controller` | `./http/loan.controller` |
| `src/modules/loan/loan.module.ts` | `./loan.repository` | `./infrastructure/loan.repository` |
| `src/modules/loan/loan.module.ts` | `./create-loan.service` | `./application/create-loan.service` |
| `src/modules/loan/domain/loan.entity.ts` | — | импортов нет, файл не трогать |
| `src/modules/loan/application/create-loan.service.ts` | `../shared/app-result` | `../../../shared/app-result` |
| `src/modules/loan/application/create-loan.service.ts` | `../shared/pipeline` | `../../../shared/pipeline` |
| `src/modules/loan/application/create-loan.service.ts` | `../modules/book/domain/book.entity` | `../../book/domain/book.entity` |
| `src/modules/loan/application/create-loan.service.ts` | `../modules/book/infrastructure/book.repository` | `../../book/infrastructure/book.repository` |
| `src/modules/loan/application/create-loan.service.ts` | `./loan.entity` | `../domain/loan.entity` |
| `src/modules/loan/application/create-loan.service.ts` | `./loan.repository` | `../infrastructure/loan.repository` |
| `src/modules/loan/infrastructure/loan.repository.ts` | `./loan.entity` | `../domain/loan.entity` |
| `src/modules/loan/infrastructure/loan.repository.ts` | `./insert-loan.repo-result`, `./find-active-loan-by-book-id.repo-result` | не меняются — файлы в той же папке |
| `src/modules/loan/infrastructure/insert-loan.repo-result.ts` | `./loan.entity` | `../domain/loan.entity` |
| `src/modules/loan/infrastructure/find-active-loan-by-book-id.repo-result.ts` | `./loan.entity` | `../domain/loan.entity` |
| `src/modules/loan/http/loan.controller.ts` | `../shared/app-result` | `../../../shared/app-result` |
| `src/modules/loan/http/loan.controller.ts` | `./create-loan.service` (две строки: `CreatedLoanDto` и `CreateLoanService`) | `../application/create-loan.service` |
| `src/modules/loan/http/loan.controller.ts` | `./create-loan.mapper` (две строки: `toCreateLoanCommand` и `CreateLoanRequest`) | не меняется — файл в той же папке |
| `src/modules/loan/http/create-loan.mapper.ts` | `./create-loan.service` | `../application/create-loan.service` |
| `src/app.module.ts` | `./loan/loan.module` | `./modules/loan/loan.module` |

`nest-library/src/main.ts`, `nest-library/src/app.ts`, `nest-library/src/shared/*.ts` и `nest-library/test/smoke.ts` в этой задаче не трогать: их импорты (`./app`, `./app.module`, `./shared/app-error.filter`, `./app-result`, `../src/app`) остаются верными.

Шаг 4 — запустить проверку задачи до коммита, затем коммит: `refactor(nest-library): move loan module into layer folders`.
  </action>

  <verify>
    <automated>[ ! -d nest-library/src/loan ] && [ ! -d nest-library/src/book ] && [ "$(find nest-library/src/modules -name '*.ts' | wc -l)" -eq 18 ] && [ "$(find nest-library/src/shared -name '*.ts' | wc -l)" -eq 3 ] && ! grep -rq 'from "\.\./shared/\|from "\.\./modules/' nest-library/src/modules && D=$(git diff c03cd367dc21a76da492c05f7fa7a92f758963aa -M30% -U0 -- nest-library/src) && [ -n "$D" ] && [ -z "$(printf '%s\n' "$D" | grep -E '^[+-][^+-]' | grep -vE '^[+-]import ')" ] && rm -rf nest-library/dist && npm --prefix nest-library run build && npm --prefix nest-library run smoke</automated>
  </verify>
  <!-- planner-discipline-allow: ../shared/ -->
  <!-- planner-discipline-allow: ../modules/ -->
  <!-- planner-discipline-allow: src/loan/ -->

  <done>Каталогов `nest-library/src/book/` и `nest-library/src/loan/` нет; под `nest-library/src/modules/` ровно 18 файлов `.ts`, под `nest-library/src/shared/` — по-прежнему 3; внутри `modules/` не осталось ни импорта `../shared/...`, ни промежуточного `../modules/...`; относительно `c03cd36` в `nest-library/src` изменились только строки `import`; сборка на чистом `dist/` даёт код 0; smoke печатает `SMOKE PASSED 6/6` и даёт код 0.</done>
</task>

<task type="auto">
  <name>Задача 3: README — список файлов по фактическим путям и одна фраза о слоях</name>
  <files>nest-library/README.md</files>

  <action>
Правятся ровно две вещи в `nest-library/README.md`. Всё остальное остаётся байт в байт: таблица видов (раздел «Таблица видов»), раздел «Договорённости», примеры кода, раздел «Чего в проекте нет и почему», блоки `src/shared/`, «Bootstrap», `test/` и «Служебные файлы» в списке файлов, и абзац со счётчиками — «25 файлов `.ts`: по видам — `entity` 2, `repo-result` 4, `repository` 2, `service` 3, `mapper` 3, `controller` 2 (16 файлов видов); остальные 9 — вне видов…» — числа не меняются, потому что ни один файл не добавлен и не удалён.

Правка 1 — одна фраза о слоях. Вставить новым абзацем сразу после абзаца, который начинается словами «Имя файла устроено как `<имя>.<вид>.ts`…» (конец раздела «Таблица видов»), ровно такой текст:

Модули лежат в `src/modules/<module>/`: внутри модуля файлы разложены по слоям — `domain/` (сущность), `application/` (сервисы), `infrastructure/` (репозиторий и его `repo-result`-файлы), `http/` (контроллер и мапперы запросов), а `<module>.module.ts` лежит в корне модуля.

Это одна фраза; второй фразы о слоях не добавлять и абзац «Имя файла устроено как…» не переписывать.

Правка 2 — раздел «## Список файлов проекта»: заменить блок с заголовком `**`src/book/`:**` и блок с заголовком `**`src/loan/`:**` на блоки ниже. Порядок внутри блока — прежний (сущность, два `repo-result`, репозиторий, сервисы, мапперы, контроллер, модуль последним), пометка `(вне видов)` у `*.module.ts` сохраняется, префикс `nest-library/` у путей сохраняется:

**`src/modules/book/`:**
- `nest-library/src/modules/book/domain/book.entity.ts`
- `nest-library/src/modules/book/infrastructure/insert-book.repo-result.ts`
- `nest-library/src/modules/book/infrastructure/find-book-by-id.repo-result.ts`
- `nest-library/src/modules/book/infrastructure/book.repository.ts`
- `nest-library/src/modules/book/application/create-book.service.ts`
- `nest-library/src/modules/book/application/get-book.service.ts`
- `nest-library/src/modules/book/http/create-book.mapper.ts`
- `nest-library/src/modules/book/http/get-book.mapper.ts`
- `nest-library/src/modules/book/http/book.controller.ts`
- `nest-library/src/modules/book/book.module.ts` (вне видов)

**`src/modules/loan/`:**
- `nest-library/src/modules/loan/domain/loan.entity.ts`
- `nest-library/src/modules/loan/infrastructure/insert-loan.repo-result.ts`
- `nest-library/src/modules/loan/infrastructure/find-active-loan-by-book-id.repo-result.ts`
- `nest-library/src/modules/loan/infrastructure/loan.repository.ts`
- `nest-library/src/modules/loan/application/create-loan.service.ts`
- `nest-library/src/modules/loan/http/create-loan.mapper.ts`
- `nest-library/src/modules/loan/http/loan.controller.ts`
- `nest-library/src/modules/loan/loan.module.ts` (вне видов)

Исторические артефакты в `.planning/phases/04-etalonnyy-mini-proekt-novoy-arhitektury/` тоже упоминают старые пути — их НЕ править: они фиксируют состояние на момент своей записи.

Коммит: `docs(nest-library): update file list and note layer layout in README`.
  </action>

  <verify>
    <automated>! grep -q 'nest-library/src/book/\|nest-library/src/loan/' nest-library/README.md && diff <(grep -o 'nest-library/src/modules/[a-z/.-]*\.ts' nest-library/README.md | sort -u) <(find nest-library/src/modules -name '*.ts' | sort) && grep -q 'src/modules/<module>/' nest-library/README.md && grep -q '25 файлов' nest-library/README.md && grep -q '| Суффикс | Что в файле |' nest-library/README.md && ! grep -rq '//' nest-library/src nest-library/test --include='*.ts' && rm -rf nest-library/dist && npm --prefix nest-library run build && npm --prefix nest-library run smoke</automated>
  </verify>
  <!-- planner-discipline-allow: nest-library/src/book/ -->
  <!-- planner-discipline-allow: nest-library/src/loan/ -->

  <done>В README нет ни одного старого пути `nest-library/src/book/...` или `nest-library/src/loan/...`; набор путей `nest-library/src/modules/**/*.ts`, перечисленных в README, совпадает один в один с тем, что реально лежит на диске (`diff` между выжимкой из README и выводом `find` пуст); есть фраза, содержащая `src/modules/<module>/`; абзац со счётчиком «25 файлов» на месте; шапка таблицы видов на месте (таблица не тронута); ни в одном файле `nest-library/**/*.ts` нет комментариев; сборка и smoke 6/6 по-прежнему зелёные.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| инструмент переноса → исходники | `git mv` и правка импортов (`sed`/Edit) пишут в 20 файлов; машинная правка может задеть не только строки `import` |
| прошлая сборка → проверка | `nest-library/dist/` переживает переезд и может подсунуть smoke старый рабочий JS вместо нового сломанного |
| `package-lock.json` → `node_modules` | в свежем worktree зависимости ставятся заново (`npm ci`) |
| HTTP-граница приложения | не меняется этим планом: `unwrap` в `nest-library/src/shared/app-result.ts` остаётся единственной точкой превращения результата в исключение |

## STRIDE Threat Register

ASVS level 1, блокирующий порог — `high`. Критических и высоких угроз в этой задаче нет: внешнего ввода не добавляется, поверхность HTTP не меняется, новых зависимостей нет.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-npv-01 | Tampering | машинная правка `nest-library/src/**/*.ts` (`git mv` + правка импортов) | medium | mitigate | Гейт в задачах 1 и 2: вывод `git diff c03cd367dc21a76da492c05f7fa7a92f758963aa -M -U0 -- nest-library/src` сначала захватывается в переменную (статус `git` не теряется в конвейере), проверяется непустым — иначе гейт прошёл бы «вхолостую» — и после отбрасывания строк, начинающихся с `import`, не должно остаться ни одной изменённой строки |
| T-npv-02 | Tampering | устаревший `nest-library/dist/` | medium | mitigate | `rm -rf nest-library/dist` перед каждой сборкой во всех трёх задачах: сломанный импорт не может быть скрыт старым `dist/src/book/*.js` |
| T-npv-03 | Repudiation | история файлов в git | low | mitigate | Перенос только через `git mv` (не `mv` + `add`), чтобы `git log --follow` вёл к коммитам до переезда; проверяется в `<done>` задачи 1 |
| T-npv-04 | Information Disclosure | `nest-library/README.md` | low | accept | README — внутренний документ проекта; меняется только список относительных путей и одна фраза о слоях, секретов и внешних адресов не добавляется |
| T-npv-SC | Tampering | `npm --prefix nest-library ci` | low | accept | Новых пакетов не добавляется: `npm ci` ставит точный, уже закоммиченный состав из `nest-library/package-lock.json`, одобренный в фазе 4. Гейт легитимности пакетов не применяется — установки новых зависимостей в плане нет; если в ходе работы появится необходимость добавить пакет, план остановить и вернуться к планированию |
</threat_model>

<verification>
Финальная проверка целиком, из корня репозитория:

1. Раскладка: `find nest-library/src -name '*.ts' | sort` — 18 путей под `src/modules/`, 3 под `src/shared/`, и `src/app.module.ts`, `src/app.ts`, `src/main.ts`; каталогов `src/book/`, `src/loan/` нет.
2. Содержимое: `git diff c03cd367dc21a76da492c05f7fa7a92f758963aa -M30% --stat -- nest-library/src` показывает переименования, а `git diff c03cd367dc21a76da492c05f7fa7a92f758963aa -M30% -U0 -- nest-library/src | grep -E '^[+-][^+-]'` — только строки `import`. (Порог `30%`, а не дефолтный `-M`: дефолтный порог git не детектирует переименование для файлов вроде `book.module.ts` и `insert-book.repo-result.ts`, где изменилась почти половина строк — показывает их как полное удаление+добавление вместо rename, что даёт ложное срабатывание гейта.)
3. История: `git log --follow -M30% --oneline nest-library/src/modules/loan/application/create-loan.service.ts | wc -l` больше 1. (Порог `-M30%` по той же причине, что в пункте 2: для некоторых мелких файлов с высокой долей изменённых строк дефолтный порог `git log --follow` не распознаёт переименование и обрывает историю на коммите переезда.)
4. Сборка и прогон: `rm -rf nest-library/dist && npm --prefix nest-library run build && npm --prefix nest-library run smoke` — код 0 и строка `SMOKE PASSED 6/6` после шести строк `SMOKE n ... OK`.
5. README: пути в разделе «Список файлов проекта» совпадают с выводом `find` из пункта 1; фраза о слоях на месте; таблица видов и счётчики не изменились (`git diff c03cd36 -- nest-library/README.md` затрагивает только блоки `src/book/`/`src/loan/` и один добавленный абзац).
</verification>

<success_criteria>
- `nest-library/src/modules/book/` и `nest-library/src/modules/loan/` содержат 18 файлов в слоях `domain/`, `application/`, `infrastructure/`, `http/`, модульные файлы — в корне своего модуля.
- `nest-library/src/shared/`, `main.ts`, `app.ts`, `app.module.ts`, `test/smoke.ts` на прежних местах; имена всех файлов прежние.
- Изменения содержимого — только строки `import`; комментариев в `nest-library/**/*.ts` нет.
- `npm --prefix nest-library run build` и `npm --prefix nest-library run smoke` дают код 0, smoke — `SMOKE PASSED 6/6`.
- `nest-library/README.md` описывает фактические пути и содержит одну фразу о раскладке по слоям; таблица видов и счётчики файлов не тронуты.
- Три коммита: перенос `book`, перенос `loan`, правка README.
</success_criteria>

<output>
Создать `.planning/quick/261006-npv-perelozhit-nest-library-src-po-sloyam-mo/261006-npv-SUMMARY.md` по завершении.
</output>
