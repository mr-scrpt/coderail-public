---
id: S03
milestone: M003
status: ready
---

# S03: Выбор хранилища настройкой — Context

Решения 1–3 приняты 2026-10-23, когда шаг ещё назывался S02. Потом по слову человека перед ним вставили новый S02 «Проверки по слоям», и шаг стал S03. Решения 4–6 приняты 2026-10-24, после того как S02 закрыт: проверки уже на Vitest, есть уровни unit, contract, e2e, architecture и задача `test:memory`.

## Goal

Приложение выбирает хранилище одной переменной `PERSISTENCE` (пока есть только `memory`). Настройка проверяется zod-схемой до создания Nest, при ошибке печатается короткий текст и процесс выходит с кодом 1. Модули получают вариант через `register` и свои карты вариантов.

## Why this Slice

S04 (PGlite) и S05 (Postgres) добавляют варианты хранилища. Им нужно готовое место, куда вариант встаёт: схема, `AppModule.register`, `BookModule.register`/`LoanModule.register` и карты `satisfies Record<PersistenceKind, Type>`. Каждый новый вариант тогда сводится к тому, чтобы добавить набор, и он не соберётся, пока каждый модуль не даст свой набор. Если делать выбор вместе с первым новым хранилищем, это смешает риск механизма выбора с риском Drizzle.

## Scope

### In Scope

- **В схеме только готовые варианты (решение 1).** В zod-схеме `PERSISTENCE` задан через `z.discriminatedUnion("PERSISTENCE", ...)` и пока знает только `memory`. В картах модулей `satisfies Record<PersistenceKind, Type>` есть только существующие наборы, заглушек нет.
- **Как выглядит ошибка настройки (решение 2).** Схема проверяется в `main.ts` до `NestFactory.create`. При ошибке печатается текст `z.prettifyError` (zod 4) без стека и без сырого JSON, потом `process.exit(1)`. Пример:
  ```
  Invalid environment:
  ✖ Invalid input: expected "memory"
    → at PERSISTENCE
  ```
  Разобранный результат передаётся в `AppModule.register(...)` и в токены настройки. `process.env` второй раз нигде не читается: `AppConfigModule` больше не вызывает `envSchema.parse(process.env)` сам.
- **Тексты ошибок проверяет быстрый тест схемы (решение 4, меняет решение 3).** Это тест уровня unit без сборки: на вход схеме подаётся набор переменных, напечатанный текст `z.prettifyError` сверяется с эталоном-файлом (`toMatchFileSnapshot`). Случаи: нет `PERSISTENCE`, неизвестный вариант (`PERSISTENCE=pglite`), кривой порт (`PORT=abc`). Сюда же S04 и S05 добавят свои случаи (в S05 «postgres без DATABASE_URL»).
- **Запуск собранного процесса — один-два случая, задача `test:config` (решение 5).** Тест запускает `node dist/src/main.js` с плохими переменными и проверяет: код выхода 1, напечатан текст схемы, стека нет. Это доказывает, что отказ случается до старта Nest. Тесты лежат в своём уровне. Задача Nx `test:config` зависит от `build`, входит в `test` через `dependsOn`, её можно запустить отдельно: `pnpm nx run @apps/library:"test:config"`. От хранилища она не зависит, и в S04/S05 по вариантам её не повторяют.
- **Тесты хранилищ берут вариант через ту же схему (решение 6).** `test/contract/support/persistence-variant.ts` перестаёт читать `PERSISTENCE` сам и писать свои тексты ошибок («PERSISTENCE is not set…», `selectVariant`, `KNOWN_VARIANTS`). Вариант берётся из той же схемы и того же типа `PersistenceKind`, карта получает `satisfies Record<PersistenceKind, …>`. Когда в S04 появится `pglite`, без набора для него тесты не соберутся, как и модули. Причина — симметрия: один вопрос решается в одном месте одной формой.
- `AppModule.register(...)`, `BookModule.register` (сейчас `BookModule` без `register`), карта модулей хранения в приложении и карты вариантов в каждом модуле.
- Проверки, которые зависят от хранилища (contract и e2e), идут на memory в задаче `test:memory`. Smoke даёт те же ответы на тот же набор случаев.
- `PERSISTENCE=memory node dist/src/main.js` поднимает приложение через `AppModule.register`.

