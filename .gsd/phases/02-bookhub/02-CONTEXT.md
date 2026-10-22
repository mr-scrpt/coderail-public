# M002: Монорепозиторий bookhub

**Gathered:** 2026-10-21
**Status:** Ready for planning

## Project Description

Эталонный проект `nest-library/` переезжает в монорепозиторий `bookhub` на рабочих областях pnpm с Nx поверх. Новых возможностей нет: весь милстоун — переезд, переименование и вынос общего кода в пакеты по ответственности. Поведение системы не меняется.

Целевая раскладка:

```
bookhub/                                  корень: nx.json, pnpm-workspace.yaml
  apps/
    library/                              книги и выдачи (нынешний nest-library/src), сюда же модулями — будущие области
  packages/
    core/                  @bookhub/core                 пайплайн, ошибки, Result, договор транзакции; без Nest, только zod
    transport/
      http/                @bookhub/transport-http       фильтр ошибок, problem-details, http-replier, проверка чисел запроса
    persistence/
      memory/              @bookhub/persistence-memory   MemoryStore, транзакция в памяти, чтение со страницами, токен страницы
```

Позже (не в M002): `packages/contracts/` (M004), `persistence/postgres/` (M003), `messaging/rabbitmq/` (M004), `messaging/kafka/` (M005), `apps/notifications/` (M004), `transport/websocket/` — когда понадобится.

Источники замысла: `docs/milestone-2-brief.md`, `docs/idempotency.md`. Замысел разрезан человеком на пять милстоунов (M002–M006, см. «Решения для следующих милстоунов»).

## Why This Milestone

Замысел (`docs/milestone-2-brief.md`) — Postgres, брокер, outbox/inbox, сервис уведомлений, Redis, бронирования — требует нескольких приложений и общего кода между ними. Без монорепозитория второе приложение (`notifications`) негде положить, а общую машинерию из `nest-library/src/shared/` нечем разделить. Переезд идёт первым и отдельно: это самая рискованная работа (двигаются все файлы, ничего не должно сломаться); если смешать его с Postgres, при падающем тесте неясно, что сломалось. Файлы переезжают один раз, и все следующие милстоуны встают в окончательные места.

## User-Visible Outcome

### When this milestone is complete, the user can:

- выполнить `pnpm install` в корне `bookhub/` и собрать все части через Nx;
- запустить тот же smoke и получить 125/125, как до переезда;
- увидеть, что Nx отклоняет запрещённую связь между пакетами (например `@bookhub/core` → `@bookhub/transport-http`);
- получить ответ с ошибкой с адресом `urn:bookhub:error/...` вместо `urn:nest-library:error/...`.

### Entry point / environment

- Entry point: `pnpm` + `nx` команды в корне `bookhub/`; приложение `apps/library` запускается как сейчас (`node dist/.../main.js`)
- Environment: local dev
- Live dependencies involved: none (Docker, Postgres, брокер в M002 не участвуют)

## Completion Class

- Contract complete means: сборка чистая; smoke 125/125; `check-imports` и `check-machinery` проходят; Nx-граф показывает связи пакетов; нарушение границы ловится и Nx, и `check-imports`.
- Integration complete means: приложение `apps/library` поднимается с пакетами `@bookhub/*` из рабочих областей, декораторы Nest и DI работают через границу пакетов.
- Operational complete means: none.

## Final Integrated Acceptance

To call this milestone complete, we must prove:

- smoke 125/125 на `apps/library` после переезда (тот же набор случаев, что до него);
- намеренно добавленный запрещённый импорт между пакетами отклоняется правилом Nx `@nx/enforce-module-boundaries`, а запрещённый импорт между слоями внутри приложения — `check-imports`;
- по репозиторию (кроме истории `.gsd/` и бэкапов) нет старого имени `nest-library` в коде, адресе ошибок, документах `docs/`, скиле symmetry, README.

## Architectural Decisions

### Разрез замысла на пять милстоунов

