---
id: T05
parent: S07
milestone: M003
key_files:
  - bookhub/apps/library/README.md
  - bookhub/README.md
key_decisions:
  - Все четыре запуска приложения в README идут одной формой `npx nx run @apps/library:start`: только Nx загружает в задачу `.env` рабочего пространства с DATABASE_URL, а pnpm --filter — нет
  - Postgres на машине и isolate запускаются с `--build`: migrate берёт миграции из образа, и без пересборки новая миграция до базы не доходит
  - Причина цели up/down у корня записана словами: команда живёт в части, которой принадлежит, а up/down принадлежат рабочему пространству целиком (Compose плюс задачи всех частей)
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T05: README рабочего пространства и приложения: четыре проверенных запуска (память, PGlite, Postgres на машине, isolate), задачи test:memory/pglite/postgres/config, пакеты pglite и postgres, Compose и цели bookhub:up/down, ключ операции как действующая часть; номера решений, фазы и пути .gsd/ заменены доводами словами

**README рабочего пространства и приложения: четыре проверенных запуска (память, PGlite, Postgres на машине, isolate), задачи test:memory/pglite/postgres/config, пакеты pglite и postgres, Compose и цели bookhub:up/down, ключ операции как действующая часть; номера решений, фазы и пути .gsd/ заменены доводами словами**

## What Happened

bookhub/apps/library/README.md. «Как собрать и запустить»: четыре способа командами, к каждому — строка, что нужно и чем способ отличается. Все запуски идут одной формой `npx nx run @apps/library:start` (и `:db:migrate`), потому что только запуск через Nx получает DATABASE_URL из `.env` рабочего пространства. Описаны HOST/PORT/PERSISTENCE без значений по умолчанию. Даны ссылки на `.env.example` рабочего пространства и приложения и на architecture.md §3 и §7. Описание `test` приведено по nx.targets: все шесть задач, у каждой — что проверяет и что ей нужно. Абзац о машинерии пакетов дополнен пакетами PGlite и Postgres по деревьям их test/; ядро и пакет памяти — по их нынешним тестам. «Чего нет»: убраны пункты о втором хранилище и о таблице ключей / Idempotency-Key. Вводная переписана без путей .gsd/. Номера D-04/D108/D080/D085/D086/D095/D096/D-20 и метки WR-/IN- заменены доводами словами, взятыми из DECISIONS.md и architecture.md §8. Устаревшее по коду исправлено: вводная («хранилище в памяти»), роль claim и operationKey в пайплайне и каталоге видов, `*.record.ts` с PGLITE_/POSTGRES_, `*.constant-tuning.ts` без хоста, места catch по wire-contract §9, употребления UNAVAILABLE/ABORTED/OPERATION_KEY_REUSED, startApp в e2e, файлы вне каталога (migrate.ts, карты PERSISTENCE_MODULES/BOOK_PERSISTENCE/LOAN_PERSISTENCE, test/config, test/support). В каталог добавлены виды, которые есть в src: `*.constant-operations.ts`, `*.module-schedule.ts`, `*.task-schedule.ts`. Добавлен абзац о заголовке Idempotency-Key со ссылкой на idempotency.md.

bookhub/README.md. В «Раскладку» добавлены хранилища трёх технологий, compose.yaml, Dockerfile, docker/ и `.env` рабочего пространства. «Части» перечисляют все семь частей. Фраза про корневой package.json переписана по факту: у корня (проект Nx `bookhub`, проверено `nx show projects`) есть цели up и down. Причина словами: команда живёт в части, которой принадлежит, а up/down принадлежат рабочему пространству целиком. В «Команды» добавлены test:pglite/postgres/config, тест пакета postgres, профиль native, bookhub:up/down с шагами и оговорка о полном имени проекта у задач с двоеточием.

Каждая команда из README выполнена; коды выхода перечислены в verification.

## Verification

Verify плана (lint:docs и грепы) — код 0. Команды README, каждая выполнена:
- `pnpm install --frozen-lockfile` — 0;
- `npx nx run-many -t build lint test` — 0, 30 задач;
- `npx nx show projects` — 0, есть проект `bookhub`;
- `npx nx graph` — сервер ответил 200;
- `nx run @apps/library:test` — 0; `:test:memory` — 0 (14 файлов); `:test:pglite` — 0; `:test:postgres` — 0 (14 файлов); `:test:config` — 0 (6 файлов); `:lint:docs` — 0;
- `nx run @packages/persistence-postgres:test:postgres` — 0 (10 файлов);
- `nx run-many -t test:pglite -p @apps/library` — 0.

