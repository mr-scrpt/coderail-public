---
id: S03
milestone: M003
status: draft
---

# S03: Выбор хранилища настройкой — Context (draft)

Решения приняты 2026-10-23 при обсуждении шага, который тогда был S02. По слову человека перед ним вставлен новый S02 «Проверки по слоям», и шаг стал S03.

## Decisions so far

1. **В схеме только готовые варианты.** В S03 zod-схема знает только `PERSISTENCE=memory`. `pglite` добавляется в S04, `postgres` с обязательным `DATABASE_URL` — в S05. В картах модулей `satisfies Record<PersistenceKind, Type>` только существующие наборы, без заглушек. Отказ «postgres без DATABASE_URL» перенесён в S05 (roadmap поправлен).
2. **Как выглядит ошибка настройки.** Схема проверяется до `NestFactory.create`. При ошибке печатается короткий текст через `z.prettifyError` (zod 4), без стека и сырого JSON, затем процесс завершается с кодом 1. Пример:
   ```
   Invalid environment:
   ✖ Invalid input: expected "memory"
     → at PERSISTENCE
   ```
3. **Отказ проверяется автоматически.** Набор `config-cases` по образцу `check-import-cases` и `check-doc-path-cases`: каждый случай запускает `node dist/src/main.js` с плохими переменными (без `PERSISTENCE`, `PERSISTENCE=pglite`, `PORT=abc`), ждёт код выхода 1 и сверяет напечатанный текст с эталоном `expected.txt`. Набор входит в `test`. S04 и S05 добавляют в него свои случаи.

## Pending
- Какие задачи Nx запускают проверки по хранилищу. Зависит от раскладки проверок, которую решает S02 «Проверки по слоям».
<!-- gsd:state-version=334:1 -->
