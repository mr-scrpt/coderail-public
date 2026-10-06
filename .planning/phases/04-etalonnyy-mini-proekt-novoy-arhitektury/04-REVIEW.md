---
phase: 04-etalonnyy-mini-proekt-novoy-arhitektury
reviewed: 2026-10-06T00:00:00Z
depth: standard
files_reviewed: 30
files_reviewed_list:
  - nest-library/.gitignore
  - nest-library/package.json
  - nest-library/package-lock.json
  - nest-library/README.md
  - nest-library/src/app.module.ts
  - nest-library/src/app.ts
  - nest-library/src/book/book.controller.ts
  - nest-library/src/book/book.entity.ts
  - nest-library/src/book/book.module.ts
  - nest-library/src/book/book.repository.ts
  - nest-library/src/book/create-book.mapper.ts
  - nest-library/src/book/create-book.service.ts
  - nest-library/src/book/find-book-by-id.repo-result.ts
  - nest-library/src/book/get-book.mapper.ts
  - nest-library/src/book/get-book.service.ts
  - nest-library/src/book/insert-book.repo-result.ts
  - nest-library/src/loan/create-loan.mapper.ts
  - nest-library/src/loan/create-loan.service.ts
  - nest-library/src/loan/find-active-loan-by-book-id.repo-result.ts
  - nest-library/src/loan/insert-loan.repo-result.ts
  - nest-library/src/loan/loan.controller.ts
  - nest-library/src/loan/loan.entity.ts
  - nest-library/src/loan/loan.module.ts
  - nest-library/src/loan/loan.repository.ts
  - nest-library/src/main.ts
  - nest-library/src/shared/app-error.filter.ts
  - nest-library/src/shared/app-result.ts
  - nest-library/src/shared/pipeline.ts
  - nest-library/test/smoke.ts
  - nest-library/tsconfig.json
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
status: issues_found
---

# Phase 4: Code Review Report

**Reviewed:** 2026-10-06T00:00:00Z
**Depth:** standard
**Files Reviewed:** 30
**Status:** issues_found

## Summary

Прочитаны все 30 файлов `nest-library/` целиком, плюс контекст фазы (`04-CONTEXT.md` D-10…D-20) и `nest-library/README.md`, чтобы судить код по его собственному контракту, а не по общим правилам. Это намеренно минимальный эталонный проект, и следующее — **не находки**, потому что прямо зафиксировано как решение человека: отсутствие комментариев во всех файлах (D-10), отсутствие валидации запросов, `AppResult`/`Pipeline` вместо `try/catch` (D-03, D-14), хранение в `Map` без бизнес-правил и без удаления (D-13, «возврата книги нет» — D-08), единственный `throw` внутри `unwrap()` (D-17), плоская структура модулей (D-09), захардкоженный порт 3000 и точные версии пакетов (на усмотрение агента).

Код последовательно реализует договорённости D-11…D-17: виды `entity`, `repo-result`, `repository`, `service`, `mapper`, `controller` везде выглядят одинаково по форме (шапка, импорты, главный метод), цепочка `Pipeline` в обоих сервисах с несколькими шагами собрана ровно в заданном виде, HTTP-коды (404/409/201/200) расставлены правильно, `test/smoke.ts` реально проверяет все 6 заявленных случаев без признаков самообмана (каждая проверка требует и статус, и конкретные поля тела ответа). Отдельно проверил «ловушку» со скрытой гонкой между `resolveBook` и `insertLoan` в `CreateLoanService` при параллельных запросах — поскольку весь путь от контроллера до `Map.set/get` состоит только из уже готовых промисов без настоящего асинхронного I/O, Node исполняет всю цепочку одного запроса микрозадачами без прерывания до следующего события, так что гонки здесь на практике нет; отдельной находкой это не оформляю.

Реальных находок немного и все они не блокеры: `nest-library/README.md` — документ, который по D-19 станет основой спек следующей фазы — в двух строках таблицы видов перечисляет импорты неточно (это важно именно потому, что спеки будущей фазы опишут «Members» как закрытый список, D-04); и две мелкие придирки к устойчивости бутстрап-кода.

