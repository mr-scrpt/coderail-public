---
status: testing
phase: 07-tranzaktsii-idempotentnost-i-rasshirenie-etalona
source: [07-VERIFICATION.md]
started: 2026-10-20T06:57:03Z
updated: 2026-10-20T06:57:03Z
---

## Current Test

number: 1
name: Документы не обещают отложенное как построенное (judgment-запрет плана 07-01)
expected: |
  Таблица ключей запросов, Idempotency-Key, outbox, второй адаптер хранилища, мультиарендность и роли, отмена выдачи — всё перечисленное записано в docs/architecture.md и docs/wire-contract.md только как отложенное или отвергнутое с причиной, ничто из этого не описано как построенное.
  Вердикт верификатора (LLM, неавторитетный): в диффе docs/ с 36b529d упоминания Idempotency-Key, request_id, x-requestid стоят только в строках «нет / отвергнуто с причинами» (wire-contract §11), outbox — «место есть… строится с первым внешним получателем» (architecture §8).
awaiting: user response

## Tests

### 1. Документы не обещают отложенное как построенное (judgment-запрет плана 07-01)
expected: Таблица ключей запросов, Idempotency-Key, outbox, второй адаптер хранилища, мультиарендность и роли, отмена выдачи записаны в docs/architecture.md и docs/wire-contract.md только как отложенное или отвергнутое с причиной. Вердикт верификатора (LLM, неавторитетный): в диффе docs/ с 36b529d упоминания Idempotency-Key, request_id, x-requestid стоят только в строках «нет / отвергнуто с причинами» (wire-contract §11), outbox — «место есть… строится с первым внешним получателем» (architecture §8). Почему человек: суждение, не тест; флаг unverified-prohibition.
result: [pending]

### 2. email-platform-services не приводится аргументом ни одного нового решения фазы 7 (judgment-запрет плана 07-01)
expected: Новые решения опираются только на GitLab, eshop, Nomulus, spring-data, vault, client-go и внешние стандарты. Вердикт верификатора (LLM, неавторитетный): в добавленных строках диффа docs/ eps встречается только во фразе «Проверено по шести формам запроса боевого проекта» (wire-contract §7, строка 173), которая стояла и до фазы 7; новых ссылок на eps как аргумент нет. Почему человек: суждение; флаг unverified-prohibition.
result: [pending]

### 3. Различие книги и выдачи записано причиной, а не оставлено молча (judgment-запрет плана 07-04, D-20)
expected: У книги нет защиты «если текущее значение совпало» и нет inspect в создании; различие между create-book и create-loan обосновано в docs/architecture.md. Вердикт верификатора (LLM, неавторитетный): create-book.command-handler.ts идёт accept → transact → map без inspect, MEMORY_BOOK_GUARDS содержит только available; причина — в 07-04-PLAN/CONTEXT D-20 и в таблице «есть и доступна» архитектуры. Почему человек: суждение; флаг unverified-prohibition.
result: [pending]

### 4. Test-запреты без подключённого принуждения: принять grep как достаточный или завести проверку-принуждение
expected: Каждое запрещённое отсутствует: нет комментариев в src и test; throw только в http-replier.ts, new Map только в memory-store.ts, catch только в main.ts / app-error-filter.ts / page-token.ts, try только в page-token.ts и memory-transaction.ts; адаптеры не сравнивают имена ограничений; нет таблицы ключей запросов, отмены выдачи, returnedAt, after и outbox в сценариях, if по статусу в repo-адаптерах; раздел 13 wire-contract не переписан. Ни один из трёх прогонов (check-imports, check-machinery, smoke) эти запреты не принуждает, поэтому по ADR-550 D4 они unverified. Верификатор сам прогнал grep по src/, test/ и диффу docs: всё чисто (throw — только http-replier.ts:17 плюс приманка в тесте машинерии; catch — main.ts, app-error-filter.ts, page-token.ts плюс main() в test/; try — page-token.ts, memory-transaction.ts плюс test/smoke.ts:343; new Map — только memory-store.ts; hunks диффа wire-contract.md не заходят в строки 411–431). Почему человек: принять grep как достаточное может только человек, либо нужна отдельная задача на проверку-принуждение в check-imports.ts.
result: [pending]

### 5. Решить судьбу 10 открытых находок обзора кода (07-REVIEW-DISPOSITION.md)
expected: Каждая из WR-01…WR-05 и IN-01…IN-05 получает disposition fixed, deferred или skipped до закрытия фазы (правило проекта: фазу с open-находками в ведомости не закрывать). Ни одна находка не рушит истину цели, но WR-03, WR-04 (воспроизведено: POST /books/{id}:withdraw с телом [] отвечает 200) и IN-01 — расхождения с самим контрактом, WR-01 и WR-02 — скрытые дефекты машинерии. Почему человек: решение владельца о судьбе доработок.
result: [pending]

## Summary

total: 5
passed: 0
issues: 0
pending: 5
skipped: 0
blocked: 0

## Gaps
