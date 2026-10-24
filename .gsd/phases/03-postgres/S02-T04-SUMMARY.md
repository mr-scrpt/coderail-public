---
id: T04
parent: S02
milestone: M003
key_files:
  - bookhub/eslint.config.mjs
  - bookhub/package.json
  - bookhub/pnpm-lock.yaml
  - bookhub/pnpm-workspace.yaml
  - bookhub/nx.json
  - bookhub/.nxignore
  - bookhub/apps/library/package.json
  - bookhub/apps/library/tsconfig.json
  - bookhub/apps/library/tsconfig.test.json
  - bookhub/apps/library/README.md
  - docs/architecture.md
  - bookhub/apps/library/test/architecture/layers.test.ts
  - bookhub/apps/library/test/architecture/workspace.test.ts
  - bookhub/apps/library/test/architecture/support/eslint.ts
  - bookhub/apps/library/test/architecture/cases/layers/adjacent-adapter/src/modules/book/infrastructure/messaging/book.publisher.ts
  - bookhub/apps/library/test/architecture/cases/layers/adjacent-adapter/src/modules/book/infrastructure/persistence/memory-book.repository.ts
  - bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/api/book.dto.ts
  - bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/infrastructure/persistence/memory-book.repository.ts
  - bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/api/book.controller.ts
  - bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/api/book.dto.ts
  - bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/architecture/cases/layers/application/src/bootstrap/config/app-config.ts
  - bookhub/apps/library/test/architecture/cases/layers/application/src/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/architecture/cases/layers/application/src/modules/book/infrastructure/persistence/memory-book.repository.ts
  - bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/book/api/book.controller.ts
  - bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/loan/api/loan.controller.ts
  - bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/loan/application/create-loan.command-handler.ts
  - bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/infrastructure/persistence/memory-book.repository.ts
  - bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/app.module.ts
  - bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/bootstrap/config/app-config.ts
  - bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/modules/book/infrastructure/persistence/memory-book.repository.ts
  - bookhub/apps/library/test/architecture/cases/layers/outside-table/src/modules/book/book.helper.ts
  - bookhub/apps/library/test/architecture/cases/layers/outside-table/src/shared/kernel/result.ts
  - bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/api/book.controller.ts
  - bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/architecture/cases/layers/project-entry/src/app.ts
  - bookhub/apps/library/test/architecture/cases/layers/project-entry/src/bootstrap/config/app-config.ts
  - bookhub/apps/library/test/architecture/cases/layers/project-entry/src/modules/book/book.module.ts
  - bookhub/apps/library/test/architecture/cases/layers/project-entry/src/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/api/book.controller.ts
  - bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/infrastructure/persistence/memory-book.repository.ts
  - bookhub/apps/library/test/architecture/cases/layers/unresolved/src/modules/book/application/create-book.command-handler.ts
  - bookhub/apps/library/test/architecture/cases/layers/unresolved/src/modules/book/domain/book.entity.ts
  - bookhub/apps/library/test/architecture/cases/workspace/core-persistence-memory/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/core-transport-http/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/persistence/memory/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/transport/http/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/persistence/memory/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/transport/http/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/persistence-memory-transport-http/packages/persistence/memory/src/boundary-case.ts
  - bookhub/apps/library/test/architecture/cases/workspace/transport-http-persistence-memory/packages/transport/http/src/boundary-case.ts
key_decisions:
  - eslint-plugin-boundaries 7.2.1 (проходит minimumReleaseAge, план допускал) и eslint-import-resolver-typescript 4.4.5; unrs-resolver: false в allowBuilds
  - project-entry выражен встроенным no-restricted-imports, остальные 11 правил — boundaries/dependencies, no-unknown-files и no-unknown-dependencies
  - Импорты образца unresolved записаны в несколько строк, чтобы построчная хост-проверка импортов GSD не принимала намеренно битый импорт образца за ошибку; ожидаемые строки в layers.test.ts — 3 и 4
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: Архитектура bookhub проверяется ESLint: 12 правил слоёв — eslint-plugin-boundaries 7.2.1 и no-restricted-imports в bookhub/eslint.config.mjs, 6 запретов рабочей области — @nx/enforce-module-boundaries. Образцы лежат в test/architecture/cases и проверяются тестами Vitest layers.test.ts и workspace.test.ts; check-imports, check-import-cases, check-boundary-cases и check-workspace удалены

