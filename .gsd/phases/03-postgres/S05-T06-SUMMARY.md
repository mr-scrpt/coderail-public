---
id: T06
parent: S05
milestone: M003
key_files:
  - bookhub/Dockerfile
  - bookhub/.dockerignore
  - bookhub/compose.yaml
  - bookhub/package.json
  - bookhub/apps/library/package.json
  - bookhub/apps/library/src/bootstrap/config/env.schema-config.ts
  - bookhub/apps/library/src/bootstrap/config/app-config.constant-token.ts
  - bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts
  - bookhub/apps/library/src/bootstrap/config/server.constant-tuning.ts
  - bookhub/apps/library/src/main.ts
  - bookhub/apps/library/vitest.config.mts
  - bookhub/apps/library/test/e2e/support/app.ts
  - bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-host.txt
  - bookhub/apps/library/test/config/main.test.ts
  - bookhub/apps/library/test/config/migrate.test.ts
  - bookhub/apps/library/.env.example
  - docs/architecture.md
key_decisions:
  - --wait и разовый migrate: по справке compose 5.6.1 (--wait ждёт running|healthy) выбрана зависимость service_completed_successfully. От migrate зависят library (isolate) и postgres-host (native), поэтому `up -d --wait` в обоих профилях дожидается миграций. docker compose run --rm migrate не понадобился
  - Corepack в node:26.8.2-trixie-slim отсутствует (проверено), поэтому pnpm@12.14.0 ставится через npm install -g. Хранилище pnpm лежит в кэше BuildKit; слой pnpm fetch не делался: у pnpm 12 нет fetch --frozen-lockfile
  - "files": ["dist"] в apps/library/package.json: без него pnpm deploy применял apps/library/.gitignore и выкидывал dist из образа
  - Отладчик — отдельный сервис library-debug (profile debug, --inspect=0.0.0.0:9229, порты 127.0.0.1:9229 и 127.0.0.1:3001), а не NODE_OPTIONS через override: профиль не меняет command существующего сервиса, а override — вторая форма запуска. library входит в профили isolate и debug, потому что netshoot живёт в его сетевом пространстве
  - Проверка готовности library через node fetch на 127.0.0.1:3000: в slim-образе нет curl, а `up --wait` без проверки готовности пустил бы curl до того, как сервер начал слушать
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T06: Образ bookhub-library:local (Dockerfile на node:26.8.2-trixie-slim, pnpm 12.14.0 из npm, pnpm deploy --prod), сервисы migrate / library / library-debug / netshoot в compose, обязательный HOST в схеме вместо SERVER.host, цели bookhub:up и bookhub:down и подраздел §7 «Устойчивость к сбоям»

**Образ bookhub-library:local (Dockerfile на node:26.8.2-trixie-slim, pnpm 12.14.0 из npm, pnpm deploy --prod), сервисы migrate / library / library-debug / netshoot в compose, обязательный HOST в схеме вместо SERVER.host, цели bookhub:up и bookhub:down и подраздел §7 «Устойчивость к сбоям»**

## What Happened

1) HOST. В envSchema добавлено обязательное поле HOST: z.string().min(1) рядом с PORT, без значения по умолчанию. ServerConfig теперь { host, port }, AppConfigModule передаёт env.HOST, main.ts слушает config.host. Поле host убрано из SERVER (осталось shutdownTimeoutMs). HOST добавлен во все входы, которые проходят схему: в проект e2e в vitest.config.mts ({ PORT: "0", HOST: "127.0.0.1" }), во все случаи test/config/main.test.ts и migrate.test.ts (spawnApp/runSync MAIN) и во входы unit-теста схемы. Прежние случаи отказа получили HOST: "127.0.0.1", и их эталоны не изменились. Новый случай «missing host» сверяется с эталоном __snapshots__/env.schema-config/missing-host.txt («✖ Invalid input: expected string, received undefined → at HOST»). Тот же случай добавлен в отказы main в test:config. В apps/library/.env.example добавлено HOST=127.0.0.1 с комментарием: в контейнере 0.0.0.0, наружу порт открывает compose только на 127.0.0.1. В postgres-roles.test.ts менять было нечего: схему он не разбирает.

