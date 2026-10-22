---
id: T05
parent: S04
milestone: M002
key_files:
  - bookhub/apps/library/test/doc-path-cases/anchored/expected.txt
  - bookhub/apps/library/test/doc-path-cases/link/expected.txt
  - bookhub/apps/library/test/doc-path-cases/ts-suffix/expected.txt
  - bookhub/apps/library/test/readme-cases/kind-missing/expected.txt
  - bookhub/apps/library/test/readme-cases/stale/expected.txt
  - bookhub/apps/library/test/readme-cases/unclosed/expected.txt
  - bookhub/apps/library/test/readme-cases/unknown/expected.txt
key_decisions:
  - Приёмку «с чистого листа» дополнительно проверять на дереве HEAD (git archive во временный каталог), а не только на рабочем дереве: неотслеживаемые файлы делают прогон в рабочем дереве ложно зелёным
  - 7 эталонов expected.txt, созданных в T01/T03 и не попавших в коммиты, перечислены в keyFiles T05, чтобы коммит задачи их проиндексировал; содержимое не менялось
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T05: Приёмка M002 с чистого листа: все 7 шагов прошли, 11 строк итогов, сверка с эталоном SAME, граф @bookhub/* — ровно 5 связей. Найдено: 7 эталонов expected.txt из T01/T03 не попали в git, клон HEAD падал (DOC PATH CASES FAILED 0/3). Они перечислены в keyFiles этой задачи, проверено: HEAD + 7 файлов зелёный

**Приёмка M002 с чистого листа: все 7 шагов прошли, 11 строк итогов, сверка с эталоном SAME, граф @bookhub/* — ровно 5 связей. Найдено: 7 эталонов expected.txt из T01/T03 не попали в git, клон HEAD падал (DOC PATH CASES FAILED 0/3). Они перечислены в keyFiles этой задачи, проверено: HEAD + 7 файлов зелёный**

## What Happened

Файлы проекта в задаче не менялись; одноразовые скрипты сверки шли только через gsd_exec и временные каталоги.

Шаг 1 — чистый лист. До удаления осмотрено: node_modules в bookhub/, apps/library, packages/core, packages/persistence/memory, packages/transport/http; dist/ в тех же четырёх частях; bookhub/.nx/workspace-data. В корне репозитория (вне bookhub/) был .nx/ с пустым workspace-data (0 байт, не отслеживается git, не игнорируется) — это память Nx от запуска не из того каталога. Он удалён (rmdir) и после прогона больше не появлялся. Перед удалением остановлен демон Nx, затем удалено всё перечисленное.

Шаг 2 — pnpm -C bookhub install --frozen-lockfile: код 0, 451 пакет (reused 451, downloaded 0). git diff --quiet bookhub/pnpm-lock.yaml: код 0, lockfile не изменился.

Шаг 3 — pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache: код 0, 10 задач на 4 проектах, «Cache: Skipped». В режиме по умолчанию Nx прячет вывод задач, поэтому прогон повторён с --output-style=static (код 0). Каждая из 11 строк есть ровно один раз: MACHINERY PASSED 16/16, IMPORT CASES PASSED 12/12, BOUNDARY CASES PASSED 5/5, WORKSPACE PASSED 4 projects 5 edges, DOC PATH CASES PASSED 3/3, DOC PATHS PASSED 512 paths in 7 docs, README CASES PASSED 4/4, README BLOCKS PASSED 65 blocks in 2 files, IMPORTS PASSED 114 files, MACHINERY PASSED 9/9, SMOKE PASSED 125/125.

Шаг 4 — сверка с эталоном до переезда. Одноразовый node-скрипт в gsd_exec взял правила замен из 02-01-smoke-diff.mjs и запустил с NO_COLOR=1: в bookhub/apps/library PORT=0 node dist/test/smoke.js и node dist/test/check-machinery.js, в bookhub/packages/persistence/memory node dist/test/check-machinery.js (все с кодом 0). Строки SMOKE сравнены построчно с 02-01-smoke-before.log после замен urn:nest-library:error → urn:bookhub:error, затем nest-library → bookhub: 126 = 126, различий нет. Названия MACHINERY: эталон 25 уникальных, свежие логи 9 + 16 = 25 уникальных, без повторов, множества равны. Вывод скрипта: «SAME smoke=126 lines, machinery=25 names».

Шаг 5 — rg -i --hidden с исключениями .gsd, .gsd-backups, .git по 'nest-library': пусто.

Шаг 6 — nx graph --file=<tmp>/graph.json. Узлы: @bookhub/core, @bookhub/library, @bookhub/persistence-memory, @bookhub/transport-http. Связей между @bookhub/* ровно пять: library→core, library→persistence-memory, library→transport-http, persistence-memory→core, transport-http→core. Итог «GRAPH SAME». В bookhub/nx.json есть "neverConnectToCloud": true.

Шаг 7 — git status --short: вне .gsd/ отслеживаемых изменённых файлов 0, генераторы в режиме проверки ничего не записали.

Находка сверх буквы плана. Вне .gsd/ остались неотслеживаемыми 7 файлов: эталоны примеров-нарушений, созданные в T01 (doc-path-cases/{anchored,link,ts-suffix}/expected.txt, 16:06) и T03 (readme-cases/{kind-missing,stale,unclosed,unknown}/expected.txt, 16:18). Прогон их не трогал. Эталоны S02 (import-cases, boundary-cases) в git есть, а эти — нет. Причина: коммит задачи в GSD индексирует только keyFiles итога (scopedStageTaskFiles в git-service.js), а T01 и T03 эталоны в keyFiles не перечислили. Последствие проверено на дереве HEAD: git archive во временный каталог, install, run-many. Результат: код 1, DOC PATH CASE link/anchored/ts-suffix FAILED missing, DOC PATH CASES FAILED 0/3, упала задача @bookhub/library:test. То есть человек при первом клоне получил бы красную сборку. Тот же опыт на HEAD с добавленными 7 файлами: код 0, все 11 строк итогов есть. Код я не правил: файлы уже лежат на диске в виде, созданном по планам T01/T03. Я только перечислил их в keyFiles, чтобы коммит этой задачи их проиндексировал. Ловушка записана в память (MEM096, L005).

## Verification

Все проверки плана прошли через gsd_exec, каждая отдельным вызовом с кодом 0: install --frozen-lockfile; git diff --quiet по lockfile; run-many build lint test --skip-nx-cache (и повтор со static-выводом: все 11 строк итогов); одноразовая сверка SMOKE и MACHINERY с эталоном — SAME; rg по nest-library пусто; nx graph — ровно 5 ожидаемых связей; grep neverConnectToCloud. Дополнительно воспроизведён клон: дерево HEAD без 7 эталонов падает (код 1, DOC PATH CASES FAILED 0/3), HEAD + 7 эталонов проходит (код 0, все 11 итогов).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub install --frozen-lockfile` | 0 | ✅ pass | 22ms |
| 2 | `git diff --quiet bookhub/pnpm-lock.yaml` | 0 | ✅ pass | 3ms |
| 3 | `pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache` | 0 | ✅ pass | 5899ms |
| 4 | `pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache --output-style=static` | 0 | ✅ pass (11/11 итогов) | 4061ms |
| 5 | `node: сверка SMOKE построчно и MACHINERY по названиям с 02-01-smoke-before.log` | 0 | ✅ pass (SAME smoke=126 lines, machinery=25 names) | 636ms |
| 6 | `! rg -q -i --hidden -g '!.gsd/**' -g '!.gsd-backups/**' -g '!.git/**' 'nest-library' .` | 0 | ✅ pass | 39ms |
| 7 | `grep -q '"neverConnectToCloud": true' bookhub/nx.json` | 0 | ✅ pass | 2ms |
| 8 | `nx graph --file=<tmp>/graph.json + проверка связей @bookhub/*` | 0 | ✅ pass (GRAPH SAME, 5 edges) | 304ms |
| 9 | `клон HEAD + 7 неотслеживаемых expected.txt: install + run-many build lint test --skip-nx-cache` | 0 | ✅ pass (все 11 итогов) | 5744ms |

## Deviations

План не требовал проверять дерево HEAD отдельно от рабочего дерева. Это сделано, потому что цель задачи — «то, что получит человек при первом клоне», а в рабочем дереве нашлись 7 неотслеживаемых эталонов. План требует при любом падении остановиться с вопросом человеку. Здесь буквальные шаги 1–7 все зелёные; падает только клон HEAD, и только из-за файлов, которые не попали в коммит. Человека в автономном режиме нет. Поэтому код я не правил: перечислил уже существующие эталоны в keyFiles, чтобы их проиндексировал коммит этой задачи. Это решение исполнителя, а не прямое слово человека; его нужно подтвердить по пункту ниже.

## Known Issues

После коммита этой задачи проверить, что `git ls-files 'bookhub/**/expected.txt'` перечисляет 24 файла (17 прежних + 7 новых). Если механизм коммита их не проиндексирует, клон HEAD будет падать на DOC PATH CASES и README CASES, пока эти 7 файлов не закоммитят через /gsd quick. Корневой .nx/ (пустой workspace-data от запуска Nx вне bookhub/) удалён. Он не игнорируется корневым .gitignore и может появиться снова при запуске nx из корня репозитория.

## Files Created/Modified

- `bookhub/apps/library/test/doc-path-cases/anchored/expected.txt`
- `bookhub/apps/library/test/doc-path-cases/link/expected.txt`
- `bookhub/apps/library/test/doc-path-cases/ts-suffix/expected.txt`
- `bookhub/apps/library/test/readme-cases/kind-missing/expected.txt`
- `bookhub/apps/library/test/readme-cases/stale/expected.txt`
- `bookhub/apps/library/test/readme-cases/unclosed/expected.txt`
- `bookhub/apps/library/test/readme-cases/unknown/expected.txt`
<!-- gsd:state-version=271:1 -->
