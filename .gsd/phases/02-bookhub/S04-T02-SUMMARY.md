---
id: T02
parent: S04
milestone: M002
key_files:
  - docs/architecture.md
  - docs/wire-contract.md
  - docs/idempotency.md
  - .claude/skills/symmetry/SKILL.md
  - .claude/skills/symmetry/examples.md
key_decisions:
  - Новый подраздел о раскладке стоит внутри §1 docs/architecture.md, а не новым пронумерованным разделом: перенумерация сломала бы ссылки §2–§9 из других документов
  - Таблица правил импорта в §1 объединяет обе проверки: строки пакетов держит @nx/enforce-module-boundaries, строки модулей — check-imports
  - Пути архива .gsd/migration/legacy/planning записаны каталогом и путём фазы отдельно, чтобы grep '.planning/phases' (точка — любой символ) не совпадал
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: docs/architecture.md получил раздел «Раскладка монорепозитория bookhub/» (таблица частей @bookhub/* с метками Nx и depConstraints, правило «новая область — модуль внутри library», две проверки импортов, точка входа пакета) и §1 по пакетам с правилами check-imports D086; wire-contract §6/§9/§10/§12/§13, idempotency и скил symmetry переведены с shared/ на пакеты; DOC PATHS PASSED 478 paths in 6 docs

**docs/architecture.md получил раздел «Раскладка монорепозитория bookhub/» (таблица частей @bookhub/* с метками Nx и depConstraints, правило «новая область — модуль внутри library», две проверки импортов, точка входа пакета) и §1 по пакетам с правилами check-imports D086; wire-contract §6/§9/§10/§12/§13, idempotency и скил symmetry переведены с shared/ на пакеты; DOC PATHS PASSED 478 paths in 6 docs**

## What Happened

Прочитаны docs/architecture.md, §9–§13 docs/wire-contract.md, docs/idempotency.md, SKILL.md и examples.md скила symmetry, живое дерево bookhub/ (apps/library/src, packages/core, packages/transport/http, packages/persistence/memory), bookhub/eslint.config.mjs (depConstraints), поле nx и exports в package.json четырёх частей, bookhub/pnpm-workspace.yaml, правила в bookhub/apps/library/test/check-imports.ts, scripts @bookhub/library, решения D085–D090 и раздел «Новые области — модулем внутрь library» в контексте милстоуна (.gsd/phases/02-bookhub/02-CONTEXT.md).

docs/architecture.md:
- «Статус»: убраны устаревшие числа (137 файлов, MACHINERY PASSED 25/25, IMPORTS PASSED 137 files). Вместо них ссылка на генерируемые блоки bookhub/apps/library/README.md (D079, D090) и указание на M002/пакеты. Ссылка на 07-CONTEXT.md ведёт в архив .gsd/migration/legacy/planning/ (файл проверен через ls).
- В §1 таблица слоёв переписана на @bookhub/core, @bookhub/transport-*, @bookhub/persistence-*.
- Новый подраздел «Раскладка монорепозитория bookhub/»: схема дерева; apps/ и packages/ по ответственности, внутри — по технологии; правило имени пакета; будущие места через заполнитель bookhub/packages/persistence/<tech>/; таблица частей (имя, путь, метка Nx, от чего может зависеть — из depConstraints); правило «новая область — модуль внутри library» (bookhub/apps/library/src/modules/<module>/, не пакет и не приложение, обоснование по eshop); две проверки импортов — @nx/enforce-module-boundaries (npx nx run-many -t lint из bookhub/, примеры в boundary-cases/, D089) и check-imports (примеры в import-cases/, D086); импорт пакета только через точку входа (exports ".", bookhub-entry, D085).
- Прежний подраздел «Общий слой shared/» заменён на «Пакеты @bookhub/* и правило импортов»: файлы трёх пакетов по нынешнему дереву, таблица «откуда — куда можно» (первые две строки проверяет Nx, остальные — check-imports) и список всех 12 правил check-imports D086 с пояснениями, сверенными с кодом.
- Прочие вхождения переведены на пакеты: pgRun → bookhub/packages/persistence/<tech>/ (@bookhub/persistence-postgres), *.api.ts → @bookhub/core, строка «технология» в раскладке ответственностей, место MemoryStore и будущих технологий, контейнер страницы → @bookhub/core.

docs/wire-contract.md:
- §6 «общий слой» → ядро @bookhub/core.
- §9 pgRun → bookhub/packages/persistence/<tech>/.
- §10: общее живёт в пакетах @bookhub/*; в таблице у каждой строки пакет и полный путь нынешнего файла.
- §12: столбец «Слой» стал «Пакет», пояснение про раскладку M002 и прежний D-16.
- §13 оставлен историей фазы 6 с пометкой, что прежние файлы названы без пути, а живые — по нынешней раскладке.
- Внешние пути чужого проекта (.planning/adrs боевого, GitLab, eShop) не тронуты.

docs/idempotency.md: место таблицы операций → bookhub/packages/persistence/<tech>/ (сегодня @bookhub/persistence-memory).

Скил symmetry: в examples.md заголовок о раскладке, ссылка на 06-REVIEW.md в архив, «из shared» → pagination-bounds.ts пакета. В SKILL.md шаг 2 называет, где лежат модули и пакеты. Сам текст правила не менялся, поэтому CLAUDE.md не затронут.

Поведение кода не менялось, правки только в пяти документах.

## Verification

Сборка @bookhub/library — exit 0. check:docs:paths: DOC PATHS PASSED 478 paths in 6 docs (было 444, новые пути живые). Отдельный node-скрипт проверил 11 условий плана: в пяти документах нет shared/; шаблона .planning/phases (как в grep) нет в architecture.md и examples.md; в architecture.md есть @nx/enforce-module-boundaries, check-imports, @bookhub/persistence-memory, bookhub/apps/library/src/modules/. Полная цепочка verify из плана в одном вызове — exit 0 (справочно; доказательства — отдельные вызовы).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub --filter @bookhub/library build` | 0 | pass | 107ms |
| 2 | `const fs=require("fs");const r=f=>fs.readFileSync(f,"utf8");const docs=["docs/architecture.md","docs/wire-contract.md","docs/idempotency.md",".claude/skills/symmetry/SKILL.md",".claude/skills/symmetry/examples.md"];const bad=[];for(const d of docs){if(r(d).includes("shared/"))bad.push(d+" has shared/");}for(const d of ["docs/architecture.md",".claude/skills/symmetry/examples.md"]){if(/.planning\/phases/.test(r(d)))bad.push(d+" has .planning/phases");}const a=r("docs/architecture.md");for(const t of ["@nx/enforce-module-boundaries","check-imports","@bookhub/persistence-memory","bookhub/apps/library/src/modules/"]){if(!a.includes(t))bad.push("architecture.md lacks "+t);}console.log(bad.length?"FAILED "+bad.join("; "):"DOC CONTENT PASSED 11 checks");process.exitCode=bad.length?1:0;` | 0 | pass | 14ms |
| 3 | `pnpm -C bookhub --filter @bookhub/library run check:docs:paths` | 0 | pass | 72ms |

## Deviations

Пути архива записаны в две части: каталог `.gsd/migration/legacy/planning/` и путь фазы в нём `phases/07-.../07-CONTEXT.md` (так же для 06-REVIEW.md), а не одним токеном `.gsd/migration/legacy/planning/phases/...`, как сказано в плане. Причина: в verify плана `grep -q '.planning/phases'` точка — любой символ, и шаблон совпадает с «/planning/phases» внутри пути архива. Решение исполнителя без человека: так выполняются оба требования плана — путь к архиву указан, и grep проходит. В SKILL.md слова shared не было; шаг 2 дополнен указанием, где лежат модули и пакеты. Текст правила не менялся, поэтому CLAUDE.md не затронут.

## Known Issues

В bookhub/apps/library/README.md (T01) путь архива записан одним токеном `.gsd/migration/legacy/planning/phases/...`. Если T03/T04 добавят README в такую же проверку `.planning/phases`, шаблон совпадёт с ним по той же причине — с точкой. Это область T03.

## Files Created/Modified

- `docs/architecture.md`
- `docs/wire-contract.md`
- `docs/idempotency.md`
- `.claude/skills/symmetry/SKILL.md`
- `.claude/skills/symmetry/examples.md`
<!-- gsd:state-version=271:1 -->