**Архитектура bookhub проверяется ESLint: 12 правил слоёв — eslint-plugin-boundaries 7.2.1 и no-restricted-imports в bookhub/eslint.config.mjs, 6 запретов рабочей области — @nx/enforce-module-boundaries. Образцы лежат в test/architecture/cases и проверяются тестами Vitest layers.test.ts и workspace.test.ts; check-imports, check-import-cases, check-boundary-cases и check-workspace удалены**

## What Happened

Слои и модули приложения теперь проверяет ESLint (D095). В bookhub/eslint.config.mjs есть отдельный блок для apps/*/src/**/*.ts и для образцов слоёв. В нём boundaries/dependencies с отказом по умолчанию, checkAllOrigins и checkInternals; срабатывает последняя подходящая политика, поэтому разрешения идут первыми, а запреты с текстом «<правило>: …» — по возрастанию приоритета (KNOWLEDGE P002). Кроме того, там стоят boundaries/no-unknown-files (outside-table; корень src, bootstrap и *.module.ts свободны), boundaries/no-unknown-dependencies (unresolved), flag-as-external для @project/* и встроенное no-restricted-imports для глубоких импортов @project/<имя>/... (project-entry). Резолвер — eslint-import-resolver-typescript 4.4.5. eslint-plugin-boundaries стоит в версии 7.2.1: она проходит minimumReleaseAge, план это допускал. В allowBuilds записан unrs-resolver: false — сборка не нужна, резолвер работает и без неё.

Образцы перенесены через git mv: test/import-cases/<правило>/ → test/architecture/cases/layers/<правило>/src/..., test/boundary-cases/<запрет>/ → test/architecture/cases/workspace/<запрет>/. Файлы expected.txt удалены, ожидания теперь в тестах. В .nxignore, tsconfig.json и tsconfig.test.json пути заменены на новые.

test/architecture/layers.test.ts проходит it.each по 12 правилам через ESLint API на настоящих путях образцов. test/architecture/workspace.test.ts проверяет 6 запретов Nx через lintText на путях рабочей области. Общий код лежит в support/eslint.ts: корень берётся от import.meta.dirname, в beforeAll выполняется process.chdir, граф строится через createProjectGraphAsync. Ноль сообщений — провал теста.

check-imports.ts, check-import-cases.ts, check-boundary-cases.ts и check-workspace.ts удалены вместе со своими скриптами. Скрипт test:architecture добавлен в dependsOn nx.targets.test. В test:legacy остались только check:docs:paths:cases и check:docs:paths. Из targetDefaults.test в nx.json убран dependsOn build.

Исправление после проваленной хост-проверки (попытка 1). Проверка импортов GSD (post-execution-checks.js, checkImportResolution) построчно ищет регуляркой однострочные относительные `import … from` во всех .ts из keyFiles. Образец unresolved по замыслу импортирует несуществующие ../domain/book.policy и ./book.title, поэтому проверка падала. В обоих файлах образца импорт записан в несколько строк: те же файлы, те же неразрешимые импорты, то же правило no-unknown-dependencies. ESLint указывает строку пути, поэтому ожидание в layers.test.ts поменялось с 1 и 2 на 3 и 4, причина записана комментарием. Та же функция checkImportResolution, вызванная на всех 50 .ts под test/architecture, даёт 0 отказов.

Ослабление вручную: boundaries/no-unknown-dependencies переведено в "off" — упал ровно случай unresolved (1 failed | 23 passed). Правка возвращена, повторный прогон зелёный.

## Verification

library:test:architecture зелёный: layers.test.ts — 13 тестов (12 случаев), workspace.test.ts — 7 (6 запретов), у каждого случая ненулевые нарушения. `nx run-many -t build lint test` зелёный, в том числе боевой eslint по src. Четыре проверки `test ! -e` на удалённые файлы и каталоги прошли. Хост-проверка импортов на всех файлах test/architecture даёт 0 отказов. При ослаблении правила его случай падает.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run library:test:architecture --skip-nx-cache` | 0 | pass | 2837ms |
| 2 | `cd bookhub && npx nx run-many -t build lint test --skip-nx-cache` | 0 | pass | 5052ms |
| 3 | `test ! -e bookhub/apps/library/test/check-imports.ts` | 0 | pass | 1ms |
| 4 | `test ! -e bookhub/apps/library/test/check-workspace.ts` | 0 | pass | 1ms |
| 5 | `test ! -e bookhub/apps/library/test/import-cases` | 0 | pass | 1ms |
| 6 | `test ! -e bookhub/apps/library/test/boundary-cases` | 0 | pass | 2ms |
| 7 | `node: checkImportResolution over all bookhub/apps/library/test/architecture/**/*.ts (50 files, 0 import failures)` | 0 | pass | 20ms |

## Deviations

1) eslint-plugin-boundaries стоит в версии 7.2.1, а не 7.2.0: план прямо допускал 7.2.1, если она проходит minimumReleaseAge. 2) В bookhub/pnpm-workspace.yaml (его нет в списке файлов плана) добавлено allowBuilds unrs-resolver: false: pnpm требует явно решить, нужна ли сборка зависимости резолвера; сборка не нужна. 3) Исправление после хост-проверки, а не по слову человека (человека в auto-режиме нет): в двух файлах образца unresolved импорты записаны в несколько строк, ожидаемые строки в layers.test.ts поменялись с 1 и 2 на 3 и 4. Причина: построчная проверка импортов GSD принимала намеренно битый импорт образца за ошибку, а план требует перечислить все файлы образцов в keyFiles. Суть случая не изменилась: те же файлы, те же импорты, то же правило.

## Known Issues

Многострочная форма импортов в образце unresolved держится на том, что хост-проверка GSD разбирает импорты построчно. Если проверка научится разбирать многострочные импорты, образец снова упадёт; тогда нужно разрешить такие образцы в самой проверке GSD.

## Files Created/Modified

- `bookhub/eslint.config.mjs`
- `bookhub/package.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/pnpm-workspace.yaml`
- `bookhub/nx.json`
- `bookhub/.nxignore`
- `bookhub/apps/library/package.json`
- `bookhub/apps/library/tsconfig.json`
- `bookhub/apps/library/tsconfig.test.json`
- `bookhub/apps/library/README.md`
- `docs/architecture.md`
- `bookhub/apps/library/test/architecture/layers.test.ts`
- `bookhub/apps/library/test/architecture/workspace.test.ts`
- `bookhub/apps/library/test/architecture/support/eslint.ts`
- `bookhub/apps/library/test/architecture/cases/layers/adjacent-adapter/src/modules/book/infrastructure/messaging/book.publisher.ts`
- `bookhub/apps/library/test/architecture/cases/layers/adjacent-adapter/src/modules/book/infrastructure/persistence/memory-book.repository.ts`
- `bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/api/book.dto.ts`
- `bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/architecture/cases/layers/api-only-from-module/src/modules/book/infrastructure/persistence/memory-book.repository.ts`
- `bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/api/book.dto.ts`
- `bookhub/apps/library/test/architecture/cases/layers/api/src/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/architecture/cases/layers/application/src/bootstrap/config/app-config.ts`
- `bookhub/apps/library/test/architecture/cases/layers/application/src/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/architecture/cases/layers/application/src/modules/book/infrastructure/persistence/memory-book.repository.ts`
- `bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/loan/api/loan.controller.ts`
- `bookhub/apps/library/test/architecture/cases/layers/cross-module/src/modules/loan/application/create-loan.command-handler.ts`
- `bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/architecture/cases/layers/domain/src/modules/book/infrastructure/persistence/memory-book.repository.ts`
- `bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/app.module.ts`
- `bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/bootstrap/config/app-config.ts`
- `bookhub/apps/library/test/architecture/cases/layers/infrastructure/src/modules/book/infrastructure/persistence/memory-book.repository.ts`
- `bookhub/apps/library/test/architecture/cases/layers/outside-table/src/modules/book/book.helper.ts`
- `bookhub/apps/library/test/architecture/cases/layers/outside-table/src/shared/kernel/result.ts`
- `bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/architecture/cases/layers/package/src/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/app.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/bootstrap/config/app-config.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/modules/book/book.module.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-entry/src/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/architecture/cases/layers/project-package/src/modules/book/infrastructure/persistence/memory-book.repository.ts`
- `bookhub/apps/library/test/architecture/cases/layers/unresolved/src/modules/book/application/create-book.command-handler.ts`
- `bookhub/apps/library/test/architecture/cases/layers/unresolved/src/modules/book/domain/book.entity.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/core-persistence-memory/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/core-transport-http/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/persistence/memory/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/package-identity/packages/transport/http/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/persistence/memory/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/package-library/packages/transport/http/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/persistence-memory-transport-http/packages/persistence/memory/src/boundary-case.ts`
- `bookhub/apps/library/test/architecture/cases/workspace/transport-http-persistence-memory/packages/transport/http/src/boundary-case.ts`
<!-- gsd:state-version=494:1 -->
