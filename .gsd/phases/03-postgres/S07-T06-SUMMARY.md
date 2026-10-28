---
id: T06
parent: S07
milestone: M003
key_files:
  - docs/architecture.md
  - docs/idempotency.md
  - docs/wire-contract.md
  - bookhub/README.md
  - bookhub/apps/library/README.md
key_decisions:
  - Общий прогон запущен с --skip-nx-cache: иначе зелёный итог мог бы взяться из кэша прошлых задач, и приёмка ничего бы не показала
  - Число тестов test:postgres проверено отдельно (264 и 102, пропусков нет): иначе зелёный прогон мог бы значить, что тесты пропущены без базы
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T06: Общая приёмка M003: при поднятом Compose (профиль native) `nx run-many -t build lint test` без кэша дал код 0 на 7 проектах (lint:docs, test:memory/pglite/postgres/config/unit/architecture); в пяти документах нет путей .gsd/, номеров D### и M/S; D-NN и «фаз» остались только во внешних цитатах docs/wire-contract.md:9 и :454

**Общая приёмка M003: при поднятом Compose (профиль native) `nx run-many -t build lint test` без кэша дал код 0 на 7 проектах (lint:docs, test:memory/pglite/postgres/config/unit/architecture); в пяти документах нет путей .gsd/, номеров D### и M/S; D-NN и «фаз» остались только во внешних цитатах docs/wire-contract.md:9 и :454**

## What Happened

1. Compose поднят командой `docker compose --profile native up -d --wait` (из bookhub; для доказательства — `--project-directory bookhub`). postgres и postgres-host в состоянии Healthy, разовый migrate завершился (Exited). Рабочую базу library и том не трогал. Docker запущен, в .env есть пароли, поэтому блокера нет.
2. Общий прогон `npx nx run-many -t build lint test` в bookhub/ запущен с `--skip-nx-cache`, чтобы ни одна задача не взялась из кэша. Код выхода 0: 7 проектов, 11 зависимых задач. Прошли build всех пакетов и приложения, lint всех частей, @apps/library: lint:docs, test:memory, test:pglite, test:postgres, test:config, test:unit, test:architecture; test:unit у core, persistence-memory, persistence-pglite; test:postgres у persistence-postgres. Отдельно проверил, что тесты на Postgres ходят в базу, а не пропускаются: @apps/library:test:postgres — 14 файлов и 264 теста прошли, @packages/persistence-postgres:test:postgres — 10 файлов и 102 теста прошли, пропусков нет.
3. Проверки отсутствия по пяти документам (docs/architecture.md, docs/idempotency.md, docs/wire-contract.md, bookhub/README.md, bookhub/apps/library/README.md) дали пустой вывод: путей `.gsd/` нет, номеров `\bD[0-9]{3}\b` нет, номеров `\b[MS]0[0-9]+\b` нет. Вывод `grep -nE 'D-[0-9]{2}|фаз'` по пяти документам дал ровно две строки, обе — внешние цитаты боевого проекта:
   - docs/wire-contract.md:9 — источник контракта: ветка email-platform-services, `.planning/adrs/ADR-api-response-error-canon.md` (принят 2026-06-05, «фазы 33.1 и 33.4»), «решения D-01…D-13»;
   - docs/wire-contract.md:454 — та же ссылка в списке источников («решения D-01…D-13»).
4. Прогон зелёный, поэтому документы не правились. Код, тесты и конфигурация не менялись.

## Verification

Compose up --wait: код 0 (postgres и postgres-host Healthy, migrate Exited). nx run-many -t build lint test --skip-nx-cache в bookhub: код 0, все 25 задач ✔. Три проверки отсутствия (.gsd/, D###, M/S0N) по пяти документам: код 0, вывода нет. В списке D-NN и «фаз» только wire-contract.md:9 и :454, обе внешние цитаты.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `docker compose --project-directory bookhub --profile native up -d --wait` | 0 | ✅ pass | 1707ms |
| 2 | `env -C bookhub npx nx run-many -t build lint test --skip-nx-cache` | 0 | ✅ pass | 36588ms |
| 3 | `! grep -nF '.gsd/' docs/architecture.md docs/idempotency.md docs/wire-contract.md bookhub/README.md bookhub/apps/library/README.md` | 0 | ✅ pass | 2ms |
| 4 | `! grep -nE '\bD[0-9]{3}\b' docs/architecture.md docs/idempotency.md docs/wire-contract.md bookhub/README.md bookhub/apps/library/README.md` | 0 | ✅ pass | 3ms |
| 5 | `! grep -nE '\b[MS]0[0-9]+\b' docs/architecture.md docs/idempotency.md docs/wire-contract.md bookhub/README.md bookhub/apps/library/README.md` | 0 | ✅ pass | 2ms |
| 6 | `grep -nE 'D-[0-9]{2}|фаз' docs/architecture.md docs/idempotency.md docs/wire-contract.md bookhub/README.md bookhub/apps/library/README.md` | 0 | ✅ pass (только внешние цитаты wire-contract.md:9, :454) | 2ms |

## Deviations

Команды verify из плана запущены по отдельности, а не одной цепочкой: правило доказательств требует одну команду на вызов. Каталог задан через `--project-directory bookhub` и `env -C bookhub` вместо `cd bookhub &&`; смысл проверок тот же. К прогону добавлен `--skip-nx-cache`.

## Known Issues

Нет.

## Files Created/Modified

- `docs/architecture.md`
- `docs/idempotency.md`
- `docs/wire-contract.md`
- `bookhub/README.md`
- `bookhub/apps/library/README.md`
<!-- gsd:state-version=646:1 -->
