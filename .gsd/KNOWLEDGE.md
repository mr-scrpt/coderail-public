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
