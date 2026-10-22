---
id: S01
milestone: M002
status: ready
---

# S01: Рабочие области pnpm и имя bookhub — Context

## Goal

Эталон переезжает из `nest-library/` в `bookhub/apps/library/` на рабочих областях pnpm и получает одно имя `bookhub` везде, а smoke даёт 125/125 с тем же набором случаев, что до переезда (кроме базы адреса ошибок и домена).

## Why this Slice

Это первый и самый рискованный шаг милстоуна: двигаются все файлы и меняется менеджер пакетов. Он идёт отдельно от выноса общего кода в пакеты (S02), чтобы при падении smoke причина была одна — pnpm, новая папка или переименование, а не граница пакетов. После него S02 раскладывает `apps/library/src/shared/` по `packages/`, S03 ставит Nx поверх готовых рабочих областей.

## Scope

### In Scope

- Корень `bookhub/`: `pnpm-workspace.yaml`, корневой `package.json` с полем `packageManager` (точная версия pnpm), `pnpm-lock.yaml` вместо `package-lock.json`.
- Перенос всего `nest-library/` (src, test, tsconfig, README, package.json) в `bookhub/apps/library/` через `git mv`, чтобы `git log --follow` вёл историю.
- **`shared/` переезжает целиком в `bookhub/apps/library/src/shared/` без правки импортов** (решение человека, вариант А). В S02 он переезжает второй раз — по пакетам. Обещание милстоуна «ни один файл не переезжает дважды» уточняется: оно относится к следующим милстоунам (M003–M006), а не к шагам внутри M002. Уточнение записать в решения.
- Имя пакета приложения `@bookhub/library`.
- Переименование в коде: `ERROR_TYPE_BASE` `urn:nest-library:error` → `urn:bookhub:error` (`src/shared/infrastructure/http/problem-details.ts:6`, `test/smoke.ts:18`), `APP_ERROR_DOMAIN` `nest-library` → `bookhub` (`src/shared/kernel/error-reasons.ts:1`).
- **Старое имя заменяется везде вне `.gsd/` и бэкапов, без исключений и без пометки «раньше назывался»** (решение человека): `docs/tz.md` (Приложение B «Тестовый проект», путь `examples/nest-library/coderail/` и др.), `docs/milestone-2-brief.md`, `docs/architecture.md`, `docs/idempotency.md`, `docs/wire-contract.md` (адрес ошибок — изменение контракта провода), `.claude/skills/symmetry/SKILL.md` и `examples.md` (≈59 вхождений), README приложения (пути `nest-library/src/...` → `bookhub/apps/library/src/...`), корневой `README.md` при наличии упоминаний.
- Сверка smoke с логом до переезда (см. Constraints).

### Out of Scope

- Пакеты `@bookhub/core`, `@bookhub/transport-http`, `@bookhub/persistence-memory`, `workspace:*`, `tsc -b` по ссылкам проектов, переучивание `check-imports` на `@bookhub/*` — S02.
- Nx, ESLint, `@nx/enforce-module-boundaries` — S03.
- Переписывание `docs/architecture.md` под раскладку монорепозитория и генерация списков README из живого дерева (D079) — S04. В S01 документы только переименовываются и получают верные пути.
- Любое новое поведение, маршруты, сущности.

## Constraints

- **Доказательство «тот же набор случаев»** (решение человека): до первого переноса снять полный лог `smoke` (все три ступени) и сохранить его в материалах шага в `.gsd/` (не в код). После переезда сравнить программой: разрешена только замена базы адреса ошибок `urn:nest-library:error` → `urn:bookhub:error` и домена `nest-library` → `bookhub`; любая другая разница — провал. Проверка одноразовая для шага, постоянной проверкой в коде не становится.
- **pnpm ставится через mise** (решение человека), как остальные инструменты на машине; corepack в Node 26 отсутствует. Точная версия pnpm закреплена в `packageManager` корневого `package.json`.
- Критерий переименования: поиск `nest-library` по репозиторию вне `.gsd/` и `.gsd-backups/` пуст без исключений.
- Версии зависимостей точные, как сейчас (без `^`); pnpm должен сохранять точные версии.
- Импорты внутри приложения в S01 не меняются; `check-imports` и `check-machinery` проходят без правки правил (меняются только пути, если они зашиты).
- Сборка по-прежнему `tsc`; запуск приложения — `node dist/.../main.js`.
- `.gsd/` и бэкапы не переименовываются (история).
- Все изменения — только внутри работы GSD; симметрия решений — `CLAUDE.md`, `.claude/skills/symmetry/SKILL.md`.

## Integration Points

### Consumes

- `nest-library/` целиком — источник переноса.
- Лог `npm run smoke` до переезда — эталон для сверки.
- `docs/wire-contract.md` — контракт адреса ошибок, меняется база `type` и домен.
- mise — установка pnpm.

### Produces

- `bookhub/pnpm-workspace.yaml`, `bookhub/package.json` (`packageManager`), `bookhub/pnpm-lock.yaml`.
- `bookhub/apps/library/` с `package.json` `@bookhub/library`, `src/` (включая `src/shared/`), `test/`, `tsconfig.json`, `README.md` — вход для S02.
- Ответ с ошибкой `type: urn:bookhub:error/...`, домен `bookhub`.
- Документы и скил symmetry без старого имени.

## Open Questions

- Где лежат команды запуска (`build`, `smoke`, `check:*`): только в `apps/library/package.json` или также в корне через `pnpm -r` / `pnpm --filter` — решает планирование; критерий шага требует `pnpm install` и `pnpm -r build` в корне.
- Где в итоге живут `test/`-скрипты (в `apps/library` или в корне) — в S01 остаются в `apps/library/test/`; окончательно решают S02/S03.
- Место сверочного скрипта лога smoke — одноразовый инструмент шага в материалах `.gsd/`, форму выбирает планирование.
<!-- gsd:state-version=271:1 -->
