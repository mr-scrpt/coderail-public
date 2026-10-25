---
id: S05
milestone: M003
status: ready
---

# S05: Postgres на Drizzle и Docker — Context

Решения 1–11 приняты в обсуждении 2026-10-24, после UAT S04. По сравнению с дорожной картой шаг изменился: в него вошли режимы native и isolate с отладкой, разовый сервис миграций, две роли Postgres, общий механизм повтора в ядре; Testcontainers убран; правка пайплайна (решение 7) вынесена в отдельный шаг до S05 (решение 8). Дорожная карта поправляется пересмотром GSD (reassess), с вопросом человеку перед ним.

## Goal

Postgres становится третьим полноценным хранилищем: `PERSISTENCE=postgres` с `DATABASE_URL` поднимает приложение и на машине (native), и целиком в контейнерах (isolate) одной командой; миграции идут отдельным разовым шагом под своей ролью; транзакция повторяется при 40001/40P01 через общий механизм повтора ядра; `test:postgres` проходит smoke с теми же ответами на базе, которую даёт окружение.

## Why this Slice

S04 дал форму пакета Drizzle (`@packages/persistence-pglite`), договор миграций в ядре, `db:migrate` и проверку pending при старте. Шаг «Сценарий на одном снимке» (решение 8, идёт до S05) переносит `inspect` команды в транзакцию и даёт чтениям транзакцию только на чтение. S05 повторяет форму пакета для Postgres, впервые приносит настоящую инфраструктуру (Docker Compose) и настоящую конкуренцию транзакций, где нужен повтор. Ключ операции в S06 опирается на пакеты всех трёх хранилищ, а общая приёмка милстоуна требует smoke на memory, pglite и postgres.

## Scope

### In Scope

- **Объём Docker (решение 1; поправка к решению 9 милстоуна «Compose — только Postgres», слово человека «Все сразу»).**
  - native — база в контейнере, приложение процессом на машине (`node dist/src/main.js`), как eShop `references/eshop/src/eShop.AppHost/AppHost.cs:9-15`;
  - isolate — всё в контейнерах: Dockerfile приложения, сервис `library` в `compose.yaml`; наружу только бэкенд на `127.0.0.1:3000`, у базы нет `ports`, доступ по имени сервиса в сети compose;
  - отладка — доступ на время: `docker compose exec`, профиль `debug` с портом базы только на `127.0.0.1`, сайдкар netshoot с `network_mode: "service:library"`, отладчик Node `--inspect` на `127.0.0.1:9229`;
  - общая цель Nx «поднять всё», повторяющая шаги CI в том же порядке.
