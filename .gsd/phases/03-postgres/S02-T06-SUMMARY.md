---
id: T06
parent: S02
milestone: M003
key_files:
  - bookhub/apps/library/.remarkrc.mjs
  - bookhub/apps/library/package.json
  - bookhub/pnpm-lock.yaml
  - bookhub/apps/library/tsconfig.json
  - bookhub/apps/library/test/architecture/doc-links.test.ts
  - bookhub/apps/library/test/architecture/cases/docs/missing-file/doc.md
  - bookhub/apps/library/test/architecture/cases/docs/missing-link/doc.md
  - bookhub/apps/library/test/architecture/cases/docs/missing-ts/doc.md
  - bookhub/apps/library/test/architecture/support/eslint.ts
  - bookhub/apps/library/test/architecture/layers.test.ts
  - bookhub/apps/library/test/architecture/workspace.test.ts
  - bookhub/apps/library/test/check-doc-paths.ts
  - bookhub/apps/library/test/check-doc-path-cases.ts
  - bookhub/apps/library/test/doc-path-cases
  - docs/architecture.md
  - docs/wire-contract.md
  - docs/idempotency.md
  - bookhub/README.md
  - bookhub/apps/library/README.md
  - .claude/skills/symmetry/SKILL.md
  - .claude/skills/symmetry/examples.md
key_decisions:
  - Второй it «семь документов дают ноль сообщений» в doc-links.test.ts не написан. Настоящие документы проверяет только lint:docs, как src проверяет только lint, а тесты layers и workspace гоняют лишь образцы; второй механизм над теми же документами нарушил бы симметрию
  - Неоднозначные имена .ts при переписывании: образцы test/architecture/cases/ отброшены, затем файлы test/; src/index.ts (3 места) оставлен кодом как шаблон точки входа каждого пакета; loan.controller.ts:15 (2 места) не тронут по пункту плана о путях с :номер
  - Тест образцов собирает процессор с теми же опциями, что .remarkrc.mjs, а не импортирует его: без allowJs проверка типов Vitest не принимает импорт .mjs. Ожидание — точный текст сообщения «Cannot find file `<цель ссылки как записана>`», строка и столбец
  - bookhub/nx.json не менялся: записей targetDefaults, нужных только старой цепочке, нет
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T06: Пути в семи документах переписаны ссылками markdown (437 путей) и проверяются remark-validate-links в задаче Nx lint:docs, от которой зависит lint приложения. Образцы битых ссылок проверяет тест Vitest test/architecture/doc-links.test.ts. check-doc-paths, check-doc-path-cases, doc-path-cases и test:legacy удалены; test всех частей теперь только сборка задач Nx.

**Пути в семи документах переписаны ссылками markdown (437 путей) и проверяются remark-validate-links в задаче Nx lint:docs, от которой зависит lint приложения. Образцы битых ссылок проверяет тест Vitest test/architecture/doc-links.test.ts. check-doc-paths, check-doc-path-cases, doc-path-cases и test:legacy удалены; test всех частей теперь только сборка задач Nx.**

## What Happened

Зависимости @project/library, точные версии: remark-cli 12.0.1, remark 15.0.1, remark-validate-links 13.1.0, vfile 6.0.3 (её ставит remark). Настройка bookhub/apps/library/.remarkrc.mjs: remark-validate-links с repository: false и root = корень репозитория, вычисленный от файла. Script lint:docs запускает remark с --rc-path .remarkrc.mjs --frail --quiet --no-stdout по семи документам относительными путями. В nx.targets: lint:docs { cache: false } и lint { dependsOn: [lint:docs] }; test — nx:noop с dependsOn test:unit, test:architecture и test:memory.

Переписывание путей. Перед удалением check-doc-paths запущен (DOC PATHS PASSED 455 paths in 7 docs). Его копия во /tmp/t06 выписала список признанных путей с позициями. Одноразовый скрипт /tmp/t06/rewrite.mjs в репозиторий не положен. Он разбирает документы в mdast через remark и берёт только inlineCode вне ссылок, поэтому огороженные блоки кода и уже существующие ссылки не затронуты. Пути признаются по правилам check-doc-paths: корни bookhub, docs, spike и .claude, имена .ts по хвосту в bookhub, те же пропуски по символам. Форма: файл → [имя файла](относительный путь от документа), каталог → [путь как записан](путь/), якорь #… сохраняется.