2) Dockerfile и .dockerignore в bookhub/. Обе стадии на node:26.8.2-trixie-slim: это та же версия, что node --version (v26.8.2), тег проверен через docker manifest inspect. Corepack в образе нет (`corepack: not found` проверено в контейнере), поэтому pnpm@12.14.0 ставится через npm install -g. Сборка: pnpm install --frozen-lockfile, затем pnpm exec nx run @apps/library:build, затем pnpm --filter @apps/library deploy --prod /out. Хранилище pnpm лежит в кэше BuildKit (--mount=type=cache, --store-dir /pnpm/store). У pnpm 12 нет `pnpm fetch --frozen-lockfile`, поэтому слой fetch не делался. Runtime-стадия: NODE_ENV=production, USER node, WORKDIR /app, COPY /out (файлы root, у node только чтение), CMD ["node","dist/src/main.js"]. В .dockerignore: node_modules, **/node_modules, **/dist, **/.data, .env, **/.env, .nx, **/.vitest. Найдена неочевидная вещь: без поля files pnpm deploy применяет apps/library/.gitignore (dist/), и dist в образ не попадал. Добавлено "files": ["dist"] в apps/library/package.json. Теперь в образе есть dist/src, dist/migrations/{pglite,postgres} и боевые node_modules (116 МБ в /app).

3) compose.yaml. Добавлен x-library-image (build context . / Dockerfile, image bookhub-library:local). Сервис migrate без профиля: node dist/src/migrate.js, роль library_migrator, depends_on postgres healthy, restart "no". Сервис library в профилях [isolate, debug]: PERSISTENCE=postgres, HOST=0.0.0.0, PORT=3000, роль library_app, depends_on migrate service_completed_successfully, порт 127.0.0.1:3000:3000. Проверка готовности идёт через node fetch, потому что в slim нет curl. Профиль debug: library-debug — тот же образ с node --inspect=0.0.0.0:9229, порты 127.0.0.1:9229 и 127.0.0.1:3001→3000. netshoot — nicolaka/netshoot:v0.16, последний существующий тег (v0.17 нет), network_mode service:library, sleep infinity. library включён и в debug, иначе network_mode ссылался бы на выключенный сервис. Отладчик сделан отдельным сервисом: профиль не умеет менять command существующего сервиса, а override-файл означал бы вторую команду запуска. У postgres портов по-прежнему нет. Справка `docker compose up --help` 5.6.1 говорит «wait for services to be running|healthy». На native `up -d --wait` падал с «container bookhub-migrate-1 exited (0)»: в этом профиле от migrate никто не зависел. Выбран документированный путь: postgres-host зависит от migrate с service_completed_successfully. Порт базы для процессов на машине открывается только после миграций, а на отставшей базе приложение всё равно откажет.

4) Корневой package.json: раздел nx с целями up (nx:run-commands, parallel: false, cache: false) — docker compose --profile native up -d --wait → nx run-many -t build lint test → docker compose --profile isolate up -d --build --wait → curl -fsS по проверочному адресу; и down — docker compose --profile native --profile isolate --profile debug down. Через nx show projects --with-target build/lint/test проверено, что корневой проект bookhub в run-many не попадает. Добавлено поле description, как у других package.json.

5) docs/architecture.md §7. Новый подраздел «Устойчивость к сбоям». Три уровня: retry ядра (retry.ts); POSTGRES_RETRY пакета (postgres-transaction.ts, коды 40001 и 40P01, шесть попыток, ABORTED/TRANSACTION_ABORTED); бизнес-числа модуля (loan.constant-tuning.ts). Правила: в env переезжает только то, что отличается между окружениями (пример — HOST); повтор только на уровне транзакции (край HTTP не повторяет, клиент повторяет с Idempotency-Key — idempotency.md, S06); внутри транзакции только работа с базой. Источники: Nomulus Retrier.java, JpaRetries.java, JpaTransactionManagerImpl.java:90,180; Google SRE «Addressing Cascading Failures»; AWS Builders' Library. Поправлено: SERVER = { shutdownTimeoutMs } вместо { host, … }, добавлено объяснение HOST; ServerConfig { host, port }; список имён переменных; правило про литерал хоста.

