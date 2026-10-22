---
id: T04
parent: S04
milestone: M002
key_files:
  - bookhub/README.md
  - bookhub/apps/library/test/readme-blocks.ts
  - bookhub/apps/library/test/check-doc-paths.ts
  - bookhub/apps/library/README.md
  - bookhub/apps/library/package.json
  - bookhub/packages/core/package.json
  - bookhub/packages/transport/http/package.json
  - bookhub/packages/persistence/memory/package.json
key_decisions:
  - «Может зависеть от» считается по семантике Nx: часть проходит каждое правило с меткой источника (onlyDependOnLibsWithTags, notDependOnLibsWithTags, «*» поддержан); правила нет — ни от одной части; сама часть в списке не стоит
  - Отказ источника в генераторе README снимает только его блоки: остальные блоки файла сверяются, поэтому устаревший блок не прячется за упавшим бегуном; при любом отказе ничего не пишется
  - Конфиг ESLint (ESM) грузится один раз до рендера, только если в файле есть блок parts; main стала async
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: Корневой bookhub/README.md с таблицей частей, которую генератор readme-blocks строит из package.json частей и depConstraints в bookhub/eslint.config.mjs; генератор по умолчанию держит оба README (README BLOCKS PASSED 65 blocks in 2 files), а check:docs:paths проверяет 7 документов (DOC PATHS PASSED 512 paths in 7 docs)

**Корневой bookhub/README.md с таблицей частей, которую генератор readme-blocks строит из package.json частей и depConstraints в bookhub/eslint.config.mjs; генератор по умолчанию держит оба README (README BLOCKS PASSED 65 blocks in 2 files), а check:docs:paths проверяет 7 документов (DOC PATHS PASSED 512 paths in 7 docs)**

## What Happened

Прочитаны readme-blocks.ts (T03), bookhub/eslint.config.mjs, nx.json, pnpm-workspace.yaml, package.json четырёх частей, README приложения, D084/D088/D090 и скил symmetry.

1. Поле `description` (одна строка по нынешним файлам части) добавлено в package.json @bookhub/library, @bookhub/core, @bookhub/transport-http и @bookhub/persistence-memory — после name/version; остальные поля и порядок не тронуты, pnpm-lock.yaml не менялся.
2. В readme-blocks.ts добавлен многострочный блок `parts`. Каталоги частей ищутся так же, как в pnpm-workspace.yaml: прямые потомки bookhub/apps и любой каталог под bookhub/packages с package.json, без node_modules и dist. Порядок: сначала приложения, затем пакеты, внутри — по пути. `depConstraints` правила @nx/enforce-module-boundaries берётся динамическим import() файла bookhub/eslint.config.mjs по pathToFileURL; при module node16 вызов остаётся настоящим import(). Столбец «Может зависеть от» — существующие части, кроме самой части, у которых есть метка из onlyDependOnLibsWithTags каждого правила с меткой части и нет метки из notDependOnLibsWithTags; если правила нет или набор пуст — «—». Таблица записана той же формой, что в docs/architecture.md: имя, путь со слешем и метки в обратных кавычках, `|` в описании экранируется. Конфиг грузится заранее и один раз (Sources.loadParts), поэтому main стала асинхронной. Отказы: `README PART INCOMPLETE <путь> <поле>` (name, description, nx.tags), `README SOURCE FAILED parts <путь>/package.json` (битый JSON), `README SOURCE FAILED parts bookhub/eslint.config.mjs import|@nx/enforce-module-boundaries`. SourceFailure теперь несёт список строк. Файлы по умолчанию — bookhub/README.md и bookhub/apps/library/README.md.
3. Написан bookhub/README.md: что такое bookhub; раскладка (apps/, packages/ по ответственности, внутри — по технологии; новая область — модуль внутри library; корневой package.json без scripts по D084); команды из корня bookhub/ той же формы, что в README приложения (pnpm install --frozen-lockfile, npx nx run-many -t build lint test, npx nx graph, npx nx run @bookhub/library:test, pnpm --filter @bookhub/library readme:generate); что проверяет каждая задача; Nx Cloud, daemon и аналитика выключены; блок parts; итоги проверок через блоки passed:library/check-imports, check-boundary-cases, check-workspace, smoke и persistence-memory/check-machinery; относительные ссылки на README приложения, docs/architecture.md и docs/wire-contract.md. После этого запущен readme:generate: README BLOCKS WRITTEN 65 blocks in 2 files.
4. В README приложения простой текст «bookhub/README.md» (оставлен T03) стал ссылкой [`bookhub/README.md`](../../README.md). Раздел «Блоки README» и пункт 5 цепочки test дополнены: генератор держит оба файла, есть блок parts и отказ README PART INCOMPLETE. Без этого раздел описывал бы генератор неверно.
5. bookhub/README.md добавлен в список DOCS в check-doc-paths.ts. Упоминание каталога bookhub/.nx убрано из README: проверка путей этот каталог не обходит.
6. Ручные негативные проверки на bookhub/packages/core/package.json; после каждой файл восстановлен из копии байт в байт:
- без description: `README PART INCOMPLETE bookhub/packages/core description`, `README BLOCKS FAILED 1 problems`, exit=1;
- метка scope:core заменена на scope:transport: на первом прогоне вышла только строка `README SOURCE FAILED library/check-workspace exit=1`. check-workspace тоже следит за метками, а генератор при отказе источника пропускал все блоки файла, и устаревший parts не был виден. Отказ источника теперь ловится по каждому блоку: снимаются только блоки этого источника, остальные блоки файла сверяются, а при любом отказе ничего не пишется. Повторный прогон: `README SOURCE FAILED library/check-workspace exit=1`, `README BLOCK STALE bookhub/README.md parts`, `README BLOCKS FAILED 2 problems`, exit=1;
- после восстановления: README BLOCKS PASSED 65 blocks in 2 files, exit=0.
7. check:readme:cases 4/4, check:readme, check:docs:paths и nx run-many -t build lint test --skip-nx-cache — зелёные, 10 задач у 4 частей.

