# Requirements

This file is the explicit capability and coverage contract for the project.

## Active

### R004 — Хранилище (память или Postgres) выбирается настройкой, прикладная часть не меняется, и один и тот же smoke проходит на обоих хранилищах
- Class: core-capability
- Status: active
- Description: Хранилище (память или Postgres) выбирается настройкой, прикладная часть не меняется, и один и тот же smoke проходит на обоих хранилищах
- Why it matters: Это и есть Core Value: подмена технологии проверяема; закрывает вопрос второго адаптера из docs/architecture.md §8
- Source: user
- Primary owning slice: M003/S04
- Supporting slices: M003/S02, M003/S03, M007/S03
- Validation: unmapped
- Notes: Память остаётся первым адаптером, Postgres — @bookhub/persistence-postgres. Драйвер и миграции — открыто для обсуждения M003

### R005 — Повтор HTTP-запроса с тем же ключом операции не создаёт второй записи и возвращает тот же ответ; ключ хранится 24 часа, одна настройка для ключей HTTP и входящих событий; таблица обработанных операций есть на обоих хранилищах
- Class: core-capability
- Status: active
- Description: Повтор HTTP-запроса с тем же ключом операции не создаёт второй записи и возвращает тот же ответ; ключ хранится 24 часа, одна настройка для ключей HTTP и входящих событий; таблица обработанных операций есть на обоих хранилищах
- Why it matters: Повтор клиента или сети не должен давать двойной записи; claim потом берёт готовым получатель событий в M004
- Source: user
- Primary owning slice: M003/S05
- Supporting slices: M003/S06
- Validation: unmapped
- Notes: docs/idempotency.md §3, §7–9 (D081, D082); срок 24 часа закрывает §9. После срока повтор ловит вторая система (constraint/guard)

### R006 — Postgres и другие внешние сервисы поднимаются локально одной командой (Docker Compose), а адаптеры проверяются тестами против настоящих сервисов (Testcontainers)
- Class: launchability
- Status: active
- Description: Postgres и другие внешние сервисы поднимаются локально одной командой (Docker Compose), а адаптеры проверяются тестами против настоящих сервисов (Testcontainers)
- Why it matters: Без этого Postgres, брокер и Redis негде поднять, а адаптеры, outbox и inbox нечем проверить
- Source: user
- Primary owning slice: M003/S04
- Supporting slices: M004/none yet, M005/none yet, M006/none yet, M007/S01, M007/S04
- Validation: unmapped
- Notes: Каждый следующий милстоун добавляет свой сервис (RabbitMQ, Kafka, Debezium, Redis) в ту же обвязку

### R007 — Событие о выдаче или книге доходит до каждого подписчика и обрабатывается ровно один раз, даже при сбое между записью и отправкой (outbox у отправителя, inbox и claim у получателя)
- Class: integration
- Status: active
- Description: Событие о выдаче или книге доходит до каждого подписчика и обрабатывается ровно один раз, даже при сбое между записью и отправкой (outbox у отправителя, inbox и claim у получателя)
- Why it matters: Без этого события теряются или обрабатываются дважды; модули внутри library и отдельный сервис получают события одним путём
- Source: user
- Primary owning slice: M004/none yet
- Supporting slices: M005/none yet
- Validation: unmapped
- Notes: Наружу уходят пять событий (loan.issued.v1, loan.returned.v1, loan.renewed.v1, book.created.v1, book.withdrawn.v1). Перенос outbox → брокер чтением журнала фиксаций (Debezium для Postgres, журнал MemoryStore для памяти). Брокер M004 — RabbitMQ

### R008 — Отдельный сервис уведомлений со своей базой получает событие выдачи, записывает уведомление и передаёт его каналу через порт NotificationChannel (в M004 — канал «в память», тест проверяет список отправленных)
- Class: primary-user-loop
- Status: active
- Description: Отдельный сервис уведомлений со своей базой получает событие выдачи, записывает уведомление и передаёт его каналу через порт NotificationChannel (в M004 — канал «в память», тест проверяет список отправленных)
- Why it matters: Первый настоящий потребитель событий и второе приложение монорепозитория; показывает, что сервис общается с library только через брокер
- Source: user
- Primary owning slice: M004/none yet
- Supporting slices: none
- Validation: unmapped
- Notes: apps/notifications подписан на три события выдач. Образец — eshop Webhooks.API с webhooksdb