- **Миграции — отдельный разовый шаг (решение 2).** В compose разовый сервис `migrate` (`node dist/src/migrate.js`); `migrate` ждёт `postgres` по `service_healthy`, `library` стартует после `migrate` по `service_completed_successfully`. Все шаги отдельные и атомарные, одинаково локально и в CI. Референсы: Nomulus — отдельный `schema_deployer ... migrate` до выкладки (`references/nomulus/db/README.md:341`, повтор и одновременный запуск безопасны — строки 360–370); GitLab — отдельная задача миграций (`references/gitlab/doc/development/architecture.md:503`); 12 факторов XII. Отвергнуто: миграции при старте приложения (eShop `references/eshop/src/Shared/MigrateDbContextExtensions.cs:14-21` — учебный пример, ломает решение 3 S04).
- **База для `test:postgres` — из окружения, без Testcontainers (решение 3, слово человека «Окей»).** Тест получает базу только через `DATABASE_URL` через ту же схему настройки (12 факторов III и IV). Базу даёт окружение: локально `docker compose up -d postgres`, в CI — Dagger. Каждый прогон создаёт свою базу с уникальным именем, накатывает на неё миграции и удаляет её в конце (Dagger: «не ждите пустого сервера»). Недоступная база — понятная ошибка вида «Postgres по DATABASE_URL недоступен — запустите docker compose up -d», а не зелёный прогон. `test:postgres` гоняется на настоящем Postgres той же закреплённой версии, что в compose (фактор X); PGlite его не заменяет.
- **Две роли Postgres, как в Nomulus (решение 4, слово человека «делаем как в гугл»).** Роль миграций — владелец схемы; роль приложения — только чтение и запись данных, без создания таблиц (`references/nomulus/db/README.md:17-32`). Переменная одна — `DATABASE_URL`, у `migrate` и `library` разные значения (фактор III), код и схема настройки от этого не меняются. Скрипт инициализации compose создаёт роль приложения и выдаёт права. `test:postgres` работает под ролью приложения, права выдаются и в каждой базе прогона — нехватка прав всплывает в тестах.
- **Повтор транзакции как в Nomulus (решение 5, слово человека «Хорошо»).** Уровень SERIALIZABLE у команд (`references/nomulus/core/src/main/java/google/registry/config/files/default-config.yaml:225`); до 6 попыток (`persistence/transaction/JpaTransactionManagerImpl.java:90`); экспоненциальная пауза с разбросом ±20% (`util/src/main/java/google/registry/util/Retrier.java:76-78`); повторяются только 40001 и 40P01 (`persistence/JpaRetries.java:28-33`; 55006 и 55P03 нам не нужны); вложенная транзакция не повторяется, повторяет только внешняя (`JpaTransactionManagerImpl.java:180`). После исчерпания попыток — `ABORTED` (409), код уже в ядре (`bookhub/packages/core/src/app-error.ts`). Нарушение ключа не повторяется — это ответ клиенту. Внутри транзакции только работа с базой — правило записывается явно, потому что при повторе блок выполняется заново. У PGlite одно соединение, повтора там нет. Транзакция чтения (решение 7) на Postgres — только на чтение, REPEATABLE READ, без повтора.
- **Система устойчивости к сбоям: общий механизм, своя настройка у реализации (решение 6, слово человека «Хорошо»).**
  - *как повторять* (цикл попыток, растущая пауза с разбросом, позже размыкатель цепи) — механизм в ядре `@packages/core` без знания технологий, вида `retry(work, { attempts, baseDelayMs, isRetryable })`;
  - *что повторять и сколько* — пакет технологии: только адаптер понимает свои ошибки (Postgres — 40001/40P01); числа — константа пакета (`POSTGRES_RETRY`); в переменную окружения число переезжает, только если оно отличается между окружениями (у Nomulus оба случая: 6 в коде, `transientFailureRetries: 12` в `default-config.yaml:522`); бизнес-числа — `*.constant-tuning.ts` модуля;
  - *правило системы* — повтор только на одном уровне, иначе попытки перемножаются: базу повторяет только транзакция, край HTTP не повторяет, клиент повторяет с Idempotency-Key (S06). Источники: Google SRE book «Addressing Cascading Failures», AWS Builders' Library «Timeouts, retries and backoff with jitter».
  - Шаблон «Стратегия» (GoF), буква O в SOLID; у Nomulus общий `Retrier` в `util`, `JpaRetries` в слое хранения.
  - В S05: механизм повтора в ядре, повтор и таймауты базы в пакете Postgres, правило отдельным разделом §7 `docs/architecture.md`.
- **Пароли ролей — в окружении, не в git (решение 9, слово человека «Первый вариант»).** Пароли лежат в `bookhub/.env`, который не попадает в git; в git только образец `.env.example` без значений. В `compose.yaml` без значений по умолчанию: `${POSTGRES_PASSWORD:?set it in bookhub/.env}` — пропущенная переменная падает с понятным текстом. В CI те же переменные задаёт Dagger из своего хранилища секретов. Референсы: Nomulus — Secret Manager (`references/nomulus/db/README.md:325-333`), eShop — секретный параметр Aspire (`references/eshop/src/eShop.AppHost/AppHost.cs:12`), 12 факторов III.
- **Пакет `@packages/persistence-postgres`** (`bookhub/packages/persistence/postgres/`, только от `core`) той же формы, что `persistence-pglite`: `POSTGRES_DB`, транзакция с повтором, разбор ошибки базы (именованное ограничение → объявленный отказ, неизвестное имя → `INTERNAL`, обрыв соединения → `UNAVAILABLE`), исполнитель миграций под договор `MIGRATIONS` ядра, отдача через `register`.
- Вариант `postgres` в zod-схеме с обязательным `DATABASE_URL`; случай «postgres без DATABASE_URL» в config-cases той же формы, что «pglite без PGLITE_DATA_DIR».
- Схема Drizzle и папка миграций postgres в приложении (`apps/library/migrations/postgres/`), имена ограничений те же, что у memory и pglite.
- Наборы `postgres-*` в модулях book и loan, строки `postgres` в картах модулей, в карте приложения и в карте тестов contract (`satisfies Record<PersistenceKind, …>`).
- Задача `test:postgres` той же формы, что `test:memory` и `test:pglite`, в составе `test`.

