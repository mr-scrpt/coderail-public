---
id: T02
parent: S02
milestone: M003
key_files:
  - bookhub/apps/library/package.json
  - bookhub/apps/library/tsconfig.json
  - bookhub/apps/library/tsconfig.test.json
  - bookhub/apps/library/vitest.config.mts
  - bookhub/apps/library/test/check-machinery.ts
  - bookhub/apps/library/test/contract/support/persistence-variant.ts
  - bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book.repository.test.ts
  - bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book-event.repository.test.ts
  - bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan.repository.test.ts
  - bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan-event.repository.test.ts
  - bookhub/apps/library/test/unit/modules/book/domain/book.entity.test.ts
  - bookhub/apps/library/test/unit/modules/loan/domain/loan.entity.test.ts
  - bookhub/apps/library/test/unit/modules/book/application/commands/create-book.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/book/application/commands/withdraw-book.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/loan/application/commands/create-loan.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/loan/application/commands/renew-loan.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/loan/application/commands/return-loan.command-handler.test.ts
  - bookhub/pnpm-lock.yaml
  - bookhub/apps/library/README.md
key_decisions:
  - typecheck.include задан в каждом из четырёх проектов Vitest своим, чтобы --project проверял типы только своего уровня; у architecture exclude test/architecture/cases/** и в прогоне, и в typecheck
  - Вариант хранилища выбирается при загрузке файла (createPersistence = selectVariant(process.env.PERSISTENCE)): пустой или неизвестный PERSISTENCE роняет каждый файл contract с понятным текстом; один MemoryStore на вариант, все порты на нём, как в приложении
  - В договоре портов id выдач l1/l2 заменены на UUID, чтобы те же случаи прошли на pglite/postgres в S04/S05 с колонкой uuid; смысл случаев не изменился
  - Подмены портов и ответы создаются в beforeEach (свежий mock<Порт>() на каждый тест), поэтому clearMocks Vitest 5 на них не влияет
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: В @project/library проверки идут на Vitest: test/unit (схемы и нормализаторы книг и выдач, пять сценариев команд через new с mock<Порт>()) и test/contract (9 случаев бывшего check-machinery против типов портов, вариант хранилища по PERSISTENCE); задача test — noop-цель Nx из test:unit, test:memory и test:legacy

**В @project/library проверки идут на Vitest: test/unit (схемы и нормализаторы книг и выдач, пять сценариев команд через new с mock<Порт>()) и test/contract (9 случаев бывшего check-machinery против типов портов, вариант хранилища по PERSISTENCE); задача test — noop-цель Nx из test:unit, test:memory и test:legacy**

## What Happened

Шаг 1. В devDependencies @project/library через pnpm add -D с точными версиями: vitest 5.0.5, vite 8.3.4, unplugin-swc 2.0.0, @swc/core 1.16.18 (как в T01, замен нет) и vitest-mock-extended 5.1.1 (peer vitest >=4). Сборку @swc/core T01 уже разрешил в pnpm-workspace.yaml. pnpm при записи отсортировал dependencies по алфавиту: @nestjs/* встали перед @project/*, значения не менялись.

Шаг 2. bookhub/apps/library/vitest.config.mts повторяет форму T01: swc.vite({ module: { type: "es6" } }), typecheck { enabled, tsconfig ./tsconfig.test.json }. Проектов четыре, unit, contract, e2e и architecture, у каждого include test/<уровень>/**/*.test.ts, extends: true, environment node. typecheck.include задан в каждом проекте своим, а не один общий test/**/*.test.ts, как в пакете с единственным проектом. Иначе `--project unit` проверял бы типы и чужих уровней. У architecture есть exclude test/architecture/cases/** и в прогоне, и в typecheck. tsconfig.test.json сделан по образцу пакетов: noEmit, composite и declaration выключены, module preserve, moduleResolution bundler, декораторы, include src и test. В exclude к import-cases и boundary-cases из tsconfig.json добавлен test/architecture/cases. В tsconfig.json include ["src", "test"] оставлен, в exclude добавлены test/unit, test/contract, test/e2e и test/architecture.

Шаг 3, договор портов. test/contract/support/persistence-variant.ts содержит интерфейс PersistencePorts (BookRepository, BookEventRepository, BookEventQueries, LoanRepository, LoanEventRepository, LoanEventQueries; все типы — порты application/ports) и карту PERSISTENCE_VARIANTS = { memory: () => ... } satisfies Record<string, () => PersistencePorts>. Вариант memory создаёт один MemoryStore({ errorDomain: PROJECT.name }) и шесть адаптеров на нём. createPersistence выбирается при загрузке файла по process.env.PERSISTENCE. Пустое значение — Error «PERSISTENCE is not set: … one of: memory», неизвестное — «PERSISTENCE=<x> is not a known storage variant, expected one of: memory». Каждый it вызывает createPersistence(), так что хранилище свежее. Девять случаев check-machinery разложены по портам, имена it прежние:
- book.repository.test.ts — 2 случая (same id, withdraw of a withdrawn);
- loan.repository.test.ts — 5 случаев (same id, second active, returned frees, return of a returned, renew with stale due date);
- book-event.repository.test.ts и loan-event.repository.test.ts — по одному случаю порядка событий одной миллисекунды (порт записи событий плюс порт queries).

Фактический список файлов совпал с планом, пустых нет. Случай «return of a returned loan» раньше опирался на состояние предыдущего случая, теперь готовит своё: add, markReturned, затем повтор. Прежний bookhub/apps/library/test/check-machinery.ts удалён через git rm, его dist/test/check-machinery.* удалены из рабочего дерева.

Шаг 4, модульные проверки.
- book.entity.test.ts и loan.entity.test.ts проверяют допустимое значение и граничные допустимые (длина 200 или 100, второй статус, issuedAt без миллисекунд). Недопустимое — по каждому полю схемы с проверкой пути первой ошибки. Нормализаторы проверены на обрезку с понижением регистра для id и bookId и на обрезку текста с сохранением регистра.
- Пять сценариев (create-book, withdraw-book, create-loan, renew-loan, return-loan): обработчик создаётся через new. Порты — mock<Порт>(), Transaction — mock<Transaction>() с run.mockImplementation((work) => work()). Подмены и их ответы создаются в beforeEach, так что clearMocks Vitest 5 им не мешает.
- В каждом сценарии проверены: успех (нормализованные значения, вызовы записи и события, один run, у выдачи dueAt = issuedAt + LOAN_PERIOD, у продления renew(id, currentDueAt, +14 дней)); неверный вход (VALIDATION_FAILED, reason <MODULE>_INVALID, domain book/loan, поле в fieldViolations); каждый отказ inspect с code, reason и domain (BOOK_NOT_FOUND, BOOK_ALREADY_WITHDRAWN, LOAN_ALREADY_EXISTS, BOOK_NOT_FOUND и BOOK_WITHDRAWN у выдачи, BOOK_ALREADY_LOANED, LOAN_NOT_FOUND, LOAN_ALREADY_RETURNED, LOAN_DUE_DATE_MISMATCH).
- При любом отказе transaction.run, запись и событие не вызываются. У create-book сверх плана: отказ репозитория передаётся наружу как есть, событие не пишется.
- Проверка мутацией: условие ensureAvailable в withdraw-book временно сломано, упал ровно случай «withdrawn book refused by the precondition». Исходник восстановлен, git diff по src пустой.

Шаг 5, Nx. Скрипты test:unit = "vitest run --project unit", test:memory = "PERSISTENCE=memory vitest run --project contract". test:legacy — прежняя цепочка test без изменений; из smoke убран шаг check-machinery. Скрипты test и check:machinery удалены. В nx.targets: test:legacy { dependsOn: [build] } и test { executor: nx:noop, dependsOn: [test:unit, test:memory, test:legacy] }. test:unit и test:memory берут dependsOn ^build и cache false из targetDefaults T01.

Документы. В bookhub/apps/library/README.md правка минимальная. Задача test описана как сборка из test:unit, test:memory и test:legacy, с путями test/unit/, test/contract/ и persistence-variant.ts. Smoke теперь в две ступени, убраны упоминания check-machinery и MACHINERY FAILED. Строка списка файлов test/ заменена строками о test/contract/ и test/unit/. В docs/architecture.md, docs/*.md и .claude/skills/symmetry путей check-machinery не было, файл не менялся. Раздел о раскладке проверок пишет T05.

## Verification

Каждая проверка запущена через gsd_exec отдельной командой, все вышли с кодом 0.
- Команды Verify из плана: `nx run library:test:unit`, `nx run library:test:memory`, `nx run-many -t build lint test`, `test ! -e …/check-machinery.ts`.
- Отдельные цели через `run-many -t test:unit|test:memory -p @project/library`: test:unit — 87 passed, Type Errors no errors; test:memory — 18 passed (9 случаев договора, считаются дважды из-за проверки типов, L009).
- В run-many: core 6 passed, persistence-memory 26 passed; test:legacy — IMPORT CASES 12/12, BOUNDARY CASES 6/6, WORKSPACE 5 projects 6 edges, DOC PATH CASES 3/3, DOC PATHS 421 paths in 7 docs, IMPORTS 115 files, SMOKE PASSED 125/125; lint всех частей зелёный.
- Вручную: `PERSISTENCE=nope npx vitest run --project contract` из apps/library выходит с кодом 1 и печатает «Error: PERSISTENCE=nope is not a known storage variant, expected one of: memory». Без PERSISTENCE: «Error: PERSISTENCE is not set: the contract project runs on one storage variant, set PERSISTENCE to one of: memory».
- `pnpm install --frozen-lockfile` проходит.
- С чистого листа (L005/L006): отслеживаемые и новые файлы bookhub, docs и .claude скопированы во временный каталог; там pnpm install --frozen-lockfile и `nx run-many -t build lint test --skip-nx-cache` зелёные: 6/26/87/18, SMOKE 125/125.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run library:test:unit` | 0 | ✅ pass | 3060ms |
| 2 | `cd bookhub && npx nx run-many -t test:unit -p @project/library --output-style=static` | 0 | ✅ pass | 1351ms |
| 3 | `cd bookhub && npx nx run-many -t test:memory -p @project/library --output-style=static` | 0 | ✅ pass | 1366ms |
| 4 | `cd bookhub && npx nx run library:test:memory` | 0 | ✅ pass | 2089ms |
| 5 | `cd bookhub && npx nx run-many -t build lint test --output-style=static` | 0 | ✅ pass | 3750ms |
| 6 | `test ! -e bookhub/apps/library/test/check-machinery.ts` | 0 | ✅ pass | 2ms |
| 7 | `node: spawnSync('npx vitest run --project contract', PERSISTENCE=nope) — expects non-zero exit and the line 'PERSISTENCE=nope is not a known storage variant'` | 0 | ✅ pass | 864ms |
| 8 | `cd bookhub && pnpm install --frozen-lockfile` | 0 | ✅ pass | 23ms |
| 9 | `clean-copy: git ls-files -co bookhub docs .claude → tmp; pnpm install --frozen-lockfile; npx nx run-many -t build lint test --skip-nx-cache` | 0 | ✅ pass | 5356ms |

## Deviations

- В loan.repository.test.ts id выдач `l1`/`l2` из прежнего файла заменены на UUID (LOAN_ID, NEXT_LOAN_ID): договор потом прогоняется на pglite и postgres. Имена и ожидания случаев прежние.
- В create-book сверх плана добавлен случай: отказ репозитория передаётся наружу, событие не пишется. Своих проверок inspect у этого сценария нет.
- pnpm add переупорядочил dependencies в package.json по алфавиту, значения те же.
- docs/architecture.md не менялся: путей удалённого файла в нём нет.

## Known Issues

- В рабочей области, где у проекта есть цель `test`, Nx 24 читает `nx run library:test:unit` (и `:test:memory`) как project:target:configuration и запускает всю цель `test`: test:unit, test:memory и test:legacy с их зависимостями. Команда Verify от этого зелёная, но отдельную задачу запускают `npx nx run-many -t test:unit -p @project/library` или `npx nx run @project/library:"test:unit"`; поправка к записи в итоге T01.
- В bookhub/README.md (строка 30) задача test приложения всё ещё описана как цепочка проверок. Файла нет в списке T02, смысловую переписку делает T05.
- Предупреждение Vitest «Testing types with tsc … experimental» остаётся, как в T01.

## Files Created/Modified

- `bookhub/apps/library/package.json`
- `bookhub/apps/library/tsconfig.json`
- `bookhub/apps/library/tsconfig.test.json`
- `bookhub/apps/library/vitest.config.mts`
- `bookhub/apps/library/test/check-machinery.ts`
- `bookhub/apps/library/test/contract/support/persistence-variant.ts`
- `bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book.repository.test.ts`
- `bookhub/apps/library/test/contract/modules/book/infrastructure/persistence/book-event.repository.test.ts`
- `bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan.repository.test.ts`
- `bookhub/apps/library/test/contract/modules/loan/infrastructure/persistence/loan-event.repository.test.ts`
- `bookhub/apps/library/test/unit/modules/book/domain/book.entity.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/domain/loan.entity.test.ts`
- `bookhub/apps/library/test/unit/modules/book/application/commands/create-book.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/book/application/commands/withdraw-book.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/create-loan.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/renew-loan.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/return-loan.command-handler.test.ts`
- `bookhub/pnpm-lock.yaml`
- `bookhub/apps/library/README.md`
<!-- gsd:state-version=494:1 -->
