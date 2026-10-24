---
id: S02
milestone: M003
status: ready
---

# S02: Проверки по слоям — Context

## Goal

Все проверки bookhub переходят на принятые в индустрии инструменты и раскладываются по уровням: модульные, договор хранилища, сквозные и архитектурные. Общая задача `test` собирается из этих частей задачами Nx, а самописные бегуны и счётчики удаляются.

## Why this Slice

Человек (обсуждение S02, 2026-10-23): проверки должны быть «архитектурно разложены по слоям, как и само приложение», «ничего самописного, только стандарты индустрии», «без винегрета». Сейчас проверки разложены по инструментам, а не по слоям. `test` в `apps/library/package.json` — это цепочка из восьми скриптов, а `smoke.ts` — один файл на 1547 строк, который через HTTP проверяет сразу оба модуля, все слои и хранилище. Шаг идёт до выбора хранилища (S03), PGlite (S04) и Postgres (S05). Тогда `test:pglite` и `test:postgres` сразу строятся по новой раскладке и не встают на монолит, который потом пришлось бы перекладывать. Договорная проверка хранилища из этого шага доказывает в S04 и S05, что хранилища взаимозаменяемы.

## Scope

### In Scope

- **Место проверок.** У каждой части проверки лежат в отдельном дереве `test/`, рядом с кодом их не кладут. Каталог видов (`docs/architecture.md` §6) описывает только `src/`. Образцы: Nomulus `core/src/test/java/google/registry` повторяет дерево кода; eshop `Ordering.UnitTests/Domain`, `Ordering.UnitTests/Application`.
- **Папка на уровень.** Внутри `test/` у каждого уровня своя верхняя папка. В модульных и договорных проверках повторяется дерево `src/`, сквозные раскладываются по модулям:
  ```
  test/unit/modules/loan/domain/loan.entity.test.ts
  test/contract/modules/loan/infrastructure/persistence/loan.repository.test.ts
  test/e2e/loan.test.ts
  test/architecture/layers.test.ts
  ```
  Окончание файла `.test.ts`. В настройке Vitest у каждого уровня свой проект (`projects`, `include: ["test/<уровень>/**/*.test.ts"]`). Образец — eshop: `Ordering.UnitTests` и `Ordering.FunctionalTests` у него отдельные проекты.
- **Запускатель — Vitest на всех уровнях.** Задачи Nx создаёт официальный плагин `@nx/vitest`. Метаданные декораторов, нужные Nest для внедрения зависимостей, выпускает `unplugin-swc` (флаг `emitDecoratorMetadata` из tsconfig).
- **Уровни:**
  - модульные: домен проверяется как есть; сценарии создаются через `new`, без сборки Nest, с подменёнными портами;
  - договор хранилища: одна проверка порта, которая прогоняется на каждом варианте хранилища (в этом шаге только memory);
  - сквозные: приложение поднимается целиком, запросы идут через HTTP библиотекой `supertest`; сюда переезжает весь нынешний smoke (125 случаев с теми же ответами);
  - архитектурные: правила ESLint.
- **Подмена портов — `vitest-mock-extended`:** `mock<LoanRepository>()`. Это прямой аналог eshop `Substitute.For<IOrderRepository>()` (`eshop/tests/Ordering.UnitTests/Application/NewOrderCommandHandlerTest.cs:17`).
- **Слои внутри приложения — `eslint-plugin-boundaries`, части проекта — `@nx/enforce-module-boundaries`.** Оба правила работают в `lint`. Правила нынешнего `check-imports.ts` переносятся в `eslint-plugin-boundaries` без потерь: какие слои кого импортируют, межмодульные связи через `api`, запрет `express`, `@nestjs/core`, `@nestjs/platform-express`, `class-validator`, `class-transformer` в `application` и `api`, правило паспорта `@project/identity` (только сборка и `infrastructure`). Раскладка приложения (§1) не меняется.
- **Пути в документах — `remark-validate-links`.** Он работает отдельной задачей `lint` для документов. Все пути к файлам репозитория в проверяемых документах (около 470 в `docs/architecture.md`, `docs/wire-contract.md`, `docs/idempotency.md`, `bookhub/README.md`, `bookhub/apps/library/README.md`, `.claude/skills/symmetry/SKILL.md`, `.claude/skills/symmetry/examples.md`) один раз переписываются ссылками markdown:
  ```
  было:  `bookhub/apps/library/src/app.module.ts`
  стало: [app.module.ts](../bookhub/apps/library/src/app.module.ts)
  ```