**Decision:** M002 — монорепозиторий bookhub; M003 — Postgres и ключ операции; M004 — события, цепочка целиком (RabbitMQ); M005 — второй брокер (Kafka); M006 — Redis и бронирования. Порядок задаёт то, что на чём строится; ни один файл не переезжает дважды.

**Rationale:** человек просил разрезать так, чтобы каждый милстоун был одной сосредоточенной темой и правильным по порядку исполнения; по ходу работы слайсы добавляются, милстоун на 10+ слайсов выйдет за разумный размер.

**Alternatives Considered:**

- Два милстоуна (цепочка ключа / Redis+бронирования) — первый вышел бы на ~10 слайсов после решений по Debezium, двум брокерам и повторам.
- Всё в одном — слишком большой контекст.

### Рабочие области pnpm, Nx поверх

**Decision:** у каждой части свой `package.json`, общие пакеты подключаются как `workspace:*`; менеджер — pnpm (не npm); поверх — Nx (граф проекта, сборка только затронутого, проверка границ по меткам). Облачный кэш Nx отключён.

**Rationale:** исследование практики крупных компаний: ни один проект не держит несколько приложений на одном общем `package.json`; у каждой части свой список зависимостей. Microsoft (Azure SDK for JS — pnpm + Turborepo, TypeScript — npm workspaces), Google (Angular — Bazel + pnpm workspaces), Meta (React — Yarn workspaces), Amazon (aws-cdk — Yarn workspaces + Lerna); Nx с версии 20 по умолчанию создаёт рабочие области и ссылки проектов TypeScript. Референсы так же: GitLab `gems/` с `path:`, Nomulus — многопроектная сборка Gradle, Vault — вложенные модули Go через `replace`, eshop — отдельные `.csproj` с `ProjectReference`. pnpm даёт каждой части только объявленные зависимости (npm поднимает всё в общую папку, и скрытая зависимость пройдёт незамеченной). Nx выбран вместо Turborepo, потому что у Nx проверка границ — зрелое правило линтера `@nx/enforce-module-boundaries`, а `turbo boundaries` с версии 2.4 экспериментальная; человек хотел обкатать более интересный инструмент.

**Alternatives Considered:**

- Только рабочие области pnpm + `tsc -b` — базовая схема, но без проверки границ по меткам и без графа.
- Turborepo — проверка границ экспериментальная.
- Bazel — слишком тяжело для четырёх частей.
- Режим монорепозитория Nest (`nest-cli.json`, один `package.json`) — границу ничто не держит, крупных пользователей нет.
- npm workspaces — не изолирует зависимости частей.

### Имя проекта `bookhub`

**Decision:** проект переименовывается целиком: папка `nest-library/` → `bookhub/`, пакеты `@bookhub/*`, адрес ошибок `urn:nest-library:error` → `urn:bookhub:error` (`ERROR_TYPE_BASE` в `src/shared/kernel/error-reasons.ts:6`), документы, скил symmetry, README, smoke. Переименование идёт в том же слайсе, где файлы переезжают в рабочие области, чтобы не двигать их дважды.

**Rationale:** имя без пояснений говорит, о чём система, и не привязано к фреймворку (проект показывает независимость от технологии; «nest» в имени говорит обратное). Внешних клиентов нет, смена адреса ошибок безопасна, но это изменение контракта провода — его проводят через `docs/wire-contract.md` и все документы.

**Alternatives Considered:**

- Оставить `nest-library` — человек выбрал переименование.
- Переименовать только папку — у одной системы два имени, против правила одной формы.
- `shelf`, `libris` — надо объяснять; `libris` на слух близко к `library`.

### Главное приложение называется `library`

**Decision:** `apps/library` — по предметной области, без суффикса роли; в паре с будущим `apps/notifications`.

**Rationale:** оба имени — существительные предметной области, одна форма; `library` охватывает все будущие области продукта. Путаницы со «библиотекой кода» нет, потому что общий код лежит в `packages/`, а не `libs/`.

**Alternatives Considered:**

