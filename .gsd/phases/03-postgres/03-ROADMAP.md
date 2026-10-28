# M003: Postgres и ключ операции

**Vision:** bookhub работает на любом из трёх хранилищ (memory, pglite, postgres), выбранном одной переменной PERSISTENCE, и один и тот же smoke даёт на них одинаковые ответы. Повтор команды с тем же Idempotency-Key отдаёт сохранённый результат без второй записи. Пакеты при этом остаются фундаментом без знания продукта.

## Success Criteria

- `nx run-many -t build lint test` при запущенном Docker зелёный: smoke проходит на memory, pglite и postgres, ответы в трёх прогонах одинаковые
- Повтор команды с тем же Idempotency-Key на настоящем Postgres отдаёт сохранённый ответ и не создаёт второй записи; тот же ключ с другим телом даёт 400 FAILED_PRECONDITION OPERATION_KEY_REUSED; команда без ключа даёт 400 VALIDATION_FAILED FIELD_REQUIRED
- В packages/ нет продуктовых значений (APP_ERROR_DOMAIN = "bookhub", urn:bookhub:error) и нет HTTP-причин в ядре; smoke отвечает так же, как до шага
- Без Docker общая команда падает с понятной ошибкой, а не горит зелёным
- Приложение запускается на любом хранилище одной переменной PERSISTENCE (у postgres ещё DATABASE_URL); Postgres поднимается через `docker compose up -d` в bookhub/

## Slices

- [x] **S01: Пакеты без знания продукта** `risk:medium` `depends:[]`
  > After this: `nx run-many -t build lint test` зелёный, smoke 125/125 с тем же набором случаев и теми же ответами; поиск значений bookhub (APP_ERROR_DOMAIN, urn:bookhub:error) в packages/*/src пуст; HTTP-причин в ядре нет; три случая пайплайна проверяются в ядре

- [x] **S02: Проверки по слоям** `risk:medium` `depends:[S01]`
  > After this: `nx run-many -t build lint test` зелёный; проверки разложены по слоям так же, как приложение, каждая часть — своя задача Nx, а `test` собирается из них, а не цепочкой скриптов; smoke даёт те же ответы на тот же набор случаев; раскладка проверок записана разделом в docs/architecture.md

- [x] **S03: Выбор хранилища настройкой** `risk:medium` `depends:[S02]`
  > After this: `PERSISTENCE=memory node dist/src/main.js` поднимает приложение через AppModule.register; неизвестный или пропущенный вариант отклоняется zod-схемой до NestFactory.create коротким текстом z.prettifyError и кодом выхода 1, это доказывает набор config-cases с эталонами; проверки, зависящие от хранилища, проходят на memory отдельной задачей Nx

- [x] **S04: PGlite на Drizzle** `risk:high` `depends:[S03]`
  > After this: `nx run library:test:pglite` проходит smoke с теми же ответами, что на memory; проверка машинерии пакета pglite показывает откат при err и при исключении, нарушение именованного ограничения и неизвестное имя → INTERNAL; миграции drizzle-kit применяются на чистую базу

- [x] **S05: Postgres на Drizzle и Docker** `risk:high` `depends:[S03,S04,S08]`
  > After this: `docker compose up -d` в bookhub/ поднимает Postgres и применяет миграции разовым сервисом migrate; в isolate приложение в контейнере отвечает на curl на 127.0.0.1:3000, в native — процессом на машине с PERSISTENCE=postgres и DATABASE_URL; postgres без DATABASE_URL отклоняется схемой, это случай в config-cases; `nx run @apps/library:"test:postgres"` проходит smoke с теми же ответами на базе по DATABASE_URL, под ролью приложения, в своей базе прогона; машинерия пакета на настоящей базе показывает повтор при 40001 и ABORTED после исчерпания попыток; роль приложения не создаёт таблиц; при недоступной базе задача падает с понятной ошибкой

- [x] **S06: Ключ операции** `risk:high` `depends:[S04,S05]`
  > After this: smoke на memory, pglite и postgres проходит новые случаи: повтор с тем же Idempotency-Key отдаёт тот же ответ без второй записи, тот же ключ с другим телом даёт 400 OPERATION_KEY_REUSED, без ключа 400 VALIDATION_FAILED FIELD_REQUIRED; проверки OperationKeys в каждом пакете показывают claim, повтор, занятый ключ, срок 24 часа и уборку

- [x] **S07: Документы и общая приёмка** `risk:low` `depends:[S01,S02,S03,S04,S05,S06,S08]`
  > After this: docs/architecture.md §3, §7, §8, docs/idempotency.md, docs/wire-contract.md и README описывают три хранилища, выбор PERSISTENCE, Compose, ключ операции и раскладку проверок; check-doc-paths и check-readme зелёные; `nx run-many -t build lint test` с чистого листа при запущенном Docker зелёный

- [x] **S08: Сценарий на одном снимке** `risk:medium` `depends:[S04]`
  > After this: У команды inspect и transact идут в одной транзакции, у чтения своя транзакция только на чтение; pipeline.test.ts показывает «inspect команды идёт внутри run» и «при повторе inspect выполняется заново»; адаптеры транзакции memory и pglite исполняют оба вида; §6 и спека вида поправлены, D-07 «три зоны» заменено записанным решением; smoke на memory и pglite даёт те же ответы без Docker

## Boundary Map

| Срез | Создаёт | Берёт |
|---|---|---|
| S01 | Ядро: предел страницы и отказы на плохой запрос страницы, проверки пайплайна; transport-http: HTTP-причины, ArrayBodyPipe, настройка ValidationPipe и AppErrorFilter; домен ошибок и база типа передаются приложением | Пакеты M002 |
| S02 | Раскладка проверок по слоям (домен, приложение, договор порта на хранилище, HTTP, устройство проекта), отдельные задачи Nx на каждую часть, `test` как их сборка; раздел о проверках в docs/architecture.md | S01 |
| S03 | zod-схема с PERSISTENCE (discriminatedUnion, пока только memory), проверка до NestFactory.create с z.prettifyError, AppModule.register, BookModule.register, карты вариантов в модулях (`satisfies Record<PersistenceKind, Type>`), набор config-cases, задача проверок на memory | S02 |
| S04 | @project/persistence-pglite (PGLITE_DB, транзакция, разбор ошибки базы), схема и миграции Drizzle, наборы pglite-* в book и loan, вариант pglite в схеме, test:pglite | S03 |
| S05 | @project/persistence-postgres (POSTGRES_DB, транзакция с повтором 40001/40P01), вариант postgres с обязательным DATABASE_URL, compose.yaml, Testcontainers, наборы postgres-*, test:postgres | S03, S04 (форма пакета Drizzle) |
| S06 | Договор OperationKeys, OPERATION_KEYS и срок 24 часа в ядре; три реализации; заголовок Idempotency-Key → operationKey; роль claim; OPERATION_KEY_REUSED; уборка по @Interval | S04, S05 |
| S07 | Документы, README, общая приёмка | S01–S06 |
<!-- gsd:state-version=646:1 -->
