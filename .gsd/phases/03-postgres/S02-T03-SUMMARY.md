---
id: T03
parent: S02
milestone: M003
key_files:
  - bookhub/apps/library/package.json
  - bookhub/apps/library/vitest.config.mts
  - bookhub/apps/library/test/smoke.ts
  - bookhub/apps/library/test/e2e/support/app.ts
  - bookhub/apps/library/test/e2e/support/problem.ts
  - bookhub/apps/library/test/e2e/app.test.ts
  - bookhub/apps/library/test/e2e/book.test.ts
  - bookhub/apps/library/test/e2e/loan.test.ts
  - bookhub/pnpm-lock.yaml
  - bookhub/apps/library/README.md
key_decisions:
  - listPath (адрес списка с поправками) положен в test/e2e/support/app.ts, а не в отдельный файл: список файлов support в плане — app.ts и problem.ts
  - Группы отказов параметров списка — it.each с $name и телом прямо в таблице, одной формой у книг и выдач; случай с токеном предыдущего ответа (pageToken=padded) — отдельный it
  - Списание Solaris для «POST /loans withdrawn book 400» — beforeAll вложенного describe прямо перед случаем, чтобы предыдущие случаи выдач видели книгу доступной, как в прежнем порядке smoke
  - Сверка имён с эталоном — по JSON-отчёту прогона, а не по vitest list: в Vitest 5 с typecheck list собирает статически и не раскрывает строки it.each
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T03: Сквозные проверки @project/library перешли из самописного test/smoke.ts в test/e2e на Vitest и supertest: book.test.ts (63), loan.test.ts (61), app.test.ts (1). Это те же 125 случаев с теми же именами и ожиданиями; проект e2e входит в test:memory, smoke.ts удалён

**Сквозные проверки @project/library перешли из самописного test/smoke.ts в test/e2e на Vitest и supertest: book.test.ts (63), loan.test.ts (61), app.test.ts (1). Это те же 125 случаев с теми же именами и ожиданиями; проект e2e входит в test:memory, smoke.ts удалён**

## What Happened

Шаг 1, эталон. До правки собрал приложение (`tsc -b`) и выполнил `PORT=0 node dist/test/smoke.js` из apps/library: SMOKE PASSED 125/125. Имена из строк `SMOKE n <имя> OK` сохранены в /tmp/t03-baseline-names.txt, вне репозитория: 125 имён, повторов нет.

Шаг 2, зависимости. `pnpm --filter @project/library add -D --save-exact supertest@7.3.1 @types/supertest@7.2.1`. Политика поставок пройдена, исключений возраста не понадобилось. Импорт `import request from "supertest"`. Тип сервера `App` берётся из `supertest/types`.

Шаг 3. Проект e2e в vitest.config.mts получил `env: { PORT: "0" }`: AppConfigModule разбирает PORT через zod при сборке модуля, а слушать порт supertest не требует.

Шаг 4, раскладка, как в плане.
- test/e2e/support/app.ts: `startApp()` вызывает createApp() из src/app.ts и `app.init()`; `startAppWith(token, value)` собирает приложение через `Test.createTestingModule({ imports: [AppModule] }).overrideProvider(token).useValue(value)` и вызывает `createNestApplication().init()`. Там же `MISSING_ID` и `listPath(collection, defaults, overrides)` — построитель адреса списка из прежнего smoke; поправка undefined убирает параметр.
- test/e2e/support/problem.ts: `expectProblem(response, expected)` проверяет через expect всё, что проверял `problemFaults`. Это content-type `application/problem+json`, статус ответа и тела, допустимые и обязательные ключи, title, type `urn:bookhub:error/<причина>` (без причины — `about:blank`), отсутствие скрытого текста отказа, instance, непустой detail, точный detail при необходимости, ровно одно нарушение field/code с message-строкой либо отсутствие errors. Там же константы title и detail. Счётчиков и вывода в консоль нет.
- book.test.ts: describe "books" — маршруты /books, включая битый JSON, массив, 413, 415, /books/%FF, списки и страницы, списание, журнал книги и POST /books/:id:bogus. Отдельный describe "books storage failure" поднимает своё приложение с BOOK_QUERIES, подменённым на всегда отказывающий объект, как прежний createFailingApp.
- loan.test.ts: маршруты /loans. В beforeAll файл создаёт через HTTP книги Dune, Dune Messiah, Neuromancer и Solaris. «POST /loans withdrawn book 400» лежит во вложенном describe "withdrawn book", чей beforeAll списывает Solaris через HTTP прямо перед случаем, как в прежнем порядке smoke: все случаи выдач до него видят Solaris доступной. Выдачи событий книги не пишут (вид события книги — только CREATED и WITHDRAWN), поэтому журнал книги в book.test.ts от разделения не меняется.
- app.test.ts: «GET /nope 404».