- `circulation` (FOLIO `mod-circulation`) — это абонемент, слишком узко для каталога, читателей и др.
- `library-api` — суффикс роли не согласуется с `notifications`.
- `core-api`/`backend` — не говорит о предмете, путается с `packages/core`.

### Новые области — модулем внутрь `library`

**Decision:** новая предметная область по умолчанию становится модулем в `apps/library/src/modules/` (как `book`, `loan`). Отдельным сервисом область делается, только если ей нужна своя база и с остальными она общается только событиями (как уведомления).

**Rationale:** так в eshop: сервисы разделены по своей базе и нагрузке, а не по словам. Записано, чтобы планировщик не выносил области в сервисы без причины (правило симметрии).

**Alternatives Considered:**

- Каждая область — отдельный сервис: простой вопрос «есть ли у читателя долги» превращается в событие или сетевой вызов.
- Без правила — риск решать один вопрос по-разному.

### Общий код — пакеты по ответственности, внутри — по технологии

**Decision:**

- Папка верхнего уровня в `packages/` — ответственность: `core`, `contracts`, `transport`, `persistence`, `messaging`. Новая технология — папка внутрь (`transport/websocket/` рядом с `transport/http/`).
- Каждая технология — отдельный пакет со своими зависимостями; имя пакета повторяет путь: `persistence/memory/` → `@bookhub/persistence-memory`, `transport/http/` → `@bookhub/transport-http`.
- Договор (что должно уметь хранилище, позже брокер) лежит в `core`, реализация — в пакете своей технологии. Реализации друг о друге не знают.
- Ядро называется `core` (не `kernel`).

Перенос в M002 по нынешним папкам `nest-library/src/shared/`:

| Сейчас | Пакет | Внешние зависимости |
|---|---|---|
| `shared/kernel/` (app-error, app-result, error-reasons, field-reasons, filter-bounds, page, pipeline, schema-check, sort-direction, text-normalization, transaction) | `@bookhub/core` | только `zod` |
| `shared/infrastructure/http/` (app-error-exception, app-error-filter, canonical-integer, http-replier, problem-details, validation-exception-factory) | `@bookhub/transport-http` | `@nestjs/common`, `express`, `class-transformer`, `node:http` |
| `shared/infrastructure/persistence/memory/` (memory-persistence.module, memory-read, memory-store, memory-transaction) | `@bookhub/persistence-memory` | `@nestjs/common`, `node:async_hooks` |
| `shared/infrastructure/pagination/` (page-token, pagination-bounds) | `@bookhub/persistence-memory` | — |

**Rationale:** человек: «http — это транспорт, потом появятся вебсокеты; то же с персистентностью — нужна верхнеуровневая структура и вложенность». Приложение по своему `package.json` показывает, на чём работает, и не тянет чужие драйверы. Образец — eshop: договор `EventBus` и реализация `EventBusRabbitMQ` — разные проекты; GitLab делит общий код на маленькие пакеты с одной задачей.

**Alternatives Considered:**

- Один пакет `@bookhub/core` со всем — в M005 в нём окажутся драйверы Postgres, RabbitMQ и Kafka; правило «ядро не знает Nest» Nx внутри одного пакета не проверит.
- Плоские пакеты `http`, `persistence-memory` без папок ответственности — человек отверг: нет верхнеуровневой структуры.
- Два пакета `kernel` + `infrastructure` — та же проблема с драйверами.

### Границы между пакетами — Nx по меткам

**Decision:** метки и правила `@nx/enforce-module-boundaries`:

- `core` не зависит ни от чего из проекта;
- пакеты `transport-*`, `persistence-*` (позже `messaging-*`) зависят только от `core` и друг о друге не знают;
- `contracts` (M004) — только от `core` или ни от чего (уточнит M004);
- приложения могут брать любые пакеты, но не друг друга.

Для этого в проект впервые входит ESLint (сейчас его нет).

**Rationale:** граница проверяется готовым стабильным правилом, а не договорённостью.

