---
id: T01
parent: S06
milestone: M003
key_files:
  - bookhub/packages/core/src/operation-keys.ts
  - bookhub/packages/core/test/unit/operation-keys.test.ts
  - bookhub/packages/core/src/error-reasons.ts
  - bookhub/packages/core/src/index.ts
  - bookhub/packages/core/package.json
key_decisions:
  - Канонический JSON строится через JSON.stringify с replacer, который сортирует ключи: toJSON (например у Date) и опускание undefined работают как в JSON.stringify; JSON.stringify(undefined) даёт пустую строку на входе хеша
  - Формы взяты у соседей в ядре: интерфейс плюс Symbol-токен (TRANSACTION, MIGRATIONS), as const с единицей в имени поля (PAGINATION), отказ через AppErrors с причиной из ERROR_REASONS
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: В ядро добавлен договор OperationKeys (claim/complete/sweep), токен OPERATION_KEYS, срок OPERATION_KEY_RETENTION (24 ч, уборка раз в час), отпечаток operationFingerprint (sha256 канонического JSON), помощник отказа operationKeyReused и причина OPERATION_KEY_REUSED

**В ядро добавлен договор OperationKeys (claim/complete/sweep), токен OPERATION_KEYS, срок OPERATION_KEY_RETENTION (24 ч, уборка раз в час), отпечаток operationFingerprint (sha256 канонического JSON), помощник отказа operationKeyReused и причина OPERATION_KEY_REUSED**

## What Happened

По скилу symmetry сверил формы с соседями в ядре: интерфейс и Symbol-токен в одном файле — как Transaction/TRANSACTION и Migrations/MIGRATIONS; константа as const, единица в имени поля — как PAGINATION; отказ через AppErrors.failedPrecondition с reason из ERROR_REASONS. Создан bookhub/packages/core/src/operation-keys.ts: OperationClaim, ClaimResult (claimed | replayed с outcome), OperationKeys { claim, complete, sweep } с комментарием о транзакции write, о replayed/OPERATION_KEY_REUSED, о ttlMs и о sweep; OPERATION_KEYS = Symbol("OperationKeys"); OPERATION_KEY_RETENTION = { ttlMs: 86_400_000, sweepIntervalMs: 3_600_000 } с комментарием про решение 8 M003, R005 и Stripe; operationFingerprint — JSON.stringify с replacer, который на любой глубине сортирует ключи объектов (массивы не трогает, undefined-поля опускает сам JSON.stringify), затем sha256 hex из node:crypto; operationKeyReused(claim, domain) — FAILED_PRECONDITION с текстом из плана. В error-reasons.ts добавлен OPERATION_KEY_REUSED, в index.ts — export * from "./operation-keys", в описание package.json — «договор ключа операции». Тест test/unit/operation-keys.test.ts в стиле retry.test.ts: 6 случаев. Значений bookhub в ядре нет, pipeline.ts не трогал.

## Verification

Сборка, lint и test:unit ядра через nx прошли (exit 0). Отдельный запуск test:unit с --skip-nx-cache показал: operation-keys.test.ts — 6 тестов прошли (рантайм и typecheck), всего 42 теста в 6 файлах прошли. dist/src/operation-keys.d.ts собран, модуль экспортируется из точки входа.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && pnpm nx run-many -t build lint test:unit -p @packages/core` | 0 | ✅ pass | 1229ms |
| 2 | `cd bookhub && pnpm nx run @packages/core:test:unit --skip-nx-cache --output-style=static` | 0 | ✅ pass | 979ms |

## Deviations

Нет.

## Known Issues

Нет.

## Files Created/Modified

- `bookhub/packages/core/src/operation-keys.ts`
- `bookhub/packages/core/test/unit/operation-keys.test.ts`
- `bookhub/packages/core/src/error-reasons.ts`
- `bookhub/packages/core/src/index.ts`
- `bookhub/packages/core/package.json`
<!-- gsd:state-version=594:1 -->
