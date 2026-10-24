---
id: S01
milestone: M003
status: ready
---

# S01: Пакеты без знания продукта — Context

## Goal

Фундамент (`packages/core`, `packages/transport/http`, `packages/persistence/memory`) перестаёт знать продукт: пакеты переименованы в `@project/*`, значения проекта лежат в паспорте `@project/identity` и приходят в пакеты от приложения при подключении, настройки разложены по уровням как в референсах, пункты A–E из контекста милстоуна сделаны, правило записано в `docs/architecture.md` §7. Ответы клиенту не меняются, smoke 125/125.

## Why this Slice

Новые пакеты хранилищ (S03 PGlite, S04 Postgres) строятся по образцу пакета памяти, поэтому ошибки образца нужно исправить до них, иначе они скопируются ещё дважды. Человек назвал раскладку настроек фундаментом и решил делать её первой: S02 (`PERSISTENCE`, `DATABASE_URL`) и S04 (`PostgresPersistenceModule.register({ url })`) берут правило из §7 готовым, а не из разговора.

## Scope

### In Scope

- **Переименование `@bookhub/*` → `@project/*`** во всех частях: `@project/core`, `@project/transport-http`, `@project/persistence-memory`, `@project/library`, новый `@project/identity`. Затрагивает импорты, все `package.json`, правила check-imports (`bookhub-package`, `bookhub-entry` — новые имена правил выбирает план), метки и правила границ Nx (`eslint.config.mjs`), эталоны `expected.txt` в `test/import-cases/` и `test/boundary-cases/`, проверку `check-workspace`, документы. Около 260 мест в 96 файлах. Структура папок не меняется: сверху ответственность, внутри технология (`packages/transport/http/`), имя пакета повторяет путь (`.gsd/phases/02-bookhub/02-CONTEXT.md:127-128`).
- **Паспорт проекта:** `packages/identity/` → `@project/identity`, постоянная вида `PROJECT = { name: "bookhub", errorTypeBase: "urn:bookhub:error" }`. Единственное общее для всех приложений проекта; сюда же потом ляжет другая общая метаинформация. Брать его могут только приложения — правило границ Nx (новая метка и запрет для фундамента) с постоянным примером нарушения в форме D089.
- **Паспорт приложения:** `apps/library/src/bootstrap/config/app-identity.constant-tuning.ts`, `APP = { name: "library" }`. Постоянная в коде, не переменная окружения.
- **`.env` приложения:** `apps/library/.env.example` (в git, список переменных, сейчас `PORT`), `apps/library/.env` (в `.gitignore`), запуск `node --env-file-if-exists=.env dist/src/main.js` без новых пакетов. Переменная из команды главнее файла, smoke по-прежнему с `PORT=0`.
- **Значения в пакеты — при подключении** (образец client-go `rest/config.go:56`, `NewForConfig(c)`): пакет объявляет, что ему нужно, приложение передаёт готовые значения — `MemoryPersistenceModule.register({ errorDomain: PROJECT.name })`, настройка transport-http с `errorDomain` и `errorTypeBase`. Пакеты не читают env и не знают имён переменных приложения.
- **A–E из контекста милстоуна:**
  - A. `APP_ERROR_DOMAIN` (`packages/core/src/error-reasons.ts:1`) и `ERROR_TYPE_BASE` (`packages/transport/http/src/problem-details.ts:6`) уходят из пакетов; их потребители (`memory-store.ts`, `memory-read.ts`, `app-error-filter.ts`, `validation-exception-factory.ts`) получают значения при подключении, файлы приложения (`memory-book-event.record.ts`, `memory-loan-event.record.ts`) берут `PROJECT.name` из паспорта.
  - B. HTTP-причины (`MALFORMED_REQUEST`, `ROUTE_NOT_FOUND`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `REQUEST_VALIDATION_FAILED`) переезжают из ядра в `packages/transport/http`.
  - C. Предел страницы (`pagination-bounds.ts`) и отказы на плохой запрос страницы (из `memory-read.ts`) переезжают в ядро рядом с `FILTER` и `page.ts`; устройство токена страницы остаётся у пакета хранилища.
  - D. `ArrayBodyPipe` и настройка `ValidationPipe`/`AppErrorFilter` (`apps/library/src/app.ts`, `configureApp`) переезжают в `packages/transport/http`.
  - E. Три случая пайплайна из `packages/persistence/memory/test/check-machinery.ts` переезжают в проверки ядра.
- **Правило раскладки настроек в `docs/architecture.md` §7** (эта часть перенесена из S06): уровни, где что лежит, как значения доходят до пакетов и модулей.

### Out of Scope

