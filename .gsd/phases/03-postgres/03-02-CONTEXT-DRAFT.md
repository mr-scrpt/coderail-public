---
id: S02
milestone: M003
status: draft
---

# S02: Проверки по слоям — Context (draft)

## Decisions so far

1. **Место проверок.** Отдельное дерево `test/`, повторяющее дерево `src/` (Nomulus `core/src/test/java/google/registry`, eshop `Ordering.UnitTests/Domain`, `Application`). Каталог видов (§6) описывает только `src/`; рядом с кодом проверки не кладутся.
2. **Запускатель — Vitest на всех уровнях.** Задачи Nx создаёт плагин `@nx/vitest`; метаданные декораторов для DI Nest — `unplugin-swc` (флаг `emitDecoratorMetadata` из tsconfig). Jest и `node:test` отвергнуты.
3. **Уровни проверок.** Модульные (домен как есть; сценарии с подменёнными портами), договор хранилища (одна проверка порта на каждом хранилище; Postgres — Testcontainers), сквозные (приложение целиком, HTTP через supertest), архитектурные (ESLint). Браузерные (Playwright) — только когда появится интерфейс.
4. **Никакой самоделки, без винегрета (прямое слово человека).** Все проверки приводятся к выбранным инструментам, прежние скрипты рядом не остаются: smoke → Vitest + supertest; `check-pipeline` (ядро) и `check-machinery` (пакет памяти, приложение) → Vitest; наборы `*-cases` → тесты Vitest (ESLint на образце с нарушением, тест ждёт ошибку).
5. **Слои внутри приложения — `eslint-plugin-boundaries`**, проекты — `@nx/enforce-module-boundaries`; оба в `lint`. `check-imports` уходит. Раскладка §1 не меняется. Отвергнуты: слой как проект Nx, dependency-cruiser.
6. **Пути в документах — `remark-validate-links`** отдельной задачей lint для документов; около 470 путей в обратных кавычках один раз переписываются ссылками markdown. `check-doc-paths` и `doc-path-cases` уходят. Проверка нужна: документы — источник истины, агент идёт по путям читать код (D090 нашла 87 мёртвых путей).
7. **Генератор README (`readme-blocks`) убирается.** Список случаев не дублируется в README: README ссылается на файл проверки (ссылку стережёт `remark-validate-links`); таблицу частей показывает Nx (`nx show projects`, `nx graph`). `readme-cases` уходят.
8. **`check-workspace` убирается.** Связи и метки стережёт правило Nx; настройки `nx.json` видны при обзоре правки.
9. **Уровень по пути файла.** `test/unit/...` (повторяет `src/`), `test/contract/...` (повторяет `src/`), `test/e2e/<module>.test.ts`, `test/architecture/...`; окончание `.test.ts`; в Vitest каждый уровень — свой проект (`projects`, `include` по папке).
10. **Задачи Nx.** `test:unit`, `test:architecture` — один раз; `test:memory` = contract + e2e при `PERSISTENCE=memory`; позже `test:pglite`, `test:postgres`; `test` собирает всё через `dependsOn`. Проверка не знает хранилища, вариант приходит настройкой; без Docker падает только `test:postgres`.
11. **Подмена портов — `vitest-mock-extended`** (`mock<LoanRepository>()`, аналог eshop `Substitute.For<>`); сценарий создаётся через `new`, без сборки Nest.
12. Раскладка проверок записывается новым разделом в `docs/architecture.md`, чтобы её повторяли все приложения.

## Pending
- S01 UAT FAIL (0/6 в git archive) — разобрать отдельно через `/gsd debug`.
- Подтверждение записи итога.
<!-- gsd:state-version=411:1 -->