### Две проверки импортов: Nx и `check-imports`

**Decision:** проверок две, у каждой свой уровень. Nx — границы между пакетами и приложениями. `test/check-imports.ts` по-прежнему проверяет слои и модули внутри приложения (`cross-module`, `api-only-from-module`, `api`, слои) и учится понимать имена `@bookhub/*` вместо относительных путей к `shared/`:

```
domain, application, api  → только @bookhub/core
infrastructure            → @bookhub/core + @bookhub/transport-* / @bookhub/persistence-*
```

Зоны `shared-kernel` / `shared-infrastructure` в `check-imports` заменяются распознаванием имён пакетов. `docs/architecture.md` §1 обновляется под новые пути.

**Rationale:** M002 обещает «поведение не меняется»; работающая и описанная проверка остаётся той же. Человек: «пусть пока будет две».

**Alternatives Considered:**

- Всё в Nx — каждый слой каждого модуля стал бы отдельным проектом, десятки пакетов; Nx не смотрит внутрь проекта.
- Обе проверки на ESLint (`eslint-plugin-boundaries`) — переписывать все правила в милстоуне, где ничего не должно меняться; можно сделать позже отдельной задачей.

## Error Handling Strategy

Модель ошибок не меняется: `google.rpc.Status` + RFC 9457 (problem-details), коды и причины те же, меняется только база адреса `type` (`urn:bookhub:error/...`). Ошибки сборки и проверок границ должны быть явными: Nx и `check-imports` выводят нарушение с файлом и правилом, smoke падает с ненулевым кодом. Никаких «тихих» обходов: если декоратор или DI не работает через границу пакета — это блокер, а не повод слить пакеты обратно без решения человека.

## Risks and Unknowns

- Nx и ESLint впервые в проекте — настройка Nx 20+ поверх pnpm с проектными ссылками TypeScript; облачный кэш (Nx Cloud) надо отключить явно, служебный процесс (daemon) — учесть.
- Декораторы Nest и метаданные (`emitDecoratorMetadata`, `reflect-metadata`) через границу пакетов — один экземпляр `@nestjs/common`/`@nestjs/core` на всё приложение; при pnpm возможны дубликаты пакетов и сломанный DI. Ресерч проверяет.
- Сборка: сейчас `tsc` в `nest-library`; целевая — `tsc -b` по ссылкам проектов, запускаемая через Nx, без перехода на `nest build`/webpack. Ресерч выбирает точную схему (Nx TS-плагин, `composite`, вывод `dist/`).
- `check-imports` частично переписывается — риск ослабить правила при переезде; нужен негативный тест на каждое правило.
- `pagination/`: по проверке импортов `page-token` используется только `memory-read.ts`; использование `pagination-bounds` вне хранилища (например в `*.dto-request.ts`) надо сверить до переноса — если оно нужно краю HTTP, место меняется по решению человека.
- `canonical-integer.ts` импортируется из `*.dto-request.ts` модулей — после переноса это `@bookhub/transport-http`, разрешено слою `infrastructure`.
- Переименование задевает контракт провода (`docs/wire-contract.md`) и много документов — нужен полный поиск старого имени.
- Test-скрипты (`test/check-imports.ts`, `test/check-machinery.ts`, `test/smoke.ts`) — где они живут после переезда (в `apps/library` или в корне) решает планирование; `check-machinery` проверяет машинерию, которая уезжает в пакеты.

## Existing Codebase / Prior Art