**Готовность шага:**
1. `docker compose up -d` в `bookhub/` поднимает Postgres, применяет миграции разовым сервисом `migrate` и (в isolate) запускает `library`; приложение отвечает на curl на `127.0.0.1:3000`. В native приложение на машине с `PERSISTENCE=postgres` и `DATABASE_URL` отвечает так же.
2. `postgres` без `DATABASE_URL` отклоняется схемой — случай в config-cases.
3. `test:postgres` проходит smoke с теми же ответами на тот же набор случаев, что memory и pglite, на базе по `DATABASE_URL`, под ролью приложения, в своей базе прогона.
4. Проверки пакета на настоящей базе показывают повтор при 40001 и `ABORTED` после исчерпания попыток.
5. Роль приложения не может создать или удалить таблицу — это видно в проверке.
6. При недоступной базе задача падает с понятной ошибкой, а не зелёная; при пропущенном пароле compose падает с понятным текстом.

### Out of Scope

- **Правка пайплайна (решение 7) — отдельный шаг до S05 (решение 8, слово человека «делай как будет эффективнее»).** Шаг «Сценарий на одном снимке» между S04 и S05: правка `pipeline.ts` (у команды `inspect` и `transact` в одной транзакции, у чтения своя транзакция только на чтение), адаптеры транзакции memory и pglite, случаи в `pipeline.test.ts` («`inspect` команды идёт внутри `run`», «при повторе `inspect` выполняется заново»), правка §6 и спеки вида, smoke на memory и pglite без Docker. Решение 7 (слово человека «берём как у гугл»): каждый сценарий работает на одном снимке базы (Nomulus `flows/FlowRunner.java:100-105`, `DomainInfoFlow.java:84-85`, `DomainCheckFlow.java:128`; eShop `TransactionBehavior.cs:33-45`); шаги `load`/`ensure` одни и те же; меняет D-07 «три зоны» (`docs/architecture.md:423`) записанным решением; закрывает ограничение (б) §2 (`docs/architecture.md:200`) и особенность памяти «чтение видит незафиксированную запись» (`docs/architecture.md:262`); правило про соседа — чтение соседа через порт потребителя внутри транзакции честно, только пока сосед в той же базе. Вставка шага — через пересмотр дорожной карты GSD, номера следующих шагов сдвигаются.
- Testcontainers — отвергнут (решение 3).
- Dagger — милстоун про CI. `compose.yaml` остаётся описанием локального запуска; инфраструктуру дважды (compose и код Dagger) не описывать.
- HTTP-клиент с повтором и размыкателем цепи, брокер, Redis — встанут в форму решения 6, когда появятся (YAGNI).
- Ключ операции (`OperationKeys`) — S06. Описание Postgres, Compose и режимов в документах и README — S07 (сюда только то, без чего не проходят проверки документов, и раздел §7 о повторах).
- Откат миграций (`down`) — отвергнут в S04 (roll-forward). Начальные данные (сиды) — позже.

## Constraints