## Warnings

### WR-01: Таблица видов в README.md не упоминает реальные импорты вида `repository`

**File:** `nest-library/README.md:31`
**Issue:** Строка таблицы для `repository` в столбце «Что импортирует» содержит `—`, то есть читается как «ничего не импортирует». Но оба файла вида `repository` реально делают три импорта: `import { Injectable } from "@nestjs/common"`, `import type { Book }`/`{ Loan }` из своего `*.entity.ts` и `import type` соответствующих типов из `*.repo-result.ts` (см. `nest-library/src/book/book.repository.ts:1-4`, `nest-library/src/loan/loan.repository.ts:1-4`). Для сравнения, строка `repo-result` в той же таблице честно пишет «`import type` сущности из её `entity`-файла, и ничего больше» — а строка `repository` того же типа импорта (сущность + repo-result) не фиксирует вовсе. Если по этой таблице в следующей фазе будет написана спека с закрытым списком «Members» (D-04), любой из этих трёх реальных импортов получит ложное срабатывание как нарушение.
**Fix:** Привести ячейку к формату остальных строк, например: «`Injectable` из `@nestjs/common`; `import type` сущности из её `entity`-файла и типов результата из своих `*.repo-result.ts`-файлов».

### WR-02: Таблица видов в README.md не упоминает импорт Dto-типа у вида `controller`

**File:** `nest-library/README.md:34`
**Issue:** Строка таблицы для `controller` перечисляет импорты как «`unwrap` из `shared/app-result`, сервис(ы), маппер запроса». В реальных файлах приватному мапперу ответа нужен ещё и тип DTO, импортированный из файла сервиса: `nest-library/src/book/book.controller.ts:3` (`import type { CreatedBookDto } from "./create-book.service"`) и `:7` (`import type { BookDto } from "./get-book.service"`), аналогично `nest-library/src/loan/loan.controller.ts:3` (`import type { CreatedLoanDto } from "./create-loan.service"`). Этот импорт типа не покрыт ни словом «сервис(ы)» (которое естественно читается как импорт класса сервиса), ни словом «маппер запроса». Тот же риск, что в WR-01: при переносе таблицы в закрытый список Members спеки будущей фазы этот обязательный импорт попадёт под запрет.
**Fix:** Добавить в ячейку: «…, `import type` DTO-результата из файла сервиса (нужен приватному мапперу ответа)».

## Info

### IN-01: `main.ts` не обрабатывает отказ промиса при старте

**File:** `nest-library/src/main.ts:8`
**Issue:** `bootstrap();` вызывается без `await` и без `.catch(...)`. Если `createApp()` или `app.listen(3000)` отклонит промис (например, порт уже занят), получится необработанный rejection вместо внятного сообщения об ошибке. Это стандартный шаблон из CLI Nest.js, и файл вне видов (на усмотрение агента), поэтому не поднимаю до Warning — но стоит поправить заодно с остальным, раз документ всё равно идёт на согласование.
**Fix:**
```ts
bootstrap().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

### IN-02: `express` используется напрямую, но не объявлен прямой зависимостью

**File:** `nest-library/src/shared/app-error.filter.ts:2`
**Issue:** `import type { Response } from "express"` компилируется успешно только потому, что `@types/express` — прямая dev-зависимость, а пакет `express` фактически присутствует как транзитивная зависимость `@nestjs/platform-express` (подтверждено: `node_modules/express` есть, `package-lock.json:117` показывает `"express": "5.2.1"` как зависимость `@nestjs/platform-express`). Сейчас это работает стабильно (тип приходит из `@types/express` независимо от того, стоит ли сам `express` напрямую), и в `package.json` `express` не указан вовсе, хотя на него есть прямая ссылка в исходном коде — это расходится с явным намерением проекта фиксировать версии зависимостей точно (D-06).
**Fix:** Добавить `express` в `dependencies` `nest-library/package.json` с точной версией, которая реально разрешилась в `package-lock.json` (`5.2.1`), чтобы прямая ссылка в коде была явной зависимостью, а не случайностью транзитивного дерева.

---

_Reviewed: 2026-10-06T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
