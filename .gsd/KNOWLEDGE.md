# Project Knowledge

Append-only register of project-specific rules, patterns, and lessons learned.
Agents read this before every unit. Add entries when you discover something worth remembering.

## Rules

| # | Scope | Rule | Why | Added |
|---|-------|------|-----|-------|

## Patterns

| # | Pattern | Where | Notes |
|---|---------|-------|-------|

## Lessons Learned

| # | What Happened | Root Cause | Fix | Scope |
|---|--------------|------------|-----|-------|
| L001 | Корпус файлов-проб нужно проверять гейтом дедупликации: файлы, идентичные после замены имени сущности, дают ложные совпадения; разводить формой, а не комментарием. | — | — | M001 |
| L002 | @nx/enforce-module-boundaries (Nx 24) определяет корень рабочей области по process.cwd(), а не по опции cwd у ESLint: вне каталога bookhub правило молча пропускается с предупреждением «No cached ProjectGraph». Имя пакета рабочей области Nx сопоставляет с проектом только через поля exports или main в его package.json; у @bookhub/library их нет, поэтому импорт этого пакета правило не видит. | — | — | project |
| L003 | Поправка к L002: у @bookhub/library теперь есть поле exports (цель dist/src/app.module, а не main, потому что main при импорте запускает сервер). Оно добавлено только ради того, чтобы @nx/enforce-module-boundaries находил проект по имени пакета; без него правило не видит импорт @bookhub/library. Граф проектов Nx берётся из кэша: после правки package.json правило видит изменение только после любого вызова nx. | — | — | project |
| L004 | Правило 3 проверки check:docs:paths (D090) считает живым каждый токен `*.ts` в обратных кавычках и ищет его по хвосту в bookhub/, поэтому файлы чужого TS-проекта («боевой» email-platform-services) и прежних раскладок падают. В документах bookhub такие имена пишутся именем модуля без пути и без .ts (`app-error.filter`, `kernel/field-reasons`), будущие файлы — заполнителем (`<tech>-book.repository.ts`), маска расширения — `*.ts`. | — | — | project |
| L005 | Коммит задачи в GSD индексирует только файлы из keyFiles итога (scopedStageTaskFiles в git-service.js), поэтому эталоны примеров-нарушений (expected.txt), не перечисленные в keyFiles, в коммит не попадают: рабочее дерево зелёное, а свежий клон падает (DOC PATH CASES FAILED missing). Каждый созданный файл, особенно эталон проверки, перечислять в keyFiles; приёмку «с чистого листа» проверять на дереве HEAD (git archive во временный каталог), а не только на рабочем дереве. | — | — | project |
| L006 | Приёмку с чистого листа проверять и на дереве HEAD (git archive): неотслеживаемые файлы дают ложно зелёный прогон; эталоны expected.txt нужно коммитить. | — | — | M002 |
