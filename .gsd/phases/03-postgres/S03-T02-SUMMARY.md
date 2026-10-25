---
id: T02
parent: S03
milestone: M003
key_files:
  - bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-persistence.txt
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/unknown-persistence.txt
  - bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/invalid-port.txt
  - bookhub/apps/library/test/contract/support/persistence-variant.ts
key_decisions:
  - Имя файла эталона — явная третья колонка таблицы it.each, чтобы S04/S05 добавляли случай одной строкой
  - Сужение типа ошибки в тесте через if (!parsed.success) после expect(parsed.success).toBe(false) — та же форма, что в main.ts и e2e-поддержке; non-null assertion в тестах проекта не используется
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: Тексты отказа настройки сверяет unit-тест схемы с тремя эталонами-файлами; contract-поддержка берёт вариант хранилища из persistenceSchema и бросает тот же текст formatEnvError вместо своих сообщений

**Тексты отказа настройки сверяет unit-тест схемы с тремя эталонами-файлами; contract-поддержка берёт вариант хранилища из persistenceSchema и бросает тот же текст formatEnvError вместо своих сообщений**

## What Happened

1. Создан test/unit/bootstrap/config/env.schema-config.test.ts (раскладка повторяет src, импорт по алиасу @apps/library/bootstrap/config/env.schema-config). Положительный случай: { PORT: "3000", PERSISTENCE: "memory", OTHER: "x" } разбирается в { PORT: 3000, PERSISTENCE: "memory" }. Отказы — таблица it.each [имя, env, файл эталона]: без PERSISTENCE, PERSISTENCE=pglite, PORT=abc. В каждом случае сначала expect(parsed.success).toBe(false), затем toMatchFileSnapshot("./__snapshots__/env.schema-config/<файл>"). S04/S05 добавят свои случаи строкой таблицы.
2. Эталоны записал первый локальный прогон без CI ("Snapshots 3 written"). Проверил каждый файл: missing-persistence.txt и unknown-persistence.txt — `Invalid environment:` / `✖ Invalid discriminator value. Expected 'memory'` / `  → at PERSISTENCE`; invalid-port.txt — `Invalid environment:` / `✖ Invalid input: expected number, received NaN` / `  → at PORT`. Завершающего перевода строки в файлах нет; форматтера и .editorconfig в репозитории нет, так что его никто не допишет. Повторный прогон с CI=1 (эталоны только сверяются) зелёный: 93 случая.
3. В test/contract/support/persistence-variant.ts убраны KNOWN_VARIANTS, isPersistenceVariant, selectVariant и оба собственных текста ошибок. Карта PERSISTENCE_VARIANTS теперь `satisfies Record<PersistenceKind, () => PersistencePorts>` (раньше было Record<string, …>). Вариант читается так: persistenceSchema.safeParse(process.env), при отказе throw new Error(formatEnvError(parsed.error)), затем export const createPersistence = PERSISTENCE_VARIANTS[parsed.data.PERSISTENCE]. Это та же форма, что readEnv в test/e2e/support/app.ts и проверка в main.ts. PersistencePorts, набор memory и экспорт createPersistence не изменились.
4. Ручная проверка: `PERSISTENCE=pglite npx vitest run --project contract` — 4 файла, которые импортируют поддержку, падают с `Error: Invalid environment:` / `✖ Invalid discriminator value. Expected 'memory'` / `→ at PERSISTENCE`. Старых текстов («is not set», «not a known») в выводе нет. Остальные 4 файла contract поддержку не импортируют и проходят.
Отступление в мелочи: в тесте тип ошибки сужается через `if (!parsed.success)` вокруг сверки с эталоном, как в main.ts и e2e-поддержке. Утверждение `!` в тестах проекта нигде не используется. Сначала по-прежнему идёт expect(parsed.success).toBe(false), так что если схема вдруг примет вход, тест упадёт.

## Verification

test:unit (16 файлов, 93 случая, typecheck без ошибок), test:memory (14 файлов, 240 случаев), lint и test:architecture (41 случай) зелёные. Повторный unit с CI=1 проходит без записи эталонов. Все test -f / grep из Verify дают 0. Ручной отказ contract при PERSISTENCE=pglite показывает текст схемы.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t test:unit -p @apps/library --skip-nx-cache 2>&1 | tail -12` | 0 | ✅ pass | 1883ms |
| 2 | `cd bookhub && npx nx run-many -t test:memory -p @apps/library --skip-nx-cache --output-style=static 2>&1 | grep -E "Test Files|Tests |Type Errors|Successfully|failed" ` | 0 | ✅ pass | 2162ms |
| 3 | `cd bookhub && npx nx run-many -t lint -p @apps/library --skip-nx-cache --output-style=static 2>&1 | tail -6` | 0 | ✅ pass | 1547ms |
| 4 | `cd bookhub/apps/library && CI=1 npx vitest run --project unit 2>&1 | grep -E "Snapshots|Test Files|Tests "` | 0 | ✅ pass | 987ms |
| 5 | `cd bookhub/apps/library && PERSISTENCE=pglite npx vitest run --project contract 2>&1 | grep -E "Invalid environment|Expected 'memory'|at PERSISTENCE|is not set|not a known|Test Files" | sort | uniq -c` | 0 | ✅ pass | 957ms |
| 6 | `test -f bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-persistence.txt` | 0 | ✅ pass | 2ms |
| 7 | `grep -q 'at PERSISTENCE' bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/unknown-persistence.txt` | 0 | ✅ pass | 2ms |
| 8 | `grep -q 'at PORT' bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/invalid-port.txt` | 0 | ✅ pass | 2ms |
| 9 | `! grep -qE 'KNOWN_VARIANTS|is not set|not a known' bookhub/apps/library/test/contract/support/persistence-variant.ts` | 0 | ✅ pass | 2ms |
| 10 | `grep -q 'satisfies Record<PersistenceKind' bookhub/apps/library/test/contract/support/persistence-variant.ts` | 0 | ✅ pass | 3ms |
| 11 | `cd bookhub && npx nx run-many -t test:architecture -p @apps/library --skip-nx-cache --output-style=static 2>&1 | grep -E "Test Files|Tests |Successfully|failed"` | 0 | ✅ pass | 2272ms |

## Deviations

По существу без отступлений от плана. Мелочь: имена эталонов задаются колонкой таблицы, а сверка с эталоном стоит внутри if (!parsed.success) для сужения типа.

## Known Issues

None.

## Files Created/Modified

- `bookhub/apps/library/test/unit/bootstrap/config/env.schema-config.test.ts`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/missing-persistence.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/unknown-persistence.txt`
- `bookhub/apps/library/test/unit/bootstrap/config/__snapshots__/env.schema-config/invalid-port.txt`
- `bookhub/apps/library/test/contract/support/persistence-variant.ts`
<!-- gsd:state-version=567:1 -->
