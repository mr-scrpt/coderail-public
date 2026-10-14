---
phase: 261014-cdk
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [QUICK-261014-cdk, CR-01, WR-01, IN-03]
files_modified:
  - nest-library/src/shared/kernel/error-reasons.ts
  - nest-library/src/shared/infrastructure/http/problem-details.ts
  - nest-library/src/shared/infrastructure/http/app-error-filter.ts
  - nest-library/test/smoke.ts
  - docs/wire-contract.md
  - nest-library/README.md
  - docs/architecture.md
  - .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs
  - .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-docs.cjs

estimate:
  tokens: 45000
  raw_tokens: 45000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - "`npm --prefix nest-library run build` завершается с кодом 0; `npm --prefix nest-library run smoke` завершается с кодом 0 и последней строкой `SMOKE PASSED 39/39`"
    - "`POST /books` с телом JSON больше 100 КБ отвечает `413`, `application/problem+json`, `type` = `urn:nest-library:error/PAYLOAD_TOO_LARGE`, `title` = `Payload Too Large`, `detail` = `Request body is too large`, без `errors`; текста исключения body-parser в теле нет (CR-01)"
    - "`POST /books` с `Content-Type: application/json; charset=iso-8859-1` отвечает `415`, `type` = `urn:nest-library:error/UNSUPPORTED_MEDIA_TYPE`, `title` = `Unsupported Media Type`, `detail` = `Request body encoding is not supported`, без `errors` (CR-01; кодировка `iso-8859-1` вместо `utf-16` из решения — факт 3 раздела контекста)"
    - "Битый JSON в теле и `GET /books/%FF` отвечают `400`, `type` = `urn:nest-library:error/MALFORMED_REQUEST`, `title` = `Bad Request`, `detail` = `Request is malformed` (IN-03); `GET /nope` отвечает `404`, `type` = `urn:nest-library:error/ROUTE_NOT_FOUND`, `title` = `Not Found`, `detail` = `Route not found`; ни у одного из трёх нет `errors`"
    - "Ошибки приложения не изменились: `status` и `title` берутся из `HTTP_STATUS_BY_CODE` и `TITLE_BY_CODE` (обе таблицы байт в байт прежние), все прежние случаи smoke с кодами приложения проходят с прежними ожиданиями; таблицы «причина → статус» нет, статус отказа транспорта читается из самого исключения"
    - "Сбой хранилища (последний случай): `500`, `about:blank`, `Internal server error`, общий `detail`, без `errors`, текста исключения в теле нет; в журнале прогона ровно одна запись фильтра `AppErrorFilter`, и в ней стек этого исключения (WR-01); отказы 4xx в журнал не пишутся"
    - "`docs/wire-contract.md`: в §6 семь причин уровня системы, среди них `PAYLOAD_TOO_LARGE` и `UNSUPPORTED_MEDIA_TYPE`; в §9 строка фильтра сужена до ошибок приложения, добавлены строка отказа транспорта и абзац о двух семьях; README и `docs/architecture.md` называют 39 случаев, список случаев в README совпадает с выводом прогона"
    - "`docs/wire-contract.md` §3: в списке «У нас (решено фазой 6, D-03)» сразу после пункта о `status` и `title` из двух таблиц стоит ровно один новый пункт — правило таблиц относится к ошибкам приложения, у отказа транспорта статус свой, транспортный, а `title` — стандартная фраза статуса, со ссылкой на §9; больше в §3 ничего не изменено"
    - "Инварианты проекта целы: единственный `throw` в `http-replier.ts`, единственный `new Map` в `memory-store.ts`, комментариев в коде нет, причины только константами из `ERROR_REASONS`, литерал кода ошибки только в `app-error.ts`; `package.json` и `package-lock.json` не изменены"
  artifacts:
    - path: "nest-library/src/shared/infrastructure/http/app-error-filter.ts"
      provides: "две семьи: ошибка приложения через toProblemDetails; отказ транспорта 4xx через закрытую таблицу по статусу и toTransportProblemDetails; всё прочее — INTERNAL плюс Logger.error"
      contains: "new Logger(AppErrorFilter.name)"
    - path: "nest-library/src/shared/infrastructure/http/problem-details.ts"
      provides: "второй строитель тела для отказа транспорта; title из STATUS_CODES модуля node:http, без errors"
      contains: "export function toTransportProblemDetails("
    - path: "nest-library/src/shared/kernel/error-reasons.ts"
      provides: "семь причин уровня системы, две новые для 413 и 415"
      contains: "UNSUPPORTED_MEDIA_TYPE: \"UNSUPPORTED_MEDIA_TYPE\""
    - path: "nest-library/test/smoke.ts"
      provides: "39 случаев: 413, 415, битый путь 400, заголовки отказов транспорта по фразе статуса, проверка detail"
      contains: "const TOTAL_CASES = 39;"
    - path: "docs/wire-contract.md"
      provides: "§3 пункт об области правила таблиц со ссылкой на §9; §6 семь причин; §9 две строки фильтра и абзац о двух семьях"
      contains: "фильтр, отказ транспорта —"
    - path: ".planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs"
      provides: "машинная проверка кода: журнал прогона, инварианты, неизменность таблиц кодов, область правки"
      contains: "FILTER OK"
    - path: ".planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-docs.cjs"
      provides: "машинная проверка документов: список случаев README против прогона, счёт 39, тексты §6 и §9, точная область правки"
      contains: "DOCS OK"
  key_links:
    - from: "nest-library/src/shared/infrastructure/http/app-error-filter.ts AppErrorFilter (исключение body-parser с statusCode 413 или 415, HttpException 400 или 404)"
      to: "nest-library/src/shared/infrastructure/http/problem-details.ts toTransportProblemDetails"
      via: "transportStatus(exception) → isClientError(status) → TRANSPORT_REJECTIONS[status] ?? OTHER_REJECTION → toTransportProblemDetails({ status, ... }, instance)"
      pattern: "toTransportProblemDetails\\("
    - from: "nest-library/src/shared/infrastructure/http/problem-details.ts toTransportProblemDetails"
      to: "node:http STATUS_CODES"
      via: "title: STATUS_CODES[rejection.status] ?? CLIENT_ERROR_TITLE"
      pattern: "STATUS_CODES\\[rejection\\.status\\]"
    - from: "nest-library/src/shared/infrastructure/http/app-error-filter.ts ветка INTERNAL"
      to: "@nestjs/common Logger"
      via: "this.logger.error(describeFailure(exception)) перед toProblemDetails(INTERNAL_ERROR, instance)"
      pattern: "this\\.logger\\.error\\("
    - from: "nest-library/src/shared/infrastructure/http/app-error-filter.ts TRANSPORT_REJECTIONS"
      to: "nest-library/src/shared/kernel/error-reasons.ts ERROR_REASONS"
      via: "[HttpStatus.PAYLOAD_TOO_LARGE]: { reason: ERROR_REASONS.PAYLOAD_TOO_LARGE, ... }, [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: { reason: ERROR_REASONS.UNSUPPORTED_MEDIA_TYPE, ... }"
      pattern: "ERROR_REASONS\\.PAYLOAD_TOO_LARGE"
    - from: "nest-library/README.md раздел «## Случаи прогона»"
      to: "nest-library/test/smoke.ts (вывод прогона)"
      via: "check-docs.cjs сверяет пары «номер имя» по позициям, 39 и 39"
      pattern: "Тридцать девять случаев"
