---
id: S02
milestone: M002
status: ready
---

# S02: Общий код в пакеты @bookhub — Context

## Goal

Общий код из `apps/library/src/shared/` выносится в пакеты `@bookhub/core`, `@bookhub/transport-http`, `@bookhub/persistence-memory` (рабочая область, `workspace:*`, сборка `tsc -b` по ссылкам проектов), приложение берёт их по имени пакета через единственную точку входа, а поведение не меняется: smoke 125/125, машинерия 25 случаев, check-imports проходит и на каждое правило есть постоянный пример-нарушение.

## Why this Slice

S01 перенёс приложение в `bookhub/apps/library` и переименовал систему, но общий код всё ещё лежит внутри приложения в `src/shared/`. Без пакетов второму приложению (`apps/notifications`, M004) и следующим технологиям (`persistence/postgres` в M003, `messaging/*` в M004–M005) негде взять общую машинерию, а S03 нечему ставить границы Nx: правило `@nx/enforce-module-boundaries` работает только между проектами. Файлы общего кода переезжают в окончательные места один раз, здесь.

## Scope

### In Scope

- Пакеты по таблице переноса из контекста милстоуна:
  - `shared/kernel/` → `packages/core` (`@bookhub/core`, только `zod`);
  - `shared/infrastructure/http/` → `packages/transport/http` (`@bookhub/transport-http`, peer `@nestjs/common`, `express`, `class-transformer`);
  - `shared/infrastructure/persistence/memory/` и `shared/infrastructure/pagination/` → `packages/persistence/memory` (`@bookhub/persistence-memory`, peer `@nestjs/common`).
- У каждого пакета свой `package.json` с точными версиями, подключение в приложении через `workspace:*`; `pnpm-workspace.yaml` включает `packages/**`.
- Сборка `tsc -b` по ссылкам проектов TypeScript, чистая; приложение поднимается с DI Nest через границу пакетов.
- **Одна точка входа у пакета (решение человека).** Каждый пакет отдаёт наружу только то, что перечислено в его `index.ts`; импорт снаружи — только `@bookhub/<имя>`. Глубокий импорт во внутренние файлы пакета (`@bookhub/core/src/pipeline`, `@bookhub/core/app-error`) — ошибка. Это та же форма, что публичный API модуля `modules/<m>/api/` (правило симметрии). Внутренние помощники `page-token` и `pagination-bounds` (сверено: используются только `memory-read.ts`) остаются внутри `@bookhub/persistence-memory` и в `index.ts` не попадают; открытый вопрос милстоуна о месте `pagination-bounds` закрыт.
- **check-imports** понимает имена `@bookhub/*` вместо относительных путей к `shared/` (зоны `shared-kernel`/`shared-infrastructure` заменяются распознаванием имён пакетов): `domain`, `application`, `api` → только `@bookhub/core`; `infrastructure` → `@bookhub/core` + `@bookhub/transport-*` / `@bookhub/persistence-*`; правила `cross-module`, `api-only-from-module`, `api`, слои сохраняются; новое правило — импорт `@bookhub/*` только через точку входа пакета.
- **Постоянные примеры-нарушения (решение человека).** В репозитории лежит набор маленьких заведомо неправильных файлов — по одному на каждое правило check-imports (слои, `cross-module`, `api-only-from-module`, `api`, правило по `@bookhub/*`, глубокий импорт в пакет). Отдельная команда `check:imports:cases` прогоняет их и ждёт для каждого ровно заявленную ошибку с файлом и правилом; если правило перестало ловить — команда падает. Команда не входит в цепочку `smoke`, лог smoke не меняется.
- **check-machinery делится по владельцу (решение человека).** 16 случаев про общий код (таблица в памяти, транзакция, пайплайн вместе с транзакцией в памяти) переезжают в `packages/persistence/memory/test/`; 9 случаев про репозитории приложения (`book …`, `loan …`, события в одну миллисекунду) остаются в `apps/library/test/`. Названия случаев не меняются, в сумме 25; `smoke` и `check-imports` остаются в приложении.
- **Хвосты S01 в приёмке S02 (решение человека):** `pnpm install --frozen-lockfile` в `bookhub/` проходит; лог smoke сравнивается с эталоном до переезда (`.gsd/phases/02-bookhub/02-01-smoke-before.log`, `02-01-smoke-diff.mjs`) — набор случаев тот же, различия только в базе адреса ошибок и домене; машинерия сверяется по объединению двух логов (16 + 9 = 25 тех же названий).

