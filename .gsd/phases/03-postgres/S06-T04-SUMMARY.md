---
id: T04
parent: S06
milestone: M003
key_files:
  - bookhub/packages/core/src/pipeline.ts
  - bookhub/packages/core/test/unit/pipeline.test.ts
  - bookhub/packages/transport/http/src/operation-key-header.ts
  - bookhub/packages/transport/http/src/http-transport.module.ts
  - bookhub/packages/transport/http/src/validation-exception-factory.ts
  - bookhub/packages/transport/http/src/index.ts
  - bookhub/packages/transport/http/package.json
  - bookhub/apps/library/src/modules/book/application/constants/book.constant-operations.ts
  - bookhub/apps/library/src/modules/loan/application/constants/loan.constant-operations.ts
  - bookhub/apps/library/src/modules/book/application/commands/create-book.command.ts
  - bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command.ts
  - bookhub/apps/library/src/modules/loan/application/commands/create-loan.command.ts
  - bookhub/apps/library/src/modules/loan/application/commands/return-loan.command.ts
  - bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command.ts
  - bookhub/apps/library/src/modules/book/application/commands/create-book.command-handler.ts
  - bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts
  - bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts
  - bookhub/apps/library/src/modules/loan/application/commands/return-loan.command-handler.ts
  - bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command-handler.ts
  - bookhub/apps/library/src/modules/book/infrastructure/http/book.controller.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/http/loan.controller.ts
  - bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts
  - bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts
  - bookhub/apps/library/test/unit/modules/book/application/commands/create-book.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/book/application/commands/withdraw-book.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/loan/application/commands/create-loan.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/loan/application/commands/return-loan.command-handler.test.ts
  - bookhub/apps/library/test/unit/modules/loan/application/commands/renew-loan.command-handler.test.ts
  - bookhub/apps/library/test/e2e/support/command.ts
  - bookhub/apps/library/test/e2e/book.test.ts
  - bookhub/apps/library/test/e2e/loan.test.ts
key_decisions:
  - Описание claim (CommandClaim: operationKeys, operation, keyOf) идёт по состояниям блока до CommandBlockWritten. Команда хранит CommandParts { accept, transaction, claim, block, effects }, а конец собирает commandEnd в map. Объект OperationClaim (ключ и отпечаток) строится один раз до write; сам claim вызывается внутри work, поэтому при повторе транзакции идёт заново
  - Маппер запроса принимает header последним аргументом после path и dto: toCreateBookCommand(dto, header), toWithdrawBookCommand(path, header), toRenewLoanCommand(path, dto, header); тот же порядок у параметров маршрута
  - Все POST в smoke, включая :bogus (404), идут через postCommand: правило одно — каждый POST шлёт новый ключ
  - Отпечаток в тестовом ListOperationKeys не учитывает срок: срок проверяют пакеты хранилищ (T02, T03)
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: Команды пайплайна начинают блок с claim, а map и complete идут внутри write. Край требует Idempotency-Key (OperationKeyHeader/@OperationKey, validateCustomDecorators, isUuid → INVALID_UUID). Пять команд bookhub берут ключ операции; smoke шлёт новый UUID в каждой команде, и прежние ответы на трёх хранилищах не изменились

**Команды пайплайна начинают блок с claim, а map и complete идут внутри write. Край требует Idempotency-Key (OperationKeyHeader/@OperationKey, validateCustomDecorators, isUuid → INVALID_UUID). Пять команд bookhub берут ключ операции; smoke шлёт новый UUID в каждой команде, и прежние ответы на трёх хранилищах не изменились**

## What Happened

Ядро (packages/core/src/pipeline.ts). У CommandBlockStart остался один метод: claim(operationKeys, operation, keyOf). Он возвращает CommandBlockClaimed (приватное stage = "claimed") с load, ensure и write. Описание CommandClaim (operationKeys, operation, keyOf) проходит через CommandBlockChecked и CommandBlockWritten. transact команды собирает CommandParts { accept, transaction, claim, block, effects }. CommandTransacted и CommandAfter хранят части и шагов сразу не собирают; конец собирает commandEnd в map. Порядок: accept → transaction.write(claim → replayed: ok(сохранённый итог как Out) | err | claimed: блок → map → complete) → after по порядку, только если не replayed → ok(outcome). Отпечаток — operationFingerprint(ctx) от ctx на входе блока. При повторе транзакции work выполняется заново вместе с claim. У чтения изменений нет; transactAfter и mapAfter остались только для него. Комментарий у commandEnd объясняет, почему map идёт внутри write (D113, решение 3).

Проверки ядра (pipeline.test.ts). Тестовый ListOperationKeys хранит строки в ListTransaction.operations рядом с rows; снимок и откат покрывают оба массива. Прежние случаи команды получили .claim(...), в журналах появились claim и complete. Пять новых случаев:
- порядок claim/load/write/map/complete внутри write и effect после commit;
- повтор с тем же ключом отдаёт сохранённый итог без блока, map и after;
- REUSED: откат, блока и after нет;
- отказ блока: complete не вызывается, ключ после отката исполняется заново;
- writeAttempts 2: claim выполняется дважды.

Правил типа стало 14: у чтения нет claim; блок без claim не подходит transact; у начала блока нет load, ensure и write; claim после load нельзя; плюс прежние с claim.

Край (@packages/transport-http):
- новый operation-key-header.ts: OPERATION_KEY_HEADER, OperationKeyHeader (@IsUUID над @IsNotEmpty), OperationKey = createParamDecorator;
- у ValidationPipe validateCustomDecorators: true;
- CONSTRAINT_REASONS.isUuid → INVALID_UUID;
- экспорт из index;
- class-validator 0.15.1 в peerDependencies, описание пакета дополнено. Lockfile не изменился, проверено через pnpm install --frozen-lockfile.