---

<objective>
Выполнить решение человека по находкам CR-01, WR-01 и IN-03 (`.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md`, абзацы **Decision (human, 2026-10-13)** в разделах **Fix:** этих находок; они главнее исходных предложений обозревателя: таблицы «причина → статус» НЕТ, 401 и 403 в коды приложения НЕ переводятся, по тексту исключения НЕ ветвимся).

1. (CR-01) Две семьи в `app-error-filter.ts`. **Ошибка приложения** (`AppErrorException`): девять кодов, `status` и `title` строго из `HTTP_STATUS_BY_CODE` и `TITLE_BY_CODE`, `type` из причины, без изменений. **Отказ транспорта**: `HttpException` Nest и ошибка body-parser с числовым `statusCode` или `status`, только 4xx. Статус собственный, из исключения; `title` — фраза из `STATUS_CODES` модуля `node:http`; `type` — `urn:nest-library:error/<причина>` по закрытой таблице статусов в фильтре (400 `MALFORMED_REQUEST`, 404 `ROUTE_NOT_FOUND`, 413 `PAYLOAD_TOO_LARGE`, 415 `UNSUPPORTED_MEDIA_TYPE`); `detail` общий; `errors` нет. Прочий 4xx: свой статус, `about:blank`, фраза статуса, общий `detail`. Две новые причины добавляются в `shared/kernel/error-reasons.ts`, других не придумываем.
2. (WR-01) Любой 5xx и любое исключение без статуса дают `500 INTERNAL about:blank`, как сейчас, плюс `Logger.error` исходного исключения (`stack ?? message`). В журнал пишется только эта ветка, тело ответа не меняется.
3. (IN-03) Общий `detail` для 400 — `Request is malformed`, одинаковый для битого тела и для битой `%`-последовательности в пути.
4. Документы: `docs/wire-contract.md` §6 (две новые причины, «пять» становится «семь») и §9 (строка фильтра сужена до ошибок приложения, добавлена строка отказа транспорта), плюс §3: один пункт о том, что правило «`status` и `title` из двух таблиц» относится к ошибкам приложения, со ссылкой на §9. Этот пункт добавлен по указанию владельца после планирования, чтобы §3 не противоречил новому §9. `nest-library/README.md` (описание ошибок, строки файлов, список и счёт случаев) и `docs/architecture.md` (счёт прогона) — по фактам раздела контекста.
5. Smoke: тело больше 100 КБ → 413; неподдерживаемая кодировка тела → 415; `GET /books/%FF` → 400 с нейтральным `detail`; битый JSON и неизвестный маршрут сохраняют форму, а `title` у них становится фразой статуса, как велит решение.

Вне этой задачи (поздние квики по таблице Human decisions, НЕ делать): узкий порт выдач и проверка импортов (WR-05), пустые значения (WR-02), пробельные строки (IN-01), переименование в `findByBookId` (IN-02), канонический токен (IN-04). WR-03 не исправляется по решению человека. Предел тела и настройки body-parser не трогать. В `docs/wire-contract.md` §3 — только один пункт из задачи 3, больше ничего.

Purpose: CR-01 — единственная критическая находка обзора. Клиентская ошибка (тело слишком большое, кодировка не та) сейчас отвечает `500` и молча теряется: клиенту говорят, что упал сервер, мониторинг 5xx шумит, а оператор не видит ни одного настоящего сбоя. Задача возвращает оба поведения `BaseExceptionFilter` Nest, которые потерялись, когда наш `@Catch()` его заменил: собственный статус у ошибки транспорта и запись неизвестного исключения в журнал. Тело остаётся по RFC 9457.
Output: фильтр с двумя семьями и журналом, второй строитель тела, две причины, три новых случая smoke (39 вместо 36), обновлённые §6 и §9 контракта, README и architecture, две проверочные программы в каталоге задачи.
</objective>

<execution_context>
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/workflows/execute-plan.md
@/home/mr/Hellkitchen/selfspace/coderail/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.claude/CLAUDE.md
@.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md
@docs/wire-contract.md
@nest-library/src/shared/infrastructure/http/app-error-filter.ts
@nest-library/src/shared/infrastructure/http/problem-details.ts
@nest-library/src/shared/kernel/error-reasons.ts
@nest-library/test/smoke.ts
@nest-library/README.md

Факты сняты при планировании (2026-10-14, HEAD `e6f7234`, живое наблюдение):

