---
id: T01
parent: S03
milestone: M003
key_files:
  - bookhub/apps/library/src/bootstrap/config/env.schema-config.ts
  - bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts
  - bookhub/apps/library/src/main.ts
  - bookhub/apps/library/src/app.ts
  - bookhub/apps/library/src/app.module.ts
  - bookhub/apps/library/src/modules/book/book.module.ts
  - bookhub/apps/library/src/modules/loan/loan.module.ts
  - bookhub/apps/library/test/e2e/support/app.ts
  - bookhub/apps/library/.env.example
key_decisions:
  - Запись карты PERSISTENCE_MODULES — `memory: (_env) => …`: под satisfies функция без параметра не принимает вызов с env, а параметр получает тип Extract<Env, {PERSISTENCE: K}> из контекста
  - LoanModule.register: параметр wiring переименован в options, чтобы форма совпадала с BookModule.register
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Хранилище выбирается переменной PERSISTENCE (пока только memory): main.ts проверяет всю настройку zod-схемой до NestFactory.create и выходит с кодом 1 и текстом z.prettifyError; AppModule.register, AppConfigModule.register, BookModule.register и LoanModule.register получают разобранную настройку, модули книг и выдач берут классы хранилища из своих карт BOOK_PERSISTENCE и LOAN_PERSISTENCE (satisfies Record<PersistenceKind, …>)

**Хранилище выбирается переменной PERSISTENCE (пока только memory): main.ts проверяет всю настройку zod-схемой до NestFactory.create и выходит с кодом 1 и текстом z.prettifyError; AppModule.register, AppConfigModule.register, BookModule.register и LoanModule.register получают разобранную настройку, модули книг и выдач берут классы хранилища из своих карт BOOK_PERSISTENCE и LOAN_PERSISTENCE (satisfies Record<PersistenceKind, …>)**

## What Happened

Всё сделано по плану в bookhub/apps/library.
1) В env.schema-config.ts появились persistenceSchema (discriminatedUnion по PERSISTENCE, единственный вариант literal "memory"), envSchema = object({PORT}).and(persistenceSchema) без значений по умолчанию, типы Env и PersistenceKind и formatEnvError(error) → `Invalid environment:\n${z.prettifyError(error)}`.
2) AppConfigModule стал DynamicModule с register(env): провайдер SERVER_CONFIG через useValue { port: env.PORT } satisfies ServerConfig. process.env и envSchema.parse из него ушли.
3) main.ts на верхнем уровне вызывает envSchema.safeParse(process.env); при ошибке печатает console.error(formatEnvError(...)) и вызывает process.exit(1) до createApp. Дальше идёт bootstrap(parsed.data) → createApp(env). listen, SIGTERM и catch не менялись. В src process.env остался только в main.ts.
4) createApp(env) вызывает NestFactory.create(AppModule.register(env)).
5) В AppModule.register(env) стоит карта PERSISTENCE_MODULES с satisfies { [K in PersistenceKind]: (env: Extract<Env, {PERSISTENCE: K}>) => DynamicModule }. Один объект book = BookModule.register({persistence}) передаётся и в imports приложения, и в LoanModule.register({persistence, imports: [book], providers: [привязка LOAN_BOOK_QUERIES]}).
6–7) BookModule и LoanModule устроены одинаково: интерфейсы BookPersistence/LoanPersistence с полями repository, queries, eventRepository, eventQueries (Type<порт>), карты BOOK_PERSISTENCE/LOAN_PERSISTENCE с satisfies Record<PersistenceKind, …> стоят между импортами и @Module, register(options) берёт `const persistence = MAP[options.persistence]`, провайдеры портов получают useClass из карты. Параметр LoanModule.register переименован из wiring в options, чтобы совпадать с BookModule.
8) В test/e2e/support/app.ts локальная readEnv() разбирает process.env той же схемой и при ошибке бросает Error(formatEnvError(...)). startApp вызывает createApp(readEnv()), startAppWith собирает модуль через AppModule.register(readEnv()).
9) В .env.example добавлена строка PERSISTENCE=memory.
Contract-поддержка (persistence-variant.ts) не тронута: это T02.