6) Готовность вручную. isolate: `docker compose --profile isolate up -d --build --wait` выполнился за 16 с, migrate напечатал «Applied migrations: 20261024184305_init», curl по проверочному адресу дал 200 и тело {"items":[],"nextPageToken":"","totalSize":0}. У bookhub-postgres-1 PortBindings {}, Ports {"5432/tcp":null}; `docker compose port postgres 5432` печатает «:0», то есть порта нет. Bake собрал образ один раз на migrate и library: шаги общие и закэшированы. native: после `--profile native up -d --wait` команда `PERSISTENCE=postgres HOST=127.0.0.1 PORT=3000 node --env-file=.env apps/library/dist/src/main.js` поднялась («Nest application successfully started»), curl дал 200, процесс остановлен SIGTERM. debug: `--profile debug up -d --wait` — все healthy; из netshoot curl на 127.0.0.1:3000/nope (library) дал 404, nc -zv postgres 5432 — succeeded, library-debug:3000 — 404; 127.0.0.1:9229/json/version ответил node.js/v26.8.2; 127.0.0.1:3001 по проверочному адресу дал 200. Итоговый `nx run bookhub:up` прошёл целиком за 47 с: все test:unit, test:memory, test:pglite, test:postgres (приложение и пакет), test:architecture, test:config, lint и lint:docs зелёные, library healthy, curl успешен. `nx run bookhub:down` гасит всё. После него native поднят снова, чтобы база была у следующих задач.

## Verification

docker compose config --quiet — ok. nx run-many -t build lint test:unit test:config -p @apps/library — зелёные: unit 106 случаев в 18 файлах (включая missing host), config 36 случаев в 6 файлах. lint:docs и test:architecture (doc-links.test.ts) зелёные. nx run bookhub:up прошёл целиком: тесты всех проектов зелёные, isolate healthy, curl 200. Отдельный curl -fsS по проверочному адресу — 0. У postgres нет опубликованных портов. nx run bookhub:down — 0, native снова поднят с --wait — 0. Ручные проверки native и debug описаны в narrative.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `docker compose -f bookhub/compose.yaml config --quiet` | 0 | ✅ pass | 32ms |
| 2 | `pnpm -C bookhub exec nx run-many -t build lint test:unit test:config -p @apps/library --output-style=static` | 0 | ✅ pass | 20126ms |
| 3 | `pnpm -C bookhub exec nx run bookhub:up --output-style=static` | 0 | ✅ pass | 47479ms |
| 4 | `curl -fsS -o /dev/null 'http://127.0.0.1:3000/books?pageSize=20&pageToken=&skip=0&sortKey=title&sortDir=asc'` | 0 | ✅ pass | 7ms |
| 5 | `docker inspect bookhub-postgres-1 --format '{{json .HostConfig.PortBindings}} {{json .NetworkSettings.Ports}}'` | 0 | ✅ pass ({} {"5432/tcp":null}) | 10ms |
| 6 | `pnpm -C bookhub exec nx run bookhub:down --output-style=static` | 0 | ✅ pass | 1178ms |
| 7 | `docker compose -f bookhub/compose.yaml --profile native up -d --wait` | 0 | ✅ pass | 4329ms |

## Deviations

Не по списку файлов плана, как малая локальная поправка без смены замысла: (1) "files": ["dist"] в bookhub/apps/library/package.json — без него pnpm deploy не кладёт dist в образ; (2) postgres-host получил depends_on migrate: service_completed_successfully — это документированный путь, который план допускал («выбрать документированный путь»), иначе native `up --wait` падает; (3) library-debug дополнительно публикует 127.0.0.1:3001→3000, чтобы запросы доходили до отлаживаемого процесса; (4) library включён и в профиль debug, потому что netshoot с network_mode service:library иначе ссылается на выключенный сервис; (5) поправлен комментарий в test/e2e/support/app.ts (PORT и HOST задаёт проект e2e). postgres-roles.test.ts не менялся: схему он не разбирает.

## Known Issues

Пакеты рабочего пространства не имеют поля files, поэтому в образ вместе с их dist попадают src и test (около 100 КБ, на работу не влияет); сужение — вместе с полным описанием Compose в S07. В записи знаний L018 сказано «кроме dist попадает только package.json», а на деле в /app также лежат README.md, pnpm-lock.yaml и pnpm-workspace.yaml от deploy.

## Files Created/Modified

- `bookhub/Dockerfile`
- `bookhub/.dockerignore`
- `bookhub/compose.yaml`
- `bookhub/package.json`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`
- `bookhub/apps/library/src/bootstrap/config/app-config.constant-token.ts`
- `bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts`
- `bookhub/apps/library/src/bootstrap/config/server.constant-tuning.ts`
- `bookhub/apps/library/src/main.ts`
- `bookhub/apps/library/vitest.config.mts`
- `bookhub/apps/library/test/e2e/support/app.ts`
- `bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-host.txt`
- `bookhub/apps/library/test/config/main.test.ts`
- `bookhub/apps/library/test/config/migrate.test.ts`
- `bookhub/apps/library/.env.example`
- `docs/architecture.md`
<!-- gsd:state-version=567:1 -->
