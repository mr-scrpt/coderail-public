---
id: T01
parent: S04
milestone: M003
key_files:
  - bookhub/packages/core/src/migrations.ts
  - bookhub/packages/core/src/index.ts
  - bookhub/packages/core/package.json
  - bookhub/packages/persistence/memory/src/memory-migrations.ts
  - bookhub/packages/persistence/memory/src/memory-persistence.module.ts
  - bookhub/packages/persistence/memory/src/index.ts
  - bookhub/packages/persistence/memory/package.json
  - bookhub/packages/persistence/memory/test/unit/memory-migrations.test.ts
key_decisions:
  - Договор миграций устроен как договор транзакции: интерфейс и Symbol-токен в одном файле ядра; исполнитель лежит в пакете технологии и поставляется тем же register, что и TRANSACTION
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: В ядре появился договор миграций Migrations/MIGRATIONS (pending/apply, только вперёд); MemoryPersistenceModule.register отдаёт пустой исполнитель MemoryMigrations

**В ядре появился договор миграций Migrations/MIGRATIONS (pending/apply, только вперёд); MemoryPersistenceModule.register отдаёт пустой исполнитель MemoryMigrations**

## What Happened

Сделано по плану (пути от bookhub/). 1) packages/core/src/migrations.ts — по образцу transaction.ts: интерфейс Migrations { pending(): Promise<readonly string[]>; apply(): Promise<readonly string[]> } и токен MIGRATIONS = Symbol("Migrations") в одном файле, без Nest/SQL/файлов; над интерфейсом однострочный комментарий «миграции только вперёд, отката нет» (решение 8). 2) core/src/index.ts — export * from "./migrations" в алфавитном порядке (после filter-bounds); в description core/package.json добавлено «договор миграций» сразу после «договор транзакции». 3) persistence/memory/src/memory-migrations.ts — @Injectable() MemoryMigrations implements Migrations, pending() и apply() возвращают []; комментарий: у памяти нет схемы, поэтому нет миграций. 4) memory-persistence.module.ts — провайдер { provide: MIGRATIONS, useClass: MemoryMigrations } рядом с TRANSACTION, MIGRATIONS в exports; src/index.ts экспортирует MemoryMigrations; description пакета — «пустой исполнитель миграций». 5) test/unit/memory-migrations.test.ts — два случая в форме memory-transaction.test.ts: pending() → [], apply() → [] и после apply pending снова []. Приложение не трогали: модуль global, MIGRATIONS приходит из register. Заметка о стиле: до этой задачи в src ядра и пакета памяти комментариев не было вовсе; комментарии добавлены, потому что их прямо требует план.

## Verification

Проверка из плана nx run-many -t build lint test:unit для @packages/core и @packages/persistence-memory прошла: 6/6 задач, кэш не использовался. Новый тест отдельно: 2 случая прошли и в рантайме, и в typecheck. Скрипт на node по собранному dist подтвердил: register({errorDomain}) содержит провайдер MIGRATIONS → MemoryMigrations и MIGRATIONS в exports; MIGRATIONS — symbol из @packages/core.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint test:unit -p @packages/core,@packages/persistence-memory` | 0 | ✅ pass | 1938ms |
| 2 | `cd bookhub/packages/persistence/memory && npx vitest run --project unit test/unit/memory-migrations.test.ts` | 0 | ✅ pass | 719ms |
| 3 | `cd bookhub/packages/persistence/memory && node -e 'require("reflect-metadata"); const c=require("@packages/core"); const m=require("./dist/src/index.js"); const d=m.MemoryPersistenceModule.register({errorDomain:"x"}); const p=d.providers.find(x=>x.provide===c.MIGRATIONS); if(!p||p.useClass!==m.MemoryMigrations||!d.exports.includes(c.MIGRATIONS)||typeof c.MIGRATIONS!=="symbol") process.exit(1); console.log("register provides+exports MIGRATIONS:", String(c.MIGRATIONS));'` | 0 | ✅ pass | 53ms |

## Deviations

Нет.

## Known Issues

Нет.

## Files Created/Modified

- `bookhub/packages/core/src/migrations.ts`
- `bookhub/packages/core/src/index.ts`
- `bookhub/packages/core/package.json`
- `bookhub/packages/persistence/memory/src/memory-migrations.ts`
- `bookhub/packages/persistence/memory/src/memory-persistence.module.ts`
- `bookhub/packages/persistence/memory/src/index.ts`
- `bookhub/packages/persistence/memory/package.json`
- `bookhub/packages/persistence/memory/test/unit/memory-migrations.test.ts`
<!-- gsd:state-version=646:1 -->