## Verification

Сборка @bookhub/library; check:readme → README BLOCKS PASSED 65 blocks in 2 files; check:docs:paths → DOC PATHS PASSED 512 paths in 7 docs; все grep-проверки плана прошли; `pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache` → Successfully ran targets build, lint, test for 4 projects (10 задач). Вручную: удалённый description → README PART INCOMPLETE bookhub/packages/core description (exit 1); сменённая метка → README BLOCK STALE bookhub/README.md parts (exit 1); после возврата — PASSED.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub --filter @bookhub/library build` | 0 | pass | 96ms |
| 2 | `pnpm -C bookhub --filter @bookhub/library run check:readme` | 0 | pass | 1750ms |
| 3 | `pnpm -C bookhub --filter @bookhub/library run check:docs:paths` | 0 | pass | 49ms |
| 4 | `test -s bookhub/README.md` | 0 | pass | 2ms |
| 5 | `grep -q 'generated:parts' bookhub/README.md` | 0 | pass | 2ms |
| 6 | `grep -q 'nx run-many -t build lint test' bookhub/README.md` | 0 | pass | 2ms |
| 7 | `grep -q 'bookhub/README.md' bookhub/apps/library/test/check-doc-paths.ts` | 0 | pass | 2ms |
| 8 | `grep -q '"description"' bookhub/packages/core/package.json` | 0 | pass | 2ms |
| 9 | `! grep -q 'shared/' bookhub/README.md` | 0 | pass | 2ms |
| 10 | `! grep -q '"scripts"' bookhub/package.json` | 0 | pass | 2ms |
| 11 | `pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache` | 0 | pass | 4324ms |

## Deviations

По плану смена метки должна была дать README BLOCK STALE bookhub/README.md parts. Первый прогон дал только README SOURCE FAILED library/check-workspace: генератор T03 при отказе любого бегуна пропускал все блоки файла. Обработка отказа перенесена с файла на блок (readme-blocks.ts, файл из списка задачи). После этого выходят обе строки. Решение исполнителя ради критерия плана, без решения человека. Кроме того, сверх шага 5 раздел «Блоки README» и пункт 5 цепочки test в README приложения дополнены блоком parts и вторым файлом по умолчанию, чтобы README не описывал генератор неверно.

## Known Issues

Постоянного примера-нарушения для parts в readme-cases нет: блок читает живое дерево, а не файлы примера; ветка проверена вручную, как требует план (шаг 7).

## Files Created/Modified

- `bookhub/README.md`
- `bookhub/apps/library/test/readme-blocks.ts`
- `bookhub/apps/library/test/check-doc-paths.ts`
- `bookhub/apps/library/README.md`
- `bookhub/apps/library/package.json`
- `bookhub/packages/core/package.json`
- `bookhub/packages/transport/http/package.json`
- `bookhub/packages/persistence/memory/package.json`
<!-- gsd:state-version=271:1 -->
