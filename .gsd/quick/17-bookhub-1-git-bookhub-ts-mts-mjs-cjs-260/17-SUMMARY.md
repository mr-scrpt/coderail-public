# Quick Task 17: убрать комментарии из кода bookhub и запретить их проверкой

**Date:** 2026-10-26
**Branch:** gsd-pi

## What Changed
- Удалены все 246 комментариев в 77 отслеживаемых файлах bookhub `*.ts`, `*.mts`, `*.mjs` (файлов `*.cjs` нет) и 9 строк в трёх `*.sh` (shebang оставлен). Комментарии находил разбор `@typescript-eslint/parser`, а не grep, поэтому `//` внутри строк и URL не задеты. Остались 14 директив `@ts-expect-error` в `packages/core/test/unit/pipeline.test.ts` с пояснениями; `eslint-disable` в коде нет. spike/ и SQL-миграции не тронуты. Незакоммиченная правка `app.ts` взята как есть.
- Правило ESLint `local/no-comments` (`bookhub/eslint-rules/no-comments.mjs`), уровень error, на `**/*.{ts,mts,mjs}` со своим парсером TS: отчёт на любой комментарий, кроме директив `eslint-disable`, `eslint-enable`, `@ts-expect-error` и shebang.
- Образцы `apps/library/test/architecture/cases/comments/` (`line`, `block`, `directive`, `extensions` с `.mts` и `.mjs`) и тест `comments.test.ts` той же формы, что `layers.test.ts`: каталог на случай, ноль нарушений — провал. В `support/eslint.ts` уровень `comments`, общий `lintCaseOnOwnPaths` для слоёв и комментариев, образцы берутся с расширениями `.ts`, `.mts`, `.mjs`.
- `CLAUDE.md`: раздел «Без комментариев».
- Перенесено в `docs/architecture.md` (каждая причина одной фразой, без номеров решений):
  - §1 «Инструменты»: правило Nx берёт корень из `process.cwd()` и без графа молча пропускает файл, поэтому проверки правил переходят в корень и строят граф заново; образцы слоёв линтуются на своих путях, рабочей области — текстом; блок `no-restricted-imports` заменяет правило целиком, поэтому блоки приложения повторяют запрет глубокого импорта. Плюс описание `local/no-comments`.
  - §1 «Задачи Nx», `test:postgres`: без адреса прогон падает, а не пропускается; метка времени в имени базы (у `pg_database` нет времени создания), базы старше часа — остатки; предел имени 63 байта; шаблон готовится своим пулом (`CREATE DATABASE … TEMPLATE` не идёт при соединениях); Vitest изолирует модули файла, поэтому шаблон один на файл; `DROP DATABASE` ждёт контрольной точки, поэтому случаи пересоздают таблицу; подменяется только `Date`.
  - §1, `test:config`: дочерний процесс получает только `PATH` и переменные случая. `lint:docs`: `repository: false` в `.remarkrc.mjs`. Список проверок: `comments.test.ts`.
  - §3, общее: запросы над базовым `PgTable` с приведением строки (типы drizzle над `T` не сводятся), строка вставки без `GENERATED ALWAYS AS IDENTITY`, условие из двух сравнений шаблоном `sql`, потому что `and()` типизирован `SQL | undefined`.
  - §3, PGlite: контекст миграций закрывается до создания приложения, потому что держит папку данных; мигратор drizzle-orm, а не `drizzle-kit migrate` (читал бы свой конфиг и окружение); закрытие после `onModuleDestroy` остальных модулей.
  - §3, Postgres: источники пределов пула (Nomulus, GitLab); слушатель `error` у пула; `DrizzleQueryError` оборачивает только ошибку запроса; своё соединение для `pg_advisory_lock`, после ошибки не в пул; текст отказа миграций без адреса, `cause` не хранится; закрытие пула после `onModuleDestroy`; `claim` читает до вставки (`40001` → повтор → `replayed`); файл таблицы ключей берёт только `drizzle-orm/pg-core`.
  - §7: обобщённый `K` у карты хранилищ (TypeScript #30581); путь миграций от `__dirname` из `src` и из `dist/src`; `logger: false` контекста миграций выключает логгер на весь процесс, поэтому `createApp` задаёт `ConsoleLogger`, `abortOnError: false`; пароли в `01-roles.sh` — переменными `psql` литералами; справка `check:idempotency` (адрес аргументом или `BASE_URL`).
  - Не перенесено, потому что уже есть в `docs/`: уборка ключей и отказ уборки, текст ключа вместо `uuid`, срок Stripe, отпечаток, порядок равных ключей журнала, повтор только внешнего блока, номинальные состояния пайплайна, блокировка PGlite, источники `retry`. Остальное пересказывало код или касалось одного случая теста.

## Сверх буквы плана (решение исполнителя, на согласование)
- Цель `lint` у корневого проекта `bookhub` (`eslint eslint.config.mjs eslint-rules`) и `{workspaceRoot}/eslint-rules/**/*` во входах `lint` в `nx.json`. Без цели `eslint.config.mjs` не линтует ни один проект, и правило его бы не видело; без входа кэш Nx не замечал бы правку правила. Если не нужно — откатывается двумя строками.

## Замечания
- Скрипты `*.sh` ESLint не видит: комментарии там удалены один раз, новые ничто не остановит.
- Директива `eslint-disable local/no-comments` отключит и само правило; запрета на это нет.

## Files Modified
CLAUDE.md, docs/architecture.md, bookhub/eslint.config.mjs, bookhub/eslint-rules/no-comments.mjs (новый), bookhub/package.json, bookhub/nx.json, bookhub/apps/library/test/architecture/comments.test.ts (новый), bookhub/apps/library/test/architecture/cases/comments/** (новые), bookhub/apps/library/test/architecture/support/eslint.ts, 77 файлов кода и 3 скрипта `*.sh` (только удаление комментариев).

## Verification
- `npx nx run-many -t lint test:architecture --skip-nx-cache`: код 0, 8 проектов (lint:docs внутри lint).
- `npx nx run-many -t build test:unit test:memory test:pglite --skip-nx-cache`: код 0; после `pnpm start:infra` — `test:postgres test:config`: код 0; инфраструктура затем остановлена, как была.
- Разбор всех отслеживаемых и новых файлов: 14 комментариев, все `@ts-expect-error`; в `*.sh` только shebang.
- Красные проверки: временный комментарий в `apps/library/src/main.ts` — `eslint` выходит с кодом 1, `local/no-comments`; правило выключено — 4 случая `comments.test.ts` падают «образец не дал ни одного нарушения». Обе правки откатаны.