### R009 — Сбойное событие не теряется: при временном сбое (ABORTED, UNAVAILABLE) получатель повторяет с растущей паузой, затем отправляет в очередь отказов; при постоянном сбое — сразу в очередь отказов
- Class: failure-visibility
- Status: active
- Description: Сбойное событие не теряется: при временном сбое (ABORTED, UNAVAILABLE) получатель повторяет с растущей паузой, затем отправляет в очередь отказов; при постоянном сбое — сразу в очередь отказов
- Why it matters: Подтверждение события при ошибке теряет его молча (как в eshop); вид сбоя должен определять дальнейший путь
- Source: user
- Primary owning slice: M004/none yet
- Supporting slices: M005/none yet
- Validation: unmapped
- Notes: Вид сбоя — по коду google.rpc.Status. Число повторов и паузы — ресерч. RabbitMQ — DLX; Kafka (M005) — темы повтора и отказов

### R010 — Каждое событие описано одной схемой проверки в @bookhub/contracts с версией в имени; отправитель собирает событие по схеме, получатель отклоняет вход, который ей не соответствует
- Class: integration
- Status: active
- Description: Каждое событие описано одной схемой проверки в @bookhub/contracts с версией в имени; отправитель собирает событие по схеме, получатель отклоняет вход, который ей не соответствует
- Why it matters: Отправитель и получатель не расходятся в форме события; вход проверяется на краю так же, как тело HTTP
- Source: user
- Primary owning slice: M004/none yet
- Supporting slices: none
- Validation: unmapped
- Notes: Схема на zod; поля меняются в несколько выкатов, как в GitLab. Зависимости contracts (только core или ни от чего) — открыто для M004

### R011 — Тест цепочки событий проходит на четырёх сочетаниях хранилища и брокера без изменения прикладной части: память+RabbitMQ, память+Kafka, Postgres+Debezium→RabbitMQ, Postgres+Debezium→Kafka
- Class: core-capability
- Status: active
- Description: Тест цепочки событий проходит на четырёх сочетаниях хранилища и брокера без изменения прикладной части: память+RabbitMQ, память+Kafka, Postgres+Debezium→RabbitMQ, Postgres+Debezium→Kafka
- Why it matters: Core Value для брокера: договор MessageBus сменяем, и это проверено до бронирований, где важен порядок событий по книге
- Source: user
- Primary owning slice: M005/none yet
- Supporting slices: none
- Validation: unmapped
- Notes: Kafka — @bookhub/messaging-kafka для отправки и приёма

### R012 — Читатель встаёт в очередь на выданную книгу; когда выдача возвращена, книга переходит первому в очереди; бронь сгорает через 48 часов, если книгу не забрали
- Class: primary-user-loop
- Status: active
- Description: Читатель встаёт в очередь на выданную книгу; когда выдача возвращена, книга переходит первому в очереди; бронь сгорает через 48 часов, если книгу не забрали
- Why it matters: Продуктовый асинхронный сценарий с сагой, тайм-аутом, гонками и порядком событий по книге
- Source: user
- Primary owning slice: M006/none yet
- Supporting slices: none
- Validation: unmapped
- Notes: Блокировка планировщика — на Redis. M006, возможно, будет разрезан

### R013 — Повторный запрос каталога книг отдаётся из кэша Redis, а ответ при этом не отличается от ответа без кэша
- Class: quality-attribute
- Status: active
- Description: Повторный запрос каталога книг отдаётся из кэша Redis, а ответ при этом не отличается от ответа без кэша
- Why it matters: Кэш — типичная технология рабочих приложений; он не должен менять наблюдаемое поведение
- Source: user
- Primary owning slice: M006/none yet
- Supporting slices: none
- Validation: unmapped
- Notes: Запись в кэш идемпотентна по природе, ключ операции ей не нужен (docs/idempotency.md §4)