- `nest-library/src/` — приложение: `app.module.ts`, `app.ts`, `main.ts`, `bootstrap/config/`, `modules/book/`, `modules/loan/`; станет `apps/library/src/`.
- `nest-library/src/shared/kernel/` → `@bookhub/core`.
- `nest-library/src/shared/infrastructure/http/` → `@bookhub/transport-http`.
- `nest-library/src/shared/infrastructure/persistence/memory/` и `pagination/` → `@bookhub/persistence-memory`.
- `nest-library/src/shared/kernel/error-reasons.ts:6` — `ERROR_TYPE_BASE = "urn:nest-library:error"`.
- `nest-library/src/shared/infrastructure/http/problem-details.ts`, `nest-library/test/smoke.ts`, `nest-library/README.md`, `nest-library/package.json` — вхождения старого имени.
- `nest-library/test/check-imports.ts` (205 строк; зоны `shared-kernel`/`shared-infrastructure`, правила `cross-module`, `api-only-from-module`, `api`), `check-machinery.ts`, `smoke.ts`; `npm run smoke` = check-imports → check-machinery → smoke.
- `nest-library/package.json` — зависимости с точными версиями (`@nestjs/*` 11.2.7, `zod` 4.6.6, `class-validator` 0.15.1, `typescript` 5.9.3 и др.) — разносятся по `package.json` частей.
- `docs/architecture.md` §1 (слои и импорты), §2 (связи модулей, публичный API `api/`), §3 (хранилище, `MemoryStore`), §8 (нерешённое); `docs/wire-contract.md` (адрес ошибок); `docs/tz.md`, `docs/idempotency.md`, `docs/milestone-2-brief.md`; `.claude/skills/symmetry/SKILL.md`, `examples.md` — упоминают `nest-library`.
- D079: README — проза вручную, списки и тally генерируются из живого дерева и лога smoke; генерацию нужно сохранить после переезда.

## Relevant Requirements

- Требования под M002 в `REQUIREMENTS.md` пока не заведены; их заводит планирование милстоуна (переезд без изменения поведения, границы пакетов, переименование).

## Scope

### In Scope

- pnpm-рабочие области, `pnpm-workspace.yaml`, переход с npm на pnpm.
- Nx поверх: `nx.json`, проекты, метки, `@nx/enforce-module-boundaries`, ESLint; облачный кэш отключён.
- Перенос `nest-library/src` в `apps/library`, вынос `shared/` в `packages/core`, `packages/transport/http`, `packages/persistence/memory`.
- Переименование в `bookhub` везде: папка, пакеты, адрес ошибок, документы, скил symmetry, README, smoke.
- `check-imports` понимает `@bookhub/*`; негативные проверки правил.
- Обновление `docs/architecture.md` (раскладка, импорты, правило «новая область — модуль»), `docs/wire-contract.md` (адрес ошибок).

### Out of Scope / Non-Goals

- Любое новое поведение, новые маршруты, новые сущности.
- Docker Compose, Testcontainers, Postgres, ключ операции (M003).
- `packages/contracts`, outbox/inbox, брокеры, `apps/notifications` (M004–M005).
- Redis, бронирования (M006).
- Наблюдаемость и поставка: OpenTelemetry, Prometheus, CI — отдельный милстоун после.
- Перевод `check-imports` на ESLint — возможно позже, отдельной задачей.
- Nx Cloud.

## Technical Constraints

- TypeScript, Node ≥ 22; версии зависимостей точные, как сейчас (без `^`).
- Поведение и вывод smoke не меняются (125/125), кроме базы адреса ошибок.
- `core` без Nest и технологий, только `zod`.
- Сборка на `tsc` (ссылки проектов), без webpack.
- Сквозные правила: `docs/architecture.md`, `docs/wire-contract.md`, `docs/idempotency.md`; симметрия — `CLAUDE.md` и `.claude/skills/symmetry/SKILL.md`; всё изменение файлов — только внутри работы GSD.
- Выбор по референсам (GitLab, eshop, Nomulus, Vault, Google/Microsoft/Meta/Amazon) и принятым стандартам; `email-platform-services` — не референс (смотреть только по прямой просьбе человека).

## Integration Points

- pnpm — установка и связывание частей.
- Nx — граф, запуск сборки и проверок, границы по меткам.
- ESLint — носитель правила Nx.
- TypeScript project references — порядок сборки пакетов.
- NestJS — DI и декораторы через границу пакетов.

## Testing Requirements

