---
id: T04
parent: S08
milestone: M003
key_files:
  - docs/architecture.md
  - docs/idempotency.md
  - bookhub/apps/library/README.md
  - .claude/skills/symmetry/examples.md
key_decisions:
  - Историческое упоминание inspect оставлено ровно одно — в абзаце «Слова секций» (D110) с пометкой «до S08»
  - Абзац о второй транзакции (D-04) разделён: новый абзац «второй транзакции нет и не будет» по D108 с образцами, а прежний перечень «добавляется без ломки» остался без этого пункта
  - Адаптер PGlite описан в абзаце о договоре транзакции §6, а не отдельным абзацем §3: по плану такого абзаца в §3 нет, и плодить его не стал
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: Документы переведены на форму S08: architecture.md (§2 ограничение (б) закрыто, §3 адаптер памяти read/write в одной очереди, §4 load/ensure в transact, §6 Pipeline.command/query, правила типа D107, слова секций D110, одна транзакция D108, Transaction { read; write } и две зоны D109, порядок конструктора, §8, §9), README библиотеки, idempotency.md, examples.md скила симметрии; общая приёмка build/lint/test без Docker зелёная

**Документы переведены на форму S08: architecture.md (§2 ограничение (б) закрыто, §3 адаптер памяти read/write в одной очереди, §4 load/ensure в transact, §6 Pipeline.command/query, правила типа D107, слова секций D110, одна транзакция D108, Transaction { read; write } и две зоны D109, порядок конструктора, §8, §9), README библиотеки, idempotency.md, examples.md скила симметрии; общая приёмка build/lint/test без Docker зелёная**

## What Happened

Сверил текст с кодом после T01–T03 (pipeline.ts, transaction.ts, memory-transaction.ts, pglite-transaction.ts, обработчики return-loan, create-loan, get-loan, create-book, withdraw-book, list-book-events), а ссылки на референсы — с исходниками в ../references: Nomulus CheckApiAction.java:112 (replicaTm().transact(TRANSACTION_REPEATABLE_READ, …)), TransactionalFlow.java:23, eshop OrderQueries.cs:3.

docs/architecture.md: §2 — ограничение (а) остаётся; (б) закрыто по D108: проверка «доступна» идёт внутри транзакции записи выдачи; на памяти и pglite блоки идут по одному, на Postgres (S05) столкновение ловит SERIALIZABLE с повтором блока вместе с проверками; ключом это по-прежнему не закрыть, поэтому гарантию держит транзакция. §3 — адаптер памяти: read и write в одной очереди, снимок и откат только у write, read видит только зафиксированное, правила присоединения, write внутри read бросает исключение; пометка о незафиксированной записи убрана; «нет строки при update» — теперь load в начале блока. Отдельного описания адаптера pglite в §3 не было и нет; read only для PGlite описан в абзаце о договоре транзакции в §6. §4 — load и ensure в блоке transact; проверка existsBy… остаётся предусловием, гарантия — в записи (решение 3 обсуждения S08), с оговоркой, что при изоляции слабее строгой общая транзакция атомарность «найти, потом создать» не даёт. §6 — таблицы видов command-handler и query-handler (Pipeline.command/Pipeline.query, секции, порядок конструктора); пример return-loan на Pipeline.command с load/ensure/write в одном transact; список секций; «Что держит тип» по D107 (два входа, transact обязателен, после write нет load/ensure, у query нет write и after, классы не экспортируются, приватное поле, @ts-expect-error в pipeline.test.ts); «Что держит спека вида» без правила «у команды transact есть всегда» (теперь это тип) и с порядком конструктора; абзац D-03 заменён абзацем «Слова секций» по D110 (историческое упоминание только с пометкой «до S08 — inspect»); новый абзац об одной транзакции на сценарий (D108: Nomulus FlowRunner/DomainRenewFlow, eshop TransactionBehavior, Вернон гл. 10, GitLab отвергнут); договор Transaction { read; write } по D109 с адаптерами memory/PGlite/Postgres и образцом CheckApiAction.java:112; «Три зоны» заменены «Двумя зонами»; образцы входа (TransactionalFlow.java:23, OrderQueries); строка раскладки «сценарий, transact → ensure»; продление и различие от вопроса (у создания книги в transact нет ensure); правило порядка конструктора (transaction, порты чтения, порты записи — D107). §8 — пункт «вторая транзакция» снят, отметка об отвержении по D108 стоит при пункте .commit(). §9 — Вернон гл. 10; Nomulus TransactionalFlow.java:23 и CheckApiAction.java:112; eshop OrderQueries.cs:3.

