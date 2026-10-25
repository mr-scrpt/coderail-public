# Quick Task: Исправить шаг 3 приёмки S08 (M003): заменить проверку случаев «inspect команды идёт внутри run» и «при повторе inspect выполняется заново» на проверку, что bookhub/packages/core/test/unit/pipeline.test.ts содержит случаи «pipeline query transact runs load and ensure inside one read», «pipeline command transact runs load, ensure and write inside one write» и «pipeline transact repeats every step when the transaction runs the block again». Причина: секции inspect в S08 нет (03-08-PLAN.md, T01; 03-08-SUMMARY.md:14), а текст приёмки взят из устаревшей строки Demo. Сохранить через gsd_summary_save (UAT, M003/S08), не правкой файла. Затем заново провести приёмку S08.

**Date:** 2026-10-25
**Branch:** gsd-pi

## What Changed
- Шаг 3 приёмки S08 проверяет три случая transact вместо несуществующих случаев inspect; сохранено через gsd_summary_save (UAT, M003/S08), в документе есть раздел «Поправка».
- Не по плану, по слову человека: предусловие «Docker не нужен» заменено на «Postgres запущен» (`docker compose --profile native up -d --wait`). Причина: после S08 слайс S05 добавил в цель `test` проверки `test:postgres` и `test:config`, без базы шаг 1 падал с кодом 130. Человек: «Все тесты должны проходить на поднятой инфраструктуре».
- Postgres поднят (`docker compose --profile native up -d --wait` в bookhub/, контейнеры postgres, migrate, postgres-host).

## Files Modified
- `.gsd/phases/03-postgres/03-08-UAT.md` (проекция из базы GSD)

## Verification
- Шаг 1 `npx nx run-many -t build lint test -p @apps/library @packages/core` — код 0 (gsd_uat_exec 4ec00ba7).
- Шаг 2 `npx nx run @apps/library:"test:pglite"` — код 0 (gsd_uat_exec d0ec69fb).
- Шаг 3 — все три имени найдены, строки 69, 93, 230 (gsd_uat_exec 4075c30e).
- Не сделано: результат приёмки (gsd_uat_result_save) не сохранён. Инструмент принимает только набор инструментов шага run-uat, а эта проверка шла внутри quick с другим набором; подставлять чужой набор значит подделать запись. В базе вердикт S08 остаётся FAIL до прогона приёмки самим GSD.
- Не сделано: последовательность подготовки к тестам (предусловия, порядок команд) нигде не записана; это отдельное решение человека.
