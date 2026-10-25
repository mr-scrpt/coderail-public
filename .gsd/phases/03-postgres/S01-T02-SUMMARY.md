---
id: T02
parent: S01
milestone: M003
key_files:
  - bookhub/packages/identity/package.json
  - bookhub/packages/identity/tsconfig.json
  - bookhub/packages/identity/src/index.ts
  - bookhub/packages/identity/src/project-identity.ts
  - bookhub/apps/library/package.json
  - bookhub/apps/library/tsconfig.json
  - bookhub/pnpm-lock.yaml
  - bookhub/eslint.config.mjs
  - bookhub/apps/library/test/check-boundary-cases.ts
  - bookhub/apps/library/test/boundary-cases/package-identity/expected.txt
  - bookhub/apps/library/test/boundary-cases/package-identity/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/package-identity/packages/persistence/memory/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/package-identity/packages/transport/http/src/boundary-case.ts
  - bookhub/apps/library/test/check-workspace.ts
  - bookhub/apps/library/test/check-imports.ts
  - bookhub/apps/library/test/import-cases/project-package/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/import-cases/project-package/expected.txt
  - bookhub/apps/library/src/bootstrap/config/app-identity.constant-tuning.ts
  - bookhub/apps/library/.env.example
  - docs/architecture.md
  - bookhub/README.md
  - bookhub/apps/library/README.md
key_decisions:
  - Ребро library → identity внесено в EDGES уже в T02: Nx строит его (static) по одной записи в package.json, импорт для этого не нужен.
  - @project/identity разрешён в check-imports только слою infrastructure, отдельной константой PROJECT_IDENTITY. В domain, application и api он остаётся нарушением project-package (D093).
  - APP записан многострочно, как соседние SERVER и LOAN_PERIOD (по скилу symmetry). Описание вида *.constant-tuning.ts в architecture.md §6 и в README расширено с «числа» до «постоянные» и упоминает APP, иначе вид расходился бы с содержимым.
  - В README приложения локальный файл назван `.env` без пути: check:docs:paths проверяет пути bookhub/... по диску, и полный путь к игнорируемому файлу дал бы ложно зелёный прогон, а в чистом клоне упал бы (L007).
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: Добавлен паспорт проекта @project/identity (PROJECT = { name: "bookhub", errorTypeBase: "urn:bookhub:error" }, метка scope:identity, берут только приложения и слой infrastructure). Добавлены паспорт приложения APP = { name: "library" }, файл .env.example и запуск start через --env-file-if-exists=.env. Границы Nx и check-imports закреплены постоянными примерами: BOUNDARY 6/6, IMPORT 12/12, WORKSPACE 5 проектов и 6 рёбер. Smoke 125/125 совпадает с эталоном HEAD построчно.

**Добавлен паспорт проекта @project/identity (PROJECT = { name: "bookhub", errorTypeBase: "urn:bookhub:error" }, метка scope:identity, берут только приложения и слой infrastructure). Добавлены паспорт приложения APP = { name: "library" }, файл .env.example и запуск start через --env-file-if-exists=.env. Границы Nx и check-imports закреплены постоянными примерами: BOUNDARY 6/6, IMPORT 12/12, WORKSPACE 5 проектов и 6 рёбер. Smoke 125/125 совпадает с эталоном HEAD построчно.**

## What Happened

Шаг 0. Эталон снят так: git archive HEAD (bookhub, docs, .claude) в ~/.cache/coderail-t02/before, затем install --offline --frozen-lockfile и run-many build lint test --skip-nx-cache. Всё зелёное. Получено SMOKE PASSED 125/125 (126 строк SMOKE) и MACHINERY 9/9 и 16/16 (27 строк).

Шаг 1. Пакет bookhub/packages/identity сделан по образцу core. package.json: @project/identity, 0.0.0, описание из плана, private, поля main/types/exports как у core, скрипты build и lint, в devDependencies eslint 10.13.0 и typescript 5.9.3, nx.tags scope:identity. tsconfig.json скопирован у core. В src/project-identity.ts лежит PROJECT, src/index.ts реэкспортирует его.

Шаг 2. В apps/library/package.json добавлена зависимость "@project/identity": "workspace:*", в tsconfig.json — ссылка на ../../packages/identity. После pnpm install --offline в lockfile появилось 12 новых строк.

