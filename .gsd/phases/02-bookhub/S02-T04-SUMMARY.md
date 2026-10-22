---
id: T04
parent: S02
milestone: M002
key_files:
  - bookhub/packages/persistence/memory/test/check-machinery.ts
  - bookhub/packages/persistence/memory/tsconfig.json
  - bookhub/packages/persistence/memory/package.json
  - bookhub/apps/library/test/check-machinery.ts
key_decisions:
  - Тела случаев и помощники перенесены вырезкой sed из исходного файла, а не перепечаткой — названия и проверки дословно те же
  - Импорты в обоих файлах — в форме T01/T02 (строка значений + строка import type на пакет); пустые строки не заводятся: в приложении из ядра нужны только типы, из persistence-memory — только значение MemoryStore
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: check-machinery поделён по владельцу: 16 случаев таблицы/транзакции/пайплайна живут в @bookhub/persistence-memory (test/check-machinery.ts, MACHINERY PASSED 16/16), 9 случаев репозиториев остались в приложении (MACHINERY PASSED 9/9); одно имя цели check:machinery, объединение названий — ровно 25 прежних

**check-machinery поделён по владельцу: 16 случаев таблицы/транзакции/пайплайна живут в @bookhub/persistence-memory (test/check-machinery.ts, MACHINERY PASSED 16/16), 9 случаев репозиториев остались в приложении (MACHINERY PASSED 9/9); одно имя цели check:machinery, объединение названий — ровно 25 прежних**

## What Happened

Перед правкой список 25 названий случаев из bookhub/apps/library/test/check-machinery.ts сохранён (сортированный, /tmp/t04/before.txt) для сверки.

1. Создан bookhub/packages/persistence/memory/test/check-machinery.ts: первая строка import "reflect-metadata"; ядро — из "@bookhub/core" (значения AppErrors, err, ok, Pipeline одной строкой и import type AppResult, Result второй — форма T01/T02); свой код — только из "../src/index" (MemoryStore, MemoryTransaction; типы MemoryConstraints, MemoryGuard, MemoryTable). Константы MACHINERY_DOMAIN, ROWS_TABLE, STUCK, STUCK_AFTER_MS, QUEUE_PAUSE_MS, тип Row, ROW_CONSTRAINTS, OPEN_GUARD, BLOCK_REFUSED, помощники check, failLabel, row, rowsOf, reasonOf, pause, orStuck и тела tableCases (7), transactionCases (6), pipelineCases (3) перенесены дословно (вырезаны sed из исходного файла, без перепечатки), TOTAL_CASES = 16; main вызывает три группы, формат строк MACHINERY <n> <название> OK|FAILED, MACHINERY PASSED/FAILED тот же. page-token и pagination-bounds не импортируются.
2. tsconfig.json пакета: include ["src", "test"]. exports "." → ./dist/src/index.js не тронут; dist/src/index.js после сборки не изменился, тест лежит в dist/test и в точку входа не попадает.
3. package.json пакета: скрипт "check:machinery": "node dist/test/check-machinery.js" (то же имя цели, что в приложении, D087); reflect-metadata уже был в devDependencies.
4. bookhub/apps/library/test/check-machinery.ts: остались adapterCases (9 случаев) и нужные им помощники check, failLabel, reasonOf, loan, kindsOf, firstPage; TOTAL_CASES = 9. Удалены Row, ROW_CONSTRAINTS, OPEN_GUARD, BLOCK_REFUSED, row, rowsOf, pause, orStuck и константы MACHINERY_DOMAIN/ROWS_TABLE/STUCK/STUCK_AFTER_MS/QUEUE_PAUSE_MS. Импорты общего кода: import type { Result, SortDirection } from "@bookhub/core" (значений из ядра файлу больше не нужно, поэтому строки значений нет) и import { MemoryStore } from "@bookhub/persistence-memory" (типов из пакета не нужно — строки import type нет). Импорты репозиториев приложения не менялись.
5. pnpm -r build чистый; pnpm -r run check:machinery даёт MACHINERY PASSED 16/16 (пакет) и MACHINERY PASSED 9/9 (приложение); smoke приложения — IMPORTS PASSED 114 files, MACHINERY PASSED 9/9, SMOKE PASSED 125/125 (в stderr — намеренный случай «smoke storage failure marker» через AppErrorFilter).
6. Сверка: строки OK из двух логов (16 + 9), отсортированные, совпали с исходным списком побайтно (diff пустой) — 25 названий, 25 уникальных, ни одно не потеряно и не повторено.

Дополнительно на уровне слайса: check:imports:cases — IMPORT CASES PASSED 12/12.

## Verification

pnpm --dir bookhub -r build — exit 0; check:machinery пакета — MACHINERY PASSED 16/16; check:machinery приложения — MACHINERY PASSED 9/9; smoke — IMPORTS PASSED 114 files, MACHINERY PASSED 9/9, SMOKE PASSED 125/125; pnpm -r run check:machinery — 16/16 и 9/9 под одним именем цели; grep TOTAL_CASES = 16 / = 9 — exit 0; diff отсортированных названий до и после — пуст (25 = 25); check:imports:cases — 12/12.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm --dir bookhub -r build` | 0 | ✅ pass | 1083ms |
| 2 | `pnpm --dir bookhub/packages/persistence/memory run check:machinery` | 0 | ✅ pass (MACHINERY PASSED 16/16) | 302ms |
| 3 | `pnpm --dir bookhub/apps/library run check:machinery` | 0 | ✅ pass (MACHINERY PASSED 9/9) | 61ms |
| 4 | `pnpm --dir bookhub/apps/library run smoke` | 0 | ✅ pass (IMPORTS PASSED 114 files, MACHINERY PASSED 9/9, SMOKE PASSED 125/125) | 351ms |
| 5 | `pnpm --dir bookhub -r run check:machinery` | 0 | ✅ pass (16/16 + 9/9) | 464ms |
| 6 | `grep -q "TOTAL_CASES = 16" bookhub/packages/persistence/memory/test/check-machinery.ts` | 0 | ✅ pass | 2ms |
| 7 | `grep -q "TOTAL_CASES = 9" bookhub/apps/library/test/check-machinery.ts` | 0 | ✅ pass | 2ms |
| 8 | `pnpm --dir bookhub/apps/library run check:imports:cases` | 0 | ✅ pass (IMPORT CASES PASSED 12/12) | 194ms |

## Deviations

Нет.

## Known Issues

Нет.

## Files Created/Modified

- `bookhub/packages/persistence/memory/test/check-machinery.ts`
- `bookhub/packages/persistence/memory/tsconfig.json`
- `bookhub/packages/persistence/memory/package.json`
- `bookhub/apps/library/test/check-machinery.ts`
<!-- gsd:state-version=241:1 -->