- smoke 125/125 до и после переезда (сравнение лога).
- `check-machinery` проходит на машинерии, переехавшей в пакеты.
- `check-imports` проходит; на каждое правило (`cross-module`, `api-only-from-module`, `api`, слои, новое правило по `@bookhub/*`) — намеренное нарушение даёт ошибку.
- Nx: намеренная запрещённая связь (`core` → `transport-http`, `persistence-memory` → `transport-http`, приложение → приложение, когда появится) отклоняется линтером.
- Поиск `nest-library` по репозиторию (кроме `.gsd/` истории и бэкапов) пуст.
- Сборка всех частей одной командой Nx чистая.

## Acceptance Criteria

Предложение порядка слайсов для планировщика (окончательно решает планирование):

1. **Рабочие области и переименование.** `bookhub/` с `pnpm-workspace.yaml`, приложение в `apps/library`, pnpm вместо npm, адрес ошибок `urn:bookhub:error`, документы и скил без старого имени. Критерий: сборка чистая, smoke 125/125, поиск старого имени пуст.
2. **Вынос общего кода в пакеты.** `packages/core`, `packages/transport/http`, `packages/persistence/memory` со своими `package.json` и ссылками TS; импорты `@bookhub/*`; `check-imports` понимает имена пакетов. Критерий: smoke 125/125, `check-machinery` и `check-imports` проходят, негативные проверки правил дают ошибку.
3. **Nx и границы.** `nx.json`, проекты, метки, ESLint с `@nx/enforce-module-boundaries`, облачный кэш выключен. Критерий: сборка и проверки через Nx, запрещённая связь отклоняется, граф проекта соответствует раскладке.
4. **Документы.** `docs/architecture.md` (раскладка репозитория, пакеты по ответственности, правило «новая область — модуль», две проверки импортов), README с генерируемыми списками (D079). Критерий: документы описывают живое дерево.

## Решения для следующих милстоунов

Приняты человеком в этом обсуждении; каждый следующий милстоун подтверждает их в своём коротком обсуждении после ресерча.

### M003 — Postgres и ключ операции
- Docker Compose, Testcontainers, Postgres вторым адаптером рядом с памятью (`@bookhub/persistence-postgres`); тот же smoke на обоих хранилищах.
- Ключ операции и `claim` на HTTP; таблица обработанных операций на обоих хранилищах (получатель событий в M004 берёт `claim` готовым).
- **Срок хранения ключа — 24 часа** (как Stripe), одна настройка для ключей HTTP и входящих событий; закрывает `docs/idempotency.md` §9. После срока повтор ловит вторая система (`constraint`/`guard`), двойной записи нет.
- Открыто для обсуждения M003: драйвер Postgres, миграции, подтверждение черновых решений `docs/idempotency.md` §7–8 (D081, D082). Слова §8 `docs/architecture.md` «ключ строится вместе с брокером» меняются: на HTTP он строится раньше.