Ни один DTO приложения не использует @IsUUID, своих декораторов параметров нет. Smoke с флагом validateCustomDecorators проходит без изменений в ожиданиях.

Приложение:
- book.constant-operations.ts (BOOK_OPERATIONS) и loan.constant-operations.ts (LOAN_OPERATIONS);
- пять схем команд получили .extend({ operationKey: z.uuid() }), normalize ключ не трогает;
- пять обработчиков получают @Inject(OPERATION_KEYS) вторым аргументом и начинают блок с .claim(this.operationKeys, <MODULE>_OPERATIONS.<ВИД>, (ctx) => ctx.command.operationKey);
- пять маршрутов команд берут @OperationKey() header: OperationKeyHeader;
- мапперы запроса кладут header[OPERATION_KEY_HEADER] в operationKey.

z.uuid() и IsUUID() (validator 'all') принимают одно и то же множество: версии 1–8, вариант 89ab, nil и max. Поэтому ключ, прошедший край, не падает в схеме.

Unit-проверки обработчиков:
- mock<OperationKeys> (claim → claimed, complete → ok);
- конструктор с новым аргументом;
- ключ в каждой команде;
- в случае успеха проверено, что complete получил операцию, ключ и итог;
- в каждом файле новый случай replayed: сохранённый итог, порты записи и чтения блока не вызываются, complete не вызывается.

Smoke. Новый apps/library/test/e2e/support/command.ts с postCommand(http, path), который ставит новый randomUUID() в Idempotency-Key. Все POST в book.test.ts (20) и loan.test.ts (26) переведены на него, включая создание книг в beforeAll выдач. git diff подтверждает, что изменились только строки запросов, а не ожидания.

Опыт на собранном приложении (memory):
- без заголовка — 400 REQUEST_VALIDATION_FAILED, errors [{ field: "Idempotency-Key", code: "FIELD_REQUIRED" }];
- "abc" — INVALID_UUID;
- повтор с тем же ключом и телом, отличающимся пробелами, — тот же 201 и то же тело;
- тот же ключ с другим title — 400 urn:bookhub:error/OPERATION_KEY_REUSED;
- в списке одна книга.

Документы не правились: это работа S07.

## Verification

Проверка задачи `cd bookhub && pnpm nx run-many -t build lint test` завершилась с кодом 0 при запущенном postgres из compose (profile native). Прошли:
- build и lint всех пакетов;
- core test:unit (pipeline с новыми случаями и 14 правилами типа);
- test:unit памяти и pglite, test:postgres пакета postgres;
- library: test:unit (116), test:memory, test:pglite, test:postgres, test:architecture, test:config и lint:docs.

Smoke на трёх хранилищах прошёл с ключом в каждой команде и прежними ожиданиями. Опыт края на собранном приложении подтвердил FIELD_REQUIRED, INVALID_UUID, повтор и OPERATION_KEY_REUSED.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && pnpm nx run-many -t build lint test` | 0 | ✅ pass | 34744ms |
| 2 | `node probe: Idempotency-Key edge on memory (missing, non-UUID, replay, reuse)` | 0 | ✅ pass | 239ms |

## Deviations

Нет. Правила типа в pipeline.test.ts записаны 14 строками @ts-expect-error: к прежним 8 добавлены 6 из плана (у чтения нет claim; блок без claim; у начала нет load, ensure и write; claim после load).

## Known Issues

Новых случаев smoke для ключа (повтор, REUSED, без заголовка, не-UUID, одновременные запросы, ключ create-loan на renew) пока нет, их добавляет T05. Пока это подтверждено только опытом на memory вне набора проверок. Ключ не нормализуется, поэтому один UUID в верхнем и нижнем регистре — два разных ключа (по плану). Документы idempotency.md §3 и architecture.md §6 ещё описывают прежний пайплайн, их переписывает S07.

## Files Created/Modified

- `bookhub/packages/core/src/pipeline.ts`
- `bookhub/packages/core/test/unit/pipeline.test.ts`
- `bookhub/packages/transport/http/src/operation-key-header.ts`
- `bookhub/packages/transport/http/src/http-transport.module.ts`
- `bookhub/packages/transport/http/src/validation-exception-factory.ts`
- `bookhub/packages/transport/http/src/index.ts`
- `bookhub/packages/transport/http/package.json`
- `bookhub/apps/library/src/modules/book/application/constants/book.constant-operations.ts`
- `bookhub/apps/library/src/modules/loan/application/constants/loan.constant-operations.ts`
- `bookhub/apps/library/src/modules/book/application/commands/create-book.command.ts`
- `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command.ts`
- `bookhub/apps/library/src/modules/book/application/commands/create-book.command-handler.ts`
- `bookhub/apps/library/src/modules/book/application/commands/withdraw-book.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/create-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/return-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/loan/application/commands/renew-loan.command-handler.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/book.controller.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/loan.controller.ts`
- `bookhub/apps/library/src/modules/book/infrastructure/http/mappers/book.mapper-request.ts`
- `bookhub/apps/library/src/modules/loan/infrastructure/http/mappers/loan.mapper-request.ts`
- `bookhub/apps/library/test/unit/modules/book/application/commands/create-book.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/book/application/commands/withdraw-book.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/create-loan.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/return-loan.command-handler.test.ts`
- `bookhub/apps/library/test/unit/modules/loan/application/commands/renew-loan.command-handler.test.ts`
- `bookhub/apps/library/test/e2e/support/command.ts`
- `bookhub/apps/library/test/e2e/book.test.ts`
- `bookhub/apps/library/test/e2e/loan.test.ts`
<!-- gsd:state-version=646:1 -->
