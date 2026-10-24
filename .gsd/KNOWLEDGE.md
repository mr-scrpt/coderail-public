# Project Knowledge

Append-only register of project-specific rules, patterns, and lessons learned.
Agents read this before every unit. Add entries when you discover something worth remembering.

## Rules

| # | Scope | Rule | Why | Added |
|---|-------|------|-----|-------|

## Patterns

| # | Pattern | Where | Notes |
|---|---------|-------|-------|
| P001 | Пакет технологии получает значения проекта при подключении: `XModule.register(options)` — глобальный DynamicModule, опции под Symbol-токеном (D092). Токен и тип опций лежат в файле класса, который их принимает в конструкторе (`MEMORY_PERSISTENCE_OPTIONS` в memory-store.ts, `HTTP_TRANSPORT_OPTIONS` в app-error-filter.ts), а не в файле модуля: иначе модуль и класс импортируют друг друга, и `@Inject(token)` при объявлении класса видит undefined. | — | — |
| P002 | Правила слоёв в bookhub/eslint.config.mjs (eslint-plugin-boundaries 7): `boundaries/dependencies` с default disallow, checkAllOrigins и checkInternals; срабатывает последняя подходящая политика, поэтому разрешения идут первыми, а запреты с message «<правило>: …» идут по возрастанию приоритета (adjacent-adapter → package → project-package → api-only-from-module → api → cross-module). У отказа по умолчанию текст «{{ from.element.type }}: …» — так получаются имена domain, application и infrastructure. Свободные файлы (корень src и *.module.ts) заданы в `boundaries/files`, @project/* помечены внешними через `flag-as-external`. | — | — |

## Lessons Learned

| # | What Happened | Root Cause | Fix | Scope |
|---|--------------|------------|-----|-------|
| L001 | Корпус файлов-проб нужно проверять гейтом дедупликации: файлы, идентичные после замены имени сущности, дают ложные совпадения; разводить формой, а не комментарием. | — | — | M001 |
| L002 | @nx/enforce-module-boundaries (Nx 24) определяет корень рабочей области по process.cwd(), а не по опции cwd у ESLint: вне каталога bookhub правило молча пропускается с предупреждением «No cached ProjectGraph». Имя пакета рабочей области Nx сопоставляет с проектом только через поля exports или main в его package.json; у @bookhub/library их нет, поэтому импорт этого пакета правило не видит. | — | — | project |
| L003 | Поправка к L002: у @bookhub/library теперь есть поле exports (цель dist/src/app.module, а не main, потому что main при импорте запускает сервер). Оно добавлено только ради того, чтобы @nx/enforce-module-boundaries находил проект по имени пакета; без него правило не видит импорт @bookhub/library. Граф проектов Nx берётся из кэша: после правки package.json правило видит изменение только после любого вызова nx. | — | — | project |
| L004 | Правило 3 проверки check:docs:paths (D090) считает живым каждый токен `*.ts` в обратных кавычках и ищет его по хвосту в bookhub/, поэтому файлы чужого TS-проекта («боевой» email-platform-services) и прежних раскладок падают. В документах bookhub такие имена пишутся именем модуля без пути и без .ts (`app-error.filter`, `kernel/field-reasons`), будущие файлы — заполнителем (`<tech>-book.repository.ts`), маска расширения — `*.ts`. | — | — | project |
| L005 | Коммит задачи в GSD индексирует только файлы из keyFiles итога (scopedStageTaskFiles в git-service.js), поэтому эталоны примеров-нарушений (expected.txt), не перечисленные в keyFiles, в коммит не попадают: рабочее дерево зелёное, а свежий клон падает (DOC PATH CASES FAILED missing). Каждый созданный файл, особенно эталон проверки, перечислять в keyFiles; приёмку «с чистого листа» проверять на дереве HEAD (git archive во временный каталог), а не только на рабочем дереве. | — | — | project |
| L006 | Приёмку с чистого листа проверять и на дереве HEAD (git archive): неотслеживаемые файлы дают ложно зелёный прогон; эталоны expected.txt нужно коммитить. | — | — | M002 |
| L007 | check:docs:paths (check-doc-paths.ts) проверяет каждый токен в обратных кавычках, начинающийся с bookhub/, docs/, spike/ или .claude/, по живому дереву на диске, поэтому путь к gitignored-файлу (например `bookhub/apps/library/.env`) на рабочем дереве зелёный, а в чистом клоне падает. Такие файлы в документах писать без пути (`.env`). | — | — | project |
| L008 | Приёмку «чистая копия» (git archive HEAD) проводить с собственной установкой зависимостей (pnpm install --offline --frozen-lockfile) в новом каталоге, а не с симлинком node_modules из рабочего дерева: относительные симлинки @project/* ведут в чужое дерево, и @nx/enforce-module-boundaries молча не находит нарушения (check-boundary-cases даёт 0/6). Отдельно: check-boundary-cases при запуске без nx (без кэша .nx) тоже тихо даёт 0/6, правка отложена как замечание на потом. | — | — | project |
| L009 | Встроенный typecheck Vitest 5 с typecheck.include на test/**/*.test.ts считает каждый файл дважды — прогоном и проверкой типов (строки «TS»): 13 случаев дают «Tests 26 passed». Число случаев сверять по числу it в рантайм-строках, а не по итогу Tests; ошибка типов идёт упавшим тестом файла и даёт код выхода 1. | — | — | project |
| L010 | Nx 24: если у проекта есть цель `test`, то `nx run library:test:unit` разбирается как project:target:configuration и запускает всю цель `test` со всеми её dependsOn, а не одну test:unit. Одну задачу запускают так: `npx nx run-many -t test:unit -p @project/library` или `npx nx run @project/library:"test:unit"`. | — | — | project |
| L011 | `nx run library:test:architecture` в Nx 24 разбирается как project:target:configuration — запускается цель `test` (с конфигурацией architecture), а не `test:architecture`. Отдельную цель с двоеточием запускать как `nx run-many -t test:architecture -p @project/library` или `nx run @project/library:"test:architecture"`. | — | — | project |
| L012 | Nx 24 читает `nx run library:lint:docs` как проект library, цель lint и конфигурацию docs, а не как цель lint:docs; то же с `library:test:architecture` (запускается test). Зелёным такой вызов выходит только потому, что lint и test зависят от этих задач. Чтобы запустить ровно одну задачу с двоеточием, пиши полное имя проекта: `npx nx run @project/library:lint:docs`. | — | — | project |
| L013 | PGlite/Postgres: после нарушения ограничения внутри транзакции она прервана (25P02), и прочитать строку уже нельзя. Поэтому PgliteTable.update читает текущую строку до UPDATE … WHERE id AND guard, а не «вторым чтением» после него: чтение до записи нужно, чтобы построить violation над { ...текущая, ...patch }, и тот же порядок у MemoryTable.update. | — | — | project |
| L014 | NestFactory.create/createApplicationContext с logger: false вызывает Logger.overrideLogger(false) на весь процесс, и следующий NestFactory.create без опции logger его не восстанавливает: статические Logger (в т.ч. AppErrorFilter для 500) молчат. Поэтому createApp в apps/library/src/app.ts задаёт logger: new ConsoleLogger() явно — контекст миграций в main.ts открывается раньше с logger: false. | — | — | project |