### M004 — События, цепочка целиком
- **Уведомления — отдельный сервис** `apps/notifications` в этом же репозитории, со своей базой; с `library` общается только через брокер. Образец — eshop `Webhooks.API` с `webhooksdb`.
- **Одно описание событий** в `packages/contracts` (`@bookhub/contracts`) как схема проверки (zod), не только тип; отправитель собирает по схеме, получатель проверяет вход той же схемой на краю (как тело HTTP). Версия в имени (`loan.returned.v1`); поля меняются в несколько выкатов, как в GitLab (`doc/development/eventstore/_index.md:356-400`). Образец — GitLab `app/events/` + `lib/gitlab/event_store/event.rb:40-43`.
- **Наружу уходят все пять событий**: `loan.issued.v1`, `loan.returned.v1`, `loan.renewed.v1`, `book.created.v1`, `book.withdrawn.v1`. Отправитель не смотрит, кто слушает; получатели подписываются сами (`notifications` — на три события выдач).
- **Модули внутри `library` получают события соседей тем же путём, что отдельный сервис**: outbox → брокер → inbox. Синхронный вопрос соседу — через публичный API модуля (`modules/<module>/api/`), как сейчас. Расходится с GitLab EventStore и Spring Modulith (внутрипроцессные события) осознанно: один путь на всех получателей, модуль выносится в сервис без переделки.
- **Брокер — сменяемый слой**: договор `MessageBus` в `core`, реализации — `packages/messaging/<tech>/`. Брокера «в памяти» нет: без Docker быстрая проверка покрывает только `library` и запись в outbox; цепочка проверяется Testcontainers. В M004 — RabbitMQ.
- **Перенос outbox → брокер — чтением журнала фиксаций** (Ричардсон: Transactional outbox + Transaction log tailing + Idempotent consumer). Postgres — Debezium (Debezium Server; отправка в RabbitMQ с 2.2, маршрутизация по ключу с 3.1 — настройки проверит ресерч; `max_slot_wal_keep_size` против переполнения диска слотом). Память — журнал фиксаций `MemoryStore` и читатель в процессе `library`, позиция сдвигается после подтверждения брокера. Сценарии только пишут в outbox. Это заменяет «отправка в after» в `docs/architecture.md` §8 — записать отдельным решением. Отвергнуты: отправка после фиксации + опрос (два пути; eshop теряет события, `PublishedFailed`), только опрос (порядок не гарантирован), убрать память.
- **Inbox + `claim`** у получателя отбрасывает дубли (повтор отправщика после шага «брокер принял», повтор брокера после шага «записано, но не подтверждено»).
- **Сервис уведомлений**: получает событие, записывает уведомление в свою базу и передаёт его через порт `NotificationChannel` каналу «в память» (тест проверяет список отправленных). Настоящие провайдеры (Telegram, почта, Viber, SMS) — независимые адаптеры, подключаются в конце проекта; сценарий при этом не меняется. Образец — GitLab `chat_notification.rb:292-295` («every notifier must implement this independently»). Доставка по каналам со статусами — позже, вместе с модулем читателей.
- **Сбои получателя**: временный (`ABORTED`, `UNAVAILABLE`) — повторы с растущей паузой, затем очередь отказов; постоянный (`INVALID_ARGUMENT` и прочие) — сразу в очередь отказов. Вид сбоя — по нашему коду `google.rpc.Status`. Число повторов и паузы — ресерч. RabbitMQ — DLX. Образец — GitLab `sidekiq_options retry:` + dead set; eshop подтверждает даже при ошибке (`RabbitMQEventBus.cs:176-180`) — отвергнуто.

### M005 — Второй брокер
- Kafka (`@bookhub/messaging-kafka`) для отправки и приёма, Debezium → Kafka, очередь отказов в Kafka (темы повтора и отказов). Тест цепочки проходит на четырёх сочетаниях: память+RabbitMQ, память+Kafka, Postgres+Debezium→RabbitMQ, Postgres+Debezium→Kafka. Идёт перед M006, чтобы общий договор брокера проверился до бронирований (порядок событий по книге).

### M006 — Redis и бронирования
- Как в замысле: Redis (кэш каталога, ограничение частоты, блокировка планировщика), очередь бронирований с сагой и тайм-аутом 48 часов; возможно, будет разрезан. Письма и модуль читателей с email — вероятно здесь.

## Open Questions

- Точная схема сборки Nx + TS project references + Nest-декораторы — решает ресерч M002.
- Где живут `test/`-скрипты после переезда (в `apps/library` или корне, как Nx-цели) — решает планирование.
- Место `pagination-bounds` при переносе — сверить использования до переноса.
- Правки, что `email-platform-services` назван образцом в `docs/idempotency.md` §7 и `docs/milestone-2-brief.md` — отдельная работа GSD (`/gsd quick`) по слову человека; к M002 не относится.
- Создание милстоунов M003–M006 в GSD и обновление `docs/milestone-2-brief.md` под разрез на пять — после записи этого контекста.
<!-- gsd:state-version=271:1 -->