bookhub/apps/library/README.md: строка о машинерии (транзакция памяти read/write, секции пайплайна по тестам T01/T02), маршруты списания и выдачи, четыре проверки создания выдачи, предусловия, сценарий записи и чтения, ступень «секция transact» в таблице отказов, таблицы видов command-handler/query-handler (порядок конструктора), DDD. idempotency.md: у чтения транзакция только на чтение, claim невозможен (нет write по типу); проверка в transact — предусловие; claim — первая роль в transact команды, за ней load/ensure, затем write (пример дополнен ensure); проверки внутри transact откатывают claim (вывод Stripe тот же); две зоны. examples.md: inspect → transact с load/ensure, пример 4 переписан (у создания книги в transact нет ensure, повтор упирается в books_pkey; у создания выдачи первой идёт existsById), в шапке отмечено состояние после S08.

Поиск по репозиторию вне .gsd и .gsd-backups: в .ts и .md больше нет inspect, Pipeline.start и run&lt;T&gt;, кроме исторической пометки в architecture.md.

## Verification

cd bookhub && npx nx run-many -t build lint test (25 задач, 6 проектов) — код выхода 0: build и lint всех пакетов, lint:docs (remark --frail по architecture.md, wire-contract.md, idempotency.md, README монорепозитория, README библиотеки, SKILL.md, examples.md), test:architecture с doc-links.test.ts, test:config, test:unit, smoke test:memory и test:pglite (по 240 тестов, одинаковые ответы без Docker), test:unit пакетов core, persistence-memory, persistence-pglite. Grep-проверки из плана: в architecture.md и README нет Pipeline.start, в examples.md нет inspect, в architecture.md нет «незафиксированную» — все с кодом 0.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test --output-style=static` | 0 | ✅ pass | 24645ms |
| 2 | `! grep -q 'Pipeline.start' docs/architecture.md` | 0 | ✅ pass | 2ms |
| 3 | `! grep -q 'Pipeline.start' bookhub/apps/library/README.md` | 0 | ✅ pass | 2ms |
| 4 | `! grep -q 'inspect' .claude/skills/symmetry/examples.md` | 0 | ✅ pass | 3ms |
| 5 | `! grep -q 'незафиксированную' docs/architecture.md` | 0 | ✅ pass | 2ms |

## Deviations

Сверх перечисленных в плане строк исправлены места, которые иначе противоречили бы D107–D109: architecture.md — правило «Порядок зависимостей конструктора» в §6 (было: порты чтения, transaction, порты записи; стало по D107: transaction, порты чтения, порты записи), строка таблицы раскладки «сценарий, inspect → ensure», абзац о продлении (D-15), абзац «различие от вопроса» (D-20) и пункт §3 «нет строки при update»; README — строка 241 (вторая транзакция в перечне «добавляется без ломки» → отвергнута по D108); examples.md — строка 3 (шапка: состояние секций после S08). Смысл ответов не менялся; всё это продолжает пункты 1–4 плана (документы под новую форму), а не новые решения.

## Known Issues

Нет. Отдельного файла спеки вида нет (п. 5 плана): спека — таблицы §6 architecture.md и README, обе поправлены.

## Files Created/Modified

- `docs/architecture.md`
- `docs/idempotency.md`
- `bookhub/apps/library/README.md`
- `.claude/skills/symmetry/examples.md`
<!-- gsd:state-version=517:1 -->
