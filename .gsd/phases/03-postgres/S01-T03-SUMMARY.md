---
id: T03
parent: S01
milestone: M003
key_files:
  - bookhub/packages/core/src/error-reasons.ts
  - bookhub/packages/core/src/pagination-bounds.ts
  - bookhub/packages/core/src/page-request-check.ts
  - bookhub/packages/core/src/index.ts
  - bookhub/packages/core/test/check-pipeline.ts
  - bookhub/packages/core/package.json
  - bookhub/packages/core/tsconfig.json
  - bookhub/packages/persistence/memory/src/pagination-bounds.ts
  - bookhub/packages/persistence/memory/src/memory-read.ts
  - bookhub/packages/persistence/memory/src/memory-store.ts
  - bookhub/packages/persistence/memory/src/memory-persistence.module.ts
  - bookhub/packages/persistence/memory/src/index.ts
  - bookhub/packages/persistence/memory/test/check-machinery.ts
  - bookhub/packages/transport/http/src/http-reasons.ts
  - bookhub/packages/transport/http/src/array-body-pipe.ts
  - bookhub/packages/transport/http/src/http-transport.module.ts
  - bookhub/packages/transport/http/src/problem-details.ts
  - bookhub/packages/transport/http/src/app-error-filter.ts
  - bookhub/packages/transport/http/src/validation-exception-factory.ts
  - bookhub/packages/transport/http/src/index.ts
  - bookhub/packages/transport/http/package.json
  - bookhub/pnpm-lock.yaml
  - bookhub/apps/library/src/app.ts
  - bookhub/apps/library/src/app.module.ts
  - bookhub/apps/library/src/modules/book/book.module.ts
  - bookhub/apps/library/src/modules/loan/loan.module.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts
  - bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts
  - bookhub/apps/library/test/smoke.ts
  - bookhub/apps/library/test/check-machinery.ts
  - bookhub/apps/library/test/check-workspace.ts
  - bookhub/apps/library/test/readme-blocks.ts
  - bookhub/apps/library/test/boundary-cases/core-transport-http/packages/core/src/boundary-case.ts
  - bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/packages/persistence/memory/src/boundary-case.ts
  - bookhub/apps/library/test/import-cases/project-package/modules/book/api/book.controller.ts
  - bookhub/apps/library/test/import-cases/project-package/modules/book/domain/book.entity.ts
  - bookhub/README.md
  - bookhub/apps/library/README.md
  - docs/architecture.md
  - docs/wire-contract.md
  - .claude/skills/symmetry/examples.md
key_decisions:
  - memory-read.ts удалён, а не оставлен внутренним: срез страницы теперь метод MemoryStore.readPage, и файл без экспорта был бы мёртвой формой (на выбор, который план оставил исполнителю)
  - Токен и тип опций лежат в файле класса, который принимает их в конструкторе: MEMORY_PERSISTENCE_OPTIONS и MemoryPersistenceOptions — в memory-store.ts, HTTP_TRANSPORT_OPTIONS и HttpTransportOptions — в app-error-filter.ts. Одна форма в обоих пакетах, без лишнего файла и без цикла модуль↔класс (MEM102/P001)
  - Экспорты AppErrorFilter и validationExceptionFactory убраны из transport-http: в коде потребителей нет. Четыре примера-нарушения, которые импортировали AppErrorFilter (boundary-cases core-transport-http и persistence-memory-transport-http, import-cases project-package api и domain), переведены на HttpTransportModule. expected.txt не изменились, потому что в них нет имени символа
  - PAGINATION экспортируется из @project/core вместе с checkPageRequest: предел страницы — общее число ядра
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: Фундамент перестал знать продукт. Значения проекта приходят в пакеты при подключении: HttpTransportModule.register и MemoryPersistenceModule.register в AppModule берут их из PROJECT. Пять HTTP-причин, ArrayBodyPipe, ValidationPipe и AppErrorFilter переехали в transport-http (APP_PIPE/APP_FILTER). Предел и проверка страницы (checkPageRequest) теперь в ядре, там же тест пайплайна 3/3. Smoke 125/125 совпадает с эталоном построчно.

**Фундамент перестал знать продукт. Значения проекта приходят в пакеты при подключении: HttpTransportModule.register и MemoryPersistenceModule.register в AppModule берут их из PROJECT. Пять HTTP-причин, ArrayBodyPipe, ValidationPipe и AppErrorFilter переехали в transport-http (APP_PIPE/APP_FILTER). Предел и проверка страницы (checkPageRequest) теперь в ядре, там же тест пайплайна 3/3. Smoke 125/125 совпадает с эталоном построчно.**

## What Happened

