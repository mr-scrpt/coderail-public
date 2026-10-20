# T03: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu 03

**Slice:** S05 — **Milestone:** M001
Status: complete

## Description

Модуль `loan` по уже проверенной форме и закрытие фазы: `POST /loans` со случаями 404 и 409, четырнадцать видов получают по второму члену, `README.md` переписывается под новую форму, и всё дерево проверяется механически целиком.

Purpose: второй член у вида — это то, ради чего фаза вообще делается. Следующая фаза пишет по одной спеке на вид и корпус файлов с посеянными нарушениями; спеку нельзя написать по одному примеру, не отличив правило вида от случайности одного файла.
Output: пятнадцать файлов модуля `loan`, прогон на четырнадцати случаях, переписанный `README.md`, сквозная проверка каталога, формы, направления импортов, закрытости формы записи и истории переносов.

## Must-Haves

- [ ] "POST /loans возвращает 201, 404 при отсутствующей книге и 409 при уже выданной, пройдя оба пишущих порта и ни один читающий (D-04)"
- [ ] "Правило «нельзя выдать выданную книгу» решается в сценарии на сущности, полученной через намеренно поименованный искатель пишущего порта, а не на проекции и не методом читающего порта (D-04)"
- [ ] "Файлы одного вида совпадают по форме между модулями book и loan: четырнадцать видов имеют по два члена (D-06)"
- [ ] "Все двадцать четыре вида каталога присутствуют в проекте, и каждый файл слоёв принадлежит ровно одному из них (D-06)"
- [ ] "nest-library/README.md описывает новую форму, перечисляет все файлы проекта и все виды и ссылается на docs/architecture.md"
- [ ] "Папки парковки в проекте не осталось, а история перенесённых файлов идёт за файлом"

## Files

- `nest-library/src/app.module.ts`
- `nest-library/src/modules/loan/loan.module.ts`
- `nest-library/src/modules/loan/domain/loan.entity.ts`
- `nest-library/src/modules/loan/application/create-loan.command.ts`
- `nest-library/src/modules/loan/application/created-loan.outcome.ts`
- `nest-library/src/modules/loan/application/create-loan.mutation.ts`
- `nest-library/src/modules/loan/application/loan.port-mutation.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.record.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan-table.constant-token.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.mapper-persistence.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/memory-loan.repository-mutation.ts`
- `nest-library/src/modules/loan/infrastructure/http/create-loan.dto-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.dto-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.mapper-request.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.mapper-response.ts`
- `nest-library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `nest-library/test/smoke.ts`
- `nest-library/README.md`