- `PERSISTENCE`, `DATABASE_URL`, карты вариантов, `AppModule.register`, `BookModule.register` — S02.
- Пакеты Postgres и PGlite, их схемы конфигурации — S03, S04.
- Общий `.env` на проект и общий пакет настроек всех служб (вариант eps, `email-platform-services/packages/config`) — отвергнуты человеком в пользу формы референсов.
- `apps/notifications` — M004; раскладка лишь рассчитана на него (свой `.env`, свой `APP`, своя схема).
- Изменение ответов клиенту: `"domain": "bookhub"` и `type: urn:bookhub:error/...` остаются как есть.

## Constraints

- **Раскладка настроек (решение человека, как в референсах eshop, GitLab, Nomulus, client-go):**
  - общее для проекта — только паспорт `@project/identity`, брать могут только приложения;
  - у каждого приложения своё: паспорт `APP` в коде, свой `.env`, одна zod-схема, единственное место чтения env (`app-config.module-config.ts`); имена переменных выбирает приложение;
  - пакеты фундамента значений не держат, env не читают, получают готовые значения при подключении (в S04 Postgres получит `{ url }`, а не `{ DATABASE_URL }`);
  - свои настройки модуля — постоянные внутри модуля (как `loan.constant-tuning.ts`).
- **Критерий «без знания продукта»:** в `packages/core`, `packages/transport/http`, `packages/persistence/memory` нет значений `bookhub` (`"bookhub"`, `urn:bookhub:error`) и нет `@bookhub/`; во всём `bookhub/` нет `@bookhub/`. `packages/identity` под проверку значения не попадает — это его место.
- **Ответы не меняются:** smoke 125/125 с тем же набором случаев и теми же ответами.
- **Один слайс, задачи строго по порядку** (решение человека):
  1. Только переименование `@bookhub` → `@project`, ничего больше. Закрыта, когда `nx run-many -t build lint test` зелёный, smoke 125/125, поиск `@bookhub/` в `bookhub/` пуст.
  2. Паспорт проекта, паспорт приложения, `.env.example`/`.env`, флаг запуска.
  3. A–E и передача значений при подключении.
  4. Правило в `docs/architecture.md` §7.
- **Проверка на закоммиченном дереве:** каждая задача проверяется на копии HEAD во временной папке (`git archive`), а не только на рабочем дереве; каждый созданный и изменённый файл перечисляется в keyFiles итога (урок M002: незакоммиченные `expected.txt`, свежий клон падал).
- Правило границ Nx «хранилища зависят только от core» не меняется; check-imports и примеры нарушений остаются зелёными.
- Симметрия (`CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`): подключение `transport-http` и `persistence-memory` решается одной формой.

## Integration Points

### Consumes

- `.gsd/phases/03-postgres/03-CONTEXT.md` — пункты A–E, принцип пакетов, решение о конфигурации.
- `.gsd/phases/02-bookhub/02-CONTEXT.md:127-128` — структура `packages/` и правило имени пакета.
- D086, D089 — форма постоянных примеров нарушений (`import-cases`, `boundary-cases`, `expected.txt`).
- `bookhub/apps/library/src/bootstrap/config/` — `env.schema-config.ts`, `app-config.module-config.ts`, `server.constant-tuning.ts`.
- `bookhub/apps/library/src/app.ts` — `configureApp`, `createApp`.
- `bookhub/apps/library/package.json` — скрипты `start`, `smoke`.

### Produces

- `@project/*` — новые имена всех частей рабочей области.
- `bookhub/packages/identity/` (`@project/identity`) — паспорт проекта `PROJECT`.
- `bookhub/apps/library/src/bootstrap/config/app-identity.constant-tuning.ts` — паспорт приложения `APP`.
- `bookhub/apps/library/.env.example` — список переменных приложения.
- Подключение пакетов со значениями (`MemoryPersistenceModule.register({ errorDomain })`, настройка transport-http) — образец для пакетов S03 и S04.
- Предел страницы и отказы на плохой запрос страницы в ядре; HTTP-причины, `ArrayBodyPipe` и настройка пайпов/фильтра в `packages/transport/http`; проверки пайплайна в ядре.
- `docs/architecture.md` §7 — правило раскладки настроек, на которое опираются S02 и S04.

## Open Questions

- Форма подключения `transport-http`: функция настройки приложения (`configureHttp(app, { errorDomain, errorTypeBase })`) или модуль с `register`, как у `MemoryPersistenceModule` — решает план по правилу симметрии.
- Новые имена правил check-imports вместо `bookhub-package`/`bookhub-entry` и имя метки Nx для паспорта проекта — план.
- Как передать `errorDomain` в функции без DI (`readOffsetPage`, `MemoryStore`) — параметром при создании или через токен пакета — план, в одной форме для обоих.
<!-- gsd:state-version=485:1 -->
