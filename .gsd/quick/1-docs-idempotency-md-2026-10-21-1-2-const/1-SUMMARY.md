# Quick Task: "Создать docs/idempotency.md — принципы идемпотентности по обсуждению 2026-10-21 (разделы 1–7), поправить docs/architecture.md:375 и docs/wire-contract.md §11, записать решение с supersedes части D-12."

**Date:** 2026-10-21
**Branch:** gsd-pi

## What Changed
- Создан `docs/idempotency.md`: статус, (1) два вопроса, (2) объявления constraint/guard с таблицей «команда → объявление → ответ на повтор» (есть), (3) ключ операции и `claim` (план), (4) запись без общей транзакции, (5) наследование ключа, (6) таблица границ, (7) открытые вопросы, (8) источники.
- `docs/architecture.md:375` — пункт §8 переписан: ключ запроса больше не отвергнут, ссылка на `docs/idempotency.md`.
- `docs/wire-contract.md` §11, строка «ключ запроса» — статус «нет, план», ссылка на новый файл, прежние причины отказа сохранены с пометкой, чем они сняты.
- Решение D081 (architecture, collaborative).

## Отступления от плана
- **D-12 заменён частично через impacts, а не полем `supersedes`.** В базе GSD D-12 фазы 7 живёт внутри D069 вместе с D-13…D-20; поле `supersedes` пометило бы заменённым весь D069. Поэтому D081 записан с `impacts: supersedes` и текстом области «только часть "ключ запроса отвергнут"». Решение исполнителя, о нём сказано человеку в итоге.
- **Дополнительно поправлена `docs/architecture.md:346`.** Там было «отвергнутые ключи запросов — `docs/wire-contract.md` §11»; после задачи это стало бы ложью. Заменено ссылкой на `docs/idempotency.md`. Тоже решение исполнителя ради того, чтобы документы не противоречили друг другу.
- **`INVALID_ARGUMENT` в открытом вопросе записан как `VALIDATION_FAILED` (400; в gRPC это `INVALID_ARGUMENT`).** Среди наших девяти кодов (`app-error.ts`) `INVALID_ARGUMENT` нет, это имя gRPC для `VALIDATION_FAILED`.

## Files Modified
- docs/idempotency.md (новый)
- docs/architecture.md
- docs/wire-contract.md

## Verification
- `grep idempotency.md docs/*.md` — ссылки есть в architecture.md:346, :375 и wire-contract.md:366.
- Сверены по коду имена из таблиц: `loans_pkey`, `books_pkey`, `active`, `activeWithDueAt`, `available`, причины ошибок, список девяти кодов в `app-error.ts`.
- Номера разделов в ссылках (§3, §4, §6, §8 architecture; §2, §11 wire-contract) сверены по заголовкам.
- Код не менялся, сборку и smoke не запускал: правка только в документах.