1. **Фильтр сейчас.** В `app-error-filter.ts` функция `toAppError` возвращает `exception.appError` для `AppErrorException`; для `HttpException` ищет статус в `ERROR_BY_HTTP_STATUS` (400 → `AppErrors.validationFailed` с причиной `MALFORMED_REQUEST`, 404 → `AppErrors.notFound` с причиной `ROUTE_NOT_FOUND`), а всё прочее отдаёт `INTERNAL_ERROR`. Журнала нет. `AppErrors.internal` используется во всём `src` только здесь. `problem-details.ts` содержит `HTTP_STATUS_BY_CODE`, `TITLE_BY_CODE`, `INTERNAL_DETAIL`, `ProblemFieldViolation`, `ProblemDetails` и `toProblemDetails`; ветка INTERNAL пишет строку `"about:blank"`.
2. **Живая проба текущей сборки** (`createApp()` из `nest-library/dist`, `PORT=0`, fetch): тело JSON 110 КБ → **500** `about:blank` `Internal server error` (CR-01 подтверждён); `charset=iso-8859-1` → **500**; `GET /books/%FF` → 400 `MALFORMED_REQUEST`, `title` `Validation failed`, `detail` со старым текстом про тело, `instance` = `/books/%FF` (IN-03 подтверждён); битый JSON → 400, то же самое; `GET /nope` → 404 `Resource not found` / `Route not found`.
3. **`charset=utf-16` не даёт 415** (Express 5.2.1, body-parser 2.3.0, iconv-lite 0.7.3; проверено пробой на голом Express и на приложении). JSON-парсер body-parser принимает любую кодировку с префиксом `utf-` (`isValidCharset` в `node_modules/body-parser/lib/types/json.js:56`, с пометкой «per RFC 7159 sec 8.1»), а iconv-lite UTF-16 знает. Тело в байтах UTF-8 разбирается как UTF-16 в мусор, получается `SyntaxError` и 400 `MALFORMED_REQUEST`; настоящие байты UTF-16 дают 200. Ответ 415 (`UnsupportedMediaTypeError`, `status` и `statusCode` 415, `type: 'charset.unsupported'`, сообщение `unsupported charset "ISO-8859-1"`) возникает в трёх случаях: кодировка без префикса `utf-` (`latin1`, `iso-8859-1`), `utf-*`, которой нет в iconv (`utf-99`), и неизвестный `Content-Encoding`. Поэтому случай smoke для 415 шлёт `charset=iso-8859-1`. Замысел решения (неподдерживаемая кодировка тела → 415) сохраняется, а замена входа записывается в SUMMARY отдельным пунктом отклонений.
4. **Формы исключений.** Тело больше предела: `PayloadTooLargeError`, `status` = `statusCode` = 413, сообщение `request entity too large`, `type: 'entity.too.large'`. Битая `%`-последовательность: `URIError` из `decodeParam` пакета router с сообщением `Failed to decode param '%FF'` и `status` 400. Битый JSON: `SyntaxError` с сообщением `Unexpected end of JSON input`. `RoutesResolver.mapExternalException` (`node_modules/@nestjs/core/router/routes-resolver.js:94-105`) превращает `SyntaxError` и `URIError` в `BadRequestException` (`HttpException` 400), остальное пропускает как есть. Ошибки 413 и 415 доходят до фильтра простыми `Error` с числовыми `statusCode` и `status`. body-parser дочитывает тело запроса перед `next(err)`, поэтому ответ на 413 fetch получает целым (проверено пробой).
5. **Заголовки отказов транспорта.** По решению `title` = `STATUS_CODES[status]`; в Node это 400 `Bad Request`, 404 `Not Found`, 413 `Payload Too Large`, 415 `Unsupported Media Type`. Значит, у существующих случаев «malformed json 400» и «GET /nope 404» меняется только ожидаемый `title` (с `Validation failed` на `Bad Request` и с `Resource not found` на `Not Found`). Ключи, `type`, `status`, `instance` и отсутствие `errors` у них прежние, `detail` маршрута 404 остаётся `Route not found`.
6. **Типы и API.** В `HttpStatus` из `@nestjs/common` 11.2.7 есть `BAD_REQUEST`, `NOT_FOUND`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `INTERNAL_SERVER_ERROR`. В `@types/node` 22 `STATUS_CODES` имеет тип `{ [errorCode: number]: string | undefined }`. `Logger` берётся из `@nestjs/common`; `ConsoleLogger.error` пишет в stderr с цветовыми кодами ANSI даже при выводе в трубу. В `tsconfig` включён `strict`, `noUncheckedIndexedAccess` выключен, TypeScript 5.9.3, поэтому сужение через `in` работает без приведения `as`.
7. **Стиль.** Импорт `node:` идёт первой строкой (`create-book.mutation.ts:1`: `import { randomUUID } from "node:crypto";`). Значение и тип из одного модуля — отдельными строками `import { … }` и `import type { … }`. Двойные кавычки, отступ два пробела, висячие запятые в многострочных литералах. Комментариев в `src` нет. `throw` во всём `src` один — `shared/infrastructure/http/http-replier.ts:17`; `new Map` — только `shared/infrastructure/persistence/memory/memory-store.ts`.
8. **Прогон.** В `test/smoke.ts` есть `send`, `postJson` (ставит `content-type: application/json`), `problemFaults`, `checkProblem`, `ExpectedProblem` с полями `status`, `title`, `reason?`, `instance`, `violation?`, `hidden?` (поля `detail` пока нет), `TOTAL_CASES = 36`, `libraryCases` (случаи 1–35) и `failureCases` (случай 36 на втором экземпляре). `check` печатает `console.log` одним аргументом-шаблоном, поэтому `%FF` в имени случая форматом не разбирается. `npm run smoke` запускает собранный `dist/test/smoke.js`, поэтому `build` всегда идёт раньше `smoke`.
9. **Старые проверочные программы.** `check-readme-cases.cjs` из квика fx1 закреплён на 36, `check-factories.cjs` из квика gbn — на прежней карте вызовов фильтра. После этой задачи оба по замыслу дают отказ. Их не запускать и не править: они исторические, их заменяют новые программы в каталоге этой задачи.
10. **Область.** `nest-library/dist/` и `node_modules/` в `.gitignore`. `nest-library/` и `docs/` чисты относительно `e6f7234`, коммит плана их не трогает, поэтому `git diff --name-only e6f7234 -- nest-library docs` показывает ровно правки этой задачи (закоммиченные и нет).
</context>

<tasks>