Шаг 0. Эталон: git archive HEAD (коммит T02) в ~/.cache/coderail-t03/before, затем install --offline и run-many. Всё зелёное. Сняты строки SMOKE (126 строк, 125/125) и MACHINERY: приложение 9/9, пакет памяти 16/16.

C. Через git mv pagination-bounds.ts перенесён из пакета памяти в packages/core/src. Новый packages/core/src/page-request-check.ts: checkPageRequest<C>(page, domain, decodeToken): Result<C>. Порядок проверок, поля, причины и тексты взяты из прежнего memory-read.ts без изменений: pageSize, потом токен, потом skip; все три — validationFailed с PAGE_REQUEST_INVALID и domain из параметра. Экспорт добавлен в core/src/index.ts вместе с PAGINATION. page-token.ts остался в пакете памяти.

A, чтение страницы. MemoryPersistenceModule.register(options) возвращает DynamicModule: global: true, providers — MEMORY_PERSISTENCE_OPTIONS (Symbol), MEMORY_STORE и TRANSACTION, exports — MEMORY_STORE и TRANSACTION. Конструктор MemoryStore принимает @Inject(MEMORY_PERSISTENCE_OPTIONS) options, и errorDomain передаётся в каждую MemoryTable: ошибка INTERNAL «row is missing» берёт домен из опций. Новый метод MemoryStore.readPage(sorted, page, project) зовёт checkPageRequest(page, errorDomain, decodeOffsetToken) и делает прежний срез. memory-read.ts удалён: оставить его внутренним без экспорта — значило бы держать мёртвую форму. Четыре адаптера чтения (memory-book, memory-book-event, memory-loan, memory-loan-event .queries.ts) держат хранилище полем private readonly memoryStore и зовут this.memoryStore.readPage. Записи событий memory-book-event.record.ts и memory-loan-event.record.ts берут PROJECT.name из @project/identity.

B. В ядре в ERROR_REASONS остались только PAGE_REQUEST_INVALID и INTERNAL_ERROR, APP_ERROR_DOMAIN убран. Новый transport/http/src/http-reasons.ts — HTTP_REASONS с пятью прежними строками. app-error-filter.ts и validation-exception-factory.ts перешли на HTTP_REASONS.

A, D. Из problem-details.ts убран ERROR_TYPE_BASE. toProblemDetails и toTransportProblemDetails принимают errorTypeBase третьим параметром. AppErrorFilter получает HttpTransportOptions { errorDomain, errorTypeBase } в конструкторе и строит INTERNAL_ERROR с errorDomain. Тексты и таблица TRANSPORT_REJECTIONS не менялись. createValidationExceptionFactory(errorDomain) возвращает прежнюю функцию. ArrayBodyPipe переехал в transport/http/src/array-body-pipe.ts вместе с комментарием D080/WR-04. Новый http-transport.module.ts: HttpTransportModule.register(options) — global, providers — HTTP_TRANSPORT_OPTIONS; APP_PIPE ArrayBodyPipe; APP_PIPE ValidationPipe через фабрику с прежними настройками; APP_FILTER AppErrorFilter через фабрику. ArrayBodyPipe стоит раньше ValidationPipe. В transport-http/package.json @nestjs/core 11.2.7 добавлен в peerDependencies и devDependencies; pnpm install --offline дописал в lockfile 6 строк (вместе с @types/node ядра). index.ts транспорта экспортирует HttpTransportModule, HttpTransportOptions (type) и HTTP_TRANSPORT_OPTIONS. Экспорты AppErrorFilter и validationExceptionFactory убраны: потребителей в коде нет. В AppModule добавлены HttpTransportModule.register({ errorDomain: PROJECT.name, errorTypeBase: PROJECT.errorTypeBase }) и MemoryPersistenceModule.register({ errorDomain: PROJECT.name }). book.module.ts и loan.module.ts больше не импортируют MemoryPersistenceModule, provideHttpReplier() остался в модулях. app.ts теперь только createApp() = NestFactory.create(AppModule). В smoke.ts изменены только импорт и сборка второго экземпляра (moduleRef.createNestApplication()), случаи и проверки не тронуты.