### Out of Scope

- Варианты `pglite` и `postgres`, `DATABASE_URL`, случай «postgres без DATABASE_URL» (это S04 и S05).
- Задачи `test:pglite` и `test:postgres`.
- Описание выбора `PERSISTENCE` в документах и README (это S07). Сюда попадает только то, без чего не проходят проверки документов.
- Проверка текстов ошибок запуском процесса на каждый случай. Отвергнуто: случаев будет прибавляться, а процесс нужен лишь для того, чтобы доказать, где происходит отказ.

## Constraints

- `docs/architecture.md` §7: переменные окружения читаются в одном месте, одной схемой. Пакеты хранилищ `process.env` не читают.
- Решение милстоуна «Выбор хранилища без ветвлений»: никаких тернарников `useClass: kind === ...` и никакой таблицы «вариант × модуль» в приложении. Приложение перечисляет только модули хранения, модули предметной области держат свои карты.
- Набор случаев и ответы smoke не меняются: test:memory зелёный с теми же 125 сквозными случаями.
- Эталоны (`expected`-файлы снимков) перечисляются в keyFiles задач, иначе в коммит они не попадут (урок из KNOWLEDGE).
- Отдельную задачу Nx с двоеточием запускать как `nx run @apps/library:"test:config"` или `nx run-many -t test:config`, не `nx run library:test:config` (урок про Nx 24).
- Симметрия (`.claude/skills/symmetry/SKILL.md`): у `BookModule.register` и `LoanModule.register` одна форма.

## Integration Points

### Consumes

- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts` — схема получает `PERSISTENCE` (discriminatedUnion), тип `PersistenceKind` выводится из неё.
- `bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts` — больше не разбирает `process.env` сам, получает готовый результат.
- `bookhub/apps/library/src/main.ts`, `src/app.ts` (`createApp`) — проверка до `NestFactory.create`, вывод `z.prettifyError`, код 1. `createApp` принимает разобранную настройку.
- `bookhub/apps/library/src/app.module.ts` — становится `AppModule.register(...)` с картой модулей хранения.
- `bookhub/apps/library/src/modules/book/book.module.ts`, `modules/loan/loan.module.ts` — `register` с вариантом и картой наборов.
- `bookhub/apps/library/test/e2e/support/app.ts` — `startApp`/`startAppWith` собирают приложение через ту же настройку.
- `bookhub/apps/library/test/contract/support/persistence-variant.ts` — переводится на схему.
- `bookhub/apps/library/vitest.config.mts`, `package.json` (цели `test`, `test:memory`) — новый уровень и задача `test:config`.

### Produces

- `PersistenceKind` и схема с `PERSISTENCE` — место, куда S04/S05 добавляют варианты.
- `AppModule.register`, `BookModule.register`, карты `satisfies Record<PersistenceKind, Type>` в модулях и в тестах contract.
- Unit-тест схемы с эталонами текстов ошибок — S04/S05 добавляют туда случаи.
- Задача `test:config` (запуск собранного процесса: код 1, нет стека) в составе `test`.

## Open Questions

- Как в `test:config` проверять «нет стека», если в тексте `z.prettifyError` есть строка `→ at PERSISTENCE`. Сейчас думаю так: признак стека — строки кадров вида `    at <функция> (<файл>:<строка>)` и `Error:`, их и проверять, а не любое «at». Решается в плане.
- Сколько случаев гонять запуском процесса, один или два. Сейчас думаю так: один случай на схему (нет `PERSISTENCE`) и, может быть, `PORT=abc`, чтобы показать, что проверка общая для всей настройки. Решается в плане.
- Где лежит тест схемы (unit) и эталоны: рядом с остальными unit-тестами по пути исходника (`test/unit/bootstrap/config/...`). Точный путь решается в плане по образцу S02.
<!-- gsd:state-version=485:1 -->
