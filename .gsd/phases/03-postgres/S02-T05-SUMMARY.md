---
id: T05
parent: S02
milestone: M003
key_files:
  - docs/architecture.md
  - bookhub/README.md
  - bookhub/apps/library/README.md
key_decisions:
  - Таблица правил внутри приложения: столбцы «Правило | Что запрещает | Правило ESLint». Имена смыслов прежние и совпадают с префиксом сообщения ESLint и с именем каталога образца в test/architecture/cases/layers
  - lint:docs упомянут только как задача, без пути к ещё не созданной настройке remark: этого требует прежний check-doc-paths
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T05: В docs/architecture.md §1 появился подраздел «Раскладка проверок»: уровни и папки, инструменты, задачи Nx, ссылки на D094–D096. Список правил check-imports стал таблицей правил ESLint, а README описывают проверки по уровням и дают команды nx show projects и test:memory

**В docs/architecture.md §1 появился подраздел «Раскладка проверок»: уровни и папки, инструменты, задачи Nx, ссылки на D094–D096. Список правил check-imports стал таблицей правил ESLint, а README описывают проверки по уровням и дают команды nx show projects и test:memory**

## What Happened

Новый подраздел «### Раскладка проверок» в docs/architecture.md стоит в конце §1, перед «## 2. Владение портами»; номера разделов не менялись. В нём:
- где лежат проверки: дерево test/ у каждой части, §6 описывает только src/. Образцы: Nomulus core/src/test/java/google/registry, eshop Ordering.UnitTests/Domain и Application, отдельные проекты Ordering.UnitTests и Ordering.FunctionalTests. Пути сверены в ../references;
- таблица уровней unit, contract, e2e и architecture: папка, раскладка, что проверяет. Окончание *.test.ts;
- конкретные пути проверок @project/library и пакетов;
- инструменты: Vitest 5 с проектом на уровень и unplugin-swc; vitest-mock-extended с mock<LoanRepository>() рядом с образцом eshop Substitute.For<IOrderRepository>() (NewOrderCommandHandlerTest.cs:17, строка сверена); eslint-plugin-boundaries и @nx/enforce-module-boundaries; remark-validate-links;
- задачи Nx: test:unit и test:architecture по разу; test:memory — contract и e2e при PERSISTENCE=memory; test — nx:noop с dependsOn; test:pglite и test:postgres в S04 и S05; lint:docs только как задача, без пути к файлу;
- ссылки на D094, D095 и D096.

Переписаны места, где действующим средством назван check-imports или pnpm check:imports:
- §1: абзац «Статус» о живых числах — списки случаев теперь имена describe и it;
- project-entry — теперь no-restricted-imports;
- зона импорта папок семейств — элементы eslint-plugin-boundaries;
- фраза «первые три строки…»;
- список правил check-imports стал таблицей «Правило | Что запрещает | Правило ESLint». Смыслы прежние; для каждого указано правило в bookhub/eslint.config.mjs: no-unknown-files, no-unknown-dependencies, boundaries/dependencies с префиксом сообщения или отказом по умолчанию, no-restricted-imports. Ссылки на образцы в test/architecture/cases/layers и тест layers.test.ts;
- §2: пункт «Проверка» — теперь задача lint и образцы layers;
- §7: паспорт — теперь «ESLint, правило project-package».

Абзац о двух проверках импортов уже был переведён на ESLint в T04 и остался как есть. Упоминаний check-imports в документе не осталось.

README:
- bookhub/README.md: в блок команд добавлены npx nx show projects и npx nx run @project/library:test:memory. Пункт test описывал устаревшую цепочку проверок импортов, границ, графа и прогона. Теперь он про noop-задачу из задач уровней, пути test/unit, test/contract, test/e2e/book.test.ts, test/e2e/loan.test.ts, test/architecture у приложения и test/unit у пакетов и ссылку на docs/architecture.md «Раскладка проверок». Добавлен абзац о том, что число случаев даёт npx vitest list, а README его не пишет;
- bookhub/apps/library/README.md: команда test:memory и ссылка на подраздел. Остальной смысловой текст о уровнях там уже был после T01–T04.

В .claude/skills/symmetry/*.md удалённые бегуны не упоминаются, правка не понадобилась. Каждый новый путь в обратных кавычках существует: check-doc-paths прошёл 455 путей в 7 документах.

## Verification

nx run-many -t build lint test из bookhub/ без кэша зелёный: 5 проектов, unit, contract, e2e и architecture. test:legacy прошёл: DOC PATH CASES 3/3 и DOC PATHS PASSED 455 paths in 7 docs. Отдельными grep подтверждено:
- check-imports в docs/architecture.md нет;
- check:imports в обоих README нет;
- подраздел «Раскладка проверок» есть.
Пути к референсам (eshop, nomulus) сверены ls и sed по ../references.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `require("child_process").execFileSync("npx", ["nx", "run-many", "-t", "build", "lint", "test", "--skip-nx-cache", "--output-style=static"], { cwd: "bookhub", stdio: "inherit" });` | 0 | ✅ pass | 4902ms |
| 2 | `! grep -q 'check-imports' docs/architecture.md` | 0 | ✅ pass | 2ms |
| 3 | `! grep -q 'check:imports' bookhub/README.md` | 0 | ✅ pass | 2ms |
| 4 | `! grep -q 'check:imports' bookhub/apps/library/README.md` | 0 | ✅ pass | 2ms |
| 5 | `grep -q 'Раскладка проверок' docs/architecture.md` | 0 | ✅ pass | 1ms |

## Deviations

План велел убрать из README упоминания check:* как действующих команд. check:docs:paths и check:docs:paths:cases (test:legacy) оставлены: они действительно работают до T06, и план сам опирается на них как на проверку путей в этой задаче. Если убрать их сейчас, README описывал бы несуществующее состояние. Уберёт T06 вместе с переходом на remark. В плане команда записана как npx nx run library:test:memory; в README стоит настоящее имя проекта — npx nx run @project/library:test:memory.

## Known Issues

Упоминания test:legacy, check-doc-paths и doc-path-cases в README приложения остаются до T06: это действующие проверки.

## Files Created/Modified

- `docs/architecture.md`
- `bookhub/README.md`
- `bookhub/apps/library/README.md`
<!-- gsd:state-version=594:1 -->
