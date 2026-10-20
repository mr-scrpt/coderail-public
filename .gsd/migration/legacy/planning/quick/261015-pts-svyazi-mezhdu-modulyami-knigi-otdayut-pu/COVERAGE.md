# Quick 261015-pts — Coverage заявление

No external API integration: in-process wiring only: the book module exposes its own public API (api/book.api.ts) and app.module.ts hands it to the loan port; no remote service, SDK or new package.

Квик не подключает ни одного внешнего API: слово «API» в плане — публичный API модуля книг внутри одного процесса (`nest-library/src/modules/book/api/book.api.ts`), который сборка `app.module.ts` отдаёт порту модуля выдач. Сетевых вызовов наружу нет, новых пакетов нет.