Запуски:
- память через nx — HTTP 200 (форма pnpm --filter — тоже 200);
- PGlite: старт до миграций — код 1, «Pending migrations … run db:migrate»; `nx run @apps/library:db:migrate` — 0 (pnpm-форма — 0, «No pending migrations»); старт — 200; второй процесс на той же папке — код 1, «is in use by another process»;
- `docker compose --profile native up -d` — 0, но старт на Postgres дал «Pending migrations»: образ migrate был старым; `up -d --build` — 0, «Applied migrations: 20261025104500_processed_operations», старт на Postgres через nx — 200;
- `docker compose --profile isolate up -d --build` — 0, 127.0.0.1:3000 — 200; `docker compose --profile isolate stop library` — 0;
- `nx run bookhub:up` — 0 (47 с); `nx run bookhub:down` — 0, том bookhub_postgres-data на месте; затем база с профилем native возвращена в исходное состояние (0).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t lint:docs -p @apps/library && cd .. && grep -q 'PERSISTENCE=pglite' bookhub/apps/library/README.md && grep -q 'profile isolate' bookhub/apps/library/README.md && grep -q 'profile native' bookhub/apps/library/README.md && grep -q 'test:postgres' bookhub/README.md && grep -q 'persistence-postgres' bookhub/README.md && ! grep -q 'станет требованием' bookhub/apps/library/README.md && ! grep -qE '\bD-?[0-9]{2,3}\b' bookhub/apps/library/README.md && ! grep -qE '\bD-?[0-9]{2,3}\b' bookhub/README.md && ! grep -q 'фаз' bookhub/apps/library/README.md && ! grep -qF '.gsd/' bookhub/apps/library/README.md && ! grep -qE '\b[MS]0[0-9]+\b' bookhub/apps/library/README.md && ! grep -qE '\b[MS]0[0-9]+\b' bookhub/README.md` | 0 | ✅ pass | 760ms |
| 2 | `pnpm -C bookhub exec nx show projects` | 0 | ✅ pass | 317ms |
| 3 | `pnpm -C bookhub exec nx run @apps/library:test:memory` | 0 | ✅ pass | 1995ms |
| 4 | `pnpm -C bookhub exec nx run @apps/library:test:pglite` | 0 | ✅ pass | 5473ms |
| 5 | `pnpm -C bookhub exec nx run @apps/library:test:postgres` | 0 | ✅ pass | 3145ms |
| 6 | `pnpm -C bookhub exec nx run @apps/library:test:config` | 0 | ✅ pass | 19737ms |
| 7 | `pnpm -C bookhub exec nx run @packages/persistence-postgres:test:postgres` | 0 | ✅ pass | 9786ms |
| 8 | `pnpm -C bookhub exec nx run-many -t test:pglite -p @apps/library` | 0 | ✅ pass | 6151ms |
| 9 | `pnpm -C bookhub exec nx run @apps/library:test` | 0 | ✅ pass | 23476ms |
| 10 | `pnpm -C bookhub exec nx run @apps/library:lint:docs` | 0 | ✅ pass | 560ms |
| 11 | `pnpm -C bookhub exec nx run bookhub:up` | 0 | ✅ pass | 47643ms |
| 12 | `pnpm -C bookhub exec nx run bookhub:down` | 0 | ✅ pass | 1552ms |
| 13 | `docker compose --project-directory bookhub --profile native up -d` | 0 | ✅ pass | 3943ms |

## Deviations

1) Postgres-на-машине и isolate записаны с `--build` (`docker compose --profile native up -d --build`, `--profile isolate up -d --build`). План давал команды без `--build`, но без него `up -d` берёт старый образ, migrate применяет старый набор миграций, и старт на Postgres отказывает «Pending migrations» (воспроизведено). Это следует пункту «убедись, что команда работает». Грепы `profile native` и `profile isolate` не задеты. Для test:postgres в обоих README оставлена форма без `--build`: базы прогона берут миграции из рабочего дерева. 2) `db:migrate` записан формой `npx nx run @apps/library:db:migrate`, а не `pnpm --filter @apps/library db:migrate`, — для симметрии с запуском. Запуск на Postgres работает только через Nx: только Nx загружает DATABASE_URL из `.env` рабочего пространства. Обе формы db:migrate проверены, код 0. 3) Сверх списка плана, но по цели среза («описывают bookhub таким, каким он стал») исправлены устаревшие места README приложения по коду. Это вводная «хранилище в памяти», claim, operationKey, `*.record.ts`, `*.constant-tuning.ts` (хост теперь переменная HOST), места catch, употребления кодов ошибок, startApp и файлы вне каталога. Добавлены три вида, которые есть в src. Код и конфигурация не менялись.

## Known Issues

docs/architecture.md §6 (не файл этой задачи) отстаёт от src. В каталоге нет видов `*.constant-operations.ts`, `*.module-schedule.ts`, `*.task-schedule.ts`. У `*.record.ts` названы только `MEMORY_*`. У `*.constant-tuning.ts` указан «хост», хотя хост — переменная HOST. Теперь README приложения описывает эти виды, а §6 — нет. Это расхождение документов по правилу симметрии; закрыть его — правкой §6 в отдельной задаче. Ещё: после `npx nx graph` в режиме сервера в корне репозитория (вне bookhub) однажды появилась неотслеживаемая папка `.nx/` с кэшем Nx. Я её удалил; с `--file` это не повторилось.

## Files Created/Modified

- `bookhub/apps/library/README.md`
- `bookhub/README.md`
<!-- gsd:state-version=646:1 -->