Шаг 5, перенос. Каждый check/checkProblem стал одним `it` с тем же именем. Группы отказов параметров списка — строками `it.each` с `$name`: 14 и 2 строки у книг, 15 у выдач. Падение «GET /books?pageToken=padded 400» берёт firstToken предыдущего случая, поэтому осталось отдельным it между двумя таблицами. Ожидания перенесены один к одному: статус, поля тела (toMatchObject по тем же полям, что сравнивал smoke), порядок (toEqual массивов title, memberId и kind), totalSize, nextPageToken. Условие «каждый элемент …» записано как `expect(items.filter(не совпадает)).toEqual([])`, то есть точно every. Состояние делится через переменные describe; случаи внутри файла идут подряд. Приложения закрываются в afterAll. Маркер отказа хранилища переименован в «e2e storage failure marker»; ответ от него не зависит. Обе формы — книги и выдачи — сведены к одному виду: тело it.each прямо в таблице, без помощника.

Шаг 6, сверка с эталоном. В Vitest 5 при включённом typecheck `vitest list --project e2e` собирает тесты статически: строки it.each не раскрываются (остаётся `$name`), записи typecheck дублируются (194 записи). Поэтому сверка сделана по второму пути плана, через JSON-отчёт прогона (`--reporter=json --outputFile=/tmp/t03-e2e.json`). Рантайм-записи: app 1, book 63, loan 61, всего 125 passed. Множество имён совпало с эталоном: missing=0, extra=0. Сводка Vitest показывает «Tests 222», потому что проверка типов считает каждую таблицу it.each одной записью (L009).

Шаг 7, уборка. smoke.ts удалён через `git rm`, dist/test/smoke.* — из рабочего дерева. В package.json script smoke убран, а шаг `node dist/test/check-imports.js` стоит последним прямо в test:legacy. test:memory = `PERSISTENCE=memory vitest run --project contract --project e2e`.

Документы. Путь test/smoke.ts был только в bookhub/apps/library/README.md. Правка минимальная:
- строка о PORT=0;
- описание test:memory;
- пятая ступень test:legacy стала check:imports;
- абзац о счётчике SMOKE FAILED заменён описанием test/e2e: файл на модуль, support/app.ts, support/problem.ts, второй экземпляр приложения для INTERNAL;
- раздел «Случаи прогона» указывает на test/e2e;
- строка списка файлов test/ заменена.

В docs/architecture.md (строка 12) и docs/idempotency.md (строка 92) «smoke» стоит словом, не путём, — оставлено для T05. В docs/wire-contract.md, bookhub/README.md и .claude/skills/symmetry упоминаний нет, файлы не менялись.

Проверка мутацией.
- dueAt продления в renew-loan.command-handler.ts сдвинут на +1000 мс: упал ровно «POST /loans/:id:renew 200».
- BLANK_TYPE в problem.ts испорчен: упал ровно «GET /books/:id storage failure 500».

Оба файла восстановлены, git diff по src пустой.

## Verification

Каждая проверка запущена отдельным вызовом gsd_exec, все вышли с кодом 0.
- Команды Verify плана: `cd bookhub && npx nx run library:test:memory`, `cd bookhub && npx nx run-many -t build lint test --output-style=static` и `test ! -e bookhub/apps/library/test/smoke.ts`.
- В run-many:
  - core 6, persistence-memory 26, library test:unit 87, library test:memory 240 (contract 18 и e2e 222 по счёту Vitest с typecheck), Type Errors no errors;
  - test:legacy: IMPORT CASES 12/12, BOUNDARY CASES 6/6, WORKSPACE 5 projects 6 edges, DOC PATH CASES 3/3, DOC PATHS 429 paths in 7 docs, IMPORTS 115 files;
  - lint всех частей зелёный.