E. Новый packages/core/test/check-pipeline.ts переносит три случая с прежними именами. Вместо MemoryTransaction в нём своя ListTransaction implements Transaction: массив строк, снимок до блока, возврат при err и при исключении. Вывод — PIPELINE n имя OK и PIPELINE PASSED 3/3, форма check()/failLabel() как в машинерии. В машинерии памяти TOTAL_CASES стал 13, импорт Pipeline и pipelineCases убраны, у new MemoryStore опции MACHINERY_OPTIONS = { errorDomain: "machinery" }. Машинерия приложения передаёт { errorDomain: PROJECT.name }. В core/package.json добавлены check:pipeline, test и devDependency @types/node 22.20.5, в tsconfig — include ["src", "test"]. В CACHE в check-workspace.ts для @project/core добавлено test: false, в RUNNERS в readme-blocks.ts — core/check-pipeline. В bookhub/README.md и apps/library/README.md строка про машинерию разделена: пакет памяти 13/13, ядро 3/3 под маркером generated:passed:core/check-pipeline. readme:generate записал 67 блоков в 2 файлах.

Документы. В docs/architecture.md §1 обновлены блок раскладки пакетов, абзац «Числа, одинаковые для всего приложения» (предел и проверка страницы в ядре) и абзац о подключении хранилища: одно подключение, в AppModule через register; так же подключается край HTTP. В §6 упоминания readOffsetPage и memory-read.ts заменены на readPage и checkPageRequest. В docs/wire-contract.md исправлены пути и владельцы: pagination-bounds и page-request-check в ядре, readPage в memory-store; семь причин — две в ядре и пять в http-reasons.ts; домен — PROJECT.name при подключении; ArrayBodyPipe лежит в array-body-pipe.ts (§5, §9, §12, таблицы); список файлов пакетов теперь 26 файлов. В apps/library/README.md обновлены путь предела страницы, место throw тела-массива и описания app.ts, app.module.ts, book.module.ts и loan.module.ts.

Сверка. На рабочем дереве run-many build lint test зелёный: 13 задач, включая новую @project/core:test. Дерево будущего коммита собрано так: временный GIT_INDEX_FILE, read-tree HEAD, add -A по всем keyFiles, включая удалённый memory-read.ts и старый путь pagination-bounds.ts, затем write-tree и git archive bookhub docs .claude. На нём install --frozen-lockfile --offline и run-many зелёные. 126 строк SMOKE совпали с эталоном построчно (diff пуст), то есть APP_PIPE и APP_FILTER не изменили ни одного ответа (404, 413, 415, тело-массив). Множество имён случаев MACHINERY (память + приложение) плюс PIPELINE равно прежнему множеству MACHINERY (diff пуст). Итоги: PIPELINE PASSED 3/3, MACHINERY PASSED 13/13 и 9/9. Временные каталоги удалены.

## Verification