- Правило проекта: у разработчика только node и docker; инфраструктура в Docker, всё поднимается одной командой.
- 12 факторов — принцип проекта (слово человека 2026-10-24); для S05 важны III (настройка в окружении), IV (база — подключаемый ресурс по адресу из настройки), X (та же технология и версия в разработке и продакшене), XII (админ-процессы разовые, тот же код и та же настройка).
- `docs/architecture.md` §7: окружение читается в одном месте одной схемой; пакеты `process.env` не читают; `db:migrate` и тесты берут настройку через ту же схему; схема без значений по умолчанию и без `optional`.
- Решение милстоуна 11: пакеты — фундамент без знания продукта; таблицы и миграции живут в приложении.
- Решение милстоуна «выбор без ветвлений»: никаких `useClass: kind === ...`.
- Drizzle 1.0 (`drizzle-orm`, `drizzle-kit` `1.0.0-rc.5`) с точным закреплением; свой SQL и свой запускатель миграций отвергнуты.
- Одинаковые имена ограничений у memory, pglite и postgres; расхождение ловит smoke трёх прогонов.
- Набор случаев и ответы smoke не меняются.
- Шаг «Сценарий на одном снимке» выполнен до S05.
- Симметрия (`.claude/skills/symmetry/SKILL.md`): пакет postgres той же формы, что pglite; исполнитель миграций под тот же договор; `test:postgres` той же формы, что `test:memory`/`test:pglite`; случай config-cases той же формы.
- Скептик (память проекта): решения плана сверять с референсами (Nomulus, GitLab, eShop, Vault, client-go), задокументированной практикой бигтеха и признанными книгами; не StackOverflow.
- Эталоны (`expected`-файлы снимков) перечисляются в keyFiles задач.
- Задачи с двоеточием запускать как `nx run @apps/library:"test:postgres"` или `nx run-many -t test:postgres`.

## Integration Points

### Consumes

- `@packages/core` — `TRANSACTION`, договор `MIGRATIONS`, коды `ABORTED`/`UNAVAILABLE`; сюда встаёт механизм `retry`.
- `bookhub/packages/persistence/pglite/` — образец формы пакета Drizzle (транзакция, разбор ошибки, исполнитель миграций, `register`).
- Результат шага «Сценарий на одном снимке» — транзакция команды охватывает `inspect` и `transact`, у чтения транзакция только на чтение; адаптер Postgres исполняет оба вида.
- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts` — вариант `postgres` с `DATABASE_URL`.
- `bookhub/apps/library/src/app.module.ts`, `modules/book/book.module.ts`, `modules/loan/loan.module.ts`, `test/contract/support/persistence-variant.ts` — строки `postgres` в картах.
- `bookhub/apps/library/src/migrate.ts`, `src/main.ts` — `db:migrate` и проверка pending для postgres.
- Unit-тест текстов ошибок схемы (config-cases); `bookhub/apps/library/package.json` — цели `test:postgres`, состав `test`.

### Produces

- `@packages/persistence-postgres`: `POSTGRES_DB`, транзакция с повтором 40001/40P01 и `ABORTED`, транзакция чтения REPEATABLE READ, разбор ошибки базы, исполнитель миграций, таймауты базы константами пакета.
- Механизм `retry` в ядре — общий для будущих HTTP-клиента, брокера, Redis.
- `bookhub/compose.yaml`: `postgres` (закреплённый образ, проверка готовности), разовый `migrate`, `library` (isolate), профиль `debug`, сайдкар netshoot; скрипт инициализации ролей; `bookhub/.env.example`.
- Dockerfile приложения.
- Общая цель Nx «поднять всё», повторяющая шаги CI.
- Схема Drizzle и папка миграций postgres; наборы `postgres-*` в book и loan; задача `test:postgres`; случай «postgres без DATABASE_URL» в config-cases.
- Раздел §7 `docs/architecture.md` о системе устойчивости к сбоям (три уровня, повтор на одном уровне).

## Open Questions

- Пароль нужен в двух файлах: `bookhub/.env` (compose) и `DATABASE_URL` в `apps/library/.env` (native) — как не дублировать. Решается в плане по референсам.
- Форма Dockerfile приложения — сейчас думаю: многоступенчатая сборка, запуск не от root; сверить с документацией Docker и практикой Google.
- Закреплённая версия образа Postgres — одна для compose, тестов и Dagger (фактор X). Решается в плане.
- Значения таймаутов базы (подключение, запрос) — константы пакета Postgres; источник чисел найти в референсах.
- Уборка баз прогонов, оставшихся после аварийного завершения тестов — сейчас думаю: общий префикс имени и уборка старых баз в начале прогона. Решается в плане.
- Как создаётся своя база прогона под ролью приложения, если создавать базы может только роль миграций — решается в плане вместе со скриптом ролей.
- Перенос скила `architect-skeptic` и правила 12 факторов в проект (`CLAUDE.md`, `.claude/skills/`) — отдельным `/gsd quick` после обсуждения.
<!-- gsd:state-version=551:1 -->