- Отдельно `nx run-many -t test:memory -p @project/library` зелёный.
- Сверка с эталоном по JSON-отчёту прогона e2e: 125 passed (app 1, book 63, loan 61), множество имён совпало с 125 строками SMOKE OK прежнего прогона, missing=0, extra=0.
- Мутации (сдвиг dueAt продления, порча BLANK_TYPE) роняют ровно по одному ожидаемому случаю.
- С чистого листа (L005/L006/L008): `git ls-files -co` по bookhub, docs, .claude и spike скопированы во временный каталог; там `pnpm install --frozen-lockfile` и `nx run-many -t build lint test --skip-nx-cache` зелёные с теми же числами.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run library:test:memory` | 0 | ✅ pass | 2759ms |
| 2 | `cd bookhub && npx nx run-many -t test:memory -p @project/library --output-style=static` | 0 | ✅ pass | 1636ms |
| 3 | `cd bookhub && npx nx run-many -t build lint test --output-style=static` | 0 | ✅ pass | 3922ms |
| 4 | `node: vitest run --project e2e --reporter=json (PERSISTENCE=memory) — runtime entries per file, expects 125 passed` | 0 | ✅ pass | 1125ms |
| 5 | `test ! -e bookhub/apps/library/test/smoke.ts` | 0 | ✅ pass | 1ms |
| 6 | `node: vitest run --project e2e --reporter=json — 125 passed, names equal /tmp/t03-baseline-names.txt as a set (missing=0 extra=0)` | 0 | ✅ pass | 1107ms |
| 7 | `clean-copy: git ls-files -co bookhub docs .claude spike → tmp; pnpm install --frozen-lockfile; npx nx run-many -t build lint test --skip-nx-cache` | 0 | ✅ pass | 5653ms |

## Deviations

- Сверка шага 6 сделана по второму пути плана, через JSON-отчёт прогона вне репозитория, а не через `vitest list`: list не раскрывает строки it.each (`$name`) и дублирует записи typecheck.
- listPath живёт в support/app.ts; в плане для support перечислены только app.ts и problem.ts.
- Маркер отказа хранилища переименован в «e2e storage failure marker»; от маркера ответ не зависит.
- docs/architecture.md, docs/wire-contract.md, docs/idempotency.md и bookhub/README.md не менялись: пути test/smoke.ts в них нет, а слово «smoke» в architecture.md:12 и idempotency.md:92 смысловое (переписка — T05).

## Known Issues

- Сводка Vitest проекта e2e показывает «Tests 222», а не 250 и не 125: прогон даёт 125, проверка типов считает каждую таблицу it.each одной записью (дополнение к L009). Число случаев сверять по рантайм-записям JSON-отчёта.
- `vitest list --project e2e` при включённом typecheck выдаёт 194 записи с шаблонами `$name`; для перечня случаев он не годится.
- Nest пишет журнал запуска приложения в вывод тестов (по два приложения в book.test.ts); так было и в smoke.
- `pnpm install --offline` в чистой копии не находит supertest в локальном хранилище pnpm; без --offline с --frozen-lockfile установка проходит.

## Files Created/Modified

- `bookhub/apps/library/package.json`
- `bookhub/apps/library/vitest.config.mts`
- `bookhub/apps/library/test/smoke.ts`
- `bookhub/apps/library/test/e2e/support/app.ts`
- `bookhub/apps/library/test/e2e/support/problem.ts`
- `bookhub/apps/library/test/e2e/app.test.ts`
- `bookhub/apps/library/test/e2e/book.test.ts`
- `bookhub/apps/library/test/e2e/loan.test.ts`
- `bookhub/pnpm-lock.yaml`
- `bookhub/apps/library/README.md`
<!-- gsd:state-version=422:1 -->
