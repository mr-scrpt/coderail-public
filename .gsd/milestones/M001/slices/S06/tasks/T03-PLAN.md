# T03: 06-privesti-etalon-k-kontraktu-provoda 03

**Slice:** S06 — **Milestone:** M001
Status: complete

## Description

Модуль `loan` по форме, проверенной на книгах, и закрытие фазы: `POST /loans` в новом пути ошибки с `FAILED_PRECONDITION` для выданной книги, прогон на тридцати четырёх случаях, сквозные механические проверки всего дерева, `README.md` по готовому коду и статусы обоих документов контракта.

Purpose: второй член у каждого вида — то, ради чего эталон строится: спеки видов пишутся по двум файлам, а не по одному. `README.md` пишется последним (D-17, D-18), потому что описывает код, который уже есть.
Output: модуль `loan` в новой форме, двадцать пять видов с 44 членами, 68 файлов без комментариев, `README.md`, статусы документов «соответствует с фазы 6», прогон 34/34.

## Must-Haves

- [ ] "POST /loans отвечает 201; повторная выдача той же книги — 400 с заголовком Precondition failed и type urn:nest-library:error/BOOK_ALREADY_LOANED без errors; выдача отсутствующей книги — 404 BOOK_NOT_FOUND без errors (D-01, критерий 3)"
- [ ] "POST /loans на пустое тело, на неверные типы и на неверный UUID книги отвечает 400 (FIELD_REQUIRED, WRONG_TYPE от края, INVALID_UUID от схемы), и после отказа та же книга выдаётся с 201 — отказ ничего не создал (CR-01, критерий 4)"
- [ ] "Модуль loan повторяет форму book: схема сущности и команды, набор причин с доменом loan, цепочка validate → step → step → step → map, класс запроса, контроллер в одну строку, адаптер на MemoryStore, модуль — импорт технологии и привязки (D-05…D-08, D-15)"
- [ ] "Каждый отказ сценария несёт домен своего модуля из *.constant-error-codes.ts, а поле domain модели AppError обязательно (D-02)"
- [ ] "В nest-library/src 67 файлов, из них 44 файла двадцати пяти видов; constant-error-codes имеет два члена, constant-token — один; вне каталога только модули, точки входа и восемнадцать общих файлов без составной части имени (критерий 9)"
- [ ] "Направление импортов D-16 держится по всему src и test; process.env читается только в bootstrap/config; комментариев нет ни в одном из 68 файлов (D-16, фаза 5)"
- [ ] "README.md, docs/architecture.md и docs/wire-contract.md не расходятся между собой и с кодом: статусы говорят «соответствует с фазы 6», README перечисляет все 68 файлов, 25 видов и 34 случая прогона, §12 контракта называет все 18 общих файлов, раздел 13 не тронут (D-17, критерий 9)"
- [ ] "Строгий tsc чистый, прогон SMOKE PASSED 34/34, парковки больше нет, перенесённые файлы сохранили историю (критерий 10)"

## Files

- `nest-library/.parked/create-loan.mutation.ts`
- `nest-library/.parked/loan.controller.ts`
- `nest-library/.parked/loan.module.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/modules/loan/loan.module.ts`
- `nest-library/src/modules/loan/domain/loan.entity.ts`
- `nest-library/src/modules/loan/application/loan.constant-error-codes.ts`
- `nest-library/src/modules/loan/application/create-loan.command.ts`
- `nest-library/src/modules/loan/application/create-loan.mutation.ts`
- `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts`
- `nest-library/test/smoke.ts`
- `nest-library/README.md`
- `docs/architecture.md`
- `docs/wire-contract.md`