- **Наборы примеров-нарушений** (`import-cases`, `boundary-cases`, `doc-path-cases`) становятся обычными тестами Vitest уровня `architecture`: ESLint или remark запускается на образце с нарушением, и тест ждёт ошибку.
- **Перенос без остатка («без винегрета», прямое слово человека).** На Vitest переезжают: `smoke.ts` (в `e2e` и `unit`), `apps/library/test/check-machinery.ts`, `packages/core/test/check-pipeline.ts`, `packages/persistence/memory/test/check-machinery.ts`. Прежние скрипты рядом не остаются.
- **Удаляются:** `check-imports.ts`, `check-import-cases.ts`, `check-boundary-cases.ts`, `check-workspace.ts`, `check-doc-paths.ts`, `check-doc-path-cases.ts`, `readme-blocks.ts`, `check-readme-cases.ts`, `readme-cases/`, а также скрипты `check:*`, `readme:generate` и `smoke` в `package.json`.
- **`check-workspace` убирается без замены.** Связи между частями записаны в `package.json`, разрешённые связи и метки стережёт правило Nx (часть без метки ни от чего не может зависеть), а настройки `nx.json` видны при обзоре правки.
- **Генератор README убирается, списки не дублируются.** Блоки `<!-- generated:* -->` уходят из `bookhub/README.md` (таблица частей) и `bookhub/apps/library/README.md` (15 блоков, 125 случаев smoke). В README остаются смысл и ссылки на файлы проверок, которые стережёт `remark-validate-links`. Список случаев — это имена `describe` и `it`; таблицу частей показывает Nx (`nx show projects`, `nx graph`).
- **Задачи Nx по уровням и хранилищам:**
  ```
  test:unit, test:architecture        — один раз
  test:memory  = contract + e2e при PERSISTENCE=memory
  test         = всё перечисленное (dependsOn)
  ```
  Проверка не знает, на каком хранилище работает: вариант она получает настройкой, как и приложение. `test:pglite` и `test:postgres` добавятся в S04 и S05 той же формой; если Docker не запущен, падает только `test:postgres`. Точные имена задач и файлы настройки определяет план.
- **Новый раздел в `docs/architecture.md` о раскладке проверок:** уровни, папки, инструменты, задачи Nx. Его повторяют все приложения и пакеты.
- Проверки пакетов (`core`, `persistence-memory`) раскладываются той же формой: `test/unit/...`, а у пакета хранилища — проверка его машинерии.
- **Урок провала приёмки S01 (решено с человеком 2026-10-23).** Причина установлена и проверена: код S01 исправен. Приёмка собрала копию `git archive HEAD`, но вместо своей установки зависимостей сослалась на `node_modules` рабочей папки; ссылки `@project/*` в нём ведут в чужое дерево, и `@nx/enforce-module-boundaries` молча не находил нарушений (0/6). Догадка про отсутствие `.git` опровергнута. Повтор вручную (копия HEAD с `docs/` и `.claude/`, `pnpm install --offline --frozen-lockfile` в ней, `nx run-many -t build lint test`) дал код 0, границы 6/6, smoke 125/125. Отсюда требования к этому шагу:
  - приёмка «с чистого листа» в UAT шага и в плане ставит зависимости в самой копии (`pnpm install --offline --frozen-lockfile`) и выгружает всё дерево HEAD, а не только `bookhub/`; симлинк `node_modules` из рабочей папки запрещён;
  - архитектурные тесты на образцах нарушений падают, если ESLint вернул ноль нарушений там, где они ожидаются, и не зависят молча от кэша `.nx` или текущего каталога (правило Nx определяет корень рабочей области по `process.cwd()`).
  Пометка FAIL у S01 остаётся в базе как предупреждение; GSD перепроверит S01 перед закрытием вехи, и перепроверка должна пройти по этим правилам.

### Out of Scope

