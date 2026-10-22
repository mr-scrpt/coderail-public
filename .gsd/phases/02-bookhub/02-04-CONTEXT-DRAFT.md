---
id: S04
milestone: M002
status: draft
---

# S04: Документы описывают живое дерево — Context (draft)

## Решения человека (обсуждение 2026-10-22)

1. **README держит постоянный генератор с проверкой.** Скрипт строит списки и счёт случаев из живого дерева и живого лога smoke (D079) и вставляет их между метками `<!-- generated:<имя> -->` … `<!-- /generated:<имя> -->`. Проверка запускает генератор без записи и падает при расхождении; она входит в задачу `test`, поэтому `nx run-many -t build lint test` ловит устаревший README. Образец — GitLab `compile_docs` + `check_docs`.
2. **Два README.** Корневой `bookhub/README.md` (новый): раскладка, команды из корня, таблица частей (метка, от чего может зависеть, что внутри) генерируется из настроек Nx и `package.json`. README приложения описывает только приложение; раздел про `shared/` заменяется ссылкой на пакеты.
3. **Пути исправляются во всех документах, и их держит проверка.** `docs/` (architecture, wire-contract, idempotency и др.), оба README, скил symmetry. Проверка находит пути к файлам репозитория в обратных кавычках и ссылках и падает на несуществующих (`DOC PATH MISSING <док>:<строка> -> <путь>`). Образец — GitLab `scripts/lint-doc.sh` и проверка ссылок.
4. **Финальный приёмочный прогон — с чистого листа.** Удалить `node_modules/`, все `dist/`, память Nx; `pnpm install --frozen-lockfile`; `nx run-many -t build lint test --skip-nx-cache`; сверка лога smoke с логом до переезда (`02-01-smoke-diff.mjs`); поиск `nest-library` пуст; `nx graph` показывает ожидаемые связи. Вывод — в итог шага.

## Найдено при подготовке

- Генератора списков README в репозитории нет (в M001 списки сгенерированы один раз).
- README приложения устарел после S02: `src/shared/` (36 вхождений), `MACHINERY PASSED 25/25` (теперь 16 + 9).
- Старые пути `shared/...` в `docs/wire-contract.md` (32), `docs/architecture.md` (18), `.claude/skills/symmetry/examples.md` (2), `docs/idempotency.md` (1).
<!-- gsd:state-version=271:1 -->