Шаг 3. В eslint.config.mjs добавлено ограничение { sourceTag: "scope:identity", onlyDependOnLibsWithTags: [] }, а scope:identity внесён в список type:app. Ограничения фундамента не менялись. Добавлен постоянный пример boundary-cases/package-identity: три файла boundary-case.ts в core, persistence/memory и transport/http, каждый с import "@project/identity". expected.txt снят с живого прогона: временно поставил строку правильного формата, и бегун показал фактические строки в got=. Все три строки — нарушения метки, ни одной Circular: core «cannot depend on any libs with tags», persistence и transport «can only depend on libs tagged with "scope:core"». В RULES файла check-boundary-cases.ts добавлен package-identity.

Шаг 4. По nx graph видно, что Nx строит ребро @project/library → @project/identity (static) по одной записи в package.json. Поэтому ребро внесено в EDGES уже сейчас, без подделки. Там же добавлены @project/identity: [], TAGS scope:identity и CACHE build/lint true.

Шаг 5. В check-imports.ts добавлена константа PROJECT_IDENTITY. В слое infrastructure она разрешена (name !== PROJECT_IDENTITY && не адаптерный префикс); в domain, application и api остаётся нарушением project-package. В import-cases/project-package/.../create-book.command-handler.ts первой строкой добавлен import "@project/identity". expected.txt переписан по живому выводу: добавилась ровно одна строка, `... create-book.command-handler.ts -> @project/identity (project-package)`.

Шаг 6. Создан bootstrap/config/app-identity.constant-tuning.ts с APP = { name: "library" } as const, многострочно, как соседние SERVER и LOAN_PERIOD.

Шаг 7. Создан .env.example со строкой PORT=3000. Корневой .gitignore проверен и не менялся: .env игнорируется, .env.example нет. Скрипт start заменён на `node --env-file-if-exists=.env dist/src/main.js`. Ручная проверка через gsd_exec: в локальный .env записан PORT=A (свободный порт). `pnpm start` слушал A и ответил 200 `{"items":[],"nextPageToken":"","totalSize":0}` на GET /books?pageSize=1&pageToken=&skip=0&sortKey=title&sortDir=asc; на B ответа не было. `PORT=B pnpm start` слушал B (200), A не отвечал: переменная из команды главнее файла. Оба процесса остановлены через группу процессов, слушателей не осталось. Две первые попытки упали по моей ошибке в скрипте проверки: pkill -f совпал с командой самого скрипта, потом env получил лишний аргумент. Проект тут ни при чём. Локальный .env после проверки удалён (он игнорируется и в keyFiles не входит).

Шаг 8. docs/architecture.md §1 дополнен:
- таблица слоёв: infrastructure берёт и @project/identity;
- блок раскладки: строка identity/;
- абзац про паспорт PROJECT и паспорт APP;
- таблица частей: строка @project/identity, scope:identity у library;
- таблица «Откуда → Куда можно»: строка @project/identity, фундамент — «паспорт — нет», infrastructure — плюс @project/identity, «первые три строки» вместо двух;
- описание правила project-package.
В README приложения в раздел запуска добавлены .env.example, .env и правило «переменная команды главнее файла»; в абзац про импорты внесён паспорт. После сборки выполнен readme:generate (65 блоков в 2 файлах). Таблица частей в bookhub/README.md перегенерирована, в абзац раскладки добавлено упоминание packages/identity/.

Шаг 9. Общая команда на рабочем дереве зелёная: 12 задач на 5 проектах. Дерево будущего коммита собрано так: временный GIT_INDEX_FILE, read-tree HEAD, add всех keyFiles, write-tree, git archive bookhub docs .claude. Вне keyFiles в рабочем дереве изменений нет, файла .env в дереве нет. На этом дереве install --offline --frozen-lockfile и run-many build lint test --skip-nx-cache зелёные: BOUNDARY CASES PASSED 6/6, IMPORT CASES PASSED 12/12, WORKSPACE PASSED 5 projects 6 edges, DOC PATHS PASSED 517 paths in 7 docs, README BLOCKS PASSED 65. Строки SMOKE (126) и MACHINERY (27) совпали с эталоном построчно. Остальные строки полного лога smoke отличаются только pid, временем Nest и каталогом в стеке. Временные каталоги удалены.

## Verification

