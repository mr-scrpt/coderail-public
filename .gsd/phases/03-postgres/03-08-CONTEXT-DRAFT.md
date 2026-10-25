---
id: S08
milestone: M003
status: draft
---

# S08: Сценарий на одном снимке — Context (черновик)

## Принято в обсуждении 2026-10-24

1. Одна транзакция на сценарий. Две независимые транзакции — это два сценария, связанные событием (outbox в `after`). Оговорка D-04 «вторая транзакция добавляется без ломки» снимается записанным решением. Основания: Nomulus `FlowRunner.java:92-105` (весь поток в одной транзакции), eShop `TransactionBehavior`; Вернон, IDDD гл. 10; контрпример GitLab `members/update_service.rb:22,43` (вторая транзакция может упасть после фиксации первой).
2. Проверки, которые должны видеть тот же снимок, что запись, стоят в коде внутри секции транзакции. Шаги: `normalize`, `validate` — только в `accept`; `load`, `ensure` — в `transact` у обоих видов; `write` — только в `transact` команды и только после всех `load`/`ensure` (тип не даёт читать и проверять после первого `write`); `effect` — только в `after`. Секции не вкладываются; вложенный `run` присоединяется к открытой транзакции. При повторе выполняется вся секция `transact` вместе с проверками (Nomulus `DomainRenewFlow.java:170,189`).
3. Условия записи (guards: `active`, `activeWithDueAt`, `available`) остаются как страховка, не зависящая от уровня изоляции; ответы и smoke не меняются; contract-тест `LOAN_CHANGED_CONCURRENTLY` остаётся.
4+5. Вход с видом сценария: `Pipeline.query<Ctx>()` и `Pipeline.command<Ctx>()` вместо `Pipeline.start()` (меняет D-02). У обоих одна секция с транзакцией — `transact(this.transaction, …)`; секция `inspect` убирается (D-03 отменяется). `query`: `accept → transact(load/ensure) → map`, без `write` и без `after`. `command`: `accept → transact(load/ensure → write) → after? → map`; без `transact` не дойти до `map`. Договор `Transaction` получает два метода: `read(work)` (из `query`) и `write(work)` (из `command`). `read` внутри открытой записи присоединяется; `write` внутри чтения — ошибка программы (исключение). Образец: Nomulus `TransactionalFlow.java:23`, `FlowRunner.java:92-102`, `CheckApiAction.java:112`.

## Впереди

6. Чтение в памяти: в общей очереди с записями или нет.
7. Чем доказываем шаг и что правим в документах.
<!-- gsd:state-version=607:1 -->