### R014 — Слишком частые запросы одного клиента ограничиваются, и клиент получает понятную ошибку в принятой модели ошибок
- Class: quality-attribute
- Status: active
- Description: Слишком частые запросы одного клиента ограничиваются, и клиент получает понятную ошибку в принятой модели ошибок
- Why it matters: Защита API от перегрузки — стандарт рабочих приложений
- Source: user
- Primary owning slice: M006/none yet
- Supporting slices: none
- Validation: unmapped
- Notes: Счётчик на Redis; ошибка — google.rpc.Status + RFC 9457, как остальные

## Validated

### FILE-01 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### FILE-02 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### FILE-03 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### FILE-04 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### R001 — Эталон переехал в монорепозиторий bookhub (рабочие области pnpm, Nx поверх, пакеты @bookhub/*), поведение не изменилось: сборка всех частей одной командой чистая, smoke 125/125, check-imports и check-machinery проходят
- Class: continuity
- Status: validated
- Description: Эталон переехал в монорепозиторий bookhub (рабочие области pnpm, Nx поверх, пакеты @bookhub/*), поведение не изменилось: сборка всех частей одной командой чистая, smoke 125/125, check-imports и check-machinery проходят
- Why it matters: Все следующие милстоуны встают в окончательные места; файлы не должны переезжать дважды, а переезд не должен ничего сломать
- Source: user
- Primary owning slice: M002/none yet
- Supporting slices: none
- Validation: nx run-many -t build lint smoke — 9/9; SMOKE PASSED 125/125; check-imports (114 файлов) и check-machinery 9/9 зелёные (02-VALIDATION.md).
- Notes: Приёмка: сравнение лога smoke до и после переезда (тот же набор случаев). Источник — .gsd/phases/02-m002/02-CONTEXT.md

### R002 — Запрещённая связь отклоняется автоматически: между пакетами и приложениями — правилом Nx @nx/enforce-module-boundaries по меткам, между слоями и модулями внутри приложения — check-imports
- Class: constraint
- Status: validated
- Description: Запрещённая связь отклоняется автоматически: между пакетами и приложениями — правилом Nx @nx/enforce-module-boundaries по меткам, между слоями и модулями внутри приложения — check-imports
- Why it matters: Независимость слоёв (Core Value) держится проверкой, а не договорённостью; ядро не должно знать Nest и технологии
- Source: user
- Primary owning slice: M002/none yet
- Supporting slices: none
- Validation: BOUNDARY CASES 5/5 (@nx/enforce-module-boundaries отклоняет core→transport-http и persistence-memory→transport-http); IMPORT CASES 12/12 (check-imports).
- Notes: На каждое правило — намеренное нарушение даёт ошибку (core → transport-http, persistence-memory → transport-http, cross-module, api-only-from-module, api, слои, правило по @bookhub/*)

### R003 — У системы одно имя bookhub везде: папка, пакеты, адрес ошибок urn:bookhub:error/..., документы docs/, скил symmetry, README, smoke
- Class: constraint
- Status: validated
- Description: У системы одно имя bookhub везде: папка, пакеты, адрес ошибок urn:bookhub:error/..., документы docs/, скил symmetry, README, smoke
- Why it matters: У одной системы не может быть двух имён (правило одной формы); имя не привязано к фреймворку, как и вся идея независимости от технологии
- Source: user
- Primary owning slice: M002/none yet
- Supporting slices: none
- Validation: urn:bookhub:error в packages/transport/http/src/problem-details.ts; поиск nest-library вне .gsd/ и бэкапов пуст; DOC PATHS 512 путей в 7 документах.
- Notes: Приёмка: поиск nest-library по репозиторию (кроме истории .gsd/ и бэкапов) пуст. Смена адреса ошибок — изменение контракта провода, проводится через docs/wire-contract.md

### RESULT-01 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### RESULT-02 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### RESULT-03 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### RUN-01 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### RUN-02 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### RUN-03 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### RUN-04 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### RUN-05 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### SPEC-01 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### SPEC-02 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### SPEC-03 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

### SPEC-04 — Untitled
- Class: core-capability
- Status: validated
- Source: inferred

## Deferred

### R015 — Наблюдаемость и поставка: OpenTelemetry, Prometheus, CI
- Class: operability
- Status: deferred
- Description: Наблюдаемость и поставка: OpenTelemetry, Prometheus, CI
- Why it matters: Нужны для показа рабочего приложения, но не меняют поведение системы
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Отдельный милстоун «наблюдаемость и поставка» после M006. Ключ операции — в логах и атрибутах спана, но не в метках метрик (docs/idempotency.md §8)

### R016 — Настоящие каналы уведомлений (Telegram, почта, Viber, SMS) как независимые адаптеры порта NotificationChannel
- Class: integration
- Status: deferred
- Description: Настоящие каналы уведомлений (Telegram, почта, Viber, SMS) как независимые адаптеры порта NotificationChannel
- Why it matters: Делают уведомления реальными; сценарий сервиса уведомлений при этом не меняется
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Подключаются в конце проекта. Образец — GitLab chat_notification.rb:292-295

### R017 — Модуль читателей с email и доставка уведомлений по каналам со статусами
- Class: primary-user-loop
- Status: deferred
- Description: Модуль читателей с email и доставка уведомлений по каналам со статусами
- Why it matters: Нужен для писем и доставки по адресу читателя
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Вероятно, в M006 или позже; решается на обсуждении M006

### R018 — Перевод проверки слоёв check-imports на ESLint (eslint-plugin-boundaries)
- Class: constraint
- Status: deferred
- Description: Перевод проверки слоёв check-imports на ESLint (eslint-plugin-boundaries)
- Why it matters: Одна система проверок импортов вместо двух
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Человек: «пусть пока будет две». В M002 переписывать все правила нельзя — там ничего не должно меняться

### R019 — Сама система coderail (ядро классификатора, CLI, адаптеры Claude Code и GSD) и решение человека по итогам проверки правил классификатором Jev
- Class: core-capability
- Status: deferred
- Description: Сама система coderail (ядро классификатора, CLI, адаптеры Claude Code и GSD) и решение человека по итогам проверки правил классификатором Jev
- Why it matters: Исходная цель репозитория; к работе над эталоном bookhub не относится
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: unmapped
- Notes: Решается, когда работа вернётся к coderail. Связано с RESULT-04 (docs/spike-result.md §12) и NEXT-02…NEXT-06 старого списка

### RESULT-04 — Untitled
- Class: core-capability
- Status: deferred
- Source: inferred
- Notes: Отложено по слову человека 2026-10-21: к работе над bookhub (M002–M006) не относится; решается, когда работа вернётся к самой системе coderail. Раздел docs/spike-result.md §12 по-прежнему ждёт решения

## Out of Scope

### R020 — Брокера сообщений «в памяти» нет
- Class: anti-feature
- Status: out-of-scope
- Description: Брокера сообщений «в памяти» нет
- Why it matters: Цепочка событий проверяется только на настоящих брокерах; без Docker быстрая проверка покрывает library и запись в outbox
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Решение человека при обсуждении M002 (раздел M004)

### R021 — Облачный кэш Nx (Nx Cloud) не используется
- Class: anti-feature
- Status: out-of-scope
- Description: Облачный кэш Nx (Nx Cloud) не используется
- Why it matters: Внешний сервис не нужен для локальной сборки эталона
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Отключается явно в nx.json (M002)

### R022 — Веб-интерфейса нет, только HTTP API
- Class: anti-feature
- Status: out-of-scope
- Description: Веб-интерфейса нет, только HTTP API
- Why it matters: Проект показывает серверную архитектуру; приёмка — сборка и smoke-тесты, без браузера
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: PROJECT.md, Project Shape

### R023 — Несколько экземпляров приложения на хранилище в памяти не поддерживаются
- Class: constraint
- Status: out-of-scope
- Description: Несколько экземпляров приложения на хранилище в памяти не поддерживаются
- Why it matters: Память живёт в одном процессе; несколько экземпляров работают только на Postgres
- Source: user
- Primary owning slice: none
- Supporting slices: none
- Validation: n/a
- Notes: Оговорка из docs/milestone-2-brief.md, пункт 1 состава

## Traceability

| ID | Class | Status | Primary owner | Supporting | Proof |
| --- | --- | --- | --- | --- | --- |
| FILE-01 | core-capability | validated | none | none | unmapped |
| FILE-02 | core-capability | validated | none | none | unmapped |
| FILE-03 | core-capability | validated | none | none | unmapped |
| FILE-04 | core-capability | validated | none | none | unmapped |
| R001 | continuity | validated | M002/none yet | none | nx run-many -t build lint smoke — 9/9; SMOKE PASSED 125/125; check-imports (114 файлов) и check-machinery 9/9 зелёные (02-VALIDATION.md). |
| R002 | constraint | validated | M002/none yet | none | BOUNDARY CASES 5/5 (@nx/enforce-module-boundaries отклоняет core→transport-http и persistence-memory→transport-http); IMPORT CASES 12/12 (check-imports). |
| R003 | constraint | validated | M002/none yet | none | urn:bookhub:error в packages/transport/http/src/problem-details.ts; поиск nest-library вне .gsd/ и бэкапов пуст; DOC PATHS 512 путей в 7 документах. |
| R004 | core-capability | active | M003/S04 | M003/S02, M003/S03, M007/S03 | unmapped |
| R005 | core-capability | active | M003/S05 | M003/S06 | unmapped |
| R006 | launchability | active | M003/S04 | M004/none yet, M005/none yet, M006/none yet, M007/S01, M007/S04 | unmapped |
| R007 | integration | active | M004/none yet | M005/none yet | unmapped |
| R008 | primary-user-loop | active | M004/none yet | none | unmapped |
| R009 | failure-visibility | active | M004/none yet | M005/none yet | unmapped |
| R010 | integration | active | M004/none yet | none | unmapped |
| R011 | core-capability | active | M005/none yet | none | unmapped |
| R012 | primary-user-loop | active | M006/none yet | none | unmapped |
| R013 | quality-attribute | active | M006/none yet | none | unmapped |
| R014 | quality-attribute | active | M006/none yet | none | unmapped |
| R015 | operability | deferred | none | none | unmapped |
| R016 | integration | deferred | none | none | unmapped |
| R017 | primary-user-loop | deferred | none | none | unmapped |
| R018 | constraint | deferred | none | none | unmapped |
| R019 | core-capability | deferred | none | none | unmapped |
| R020 | anti-feature | out-of-scope | none | none | n/a |
| R021 | anti-feature | out-of-scope | none | none | n/a |
| R022 | anti-feature | out-of-scope | none | none | n/a |
| R023 | constraint | out-of-scope | none | none | n/a |
| RESULT-01 | core-capability | validated | none | none | unmapped |
| RESULT-02 | core-capability | validated | none | none | unmapped |
| RESULT-03 | core-capability | validated | none | none | unmapped |
| RESULT-04 | core-capability | deferred | none | none | unmapped |
| RUN-01 | core-capability | validated | none | none | unmapped |
| RUN-02 | core-capability | validated | none | none | unmapped |
| RUN-03 | core-capability | validated | none | none | unmapped |
| RUN-04 | core-capability | validated | none | none | unmapped |
| RUN-05 | core-capability | validated | none | none | unmapped |
| SPEC-01 | core-capability | validated | none | none | unmapped |
| SPEC-02 | core-capability | validated | none | none | unmapped |
| SPEC-03 | core-capability | validated | none | none | unmapped |
| SPEC-04 | core-capability | validated | none | none | unmapped |

## Coverage Summary

- Active requirements: 11
- Mapped to slices: 3
- Validated: 19 (FILE-01, FILE-02, FILE-03, FILE-04, R001, R002, R003, RESULT-01, RESULT-02, RESULT-03, RUN-01, RUN-02, RUN-03, RUN-04, RUN-05, SPEC-01, SPEC-02, SPEC-03, SPEC-04)
- Unmapped active requirements: 0
