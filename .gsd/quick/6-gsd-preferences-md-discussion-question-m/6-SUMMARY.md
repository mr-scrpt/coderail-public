# Quick Task: в .gsd/PREFERENCES.md добавить блок discussion с question_mode: chat и удалить ключи верхнего уровня commit_policy и branch_model (gsd-pi 69d5ded3 их не знает и игнорирует); проверка — /gsd doctor и запуск gsd без предупреждений о PREFERENCES.md

**Date:** 2026-10-23
**Branch:** gsd-pi

## What Changed
- В заголовок `.gsd/PREFERENCES.md` добавлен блок `discussion: { question_mode: chat }`: обсуждения (`/gsd discuss` и вопросы discuss-промптов) идут обычным чатом, а не окнами выбора. Настройка есть только в сборке gsd-pi с PR #2980 (стоит 69d5ded3).
- Удалены ключи верхнего уровня `commit_policy: per-task` и `branch_model: single`. Их вписал старый gsd при первичной настройке; текущая сборка их не знает и пропускала с предупреждением, так что поведение не меняется.
- В текст под заголовком добавлена одна фраза о том, что обсуждения идут в чате и для этого нужна сборка с PR #2980.

## Files Modified
- `.gsd/PREFERENCES.md`

## Verification
- Разбор и проверка файла кодом установленной сборки (`parsePreferencesMarkdown` + `validatePreferences` из `dist/resources/extensions/gsd`): errors и warnings пустые, `discussion.question_mode` = `chat`, `getDiscussionQuestionMode()` = `chat`.
- Отрицательная проверка: та же проверка на версии файла из HEAD выдаёт оба предупреждения (`unknown preference key "commit_policy"` и `"branch_model"`), а режим вопросов там `dialog`. Значит, пустой список на новом файле что-то доказывает.
- MCP `gsd_doctor`: ok, 0 issues.
- Запуск `gsd headless doctor`: строк о PREFERENCES.md, `commit_policy`, `branch_model` и `unknown preference` нет. Сам doctor выходит с кодом 1 из-за проблем, не связанных с задачей и бывших до неё: несовпадение ревизии в проверке закрытого M001, незакоммиченные изменения в `.gsd/REQUIREMENTS.md` и `.gsd/phases/03-*`, большие файлы планирования, ожидающие проекции. Их не трогал.
- `gsd --version` — 1.22.0, сборка запускается.