- Выбор хранилища настройкой (`PERSISTENCE`, `AppModule.register`, отказ неверной настройки с `z.prettifyError`, набор случаев неверной настройки). Это S03, решения лежат в черновике S03. В S02 сквозные проверки запускаются на memory так же, как сейчас запускается приложение.
- PGlite, Postgres, Testcontainers — S04 и S05.
- Браузерные проверки (Playwright) — только когда появится интерфейс.
- Правка кода S01: он исправен, меняется только способ приёмки.
- Изменение ответов клиенту: сквозные проверки дают те же 125 случаев с теми же ответами.

## Constraints

- Никакой самоделки: где есть готовый инструмент, берётся он. Где готового нет, пишется обычная проверка Vitest, а не свой бегун со своим счётчиком.
- Один инструмент на одну задачу, без двух механизмов для одного и того же: архитектура — ESLint, проверки — Vitest, документы — remark.
- Правило симметрии (`CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`): у всех частей (приложение и пакеты) одна раскладка проверок и одна форма задач Nx.
- Версии новых зависимостей закрепляются точно, как в остальном `package.json`.
- Пакеты `@project/*` в своих проверках не знают продукта (принцип пакетов M003).
- Приёмка «с чистого листа» идёт на всём дереве HEAD (`git archive`) с собственной установкой зависимостей в копии, а не с симлинком `node_modules`. Каждый созданный файл, особенно образцы нарушений, перечисляется в keyFiles итога задачи.
- `nx run-many -t build lint test` зелёный, сквозные проверки дают 125 случаев с теми же ответами, что и до шага.

## Integration Points

### Consumes

- `bookhub/apps/library/test/smoke.ts` — 125 случаев с ожидаемыми ответами переходят в `test/e2e` и, где проверяется логика, в `test/unit`.
- `bookhub/apps/library/test/check-imports.ts` — правила слоёв и запрещённых пакетов переходят в настройку `eslint-plugin-boundaries`.
- `bookhub/apps/library/test/import-cases/`, `boundary-cases/`, `doc-path-cases/` — образцы нарушений для архитектурных тестов.
- `bookhub/packages/core/test/check-pipeline.ts`, `bookhub/packages/persistence/memory/test/check-machinery.ts`, `bookhub/apps/library/test/check-machinery.ts` — случаи переходят в Vitest.
- `bookhub/eslint.config.mjs`, `bookhub/nx.json` — сюда добавляются правила и плагины.

### Produces

- Дерево `test/{unit,contract,e2e,architecture}` в приложении и проверки пакетов той же формы.
- Настройка Vitest с проектом на уровень, задачи Nx `test:unit`, `test:architecture`, `test:memory`, `test`.
- Правило `eslint-plugin-boundaries` в `bookhub/eslint.config.mjs`.
- Задача `lint` для документов на `remark-validate-links`, пути в документах переписаны ссылками.
- Раздел о раскладке проверок в `docs/architecture.md`; README без генерируемых блоков.
- Договорная проверка портов хранилища, которую S04 и S05 прогоняют на pglite и postgres.

## Open Questions

- Как договорная проверка получает вариант хранилища (переменная окружения у задачи Nx или параметр проекта Vitest) — план; принцип записан: снаружи, как у приложения.
- Как `unplugin-swc` уживается с Vite 8, где по умолчанию стоит Oxc (возможно, нужен `oxc: false`) — ресерч по официальной документации.
- Где лежит настройка `remark` и какой задачей Nx она запускается (документы `docs/` и `.claude/` лежат вне `bookhub/`) — план; по D089 проверки уровня рабочей области живут в `@project/library`.
- Как переносится правило `@project/identity` («только сборка и `infrastructure`») в `eslint-plugin-boundaries` — ресерч настройки плагина.
- Как сквозные проверки делятся по файлам модулей, если случай затрагивает оба модуля (выдача книги) — план.
- Набор случаев неверной настройки из черновика S03 (`config-cases`) в S03 строится уже как тест Vitest, а не как свой бегун; черновик S03 поправить при его обсуждении.
- Документы и решения, где описаны прежние бегуны (D086, D089, D090, `docs/architecture.md` §1, README), — какие решения заменяются новым и как это записывается в `DECISIONS.md` — план.
<!-- gsd:state-version=411:1 -->