Первая сборка упала с TS2554: под satisfies у записи `memory: () => …` выводится тип без параметра, и вызов PERSISTENCE_MODULES[env.PERSISTENCE](env) не проходит. Запись стала `memory: (_env) => …`: параметр получает тип варианта из контекста satisfies, ESLint это пропускает. Форма вызова (env) из плана сохранена.

## Verification

Проверки плана запускались по одной через gsd_exec:
- nx run-many -t build lint и nx run-many -t test:memory завершились с кодом 0;
- все семь grep-проверок прошли.

Сквозных случаев 125 прогоном: app 1, book 63, loan 61. Это видно из JSON-отчёта vitest; итоговое «222 passed» включает ещё 97 записей проверки типов. Contract — 18 passed.

Запуск руками:
- PORT=3000 node dist/src/main.js без PERSISTENCE печатает «Invalid environment: ✖ Invalid discriminator value. Expected 'memory' → at PERSISTENCE» и выходит с кодом 1, стека нет;
- PERSISTENCE=pglite PORT=abc выдаёт обе ошибки сразу (PORT и PERSISTENCE), код 1;
- PERSISTENCE=memory PORT=3917 печатает «Nest application successfully started», GET /books отвечает HTTP-ответом приложения;
- grep -rln process.env src находит только src/main.ts.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && npx nx run-many -t build lint -p @apps/library` | 0 | ✅ pass | 1520ms |
| 2 | `cd bookhub && npx nx run-many -t test:memory -p @apps/library` | 0 | ✅ pass | 2138ms |
| 3 | `! grep -q 'process.env' bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts` | 0 | ✅ pass | 2ms |
| 4 | `! grep -q 'process.env' bookhub/apps/library/src/app.module.ts` | 0 | ✅ pass | 3ms |
| 5 | `! grep -q 'process.env' bookhub/apps/library/src/app.ts` | 0 | ✅ pass | 2ms |
| 6 | `grep -q 'formatEnvError' bookhub/apps/library/src/main.ts` | 0 | ✅ pass | 2ms |
| 7 | `grep -q 'satisfies Record<PersistenceKind' bookhub/apps/library/src/modules/book/book.module.ts` | 0 | ✅ pass | 2ms |
| 8 | `grep -q 'satisfies Record<PersistenceKind' bookhub/apps/library/src/modules/loan/loan.module.ts` | 0 | ✅ pass | 2ms |
| 9 | `grep -q 'PERSISTENCE=memory' bookhub/apps/library/.env.example` | 0 | ✅ pass | 2ms |
| 10 | `bash -c 'cd bookhub/apps/library && PORT=3000 node dist/src/main.js; test $? -eq 1'` | 0 | ✅ pass | 140ms |

## Deviations

Одна мелкая правка ради типов: в карте app.module.ts запись `memory: () => …` из плана стала `memory: (_env) => …`. Иначе TS2554 при вызове PERSISTENCE_MODULES[env.PERSISTENCE](env), который план тоже задаёт. Решение исполнителя, суть плана не меняется.

## Known Issues

Когда в S04 появится второй вариант, вызов PERSISTENCE_MODULES[env.PERSISTENCE](env) по объединению функций потребует пересечения параметров и не пройдёт проверку типов. S04 придётся сузить env по варианту (switch или вспомогательная функция). Автоматическая проверка отказа схемы через config-cases — задача T03.

## Files Created/Modified

- `bookhub/apps/library/src/bootstrap/config/env.schema-config.ts`
- `bookhub/apps/library/src/bootstrap/config/app-config.module-config.ts`
- `bookhub/apps/library/src/main.ts`
- `bookhub/apps/library/src/app.ts`
- `bookhub/apps/library/src/app.module.ts`
- `bookhub/apps/library/src/modules/book/book.module.ts`
- `bookhub/apps/library/src/modules/loan/loan.module.ts`
- `bookhub/apps/library/test/e2e/support/app.ts`
- `bookhub/apps/library/.env.example`
<!-- gsd:state-version=494:1 -->
