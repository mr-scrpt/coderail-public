# T02: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu 02

**Slice:** S05 — **Milestone:** M001
Status: complete

## Description

Сторона чтения целиком: `GET /books/:id` и `GET /books` с фильтром, поиском, сортировкой по закрытому набору ключей и страницей со смещением. Это второй сквозной срез: на выдаче одной книги ни критерий, ни проекция, ни закрытый набор ключей не раскрываются, поэтому список обязателен.

Purpose: читающая сторона — единственное место фазы, где в приложение приходит недоверенный разбираемый ввод. Здесь же проверяется, что приложение не знает про поля хранилища, а адаптер не выдумывает ключи сортировки.
Output: двенадцать новых файлов видов читающей стороны, контейнер страницы, третий род ошибки с ответом 400, прогон на одиннадцати случаях.

## Must-Haves

- [ ] "GET /books/:id отдаёт 200 с книгой и 404 с видом ошибки not-found, пройдя читающий порт, критерий и проекцию, а не пишущий порт (D-04)"
- [ ] "GET /books отдаёт 200 и страницу со списком и общим числом, принимая фильтр по автору, поиск по подстроке, сортировку по ключу из закрытого набора и смещение со размером страницы (D-04)"
- [ ] "Запрос с ключом сортировки вне закрытого набора, с размером страницы больше максимума или с текстом длиннее максимума получает 400 и до хранилища не доходит (D-04, D-07)"
- [ ] "Ключи сортировки объявлены закрытым набором в application и типизированы от своей проекции; имена полей хранилища, в которые они отображаются, названы только внутри адаптера (D-04)"
- [ ] "Читающий порт имеет по методу на сценарий, каждый метод принимает свой критерий и возвращает проекцию, списковый — в контейнере страницы (D-04)"
- [ ] "Пишущий порт не получил ни одного спискового или поискового метода (D-04)"

## Files

- `nest-library/src/shared/page.ts`
- `nest-library/src/shared/app-result.ts`
- `nest-library/src/shared/app-error.filter.ts`
- `nest-library/src/modules/book/book.module.ts`
- `nest-library/src/modules/book/application/book.view.ts`
- `nest-library/src/modules/book/application/book.port-query.ts`
- `nest-library/src/modules/book/application/get-book.criteria.ts`
- `nest-library/src/modules/book/application/get-book.query.ts`
- `nest-library/src/modules/book/application/list-books.criteria.ts`
- `nest-library/src/modules/book/application/list-books.query.ts`
- `nest-library/src/modules/book/application/book-sort-key.constant-sort-keys.ts`
- `nest-library/src/modules/book/application/list-books.constant-tuning.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-query.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book-sort.constant-sort-columns.ts`
- `nest-library/src/modules/book/infrastructure/http/get-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/list-books.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/test/smoke.ts`
