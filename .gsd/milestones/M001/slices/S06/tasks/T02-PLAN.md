# T02: 06-privesti-etalon-k-kontraktu-provoda 02

**Slice:** S06 — **Milestone:** M001
Status: complete

## Description

Переворот ядра и модуль `book` целиком в новой форме: ошибка приложения по `google.rpc.Code`, тело RFC 9457, единственный `throw` в реплаере, проверка формы на краю, проверка смысла шагом `validate` по схеме сущности, пайплайн трёх состояний, запрос списка на токене со `skip` и страница `{ items, nextPageToken, totalSize }`, хранилище из общей машинерии.

Purpose: первое задание — сквозной срез `type="tracer"`: `POST /books` проходит весь новый путь запроса и ошибки — пайп края, контроллер в одну строку, реплаер, сценарий с `validate`, адаптер на `MemoryStore`, фильтр, тело `application/problem+json` — и ловит ошибки нового пути на одном маршруте, прежде чем он размножится. Второе задание расширяет проверенную форму на `GET /books/:id` и `GET /books`. Модуль `loan` на время плана запаркован и возвращается в плане 06-03 по уже проверенной форме.
Output: семь новых или переписанных общих файлов, модуль `book` в новой форме (двадцать с лишним файлов), прогон на двадцати семи случаях.

## Must-Haves

- [ ] "Слово throw в nest-library/src стоит ровно в одном файле — shared/infrastructure/http/http-replier.ts; unwrap нет нигде; тело каждого маршрута книги — одна строка через реплаер (D-04, критерий 1)"
- [ ] "POST /books на пустое тело, на неверные типы и на лишнее поле отвечает 400 с причинами FIELD_REQUIRED, WRONG_TYPE, VALUE_NOT_ALLOWED, а на слишком длинное название — 400 LENGTH_OUT_OF_RANGE от схемы; после всех отказов в списке ровно три книги — отказ ничего не создал (CR-01, критерий 4)"
- [ ] "Ответ любой ошибки — application/problem+json с полями type, status, title, detail, instance; errors[] есть только у отказов по полям и всегда массив из одной записи; у «не найдено», нечитаемого тела и неизвестного маршрута ключа errors нет (D-03, критерий 3)"
- [ ] "Pipeline.start открывает состояние только с validate, после validate доступны step и map, после map — только run: цепочка без validate, с двумя validate и со step после map не компилируется с TS2339 (D-05, критерий 6)"
- [ ] "У каждого сценария книги validate ровно один и первый и проверяет только вход по схеме; проверка состояния «книга есть» — это step; map собирает выход синхронно и отказать не может (D-06, D-07)"
- [ ] "Сущность книги — zod-схема с типом из неё; команда создания — схема из полей сущности; критерии чтения — схемы с правилами чтения; маппер запроса только перекладывает поля и ничего не проверяет (D-08, критерий 5)"
- [ ] "GET /books требует pageSize, pageToken, skip, sortKey, sortDir и принимает необязательные author и search; пустой токен — первая страница, skip складывается со смещением из токена, ответ { items, nextPageToken, totalSize }, на последней странице nextPageToken — пустая строка (D-11, D-12, D-13, критерий 7)"
- [ ] "Размер страницы вне 1…50 отвергает общая машинерия чтения причиной PAGE_SIZE_OUT_OF_BOUNDS, неразборная закладка — PAGE_TOKEN_INVALID; на краю у pageSize только «целое и не меньше нуля» (D-13, D-14, критерий 8)"
- [ ] "GET /books/unknown отвечает 400 INVALID_UUID от схемы, а правильный, но отсутствующий UUID — 404 BOOK_NOT_FOUND без errors (D-10)"
- [ ] "Модуль книги — импорт MemoryPersistenceModule, реплаер, привязки портов к адаптерам, сценарии и контроллер; адаптеры берут таблицу books из MemoryStore; new Map в модуле нет (D-15, бэклог 999.2)"
- [ ] "Строгий tsc чистый, прогон SMOKE PASSED 27/27 в решённом порядке"

## Files

- `nest-library/.parked/get-book.query.ts`
- `nest-library/.parked/create-loan.mutation.ts`
- `nest-library/.parked/loan.controller.ts`
- `nest-library/.parked/loan.module.ts`
- `nest-library/src/shared/kernel/app-result.ts`
- `nest-library/src/shared/kernel/pipeline.ts`
- `nest-library/src/shared/kernel/schema-check.ts`
- `nest-library/src/shared/kernel/page.ts`
- `nest-library/src/shared/infrastructure/http/http-replier.ts`
- `nest-library/src/shared/infrastructure/http/app-error-filter.ts`
- `nest-library/src/shared/infrastructure/persistence/memory/memory-read.ts`
- `nest-library/src/app.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/modules/book/book.module.ts`
- `nest-library/src/modules/book/domain/book.entity.ts`
- `nest-library/src/modules/book/application/book.constant-error-codes.ts`
- `nest-library/src/modules/book/application/create-book.command.ts`
- `nest-library/src/modules/book/application/create-book.mutation.ts`
- `nest-library/src/modules/book/application/get-book.criteria.ts`
- `nest-library/src/modules/book/application/get-book.query.ts`
- `nest-library/src/modules/book/application/list-books.criteria.ts`
- `nest-library/src/modules/book/application/list-books.query.ts`
- `nest-library/src/modules/book/application/list-books.constant-tuning.ts`
- `nest-library/src/modules/book/application/book.port-query.ts`
- `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts`
- `nest-library/test/smoke.ts`
