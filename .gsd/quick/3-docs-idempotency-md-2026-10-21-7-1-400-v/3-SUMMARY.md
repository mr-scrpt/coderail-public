# Quick Task: "Обновить docs/idempotency.md по обсуждению 2026-10-21: §7 — обязательный ключ операции, FAILED_PRECONDITION OPERATION_KEY_REUSED, три правила ключа, таблица трёх идентификаторов, срок хранения открыт, статус — черновые решения"

**Date:** 2026-10-21
**Branch:** gsd-pi

## What Changed
- `docs/idempotency.md`: статус — разделы 3–5, 7, 8 помечены черновыми решениями, входом для обсуждения нового милстоуна.
- §7 переписан: «Черновые решения по ключу операции» — ключ обязателен (400 VALIDATION_FAILED FIELD_REQUIRED; eshop, GitLab; расхождения AIP-155, Azure, Stripe, боевой проект); тот же ключ с другим телом — FAILED_PRECONDITION OPERATION_KEY_REUSED с разбором отвергнутых INVALID_ARGUMENT, ALREADY_EXISTS, ABORTED, 422; отпечаток после normalize; повтор во время выполнения — без отдельного решения. Прежний кандидат VALIDATION_FAILED убран.
- Новый §8: три правила (область ключа, формат UUID, логи/спаны, но не метки метрик), «ключ — не пропуск», таблица трёх идентификаторов с примером.
- Новый §9: открытый вопрос — срок хранения ключей. Источники стали §10, дополнены.
- Решение D082 (made_by: human, revisable).

## Не по плану
- Поправлена строка «ключ запроса» в `docs/wire-contract.md` §11: она называла оба вопроса открытыми и 422 «открытым вопросом» — без правки документы противоречили бы друг другу (правило симметрии). Задача эту строку не называла.
- Решение записано новым D082 без supersedes: D081 (рамка) остаётся в силе, D082 его дополняет.

## Files Modified
- docs/idempotency.md
- docs/wire-contract.md
- .gsd/DECISIONS.md

## Verification
- Ссылки сверены по источникам: eshop OrdersApi.cs:27-29,132-135; GitLab idempotent_jobs.md «Declaring a worker as idempotent» (линтер падает без idempotent!); FIELD_REQUIRED — docs/wire-contract.md §5.
- grep: VALIDATION_FAILED в §7 остался только как ответ на отсутствующий ключ; заголовки разделов 1–10 по порядку.
- Код не менялся — сборка и smoke не запускались.
