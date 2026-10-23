# M003: Postgres и ключ операции

**Vision:** bookhub работает на любом из трёх хранилищ (memory, pglite, postgres), выбранном одной переменной PERSISTENCE, и один и тот же smoke даёт на них одинаковые ответы. Повтор команды с тем же Idempotency-Key отдаёт сохранённый результат без второй записи. Пакеты при этом остаются фундаментом без знания продукта.

## Success Criteria

- `nx run-many -t build lint test` при запущенном Docker зелёный: smoke проходит на memory, pglite и postgres, ответы в трёх прогонах одинаковые
- Повтор команды с тем же Idempotency-Key на настоящем Postgres отдаёт сохранённый ответ и не создаёт второй записи; тот же ключ с другим телом даёт 400 FAILED_PRECONDITION OPERATION_KEY_REUSED; команда без ключа даёт 400 VALIDATION_FAILED FIELD_REQUIRED
- В packages/ нет продуктовых значений (APP_ERROR_DOMAIN = "bookhub", urn:bookhub:error) и нет HTTP-причин в ядре; smoke отвечает так же, как до шага
- Без Docker общая команда падает с понятной ошибкой, а не горит зелёным
- Приложение запускается на любом хранилище одной переменной PERSISTENCE (у postgres ещё DATABASE_URL); Postgres поднимается через `docker compose up -d` в bookhub/

## Slices

- [ ] **S01: Пакеты без знания продукта** `risk:medium` `depends:[]`
  > After this: `nx run-many -t build lint test` зелёный, smoke 125/125 с тем же набором случаев и теми же ответами; поиск значений bookhub (APP_ERROR_DOMAIN, urn:bookhub:error) в packages/*/src пуст; HTTP-причин в ядре нет; три случая пайплайна проверяются в ядре

- [ ] **S02: Выбор хранилища настройкой** `risk:medium` `depends:[S01]`
  > After this: `PERSISTENCE=memory node dist/src/main.js` поднимает приложение через AppModule.register; неизвестный вариант или postgres без DATABASE_URL отклоняется zod-схемой до NestFactory.create с понятной ошибкой; `nx run library:test:memory` проходит smoke 125/125

- [ ] **S03: PGlite на Drizzle** `risk:high` `depends:[S02]`
  > After this: `nx run library:test:pglite` проходит smoke с теми же ответами, что на memory; проверка машинерии пакета pglite показывает откат при err и при исключении, нарушение именованного ограничения и неизвестное имя → INTERNAL; миграции drizzle-kit применяются на чистую базу

- [ ] **S04: Postgres на Drizzle и Docker** `risk:high` `depends:[S02,S03]`
  > After this: `docker compose up -d` в bookhub/ поднимает Postgres, приложение с PERSISTENCE=postgres и DATABASE_URL отвечает на curl; `nx run library:test:postgres` проходит smoke на Testcontainers с теми же ответами; машинерия пакета на настоящей базе показывает повтор при 40001; при остановленном Docker задача падает с понятной ошибкой

- [ ] **S05: Ключ операции** `risk:high` `depends:[S03,S04]`
  > After this: smoke на memory, pglite и postgres проходит новые случаи: повтор с тем же Idempotency-Key отдаёт тот же ответ без второй записи, тот же ключ с другим телом даёт 400 OPERATION_KEY_REUSED, без ключа 400 VALIDATION_FAILED FIELD_REQUIRED; проверки OperationKeys в каждом пакете показывают claim, повтор, занятый ключ, срок 24 часа и уборку

- [ ] **S06: Документы и общая приёмка** `risk:low` `depends:[S01,S02,S03,S04,S05]`
  > After this: docs/architecture.md §3, §7, §8, docs/idempotency.md, docs/wire-contract.md и README описывают три хранилища, выбор PERSISTENCE, Compose и ключ операции; check-doc-paths и check-readme зелёные; `nx run-many -t build lint test` с чистого листа при запущенном Docker зелёный

## Boundary Map

| Срез | Создаёт | Берёт |
|---|---|---|
| S01 | Ядро: предел страницы и отказы на плохой запрос страницы, проверки пайплайна; transport-http: HTTP-причины, ArrayBodyPipe, настройка ValidationPipe и AppErrorFilter; домен ошибок и база типа передаются приложением | Пакеты M002 |
| S02 | zod-схема с PERSISTENCE (discriminatedUnion), AppModule.register, BookModule.register, карты вариантов в модулях (`satisfies Record<PersistenceKind, Type>`), задачи Nx test:memory и т.д. | S01 |
| S03 | @bookhub/persistence-pglite (PGLITE_DB, транзакция, разбор ошибки базы), схема и миграции Drizzle, наборы pglite-* в book и loan, test:pglite | S02 |
| S04 | @bookhub/persistence-postgres (POSTGRES_DB, транзакция с повтором 40001/40P01), compose.yaml, Testcontainers, наборы postgres-*, test:postgres | S02, S03 (форма пакета Drizzle) |
| S05 | Договор OperationKeys, OPERATION_KEYS и срок 24 часа в ядре; три реализации; заголовок Idempotency-Key → operationKey; роль claim; OPERATION_KEY_REUSED; уборка по @Interval | S03, S04 |
| S06 | Документы, README, общая приёмка | S01–S05 |
<!-- gsd:state-version=273:1 -->
