# T01: 06-privesti-etalon-k-kontraktu-provoda 01

**Slice:** S06 — **Milestone:** M001
Status: complete

## Description

Первый шаг фазы по порядку, который решил человек (D-18): документы контракта переписываются под решения обсуждения до кода (D-17), затем в `nest-library` добавляются две зависимости, файлы общего слоя переезжают по слоям `shared/kernel` и `shared/infrastructure` (D-16), и появляется та часть общей машинерии, которой не нужен новый `Result`: модель ошибки, наборы причин, тело RFC 9457, фабрика отказа края, токен страницы, предел страницы, хранилище в памяти.

Purpose: следующий план переворачивает ядро и строит сквозной срез `POST /books`; ему нужны готовые и проверенные кирпичи общего слоя, иначе один запуск исполнителя не вместит переворот. Документы идут первыми, потому что критерий 9 требует, чтобы `README.md`, `docs/architecture.md` и `docs/wire-contract.md` не расходились, а код фазы пишется уже под исправленный контракт.
Output: два исправленных документа, две закреплённые зависимости, четыре перенесённых файла с историей, одиннадцать новых общих файлов, проверенных запуском на собранном коде; приложение ведёт себя как прежде — прогон 14/14.

Почему план не начинается со сквозного среза: порядок «документы → общий слой → срез» заблокирован человеком (D-17, D-18), а переворот ядра нельзя разрезать — `Err.error` связан с `AppError` типом, и замена модели ломает сразу оба сценария записи, оба контроллера и фильтр (06-RESEARCH.md, «Раскладка по планам»). Сквозной срез `type="tracer"` — первое задание плана 06-02. Здесь каждый новый общий файл проверяется не только сборкой, но и запуском его функций на собранном коде.

## Must-Haves

- [ ] "docs/wire-contract.md несёт решения фазы: §3 тело ошибки с type = urn:nest-library:error/<причина> и instance = путь запроса, §5 закрытый список четырёх проверок края, §6 домен = имя модуля, §7 обязательное поле skip, §8 страница { items, nextPageToken, totalSize }, §9–§12 новые пути shared/kernel и shared/infrastructure; раздел 13 не тронут (D-17, D-02, D-03, D-10…D-16)"
- [ ] "docs/architecture.md несёт решения фазы: подраздел об общем слое shared/ и правиле импортов, MemoryStore как технология в §3, читающий порт с Result<Page<…>> в §4, виды entity/command/criteria как схема и тип, роли validate/step/map, граница края и хранилище из общей машинерии в §6, «Закрыто фазой 6» в §8 (D-17, D-05…D-08, D-14…D-16)"
- [ ] "class-validator 0.15.1 и class-transformer 0.5.1 — зависимости выполнения, закреплённые точно и в package.json, и в package-lock.json (D-10)"
- [ ] "Файлы общей машинерии лежат в shared/kernel/ и shared/infrastructure/http/, перенесены git mv отдельным коммитом с сохранённой историей, в src/shared/ без подпапки не осталось ни одного файла (D-16)"
- [ ] "Девять кодов ошибки и две таблицы «код → статус» и «код → заголовок», закрытые Record<AppErrorCode, …>: выпадение одного кода не компилируется — TS2741 (D-03, WR-02)"
- [ ] "toProblemDetails отдаёт пять полей RFC 9457; errors[] только при нарушениях по полям; у INTERNAL — about:blank и общий detail без текста ошибки и без errors[] (D-03)"
- [ ] "validationExceptionFactory возвращает, а не бросает, AppErrorException с кодом VALIDATION_FAILED, причиной REQUEST_VALIDATION_FAILED, доменом nest-library и одним нарушением по первому ограничению первого поля (D-04, D-10)"
- [ ] "Токен страницы — { v: 1, offset } в base64url: пустая строка даёт 0, мусор и неверная форма дают undefined без исключения (D-13)"
- [ ] "MemoryStore держит таблицы по имени, и это единственный будущий хозяин new Map в проекте (D-15)"
- [ ] "Поведение приложения не изменилось: строгий tsc чистый, прогон SMOKE PASSED 14/14"

## Files

- `docs/wire-contract.md`
- `docs/architecture.md`
- `nest-library/package.json`
- `nest-library/package-lock.json`
- `nest-library/src/shared/kernel/app-result.ts`
- `nest-library/src/shared/kernel/pipeline.ts`
- `nest-library/src/shared/kernel/page.ts`
- `nest-library/src/shared/kernel/app-error.ts`
- `nest-library/src/shared/kernel/error-reasons.ts`
- `nest-library/src/shared/kernel/field-reasons.ts`
- `nest-library/src/shared/kernel/sort-direction.ts`
- `nest-library/src/shared/infrastructure/http/app-error-filter.ts`
- `nest-library/src/shared/infrastructure/http/app-error-exception.ts`
- `nest-library/src/shared/infrastructure/http/problem-details.ts`
- `nest-library/src/shared/infrastructure/http/validation-exception-factory.ts`
- `nest-library/src/shared/infrastructure/pagination/page-token.ts`
- `nest-library/src/shared/infrastructure/pagination/pagination-bounds.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-persistence.module.ts`
- `nest-library/src/app.ts`
- `nest-library/src/modules/book/application/book.port-query.ts`
- `nest-library/src/modules/book/application/create-book.mutation.ts`
- `nest-library/src/modules/book/application/get-book.query.ts`
- `nest-library/src/modules/book/application/list-books.query.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts`
- `nest-library/src/modules/loan/application/create-loan.mutation.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`