### Out of Scope

- Nx, `nx.json`, метки, ESLint и `@nx/enforce-module-boundaries` — S03. Примеры запрещённых связей Nx S03 добавит в ту же форму постоянных примеров-нарушений.
- Документы `docs/architecture.md`, README с генерируемыми списками (D079) — S04 (кроме правок, без которых не проходят проверки).
- Правка команд проверки в `.gsd/PREFERENCES.md` (`npm --prefix nest-library run build/smoke`) — отдельный `/gsd quick` до запуска авто-режима, не задача S02.
- Перевод check-imports на ESLint; любое новое поведение, маршруты, сущности; `packages/contracts`, Postgres, брокеры.

## Constraints

- Поведение не меняется: smoke 125/125, тот же набор случаев; машинерия — те же 25 названий; адрес ошибок `urn:bookhub:error/...`.
- `@bookhub/core` без Nest и технологий, только `zod`; технологические пакеты зависят только от `core` и друг о друге не знают (таблица границ милстоуна).
- Версии точные, без `^`/`~`; pnpm (`saveExact: true`), один экземпляр `@nestjs/common`/`@nestjs/core` на приложение.
- Сборка на `tsc` по ссылкам проектов, без webpack и `nest build`.
- Если декораторы или DI Nest не работают через границу пакета — это блокер с остановкой и вопросом человеку, не повод слить пакеты обратно.
- Ошибки проверок явные: файл и правило, ненулевой код выхода.
- Симметрия (`CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`): одна форма входа во все пакеты; одна форма постоянных примеров-нарушений для обеих проверок импортов.
- Любое изменение файлов — только внутри работы GSD; отступление от плана — по слову человека с записью в итоге задачи.

## Integration Points

### Consumes

- `bookhub/apps/library/src/shared/**` — исходники, которые переезжают в пакеты.
- `bookhub/pnpm-workspace.yaml`, `bookhub/apps/library/package.json`, `pnpm-lock.yaml` — рабочая область из S01.
- `bookhub/apps/library/test/check-imports.ts`, `check-machinery.ts`, `smoke.ts` — проверки, которые переписываются или делятся.
- `.gsd/phases/02-bookhub/02-01-smoke-before.log`, `02-01-smoke-diff.mjs` — эталон и сравнение лога до переезда.

### Produces

- `bookhub/packages/core`, `bookhub/packages/transport/http`, `bookhub/packages/persistence/memory` — пакеты с `package.json`, `tsconfig` (ссылки проектов) и `index.ts` как единственной точкой входа.
- `bookhub/packages/persistence/memory/test/` — проверка машинерии общего кода (16 случаев).
- `check:imports:cases` и набор примеров-нарушений — постоянное доказательство, что каждое правило check-imports ловит нарушение; S03 расширяет его на Nx.
- Проекты-пакеты, на которые S03 ставит метки и правило Nx.

## Open Questions

- Точная схема сборки (`composite`, вывод `dist/`, поле `exports`/`main` в `package.json` пакетов, как Nest видит декораторы из собранного пакета) — решает ресерч S02; ограничение — одна точка входа и `tsc -b`.
- Где лежит набор примеров-нарушений и как именно `check:imports:cases` подаёт их проверке (свой корень сканирования, ожидаемое правило рядом с файлом) — решает планирование; форма должна подойти и для примеров Nx в S03.
- Как называются цели запуска проверки машинерии в пакете и в приложении, чтобы S03 подхватил их через Nx одной целью — решает планирование вместе с S03.
<!-- gsd:state-version=271:1 -->
