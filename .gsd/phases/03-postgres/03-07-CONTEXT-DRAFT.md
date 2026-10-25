---
id: S07
milestone: M003
status: draft
---

# S07: Документы и общая приёмка — Context (черновик)

## Решения человека

1. Новых проверок документов не пишем. Вместо `check-doc-paths` и `check-readme` (удалены в S02, D096) в плане — существующая задача `lint:docs` (remark-validate-links).
2. Итоговая проверка — на проекте как есть: поднятый `docker compose up -d` и `nx run-many -t build lint test`. Никаких отдельных стендов, баз, скриптов и тестов ради проверки GSD. Данные в базе `library` не трогаются: тесты на Postgres работают во временных базах `library_test_…`.
3. README приложения, «Как собрать и запустить»: все четыре способа запуска командами — memory (`PERSISTENCE=memory`), pglite (плюс `PGLITE_DATA_DIR`), postgres (`docker compose --profile native up -d` и `DATABASE_URL`), целиком в контейнере (`docker compose --profile isolate up -d`); по строке на способ; причины — ссылкой на architecture.md §3 и §7.
4. `docs/idempotency.md` переписывается как описание того, что есть: снимаются пометки «план» и «черновые», §9 закрывается сроком 24 часа с причиной, строка «клиент → HTTP» в таблице границ получает «есть», строки про брокер остаются «план». Доводы и образцы (eshop, Stripe, IETF) остаются.
5. `docs/architecture.md` §3: общий принцип «гарантии объявляет запись, исполняет технология» один раз, затем таблица memory / pglite / postgres по четырём вопросам (ограничение, условие записи, транзакция, перевод ошибки базы), особенности — короткими списками со ссылками на файлы пакетов. Роли базы и миграции — в §7 рядом с `PERSISTENCE` и `DATABASE_URL`.
6. В документах проекта (docs/architecture.md, docs/wire-contract.md, docs/idempotency.md, bookhub/README.md, bookhub/apps/library/README.md) не должно быть ссылок на GSD: ни номеров решений (D096, D-12), ни фаз, милстоунов и срезов, ни путей в `.gsd/`. Причины решений пишутся словами в тексте. Чистка — везде в этих документах, а не только в новом тексте (около 200 мест).

## Известные расхождения документов с кодом

- architecture.md §3: Postgres «когда дойдём»; §8: адаптер Postgres и ключ операции числятся отложенными.
- apps/library/README.md:237: таблица ключей и `Idempotency-Key` «только если станет требованием» — противоречит S06.
- README и architecture.md §1 «Раскладка проверок»: `test` собирается только из `test:unit`, `test:architecture`, `test:memory`; нет `test:pglite`, `test:postgres`, `test:config`.
<!-- gsd:state-version=608:1 -->