<task type="tracer">
  <name>Задача 1: сквозной путь — тело больше 100 КБ отвечает 413 через новую семью «отказ транспорта», неизвестный сбой пишется в журнал</name>
  <files>nest-library/src/shared/kernel/error-reasons.ts, nest-library/src/shared/infrastructure/http/problem-details.ts, nest-library/src/shared/infrastructure/http/app-error-filter.ts, nest-library/test/smoke.ts</files>
  <read_first>
    - .planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md (раздел «## Human decisions (2026-10-13)», находки «### CR-01», «### WR-01», «### IN-03» целиком)
    - nest-library/src/shared/infrastructure/http/app-error-filter.ts
    - nest-library/src/shared/infrastructure/http/problem-details.ts
    - nest-library/src/shared/kernel/error-reasons.ts
    - nest-library/src/shared/infrastructure/http/app-error-exception.ts
    - nest-library/test/smoke.ts
  </read_first>
  <action>
Шаг 0 (зависимости). Если каталога `nest-library/node_modules` нет (свежий worktree), сначала выполнить `npm ci --prefix nest-library`; если каталог есть, шаг пропустить. Пакетов не добавлять, `nest-library/package.json` и `package-lock.json` не меняются.

Шаг 1 (CR-01, `nest-library/src/shared/kernel/error-reasons.ts`). В `ERROR_REASONS` после `ROUTE_NOT_FOUND` и перед `INTERNAL_ERROR` добавить два ключа, значение каждого равно ключу: `PAYLOAD_TOO_LARGE` и `UNSUPPORTED_MEDIA_TYPE`. Всего ключей семь. Больше в файле ничего не менять, других причин не придумывать: Express здесь не порождает 405 и прочие статусы.

Шаг 2 (CR-01, `nest-library/src/shared/infrastructure/http/problem-details.ts`): второй строитель тела, таблицы кодов не трогать.
- Первой строкой файла поставить `import { STATUS_CODES } from "node:http";`, следом прежний `import type` из ядра.
- Рядом с `INTERNAL_DETAIL` завести неэкспортируемые константы `BLANK_TYPE = "about:blank"` и `CLIENT_ERROR_TITLE = "Client Error"`. `BLANK_TYPE` подставить в ветку INTERNAL функции `toProblemDetails` вместо строки, ответ от этого не меняется. `CLIENT_ERROR_TITLE` — запасной `title` для 4xx, у которого в `STATUS_CODES` нет фразы; это имя класса 4xx из RFC 9110 §15.5, а не таблица фраз (решение запрещает рукописную таблицу).
- После интерфейса `ProblemDetails` объявить экспортируемый интерфейс `TransportRejection` с полями `readonly status: number`, `readonly reason: string | null`, `readonly detail: string`.
- После `toProblemDetails` объявить экспортируемую функцию `toTransportProblemDetails(rejection: TransportRejection, instance: string): ProblemDetails`. Она возвращает объект ровно с пятью ключами в порядке `type`, `status`, `title`, `detail`, `instance`: `type` — `BLANK_TYPE`, если `reason` равен `null`, иначе шаблонная строка из `ERROR_TYPE_BASE`, косой черты и `reason`; `status` — `rejection.status`; `title` — `STATUS_CODES[rejection.status] ?? CLIENT_ERROR_TITLE`; `detail` — `rejection.detail`; `instance` — аргумент. Поле `errors` не ставится никогда.
- `HTTP_STATUS_BY_CODE`, `TITLE_BY_CODE`, `ProblemFieldViolation`, `ProblemDetails` и логику `toProblemDetails` не менять: они по-прежнему единственный источник статуса и заголовка для ошибок приложения.

Шаг 3 (CR-01, WR-01, IN-03, `nest-library/src/shared/infrastructure/http/app-error-filter.ts`). Фильтр остаётся тонким: определить семью, собрать тело, ответить.
- Импорт из `@nestjs/common`: `ArgumentsHost`, `Catch`, `ExceptionFilter`, `HttpException`, `HttpStatus`, `Logger`. Из `./problem-details` значения `PROBLEM_CONTENT_TYPE`, `toProblemDetails`, `toTransportProblemDetails`; отдельной строкой `import type { ProblemDetails, TransportRejection }`. Импорты `AppErrors`, `AppError`, `APP_ERROR_DOMAIN`, `ERROR_REASONS`, `AppErrorException` и типов express оставить.
- `INTERNAL_ERROR` оставить как есть: собирается через `AppErrors.internal`, сообщение, причина и домен прежние.
- Прежнюю таблицу «статус HTTP → ошибка приложения» и функцию `toAppError` удалить целиком. Отказ транспорта — не ошибка приложения, поэтому `AppErrors.validationFailed` и `AppErrors.notFound` из фильтра уходят.
- Объявить тип `RejectionReply = Pick<TransportRejection, "reason" | "detail">` и константу `TRANSPORT_REJECTIONS: Readonly<Partial<Record<number, RejectionReply>>>` — закрытую таблицу по статусу из решения CR-01, ровно четыре записи с ключами из `HttpStatus`: `BAD_REQUEST` → `{ reason: ERROR_REASONS.MALFORMED_REQUEST, detail: "Request is malformed" }` (IN-03: одинаково для тела и пути); `NOT_FOUND` → `{ reason: ERROR_REASONS.ROUTE_NOT_FOUND, detail: "Route not found" }`; `PAYLOAD_TOO_LARGE` → `{ reason: ERROR_REASONS.PAYLOAD_TOO_LARGE, detail: "Request body is too large" }`; `UNSUPPORTED_MEDIA_TYPE` → `{ reason: ERROR_REASONS.UNSUPPORTED_MEDIA_TYPE, detail: "Request body encoding is not supported" }`. Статуса в значениях нет. Обратного направления «причина → статус» нет нигде.
- Константа `OTHER_REJECTION: RejectionReply = { reason: null, detail: "Request was rejected" }` — для любого другого 4xx (`about:blank`).
- Функция `transportStatus(exception: unknown): number | null`. Для `HttpException` вернуть `exception.getStatus()`. Для объекта, не равного `null`, вернуть числовой `statusCode`, если он есть, иначе числовой `status`, иначе `null`; сужать через `typeof exception === "object" && exception !== null` и оператор `in`, без приведения `as`. Для всего прочего вернуть `null`. Так же Nest в `BaseExceptionFilter` узнаёт ошибки `http-errors` (`isHttpError`).
- Функция `isClientError(status: number): boolean` возвращает `status >= HttpStatus.BAD_REQUEST && status < HttpStatus.INTERNAL_SERVER_ERROR`; числа литералами не писать.
- Функция `describeFailure(exception: unknown): string`: для `Error` вернуть `exception.stack ?? exception.message`, иначе `String(exception)`.
- В классе `AppErrorFilter` завести поле `private readonly logger = new Logger(AppErrorFilter.name);`. `catch` берёт `request` и `response` как сейчас, считает `const problem = this.toProblem(exception, request.path);`, строка ответа (`status`, заголовок `Content-Type` = `PROBLEM_CONTENT_TYPE`, `json`) прежняя.
- Приватный метод `toProblem(exception: unknown, instance: string): ProblemDetails` проверяет по порядку. (1) `AppErrorException` → `toProblemDetails(exception.appError, instance)`: семья приложения не меняется. (2) `const status = transportStatus(exception)`; если `status !== null && isClientError(status)` → `toTransportProblemDetails({ status, ...(TRANSPORT_REJECTIONS[status] ?? OTHER_REJECTION) }, instance)`. (3) Иначе (любой 5xx, исключение без статуса) → `this.logger.error(describeFailure(exception))`, затем `toProblemDetails(INTERNAL_ERROR, instance)`. В журнал пишет только ветка 3. По тексту исключения не ветвиться (IN-03): его текст никогда не попадает в тело.
- Комментариев не писать. `throw` в фильтре нет: единственный `throw` остаётся в `http-replier.ts`.

Шаг 4 (сквозная проверка, `nest-library/test/smoke.ts`).
- Рядом с прочими константами заголовков добавить `TITLE_BAD_REQUEST = "Bad Request"`, `TITLE_STATUS_NOT_FOUND = "Not Found"`, `TITLE_PAYLOAD_TOO_LARGE = "Payload Too Large"`, `DETAIL_MALFORMED = "Request is malformed"`, `DETAIL_TOO_LARGE = "Request body is too large"`. Это ожидания провода, записанные литералами независимо от реализации.
- В `ExpectedProblem` добавить необязательное поле `detail?: string`. В `problemFaults` сразу после проверки «detail — непустая строка» добавить: если `expected.detail` задан и `body.detail` с ним не совпадает, записать отказ `detail=<что пришло> want <что ждали>`.
- Случай `POST /books malformed json 400`: `title` → `TITLE_BAD_REQUEST`, добавить `detail: DETAIL_MALFORMED` и `hidden: "Unexpected end of JSON input"`; остальное прежнее.
- Случай `GET /nope 404`: заменить только `title` на `TITLE_STATUS_NOT_FOUND` (факт 5), остальное прежнее.
- Сразу после случая malformed json, перед `GET /nope 404`, добавить случай `POST /books body over 100kb 413`: `postJson<ProblemBody>(baseUrl, "/books", { title: "x".repeat(110 * 1024), author: "Someone" })`, ожидание `{ status: 413, title: TITLE_PAYLOAD_TOO_LARGE, reason: "PAYLOAD_TOO_LARGE", instance: "/books", detail: DETAIL_TOO_LARGE, hidden: "request entity too large" }`. Поле `violation` не задаётся, поэтому `problemFaults` сам требует отсутствия `errors`.
- `TOTAL_CASES` поменять с 36 на 37.

Коммит кода и прогона одним коммитом: `fix(quick-261014-cdk): answer transport rejections with their own status, log unknown failures`. Документы планирования (PLAN, SUMMARY, STATE) не коммитить.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
  </verify>
  <acceptance_criteria>
    - `npm --prefix nest-library run build` завершается с кодом 0.
    - `npm --prefix nest-library run smoke` завершается с кодом 0, последняя строка `SMOKE PASSED 37/37`; в выводе есть строки `SMOKE 6 POST /books malformed json 400 OK`, `SMOKE 7 POST /books body over 100kb 413 OK`, `SMOKE 8 GET /nope 404 OK` и `SMOKE 37 GET /books/:id storage failure 500 OK`.
    - В stderr прогона (если убрать цветовые коды ANSI) есть запись уровня `ERROR` с контекстом `[AppErrorFilter]` и строкой `Error: smoke storage failure marker`: ветка INTERNAL пишет в журнал (WR-01).
    - `grep -c "toTransportProblemDetails(" nest-library/src/shared/infrastructure/http/app-error-filter.ts` → `1`; `grep -c "this.logger.error(" nest-library/src/shared/infrastructure/http/app-error-filter.ts` → `1`.
    - `grep -c "STATUS_CODES\[rejection.status\]" nest-library/src/shared/infrastructure/http/problem-details.ts` → `1`.
  </acceptance_criteria>
  <done>Тело больше 100 КБ проходит путь body-parser → фильтр (семья «отказ транспорта») → `toTransportProblemDetails` → ответ 413 по RFC 9457 с причиной `PAYLOAD_TOO_LARGE` и фразой статуса; 400 и 404 транспорта идут тем же путём с нейтральным `detail`; ошибки приложения и INTERNAL отвечают как прежде, INTERNAL пишется в журнал; smoke 37/37; код закоммичен.</done>
</task>

<task type="auto">
  <name>Задача 2: случаи 415 и битого пути, проверочная программа кода и журнала</name>
  <files>nest-library/test/smoke.ts, .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs</files>
  <read_first>
    - nest-library/test/smoke.ts (после задачи 1)
    - nest-library/src/shared/infrastructure/http/app-error-filter.ts (после задачи 1)
    - .planning/quick/261013-fx1-pochinit-progon-smoke-po-resheniyu-wr-06/check-readme-cases.cjs (образец запуска прогона из программы проверки)
  </read_first>
  <reversibility rating="reversible">Вход случая 415 (`charset=iso-8859-1` вместо `utf-16` из решения) — одна строка теста; если человек выберет другой неподдерживаемый вход, меняется только она.</reversibility>
  <action>
Шаг 1 (CR-01, `nest-library/test/smoke.ts`).
- Добавить константы `TITLE_UNSUPPORTED_MEDIA_TYPE = "Unsupported Media Type"` и `DETAIL_UNSUPPORTED_ENCODING = "Request body encoding is not supported"`.
- Сразу после случая `POST /books body over 100kb 413` добавить случай `POST /books charset=iso-8859-1 415`: `send<ProblemBody>(baseUrl, "/books", { method: "POST", headers: { "content-type": "application/json; charset=iso-8859-1" }, body: JSON.stringify({ title: "Solaris", author: "Stanislaw Lem" }) })`, ожидание `{ status: 415, title: TITLE_UNSUPPORTED_MEDIA_TYPE, reason: "UNSUPPORTED_MEDIA_TYPE", instance: "/books", detail: DETAIL_UNSUPPORTED_ENCODING, hidden: "unsupported charset" }`. Кодировка `iso-8859-1`, а не `utf-16` из текста решения: body-parser принимает `utf-16` для JSON и отвечает на неё 400, а не 415 (факт 3). Замысел решения (неподдерживаемая кодировка → 415) сохраняется; в SUMMARY записать это отдельным пунктом отклонений.
- Сразу после случая `GET /books/unknown 400` добавить случай `GET /books/%FF 400` (IN-03): `send<ProblemBody>(baseUrl, "/books/%FF")`, ожидание `{ status: 400, title: TITLE_BAD_REQUEST, reason: "MALFORMED_REQUEST", instance: "/books/%FF", detail: DETAIL_MALFORMED, hidden: "Failed to decode param" }`.
- `TOTAL_CASES` поменять с 37 на 39. Итоговый порядок: 1–6 прежние; 7 — 413; 8 — 415; 9 — `GET /nope 404`; 10–12 — прежние 8–10 (`GET /books/:id 200`, `missing 404`, `GET /books/unknown 400`); 13 — `GET /books/%FF 400`; 14–38 — прежние 11–35; 39 — `GET /books/:id storage failure 500`.

Шаг 2. Создать `.planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs` — программу на CommonJS, которая запускается из корня checkout. Она печатает `FILTER OK` или строки `FILTER FAULT <что не так>` с кодом выхода 1. Проверки:
1. Прогон: `spawnSync(process.execPath, [path.join("nest-library", "dist", "test", "smoke.js")], { env: { ...process.env, PORT: "0" }, encoding: "utf8", timeout: 60000 })`, по образцу программы fx1. Код выхода 0, последняя непустая строка stdout — `SMOKE PASSED 39/39`.
2. Журнал (WR-01). Склеить stdout и stderr, вырезать цветовые коды ANSI регулярным выражением `\u001b\[[0-9;]*m`. Подстрока `[AppErrorFilter]` встречается ровно один раз: одна запись на единственный случай INTERNAL. Есть подстрока `Error: smoke storage failure marker`. Нет ни одной из подстрок `request entity too large`, `unsupported charset`, `Failed to decode param`, `Unexpected end of JSON input`: отказы 4xx в журнал не пишутся.
3. Инварианты по всем `.ts` в `nest-library/src` (обход каталога рекурсивно): строки со словом `throw` (регулярка `\bthrow\b`) есть только в `nest-library/src/shared/infrastructure/http/http-replier.ts`, и такая строка одна; `new Map` есть только в `nest-library/src/shared/infrastructure/persistence/memory/memory-store.ts`; литерал кода ошибки (двоеточие после слова `code`, пробел и двойная кавычка) есть только в `nest-library/src/shared/kernel/app-error.ts`; нет ни одной строки, где после `reason:` или `domain:` идёт строковый литерал; в трёх изменённых файлах `src` нет `//` и `/*`.
4. `error-reasons.ts`: ключи `ERROR_REASONS` ровно такие и в таком порядке: `REQUEST_VALIDATION_FAILED`, `PAGE_REQUEST_INVALID`, `MALFORMED_REQUEST`, `ROUTE_NOT_FOUND`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `INTERNAL_ERROR`, значение каждого равно ключу.
5. `problem-details.ts` содержит `import { STATUS_CODES } from "node:http";`, `export function toTransportProblemDetails(` и `STATUS_CODES[rejection.status]`. Блоки `export const HTTP_STATUS_BY_CODE` и `export const TITLE_BY_CODE` (от объявления до первой строки `};`) байт в байт совпадают с теми же блоками из `git show e6f7234:nest-library/src/shared/infrastructure/http/problem-details.ts`.
6. Ни в одном файле `nest-library/src` нет рукописных фраз статуса `Bad Request`, `Not Found`, `Payload Too Large`, `Unsupported Media Type` (заголовок даёт только `STATUS_CODES`) и нет прежнего текста `detail` для 400 из `e6f7234` — строки, которую IN-03 заменил на нейтральную; её программа берёт литералом из старой таблицы.
7. `app-error-filter.ts` содержит `new Logger(AppErrorFilter.name)`, ровно одно `this.logger.error(`, `toTransportProblemDetails(`, `AppErrors.internal(`, ключи `HttpStatus.BAD_REQUEST`, `HttpStatus.NOT_FOUND`, `HttpStatus.PAYLOAD_TOO_LARGE`, `HttpStatus.UNSUPPORTED_MEDIA_TYPE`, причины `ERROR_REASONS.MALFORMED_REQUEST`, `ERROR_REASONS.ROUTE_NOT_FOUND`, `ERROR_REASONS.PAYLOAD_TOO_LARGE`, `ERROR_REASONS.UNSUPPORTED_MEDIA_TYPE` и строку `"Request is malformed"`. Фильтр не ссылается на таблицы кодов (`HTTP_STATUS_BY_CODE`, `TITLE_BY_CODE`), не собирает отказ транспорта фабриками приложения (`AppErrors.validationFailed`, `AppErrors.notFound`) и обращается к `.message` ровно один раз (внутри `describeFailure`), то есть по тексту исключения не ветвится.
8. Область: `git merge-base --is-ancestor e6f7234 HEAD` даёт код 0; `git diff --name-only e6f7234 -- nest-library docs` выдаёт только файлы из набора `nest-library/src/shared/kernel/error-reasons.ts`, `nest-library/src/shared/infrastructure/http/problem-details.ts`, `nest-library/src/shared/infrastructure/http/app-error-filter.ts`, `nest-library/test/smoke.ts`, `nest-library/README.md`, `docs/wire-contract.md`, `docs/architecture.md`; `nest-library/package.json` и `nest-library/package-lock.json` в выдаче отсутствуют.

Коммит только прогона: `test(quick-261014-cdk): smoke cases for an unsupported body charset and a malformed path`. Программу проверки исполнитель не коммитит: это документ планирования, его коммитит оркестратор.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>npm --prefix nest-library run smoke</automated>
    <automated>node .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs</automated>
  </verify>
  <acceptance_criteria>
    - `npm --prefix nest-library run build` завершается с кодом 0.
    - `npm --prefix nest-library run smoke` завершается с кодом 0, последняя строка `SMOKE PASSED 39/39`; в выводе есть `SMOKE 8 POST /books charset=iso-8859-1 415 OK`, `SMOKE 13 GET /books/%FF 400 OK` и `SMOKE 39 GET /books/:id storage failure 500 OK`.
    - `node .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs` печатает `FILTER OK` и завершается с кодом 0.
  </acceptance_criteria>
  <done>415 на неподдерживаемую кодировку тела и 400 с нейтральным `detail` на битый путь подтверждены прогоном; программа проверки машинно подтверждает журнал (одна запись, только INTERNAL), инварианты, неизменность таблиц кодов и область правки; smoke 39/39; прогон закоммичен.</done>
</task>

<task type="auto">
  <name>Задача 3: контракт §3, §6 и §9, README и architecture, проверочная программа документов</name>
  <files>docs/wire-contract.md, nest-library/README.md, docs/architecture.md, .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-docs.cjs</files>
  <read_first>
    - docs/wire-contract.md (§3, §6, §9)
    - nest-library/README.md (строка 19, раздел «## Ошибки», раздел «## Случаи прогона», строки файлов `app-error-filter.ts` и `problem-details.ts`)
    - docs/architecture.md (строка 12)
    - .planning/quick/261013-fx1-pochinit-progon-smoke-po-resheniyu-wr-06/check-readme-cases.cjs (образец сверки списка случаев)
  </read_first>
  <action>
Русская проза, английские идентификаторы в обратных кавычках. Кроме перечисленного, ничего не менять.

Шаг 1 (`docs/wire-contract.md` §6, по решению CR-01). В пункте «причины уровня системы» (строка 144) заменить «пять причин» на «семь причин», а в перечне между `ROUTE_NOT_FOUND` и `INTERNAL_ERROR` вставить `` `PAYLOAD_TOO_LARGE` `` и `` `UNSUPPORTED_MEDIA_TYPE` ``. Остаток пункта (домен приложения и т. д.) прежний.

Шаг 2 (`docs/wire-contract.md` §9, по решениям CR-01 и WR-01).
- В блоке-схеме строку фильтра (строка 237, «фильтр — таблица…») заменить двумя строками, на том же месте между строкой реплаера и строкой тела ошибки: первая — `фильтр, ошибка приложения — таблица «код → статус», закрытая типом`; вторая — `фильтр, отказ транспорта — статус самого транспорта, причина из закрытого набора, title — фраза статуса, без errors[]`.
- Сразу после закрывающей ограды блока-схемы, перед абзацем «В боевом в домене…», вставить абзац. Текст: «Фильтр различает две семьи (решения по CR-01 и WR-01 обзора фазы 6, 2026-10-13). **Ошибка приложения** (`AppErrorException`): девять кодов, `status` и `title` строго из `HTTP_STATUS_BY_CODE` и `TITLE_BY_CODE`, `type` из причины. **Отказ транспорта** — исключение, брошенное до сценария или мимо него: `HttpException` Nest (маршрут не найден; 400, в которое Nest превращает битый JSON в теле или битую `%`-последовательность в пути) и ошибка body-parser с числовым `statusCode` или `status` (413 — тело больше предела, 415 — неподдерживаемая кодировка тела). Статус у отказа собственный, из исключения: из таблицы кодов он не выводится, таблицы «причина → статус» нет. Тело по RFC 9457: `type` — `urn:nest-library:error/<причина>` по закрытой таблице статусов в фильтре (`400 MALFORMED_REQUEST`, `404 ROUTE_NOT_FOUND`, `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`), `title` — стандартная фраза статуса из `STATUS_CODES` модуля `node:http`, `detail` общий (у 400 — `Request is malformed`, одинаковый для тела и пути), `errors[]` нет. Прочий 4xx: свой статус, `about:blank`, фраза статуса, общий `detail`. Любой 5xx и любое исключение без статуса: `500 INTERNAL`, `about:blank`, как в §3, плюс `Logger.error` исходного исключения (`stack ?? message`). Текст исключения уходит в журнал, а не в тело. Это два поведения `BaseExceptionFilter` Nest, которые заменил наш `@Catch()`.»

Шаг 2а (`docs/wire-contract.md` §3, по указанию владельца после планирования: §3 не должен противоречить новому §9). В списке «**У нас (решено фазой 6, D-03):**» сразу после пункта, который начинается с «- `status` и `title` берутся из двух таблиц `Record<AppErrorCode, …>`» (строка 65), и перед пунктом «- `detail` — текст ошибки.» вставить ровно одну новую строку-пункт. Текст: «- Это правило для ошибок приложения; у отказа транспорта (тело или путь не разобраны, тело слишком большое, кодировка тела не поддерживается, маршрута нет) статус свой, транспортный, а `title` — стандартная фраза статуса, см. §9.» Больше в §3 ничего не менять: пункт о двух таблицах и все остальные строки раздела остаются байт в байт прежними.

Шаг 3 (`nest-library/README.md`).
- Строка 19: «тридцать шесть случаев» → «тридцать девять случаев»; `SMOKE PASSED 36/36` → `SMOKE PASSED 39/39`; `SMOKE FAILED <прошло>/36` → `SMOKE FAILED <прошло>/39`. Остальной текст строки прежний: последний случай по-прежнему идёт на втором экземпляре.
- Раздел «## Ошибки»: сразу после абзаца «Тело ответа об ошибке — пять полей RFC 9457…» вставить абзац. Текст: «Отказ транспорта — запрос отвергнут до сценария: маршрута нет (404), тело или путь не разобраны (400), тело больше 100 КБ (413), кодировка тела не поддерживается (415). Статус у такого отказа — собственный статус транспорта, не из таблицы кодов; `type` — `urn:nest-library:error/<причина>` с причиной `ROUTE_NOT_FOUND`, `MALFORMED_REQUEST`, `PAYLOAD_TOO_LARGE` или `UNSUPPORTED_MEDIA_TYPE`; `title` — стандартная фраза статуса (`Not Found`, `Bad Request`, `Payload Too Large`, `Unsupported Media Type`); `detail` общий; `errors[]` нет. Прочий отказ 4xx — свой статус и `about:blank`. Любой 5xx и неизвестное исключение дают `500 INTERNAL`, а само исключение фильтр пишет в журнал через `Logger` Nest.»
- Строку файла `app-error-filter.ts` (сейчас «глобальный фильтр: любое исключение в тело ошибки») заменить на «глобальный фильтр: ошибку приложения и отказ транспорта — в тело ошибки, неизвестное исключение — в `500 INTERNAL` и запись в журнал».
- Строку файла `problem-details.ts` дополнить: «таблицы код → статус и заголовок, сборка тела RFC 9457 для ошибки приложения и для отказа транспорта (заголовок отказа — фраза статуса из `STATUS_CODES`)».
- Раздел «## Случаи прогона»: «Тридцать шесть случаев» → «Тридцать девять случаев». Список перенумеровать по выводу прогона из задачи 2. В группе `POST /books` после «6. `POST /books malformed json 400`» добавить «7. `POST /books body over 100kb 413`» и «8. `POST /books charset=iso-8859-1 415`». Группа «Маршрут, которого нет» — «9. `GET /nope 404`». Группа `GET /books/:id` — 10–12 прежние, плюс «13. `GET /books/%FF 400`». Группа `GET /books` — 14–31, группа `POST /loans` — 32–38, группа сбоя хранилища — «39. `GET /books/:id storage failure 500`». Имена случаев — байт в байт как в выводе прогона.

Шаг 4 (`docs/architecture.md`, строка 12): «прогон 36/36» → «прогон 39/39». Число файлов (67 и 68) не меняется: новых файлов нет.

Шаг 5. Создать `.planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-docs.cjs` (CommonJS, запуск из корня checkout). Программа печатает `DOCS OK` или строки `DOCS FAULT <что не так>` с кодом выхода 1. Проверки:
1. Прогон, как в программе fx1 (`nest-library/dist/test/smoke.js`, `PORT=0`, таймаут 60000): код выхода 0. Пары «номер имя» берутся из строк вида `SMOKE <n> <имя> OK`; их ровно 39.
2. Раздел README от «## Случаи прогона» до следующего «\n## »: пары из строк вида `<n>. ` + имя в обратных кавычках, ровно 39, по позициям совпадают с парами прогона. Отдельно проверить пары `7 POST /books body over 100kb 413`, `8 POST /books charset=iso-8859-1 415`, `13 GET /books/%FF 400`, `39 GET /books/:id storage failure 500`.
3. README содержит `SMOKE PASSED 39/39`, `SMOKE FAILED <прошло>/39`, `тридцать девять случаев`, `Тридцать девять случаев`, `configureApp`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `Payload Too Large`, `Logger`. README не содержит `36/36`, `<прошло>/36`, `тридцать шесть`, `Тридцать шесть` и прежней формулировки строки файла фильтра («любое исключение в тело ошибки»).
4. `docs/architecture.md` содержит `прогон 39/39` и не содержит `прогон 36/36`.
5. `docs/wire-contract.md`, срез §3 (от «\n## 3.» до «\n## 4.»). В нём ровно одна строка, равная пункту из шага 2а («- Это правило для ошибок приложения; у отказа транспорта … см. §9.» — программа хранит её целиком литералом), и она стоит сразу после строки, начинающейся с «- `status` и `title` берутся из двух таблиц». Если убрать эту строку, срез §3 байт в байт совпадает со срезом §3 из `git show e6f7234:docs/wire-contract.md`: другого изменения в §3 нет.
5а. `docs/wire-contract.md`, срез §6 (от «\n## 6.» до «\n## 7.»): есть `семь причин`, `` `PAYLOAD_TOO_LARGE` ``, `` `UNSUPPORTED_MEDIA_TYPE` ``; нет `пять причин`. Срез §9 (от «\n## 9.» до «\n## 10.»): есть `фильтр, ошибка приложения — таблица «код → статус», закрытая типом`, `фильтр, отказ транспорта — статус самого транспорта`, `STATUS_CODES`, `node:http`, `Logger.error`, `Request is malformed`, `400 MALFORMED_REQUEST`, `404 ROUTE_NOT_FOUND`, `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`, `about:blank`; ни одна строка среза не равна прежней строке схемы `фильтр — таблица «код → статус», закрытая типом`.
6. Область: `git diff --name-only e6f7234 -- nest-library docs` выдаёт ровно семь файлов — `nest-library/src/shared/kernel/error-reasons.ts`, `nest-library/src/shared/infrastructure/http/problem-details.ts`, `nest-library/src/shared/infrastructure/http/app-error-filter.ts`, `nest-library/test/smoke.ts`, `nest-library/README.md`, `docs/wire-contract.md`, `docs/architecture.md`.

Коммит только документов проекта: `docs(quick-261014-cdk): wire-contract §3, §6 and §9, README and architecture describe the two filter families`. Программу проверки, PLAN, SUMMARY и STATE исполнитель не коммитит.
  </action>
  <verify>
    <automated>npm --prefix nest-library run build</automated>
    <automated>node .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-docs.cjs</automated>
    <automated>node .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs</automated>
    <automated>grep -n "Это правило для ошибок приложения" docs/wire-contract.md</automated>
  </verify>
  <acceptance_criteria>
    - `npm --prefix nest-library run build` завершается с кодом 0.
    - `node .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-docs.cjs` печатает `DOCS OK` и завершается с кодом 0.
    - `node .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs` по-прежнему печатает `FILTER OK` (область теперь включает README и оба документа).
    - `grep -c "семь причин" docs/wire-contract.md` → `1`; `grep -c "фильтр, отказ транспорта —" docs/wire-contract.md` → `1`.
    - `grep -n "Это правило для ошибок приложения" docs/wire-contract.md` находит ровно одну строку, и её номер на единицу больше номера строки, которую находит `grep -n "берутся из двух таблиц" docs/wire-contract.md` (§3, сразу после пункта о двух таблицах).
  </acceptance_criteria>
  <done>Контракт провода описывает две семьи фильтра (§9) и семь причин уровня системы (§6); в §3 правило «`status` и `title` из двух таблиц» ограничено ошибками приложения одним пунктом со ссылкой на §9, без иных правок раздела; README описывает отказ транспорта и журнал, а его список из 39 случаев совпадает с выводом прогона; architecture называет 39/39; обе программы проверки зелёные; документы закоммичены.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| клиент → body-parser и маршрутизатор Express | недоверенные тело, `Content-Type`, кодировка и путь; отказы возникают до сценария и приходят в фильтр исключениями с текстом, который нельзя отдавать |
| фильтр → клиент (тело ошибки) | `type`, `title`, `detail`, `status` уходят наружу; текст исключения и стек — внутренности |
| фильтр → журнал сервера (stderr) | стек неизвестного исключения пишется оператору, не клиенту |
| реестр npm → `node_modules` | `npm ci` в свежем worktree |

## STRIDE Threat Register

ASVS level 1, блокирующий порог — `high`.

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-cdk-01 | Information Disclosure | `app-error-filter.ts` `toProblem`, ветка отказа транспорта (сообщения body-parser и маршрутизатора: `request entity too large`, `unsupported charset "…"`, `Failed to decode param '…'` с эхом пути, текст `SyntaxError`) | medium | mitigate | `detail` берётся только из закрытой таблицы `TRANSPORT_REJECTIONS` или `OTHER_REJECTION` (задача 1, шаг 3), к `.message` фильтр обращается один раз, в `describeFailure` для журнала (проверка 7 `check-filter.cjs`); каждый случай smoke для 400, 413 и 415 задаёт `hidden` с текстом исключения и точный `detail` (задачи 1–2) |
| T-cdk-02 | Information Disclosure | ветка INTERNAL (`toProblemDetails(INTERNAL_ERROR)`) | medium | mitigate | Ветка и тело прежние (`about:blank`, общий `detail`, без `errors`); случай smoke «storage failure 500» с `hidden` = маркер исключения остаётся; стек уходит только в `Logger.error` (stderr) |
| T-cdk-03 | Repudiation | журнал неизвестных сбоев (WR-01) | medium | mitigate | `this.logger.error(describeFailure(exception))` в ветке 5xx и неизвестного исключения (задача 1); `check-filter.cjs` (проверка 2) требует ровно одну запись `[AppErrorFilter]` со стеком маркера и ни одной записи про отказы 4xx |
| T-cdk-04 | Tampering | целостность статуса для мониторинга: клиентская ошибка как 5xx или серверная как 4xx | medium | mitigate | Отказом транспорта считается только `400 ≤ status < 500` (`isClientError` на константах `HttpStatus`); 5xx `HttpException` и всё без статуса идут в 500 с журналом; статус не выводится из таблицы кодов и не переопределяется причиной; таблицы кодов приложения байт в байт прежние (проверка 5 `check-filter.cjs`); случаи smoke 413 и 415 |
| T-cdk-05 | Spoofing | не-HTTP исключение изнутри сценария с числовым 4xx в `status` или `statusCode` (например, из сторонней библиотеки) получит ответ 4xx без журнала | low | accept | То же правило, что у `BaseExceptionFilter` Nest (`isHttpError`). Наш код результаты возвращает значениями, единственный `throw` в реплаере бросает `AppErrorException`, а её фильтр разбирает первой; адаптеры исключений со статусом не бросают |
| T-cdk-06 | Denial of Service | предел тела body-parser (100 КБ по умолчанию) | low | accept | Предел и настройки парсера не меняются; body-parser дочитывает отвергнутое тело до ответа; случай smoke 413 подтверждает отказ на 110 КБ |
| T-cdk-07 | Information Disclosure | содержимое журнала (стек может нести данные запроса из сообщения исключения; переводы строк в сообщении) | low | accept | Журнал — stderr процесса, доступен только оператору; секретов в эталоне нет; ASVS L1 требует запись ошибок, а не фильтрацию журнала |
| T-cdk-SC | Tampering | `npm ci --prefix nest-library` | low | mitigate | Новых пакетов нет; `npm ci` ставит ровно `package-lock.json` с проверкой integrity; `package.json` и `package-lock.json` не меняются — охраняется проверкой 8 `check-filter.cjs` и проверкой 6 `check-docs.cjs` |
</threat_model>

<verification>
Из корня checkout (в worktree сначала `npm ci --prefix nest-library`, если нет `nest-library/node_modules`):

1. `npm --prefix nest-library run build` — код 0.
2. `npm --prefix nest-library run smoke` — код 0, последняя строка `SMOKE PASSED 39/39`.
3. `node .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-filter.cjs` — `FILTER OK`, код 0.
4. `node .planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/check-docs.cjs` — `DOCS OK`, код 0.
5. Три коммита со scope `quick-261014-cdk` (fix, test, docs). PLAN, SUMMARY, STATE и обе программы проверки исполнитель не коммитит.
6. В SUMMARY отдельным пунктом отклонений записано: случай 415 шлёт `charset=iso-8859-1`, потому что `charset=utf-16` в Express 5.2.1 / body-parser 2.3.0 даёт 400, а не 415 (факт 3); `title` у отказов 400 и 404 стал фразой статуса (`Bad Request`, `Not Found`) по решению CR-01; в §3 контракта добавлен один пункт об области правила таблиц со ссылкой на §9 (указание владельца после планирования; решение называло только §6 и §9).
</verification>

<success_criteria>
- Решение CR-01 выполнено: две семьи в фильтре; статус отказа транспорта собственный; закрытая таблица по статусу из четырёх записей; `title` из `STATUS_CODES`; две новые причины в `ERROR_REASONS`; прочий 4xx — `about:blank`; таблицы «причина → статус» нет, 401 и 403 в коды приложения не переводятся.
- Решение WR-01 выполнено: 5xx и неизвестное исключение пишутся в журнал через `Logger` Nest (`stack ?? message`), тело ответа INTERNAL прежнее, отказы 4xx в журнал не пишутся.
- Решение IN-03 выполнено: у 400 нейтральный `detail` `Request is malformed`, одинаковый для тела и пути, без ветвления по тексту исключения.
- `docs/wire-contract.md` §6 и §9 обновлены по решению, §3 — одним пунктом об области правила таблиц со ссылкой на §9; README и `docs/architecture.md` согласованы с прогоном 39/39.
- Инварианты проекта целы: один `throw`, один `new Map`, комментариев нет, причины константами, литерал кода только в `app-error.ts`, пакеты не менялись.
</success_criteria>

<output>
Create `.planning/quick/261014-cdk-filtr-oshibok-po-resheniyu-cr-01-plyus-w/261014-cdk-SUMMARY.md` when done
</output>
