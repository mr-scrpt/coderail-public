---
id: M003
title: "Postgres и ключ операции"
status: complete
completed_at: 2026-10-26T09:09:46.771Z
key_decisions: []
key_files: []
lessons_learned:
  - (none)
---

# M003: Postgres и ключ операции

**Третье хранилище Postgres одной формой с памятью и PGlite, роли базы и разовые миграции в compose, ключ операции Idempotency-Key с хранением итога и уборкой.**

## What Happened

Восемь срезов: пакеты фундамента без значений проекта (S01–S03), пакет persistence-postgres с переводом ошибок, повтором SERIALIZABLE-блока при 40001/40P01 и миграциями под pg_advisory_lock (S04, S05, S08 — договор транзакции read/write), ключ операции: claim внутри transact, хранение итога, OPERATION_KEY_REUSED, заголовок Idempotency-Key на краю и уборка по @Interval (S06), документы и общая приёмка (S07). Compose с ролями library_migrator и library_app, разовым сервисом migrate и профилями native, isolate, debug. Прошлая проверка милстоуна стояла на needs-attention из-за двух ручных проверок; по слову человека «Закрывай милстоун» они выполнены: отказ без Docker (gsd_uat_exec 6103335e) и запуск на Postgres с запросами с ключом (0bbda5c9); полный прогон build lint test на 920ad85 зелёный (3d89f71b).

## Success Criteria Results

Все пять критериев выполнены, свидетельства — в 03-VALIDATION.md (раунд 2, pass).

## Definition of Done Results

Not provided.

## Requirement Outcomes

Not provided.

## Deviations

Ручной UAT выполнил агент через gsd_uat_exec, а не человек, по прямому слову человека «Закрывай милстоун».

## Follow-ups

При падении test:postgres без Docker вывод засоряют вторичные TypeError из afterAll (app.close() у неподнятого приложения) — понятная причина в выводе есть, но её стоит сделать единственной. Пустой том (01-roles.sh) отдельно не проверялся. Остальные правки эталона идут следующим милстоуном «Чистка эталона».
<!-- gsd:state-version=646:1 -->