Переписано путей по документам: docs/architecture.md — 109, docs/wire-contract.md — 81, docs/idempotency.md — 17, bookhub/apps/library/README.md — 82, bookhub/README.md — 19, .claude/skills/symmetry/SKILL.md — 9, .claude/skills/symmetry/examples.md — 120; всего 437. В числе — пути, добавленные в тех же документах при правке текста ниже.

Неоднозначные имена .ts решены по контексту. Образцы test/architecture/cases/ отброшены: документы говорят о файлах приложения, а одинаковые имена у образцов появились в T04. Если после этого вариантов оставалось несколько, отброшены файлы test/. Так app.ts → src/app.ts (в контексте он стоит рядом с main.ts как корневой файл src). Не тронуты: src/index.ts в трёх местах (architecture.md:61 и 91, wire-contract.md:383) — это шаблон «точка входа каждого пакета» без единственной цели. Не тронут и loan.controller.ts:15 в двух местах (wire-contract.md:297 и 424): план велит путей с :номер не трогать, рядом стоит непризнанный book.controller.ts:23,29,30,36.

Текст документов. Library README: test собирается из трёх задач уровней; test:legacy и пункт check:docs:paths заменены абзацем о lint:docs; описание test/architecture дополнено doc-links.test.ts и cases/docs/; строки о check-doc-paths.ts и check-doc-path-cases.ts удалены из списка файлов test/. bookhub/README: «и ещё test:legacy» заменено на «его lint зависит от lint:docs», у test:architecture добавлены ссылки в документах. docs/architecture.md: в «Раскладке проверок» к уровню architecture приложения добавлен doc-links.test.ts с образцами cases/docs/.

Образцы. doc-path-cases/{anchored,link,ts-suffix} перенесены через git mv в test/architecture/cases/docs/{missing-file,missing-link,missing-ts}, expected.txt удалены через git rm. Битые пути в образцах переписаны ссылками: несуществующий файл bookhub (packages/vanished/src/index.ts), несуществующий .md (../gone/notes.md), несуществующий .ts (book.vanished-handler.ts), в строке 5 каждого. Живые ссылки — в строке 3. Тест doc-links.test.ts повторяет форму layers и workspace: таблица CASES, проверка «каталог на образец, лишних нет», it.each. Каждый образец обрабатывается через remark().use(remarkValidateLinks, { repository: false, root }) с VFile на настоящем пути. Ожидается ровно одно сообщение с ruleId missing-file, строкой, столбцом и точным текстом «Cannot find file `…`»; ноль сообщений — отдельный провал. Для caseNames тип CaseLevel в support/eslint.ts расширен значением "docs".

Удалено: test/check-doc-paths.ts, test/check-doc-path-cases.ts, doc-path-cases/ с expected.txt, scripts check:docs:paths, check:docs:paths:cases и test:legacy, цель test:legacy и её место в dependsOn у test. В tsconfig.json приложения теперь include: ["src"] без exclude, dist/test больше не собирается (устаревший dist/test удалён локально). Записей targetDefaults в bookhub/nx.json, нужных только старой цепочке, не нашлось: test:legacy задавался в package.json приложения, остальные записи нужны новой схеме; nx.json не менялся. Чтобы поиск check- и smoke в test/ был пуст, в комментариях layers.test.ts и workspace.test.ts имена прежних бегунов заменены описанием. Удалён и устаревший неотслеживаемый остаток сборки packages/core/dist/test/check-pipeline.*.

Ловушка Nx записана как L012: nx run library:lint:docs разбирается как цель lint с конфигурацией docs. Команды verify из плана зелёные через dependsOn, а точная цель — npx nx run @project/library:lint:docs.

## Verification

