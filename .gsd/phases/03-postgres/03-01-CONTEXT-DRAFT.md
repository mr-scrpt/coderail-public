---
id: S01
milestone: M003
status: draft
---

# S01: Пакеты без знания продукта — Context (draft)

## Решено в обсуждении

- **Раскладка настроек — как в референсах (eshop, GitLab, Nomulus, client-go), делается первой, в S01.** У каждого приложения свои настройки и свой `.env`; общего `.env` и общего пакета настроек всех служб нет (вариант eps отвергнут).
- **Паспорт проекта:** пакет `packages/identity/` → `@project/identity`, файл вида `project.constant-identity.ts`: `PROJECT = { name: "bookhub", errorTypeBase: "urn:bookhub:error" }`. Единственное общее для всех приложений. Брать его могут только приложения (правило границ Nx); фундамент (`packages/core`, `packages/transport/http`, `packages/persistence/memory`) его не видит.
- **Паспорт приложения:** `apps/library/src/bootstrap/config/app-identity.constant-tuning.ts`: `APP = { name: "library" }`. Постоянная в коде, не env.
- **Значения в пакеты — при подключении** (образец client-go `rest/config.go:56`): пакеты получают готовые значения (`MemoryPersistenceModule.register({ errorDomain })`, настройка transport-http с `errorDomain`, `errorTypeBase`), env не читают, имён переменных приложения не знают (в S04 Postgres получит `{ url }`, а не `{ DATABASE_URL }`). Имя переменной выбирает приложение в своей zod-схеме.
- **Свои настройки модуля** — постоянные внутри модуля (как `loan.constant-tuning.ts`).
- **`.env` заводится в S01:** `apps/library/.env.example` (в git), `apps/library/.env` (не в git), запуск `node --env-file-if-exists=.env dist/src/main.js`; переменная из команды главнее файла, smoke по-прежнему с `PORT=0`.
- **Переименование `@bookhub/*` → `@project/*`** во всех пакетах и приложении (`@project/core`, `@project/transport-http`, `@project/persistence-memory`, `@project/library`, `@project/identity`): импорты, `package.json`, правила check-imports (`bookhub-package`, `bookhub-entry`), метки и правила Nx, эталоны `expected.txt`, документы. ≈260 мест в 96 файлах. Структура папок не меняется: ответственность сверху, технология внутри (`packages/transport/http/`), имя пакета повторяет путь (02-CONTEXT.md:127-128).
- **Критерий «без знания продукта»:** во фундаменте (`packages/core`, `packages/transport/http`, `packages/persistence/memory`) нет значений `bookhub` (`"bookhub"`, `urn:bookhub:error`) и нет `@bookhub/`; `packages/identity` под проверку не попадает — это его место.
- **Правило раскладки настроек записывается в `docs/architecture.md` §7 в S01** (перенесено из S06), чтобы S02 и S04 взяли его из документа.
- **A–E из контекста милстоуна** остаются в S01 без изменений: значения домена уходят из пакетов; HTTP-причины → `packages/transport/http`; предел страницы и отказы на плохой запрос страницы → ядро; `ArrayBodyPipe` и настройка `ValidationPipe`/`AppErrorFilter` → `packages/transport/http`; три случая пайплайна → проверки ядра. Ответы клиенту не меняются, smoke 125/125.
- **Один слайс, задачи по порядку** (вариант 1, решение человека):
  1. Только переименование `@bookhub` → `@project`, ничего больше. Закрыта, когда `nx run-many -t build lint test` зелёный, smoke 125/125, поиск `@bookhub/` в `bookhub/` пуст.
  2. Паспорт проекта, паспорт приложения, `.env.example`/`.env`, флаг запуска.
  3. A–E и передача значений при подключении.
  4. Правило в `docs/architecture.md` §7.
- **Каждая задача проверяется на закоммиченном дереве** (копия HEAD во временной папке через `git archive`), а не только на рабочем; каждый созданный и изменённый файл — в keyFiles итога (урок M002: незакоммиченные `expected.txt`).

## Открыто

- Точная форма подключения transport-http (функция настройки приложения или модуль с `register`) — план, по симметрии с `MemoryPersistenceModule.register`.
<!-- gsd:state-version=288:1 -->
