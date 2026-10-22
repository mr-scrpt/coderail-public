---
id: T02
parent: S01
milestone: M002
key_files:
  - bookhub/apps/library/ (git mv из nest-library/, 144 файла)
  - bookhub/apps/library/package.json
  - bookhub/apps/library/package-lock.json (удалён)
  - bookhub/package.json
  - bookhub/pnpm-workspace.yaml
  - bookhub/pnpm-lock.yaml
key_decisions:
  - pnpm 12.14.0 — последняя версия, видимая в mise ls-remote; более новые, скрытые minimum_release_age, не брал
  - package-lock.json удалён через git rm -f: обычный git rm отказывал из-за переименования в индексе, содержимое файла не менялось
  - Отказ от скриптов сборки зависимостей в pnpm-workspace.yaml не записан: pnpm 12.14.0 ни о каких таких скриптах не сообщил
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: nest-library перенесён через git mv в bookhub/apps/library на рабочей области pnpm 12.14.0 (пакет @bookhub/library); frozen install, pnpm -r build и smoke 125/125 зелёные, сверщик печатает SMOKE-DIFF SAME 183 lines

**nest-library перенесён через git mv в bookhub/apps/library на рабочей области pnpm 12.14.0 (пакет @bookhub/library); frozen install, pnpm -r build и smoke 125/125 зелёные, сверщик печатает SMOKE-DIFF SAME 183 lines**

## What Happened

1. Версия pnpm: в `mise ls-remote pnpm` последняя видимая — 12.14.0 (две более новые mise скрывает по minimum_release_age, их не брал). `mise use -g pnpm@12.14.0`, `pnpm --version` = 12.14.0.
2. `rm -rf nest-library/node_modules nest-library/dist` (обе папки не в git).
3. `mkdir -p bookhub/apps && git mv nest-library bookhub/apps/library` одной командой: в индексе 144 переименования (R), main.ts — R100.
4. Удалил package-lock.json: обычный `git rm` отказал, потому что файл был в индексе как переименованный. Содержимое не менялось, поэтому выполнил `git rm -f`, как и требует план (удалить файл).
5. В bookhub/apps/library/package.json изменено только поле name: `nest-library` → `@bookhub/library`. Diff — одна строка, scripts и версии не тронуты.
6. Создан bookhub/package.json `{name: bookhub, private: true, packageManager: pnpm@12.14.0}` без scripts (D084).
7. Создан bookhub/pnpm-workspace.yaml: `packages: ["apps/*"]`, `saveExact: true`. packages/* не добавлял.
8. `pnpm install`: 114 пакетов, предупреждений о скриптах сборки зависимостей (ignored build scripts) нет, поэтому записывать отказ было не для чего; pnpm-workspace.yaml и package.json после установки не изменились. В pnpm-lock.yaml раздел importers apps/library: у всех 12 прямых зависимостей specifier и version совпадают с package.json точно; хвост в скобках у @nestjs/* — обозначение peer-зависимостей. Сверх того pnpm 12 сам записывает себя в lock (packageManagerDependencies, @pnpm/exe.* всех платформ) — это поведение этой версии, а не зависимость приложения.
9. Строгая раскладка node_modules: сборка и запуск нашли все пакеты, hoisting и новые зависимости не понадобились.
10–11. `pnpm -C bookhub -r build` собрал свежий dist (140 .js), `pnpm -C bookhub --filter @bookhub/library smoke` → IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125. Сверщик `compare bookhub/apps/library …/02-01-smoke-before.log` → SMOKE-DIFF SAME 183 lines. Свежий лог лежит в .gsd/phases/02-bookhub/02-01-smoke-after.log.
12. История: переезд пока только в индексе (коммитит система), поэтому `git log --follow` на рабочей ветке ещё пуст. Проверил без изменения ссылок: собрал дерево из копии индекса во временном GIT_INDEX_FILE (`write-tree`) и сделал коммит-объект без ветки (`commit-tree -p HEAD`). `git log --follow` от него по bookhub/apps/library/src/main.ts дошёл через переезд до коммитов b6c526b (04-01) и 5b76800 (05-01). Основной индекс, HEAD и ветки не тронуты; висячий объект уберёт git gc.
Корневой .gitignore уже закрывает node_modules/ и dist/ в bookhub/, отдельный .gitignore не нужен. Импорты, правила check-imports/check-machinery, urn, домен и документы не трогал (T03, T04).

## Verification

Все проверки из плана выполнены по одной команде через gsd_exec, у всех код 0: frozen install, -r build, smoke 125/125, сверщик SAME 183 lines, нет nest-library/, нет package-lock.json, имя @bookhub/library, packageManager pnpm@. Точное совпадение версий в lock проверено чтением раздела importers. История через --follow проверена на пробном коммит-объекте без ссылки.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub install --frozen-lockfile` | 0 | pass | 21ms |
| 2 | `pnpm -C bookhub -r build` | 0 | pass | 942ms |
| 3 | `pnpm -C bookhub --filter @bookhub/library smoke` | 0 | pass — IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125 | 769ms |
| 4 | `node .gsd/phases/02-bookhub/02-01-smoke-diff.mjs compare bookhub/apps/library .gsd/phases/02-bookhub/02-01-smoke-before.log` | 0 | pass — SMOKE-DIFF SAME 183 lines | 605ms |
| 5 | `test ! -e nest-library` | 0 | pass | 1ms |
| 6 | `test ! -e bookhub/apps/library/package-lock.json` | 0 | pass | 2ms |
| 7 | `grep -q '"@bookhub/library"' bookhub/apps/library/package.json` | 0 | pass | 2ms |
| 8 | `grep -q '"packageManager": "pnpm@' bookhub/package.json` | 0 | pass | 3ms |

## Deviations

По сути отступлений нет. Две технические детали: (1) package-lock.json удалён через `git rm -f`, а не просто `git rm` — без -f git отказывает удалять файл, переименование которого лежит в индексе; результат тот, что требует план. (2) Шаг 12 (`git log --follow`) нельзя проверить до коммита, который делает система, поэтому проверен на коммит-объекте без ссылки (write-tree/commit-tree на копии индекса); ветка, HEAD и индекс не изменены.

## Known Issues

Нет. Для сведения: pnpm 12 записывает себя в pnpm-lock.yaml (packageManagerDependencies, бинарники @pnpm/exe.* всех платформ) — это нормальное поведение для packageManager, зависимостью приложения оно не является.

## Files Created/Modified

- `bookhub/apps/library/ (git mv из nest-library/, 144 файла)`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/package-lock.json (удалён)`
- `bookhub/package.json`
- `bookhub/pnpm-workspace.yaml`
- `bookhub/pnpm-lock.yaml`
<!-- gsd:state-version=210:1 -->