nx show project library: test = nx:noop с dependsOn [test:unit, test:architecture, test:memory]; lint зависит от lint:docs; lint:docs без кэша. lint:docs зелёный и как library:lint:docs (через lint), и как точная цель @project/library:lint:docs. test:architecture зелёный (30 случаев, из них 4 — doc-links). Полный npx nx run-many -t build lint test --skip-nx-cache зелёный. Все проекты Vitest приложения: 357 случаев, ошибок типов нет. Файлы и scripts удалены (test ! -e, ! grep). Поиск check- и smoke в bookhub/apps/library/test и bookhub/packages/*/test пуст; в package.json всех пяти частей нет scripts check:*, smoke и readme:*. Ручная проверка: ссылка в docs/idempotency.md временно заменена на wire-contract-gone.md, @project/library:lint:docs упал с exit 1 и сообщением missing-file «Cannot find file `wire-contract-gone.md`; did you mean `wire-contract.md`» в 7:270; файл восстановлен и побайтно сверен с копией.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx show project library --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const t=JSON.parse(s).targets;for(const k of ["test","lint","lint:docs"]){const x=t[k];console.log(k, x.executor, JSON.stringify(x.dependsOn), "cache="+x.cache)}})'` | 0 | ✅ pass | 354ms |
| 2 | `cd bookhub && npx nx run library:lint:docs` | 0 | ✅ pass | 1531ms |
| 3 | `cd bookhub && npx nx run library:test:architecture` | 0 | ✅ pass | 2755ms |
| 4 | `cd bookhub && npx nx run @project/library:lint:docs` | 0 | ✅ pass | 659ms |
| 5 | `cd bookhub && npx nx run-many -t build lint test --skip-nx-cache` | 0 | ✅ pass | 5283ms |
| 6 | `test ! -e bookhub/apps/library/test/check-doc-paths.ts` | 0 | ✅ pass | 1ms |
| 7 | `test ! -e bookhub/apps/library/test/doc-path-cases` | 0 | ✅ pass | 1ms |
| 8 | `! grep -q 'test:legacy' bookhub/apps/library/package.json` | 0 | ✅ pass | 1ms |
| 9 | `! grep -q 'check:' bookhub/apps/library/package.json` | 0 | ✅ pass | 2ms |
| 10 | `cd bookhub/apps/library && PERSISTENCE=memory npx vitest run --project contract --project e2e --project unit --project architecture --reporter=dot` | 0 | ✅ pass | 1879ms |

## Deviations

Небольшие правки вне списка файлов плана, все нужны его же пунктам. В test/architecture/support/eslint.ts CaseLevel расширен значением "docs" для caseNames. В комментариях layers.test.ts и workspace.test.ts имена прежних бегунов (check-imports, check-boundary-cases) заменены описанием, иначе поиск check- в test/ из пункта «Итог» не пуст. Текст README и architecture.md о test:legacy, check:docs:paths и doc-path-cases переписан под lint:docs и doc-links.test.ts: иначе документы ссылались бы на удалённые файлы. Второй it с семью документами не написан; план разрешает это при записи выбора в итог (см. keyDecisions). Во всех трёх случаях человек не спрашивался: unit автономный, решения приняты по правилу симметрии и пунктам плана.

## Known Issues

Команды verify плана npx nx run library:lint:docs и library:test:architecture Nx разбирает как цели lint и test с конфигурацией docs и architecture. Зелёные они через dependsOn, а точная цель задаётся полным именем проекта @project/library:lint:docs (L012). Запись L004 в KNOWLEDGE.md описывает прежний check-doc-paths и теперь устарела; в рамках задачи она не правилась.

## Files Created/Modified

- `bookhub/apps/library/.remarkrc.mjs`
- `bookhub/apps/library/package.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/apps/library/tsconfig.json`
- `bookhub/apps/library/test/architecture/doc-links.test.ts`
- `bookhub/apps/library/test/architecture/cases/docs/missing-file/doc.md`
- `bookhub/apps/library/test/architecture/cases/docs/missing-link/doc.md`
- `bookhub/apps/library/test/architecture/cases/docs/missing-ts/doc.md`
- `bookhub/apps/library/test/architecture/support/eslint.ts`
- `bookhub/apps/library/test/architecture/layers.test.ts`
- `bookhub/apps/library/test/architecture/workspace.test.ts`
- `bookhub/apps/library/test/check-doc-paths.ts`
- `bookhub/apps/library/test/check-doc-path-cases.ts`
- `bookhub/apps/library/test/doc-path-cases`
- `docs/architecture.md`
- `docs/wire-contract.md`
- `docs/idempotency.md`
- `bookhub/README.md`
- `bookhub/apps/library/README.md`
- `.claude/skills/symmetry/SKILL.md`
- `.claude/skills/symmetry/examples.md`
<!-- gsd:state-version=646:1 -->