Verify-команда плана выполнена по частям, каждая часть — отдельный вызов gsd_exec с кодом 0: install --frozen-lockfile --offline; nx run-many -t build lint test --skip-nx-cache; grep urn:bookhub:error в project-identity.ts; grep scope:identity в eslint.config.mjs; наличие package-identity/expected.txt; grep name: "library" в app-identity.constant-tuning.ts; grep ^PORT= в .env.example; grep env-file-if-exists=.env в package.json; .env игнорируется; .env.example не игнорируется.

Отдельно проверено составными скриптами, которые не внесены в таблицу доказательств (gsd_exec 4ce5e4fb и a52ea9a2):
- дерево будущего коммита, собранное временным индексом из HEAD и keyFiles, зелёное целиком;
- на нём BOUNDARY 6/6, IMPORT 12/12, WORKSPACE 5 projects 6 edges, DOC PATHS 517 и README 65;
- строки SMOKE (126) и MACHINERY (27) равны эталону HEAD.

Ручная проверка .env (gsd_exec 1ce933ab): без переменной сервер слушает порт из файла, с PORT=B в команде — порт B; оба раза ответ 200 на GET /books.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub install --frozen-lockfile --offline` | 0 | pass | 23ms |
| 2 | `pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache` | 0 | pass | 4621ms |
| 3 | `grep -q 'urn:bookhub:error' bookhub/packages/identity/src/project-identity.ts` | 0 | pass | 2ms |
| 4 | `grep -q 'scope:identity' bookhub/eslint.config.mjs` | 0 | pass | 3ms |
| 5 | `test -f bookhub/apps/library/test/boundary-cases/package-identity/expected.txt` | 0 | pass | 3ms |
| 6 | `grep -q 'name: "library"' bookhub/apps/library/src/bootstrap/config/app-identity.constant-tuning.ts` | 0 | pass | 2ms |
| 7 | `grep -q '^PORT=' bookhub/apps/library/.env.example` | 0 | pass | 2ms |
| 8 | `grep -q 'env-file-if-exists=.env' bookhub/apps/library/package.json` | 0 | pass | 2ms |
| 9 | `git check-ignore -q bookhub/apps/library/.env` | 0 | pass | 2ms |
| 10 | `! git check-ignore -q bookhub/apps/library/.env.example` | 0 | pass | 2ms |

## Deviations

По смыслу план не нарушен; правки сделаны сверх буквы плана.
- В architecture.md абзац про паспорт говорит только то, что уже правда: «берут только приложения, фундамент не знает». Передача значений в пакеты через register(options) появится в T03.
- Кроме §1, изменена строка вида *.constant-tuning.ts в §6 architecture.md и в каталоге видов README приложения: туда добавлен APP. В README приложения в абзац про импорты добавлен паспорт, в bookhub/README.md — фраза о packages/identity/ в абзаце раскладки. Все эти файлы уже были в списке Files плана.
- Локальный .env после ручной проверки удалён, чтобы в рабочей копии не остался случайный порт.

## Known Issues

Нет. У APP пока нет потребителей: по плану их добавят журнал и события в M004. У PROJECT тоже нет потребителей: его возьмут memory-*-event.record.ts в T03.

## Files Created/Modified

- `bookhub/packages/identity/package.json`
- `bookhub/packages/identity/tsconfig.json`
- `bookhub/packages/identity/src/index.ts`
- `bookhub/packages/identity/src/project-identity.ts`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/tsconfig.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/eslint.config.mjs`
- `bookhub/apps/library/test/check-boundary-cases.ts`
- `bookhub/apps/library/test/boundary-cases/package-identity/expected.txt`
- `bookhub/apps/library/test/boundary-cases/package-identity/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/package-identity/packages/persistence/memory/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/package-identity/packages/transport/http/src/boundary-case.ts`
- `bookhub/apps/library/test/check-workspace.ts`
- `bookhub/apps/library/test/check-imports.ts`
- `bookhub/apps/library/test/import-cases/project-package/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/import-cases/project-package/expected.txt`
- `bookhub/apps/library/src/bootstrap/config/app-identity.constant-tuning.ts`
- `bookhub/apps/library/.env.example`
- `docs/architecture.md`
- `bookhub/README.md`
- `bookhub/apps/library/README.md`
<!-- gsd:state-version=594:1 -->
