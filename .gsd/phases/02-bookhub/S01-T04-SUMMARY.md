---
id: T04
parent: S01
milestone: M002
key_files:
  - docs/tz.md
  - docs/milestone-2-brief.md
  - docs/architecture.md
  - docs/idempotency.md
  - docs/wire-contract.md
  - .claude/skills/symmetry/SKILL.md
  - .claude/skills/symmetry/examples.md
key_decisions:
  - Вхождение с косой чертой (`nest-library/`: эталон, проект, код фазы 7, заголовок §13) понято как папка кода и заменено на `bookhub/apps/library/`; без черты (примеры из, домен, тестовый проект в tz) — как имя системы `bookhub`
  - Команда check:imports в docs/architecture.md записана как в README приложения: `pnpm --filter @bookhub/library check:imports`, без отдельной пометки «из bookhub/»
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: nest-library переименован в документах и скиле symmetry (74 строки в 7 файлах, 1:1); поиск nest-library вне .gsd/ пуст, frozen install, сборка, smoke 125/125 и сверщик SMOKE-DIFF SAME 183 lines зелёные

**nest-library переименован в документах и скиле symmetry (74 строки в 7 файлах, 1:1); поиск nest-library вне .gsd/ пуст, frozen install, сборка, smoke 125/125 и сверщик SMOKE-DIFF SAME 183 lines зелёные**

## What Happened

Поиск `rg -i --hidden nest-library` вне .gsd/, .gsd-backups/, .git/ до правки нашёл вхождения только в файлах из списка плана; файлов вне списка нет. Замены по смыслу вхождения, каждая точечным шаблоном на конкретной строке:
- `.claude/skills/symmetry/examples.md`: 58 строк путей `nest-library/src/…` → `bookhub/apps/library/src/…`, заголовок «примеры из nest-library» → «примеры из bookhub». Все упомянутые .ts-пути проверены на существование в новом месте: битых нет.
- `.claude/skills/symmetry/SKILL.md:41`: «Три примера из `nest-library`» → «из `bookhub`» (имя системы).
- `docs/milestone-2-brief.md:11`: «Эталон `nest-library/`» → «Эталон `bookhub/apps/library/`» (папка кода).
- `docs/wire-contract.md`: строка 7 и заголовок §13 «Разрыв между контрактом и `bookhub/apps/library/`» (ссылок-якорей на §13 в репозитории нет); `urn:nest-library:error` → `urn:bookhub:error` в строках 74 и 283; строка 164 `APP_ERROR_DOMAIN = "bookhub"`.
- `docs/idempotency.md:7`: «код `bookhub/apps/library/` фазы 7».
- `docs/tz.md`: 148 `examples/bookhub/coderail/`, 170 `examples/bookhub/`, 196 «Приложение B. Тестовый проект `bookhub`».
- `docs/architecture.md`: 12 «Проект `bookhub/apps/library/`», 147 «доменом `bookhub`», а `npm run check:imports` в строках 29 и 111 → `pnpm --filter @bookhub/library check:imports` (та же запись, что в README приложения).
Пословный дифф подтверждает: менялось только старое имя и команда, числа, разделы и прочий текст те же. После правки в docs/ и .claude/skills/ не осталось ни `nest-library`, ни `npm run`/`npm ci`. Финальный прогон шага из корня репозитория: frozen install (lockfile актуален, pnpm 12.14.0), `pnpm -r build` (tsc), smoke: IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125; сверщик с эталоном печатает SMOKE-DIFF SAME 183 lines, свежий лог в .gsd/phases/02-bookhub/02-01-smoke-after.log.

## Verification

Все проверки из Verify плана T04 запущены по одной на вызов gsd_exec, все с кодом 0: глобальный поиск пуст, nest-library/ нет, urn:bookhub:error в docs/wire-contract.md есть, frozen install, сборка, smoke 125/125, сверщик SMOKE-DIFF SAME 183 lines. Дополнительно: все пути bookhub/apps/library/…ts из examples.md и docs/ существуют.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `! rg -q -i --hidden -g '!.gsd/**' -g '!.gsd-backups/**' -g '!.git/**' 'nest-library' .` | 0 | pass | 7ms |
| 2 | `test ! -e nest-library` | 0 | pass | 2ms |
| 3 | `grep -q 'urn:bookhub:error' docs/wire-contract.md` | 0 | pass | 2ms |
| 4 | `pnpm -C bookhub install --frozen-lockfile` | 0 | pass | 21ms |
| 5 | `pnpm -C bookhub -r build` | 0 | pass | 875ms |
| 6 | `pnpm -C bookhub --filter @bookhub/library smoke` | 0 | pass | 644ms |
| 7 | `node .gsd/phases/02-bookhub/02-01-smoke-diff.mjs compare bookhub/apps/library .gsd/phases/02-bookhub/02-01-smoke-before.log` | 0 | pass | 609ms |

## Deviations

Нет. Файлов вне списка плана с вхождениями не нашлось.

## Known Issues

Нет. Сами документы под раскладку монорепозитория по плану перепишет S04 (D079).

## Files Created/Modified

- `docs/tz.md`
- `docs/milestone-2-brief.md`
- `docs/architecture.md`
- `docs/idempotency.md`
- `docs/wire-contract.md`
- `.claude/skills/symmetry/SKILL.md`
- `.claude/skills/symmetry/examples.md`
<!-- gsd:state-version=241:1 -->