Verify-команда плана выполнена по частям, каждая отдельным вызовом gsd_exec, все с кодом 0. Отдельно сняты check:docs:paths (DOC PATHS PASSED 525 paths in 7 docs), check:readme (README BLOCKS PASSED 67 blocks in 2 files) и nx run @project/core:test (PIPELINE PASSED 3/3). Составными скриптами gsd_exec выполнены ещё две сверки; в таблицу доказательств они не внесены, потому что составные. f6a2130c — рабочее дерево. cb3a8c67 — дерево будущего коммита (временный индекс HEAD + keyFiles, git archive, install --frozen-lockfile --offline, run-many). В обоих: строки SMOKE совпадают с эталоном HEAD построчно (126 строк), множество имён MACHINERY плюс PIPELINE совпадает с прежним, PIPELINE 3/3, MACHINERY 13/13 и 9/9.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub install --frozen-lockfile --offline` | 0 | pass | 25ms |
| 2 | `pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache` | 0 | pass | 4476ms |
| 3 | `! rg -q -i 'bookhub' bookhub/packages/core bookhub/packages/transport bookhub/packages/persistence` | 0 | pass | 4ms |
| 4 | `! rg -q 'MALFORMED_REQUEST' bookhub/packages/core` | 0 | pass | 4ms |
| 5 | `! rg -q 'ROUTE_NOT_FOUND' bookhub/packages/core` | 0 | pass | 4ms |
| 6 | `! rg -q 'REQUEST_VALIDATION_FAILED' bookhub/packages/core` | 0 | pass | 4ms |
| 7 | `! rg -q 'Pipeline' bookhub/packages/persistence/memory/test` | 0 | pass | 3ms |
| 8 | `test -f bookhub/packages/core/test/check-pipeline.ts` | 0 | pass | 2ms |
| 9 | `test -f bookhub/packages/core/src/pagination-bounds.ts` | 0 | pass | 1ms |
| 10 | `! test -e bookhub/packages/persistence/memory/src/pagination-bounds.ts` | 0 | pass | 1ms |
| 11 | `! rg -q 'ArrayBodyPipe' bookhub/apps/library/src` | 0 | pass | 4ms |
| 12 | `! rg -q 'configureApp' bookhub/apps/library` | 0 | pass | 6ms |
| 13 | `grep -q 'MemoryPersistenceModule.register' bookhub/apps/library/src/app.module.ts` | 0 | pass | 2ms |
| 14 | `grep -q 'HttpTransportModule.register' bookhub/apps/library/src/app.module.ts` | 0 | pass | 2ms |
| 15 | `pnpm -C bookhub --filter @project/library check:docs:paths` | 0 | pass | 91ms |
| 16 | `pnpm -C bookhub --filter @project/library check:readme` | 0 | pass | 1796ms |
| 17 | `pnpm -C bookhub exec nx run @project/core:test` | 0 | pass | 560ms |

## Deviations

Вне списка Files плана изменены пять файлов, все по прямым условиям плана. (1) .claude/skills/symmetry/examples.md: в нём стояли мёртвый путь bookhub/packages/persistence/memory/src/pagination-bounds.ts и имя readOffsetPage. Без правки check:docs:paths упал бы, а он входит в Done when. (2–5) Четыре примера-нарушения: boundary-cases core-transport-http и persistence-memory-transport-http, import-cases project-package (api/book.controller.ts и domain/book.entity.ts). План велит поменять импорт примера на HttpTransportModule, если экспорт AppErrorFilter убран. Он назвал только core-transport-http, но AppErrorFilter импортировали все четыре, и все переведены одной формой. Их expected.txt не изменились: имени символа в них нет, строки Nx и check-imports совпали с живым прогоном. Пример import-cases/project-entry (глубокий путь @project/transport-http/src/app-error.filter) не тронут: он намеренно указывает несуществующий путь мимо точки входа. Кроме того, в docs/architecture.md §6 заменены два упоминания readOffsetPage и memory-read.ts вне §1: check:docs:paths упал на memory-read.ts.

## Known Issues

Нет. Пункт цели слайса «Правило раскладки настроек записано в docs/architecture.md §7» в эту задачу не входил: план T03 правит только §1, §6-упоминания и wire-contract. Описания пакетов в package.json (они идут в таблицу частей README) не расширены упоминанием пайпов и register: они неполные, но не ложные. Переработка текста отложена до S06, как велит план.

## Files Created/Modified

- `bookhub/packages/core/src/error-reasons.ts`
- `bookhub/packages/core/src/pagination-bounds.ts`
- `bookhub/packages/core/src/page-request-check.ts`
- `bookhub/packages/core/src/index.ts`
- `bookhub/packages/core/test/check-pipeline.ts`
- `bookhub/packages/core/package.json`
- `bookhub/packages/core/tsconfig.json`
- `bookhub/packages/persistence/memory/src/pagination-bounds.ts`
- `bookhub/packages/persistence/memory/src/memory-read.ts`
- `bookhub/packages/persistence/memory/src/memory-store.ts`
- `bookhub/packages/persistence/memory/src/memory-persistence.module.ts`
- `bookhub/packages/persistence/memory/src/index.ts`
- `bookhub/packages/persistence/memory/test/check-machinery.ts`
- `bookhub/packages/transport/http/src/http-reasons.ts`
- `bookhub/packages/transport/http/src/array-body-pipe.ts`
- `bookhub/packages/transport/http/src/http-transport.module.ts`
- `bookhub/packages/transport/http/src/problem-details.ts`
- `bookhub/packages/transport/http/src/app-error-filter.ts`
- `bookhub/packages/transport/http/src/validation-exception-factory.ts`
- `bookhub/packages/transport/http/src/index.ts`
- `bookhub/packages/transport/http/package.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/app.module.ts`
- `bookhub/apps/library/src/modules/book/book.module.ts`
- `bookhub/apps/library/src/modules/loan/loan.module.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/records/memory-book-event.record.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/records/memory-loan-event.record.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book.queries.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan.queries.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts`
- `bookhub/apps/library/test/smoke.ts`
- `bookhub/apps/library/test/check-machinery.ts`
- `bookhub/apps/library/test/check-workspace.ts`
- `bookhub/apps/library/test/readme-blocks.ts`
- `bookhub/apps/library/test/boundary-cases/core-transport-http/packages/core/src/boundary-case.ts`
- `bookhub/apps/library/test/boundary-cases/persistence-memory-transport-http/packages/persistence/memory/src/boundary-case.ts`
- `bookhub/apps/library/test/import-cases/project-package/modules/book/api/book.controller.ts`
- `bookhub/apps/library/test/import-cases/project-package/modules/book/domain/book.entity.ts`
- `bookhub/README.md`
- `bookhub/apps/library/README.md`
- `docs/architecture.md`
- `docs/wire-contract.md`
- `.claude/skills/symmetry/examples.md`
<!-- gsd:state-version=615:1 -->
