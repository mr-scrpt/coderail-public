---
id: T05
parent: S06
milestone: M003
key_files:
  - bookhub/apps/library/package.json
  - bookhub/pnpm-lock.yaml
  - bookhub/apps/library/src/bootstrap/schedule/operation-keys.task-schedule.ts
  - bookhub/apps/library/src/bootstrap/schedule/schedule.module-schedule.ts
  - bookhub/apps/library/src/app.module.ts
  - bookhub/apps/library/test/unit/bootstrap/schedule/operation-keys.task-schedule.test.ts
  - bookhub/apps/library/test/e2e/support/command.ts
  - bookhub/apps/library/test/e2e/loan.test.ts
  - bookhub/apps/library/test/e2e/book.test.ts
key_decisions:
  - @nestjs/schedule 6.1.3 точной версией: последняя с поддержкой Nest 11, проходит minimumReleaseAge
  - Уборка подключена отдельным AppScheduleModule только в AppModule.register; контекст миграций расписание не берёт
  - Ошибка sweep не перехватывается: её логирует Nest, следующий вызов идёт по расписанию
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T05: Уборка ключей операции по @Interval раз в час (@nestjs/schedule 6.1.3, OperationKeysSweepTask в AppScheduleModule) и новые случаи smoke Idempotency-Key для loan и book на memory, pglite и postgres

**Уборка ключей операции по @Interval раз в час (@nestjs/schedule 6.1.3, OperationKeysSweepTask в AppScheduleModule) и новые случаи smoke Idempotency-Key для loan и book на memory, pglite и postgres**

## What Happened

Уборка. В @apps/library поставлен @nestjs/schedule 6.1.3 точной версией: это последняя версия с поддержкой Nest 11, которая проходит minimumReleaseAge. В bootstrap/schedule/operation-keys.task-schedule.ts лежат OperationKeysSweepTask с @Inject(OPERATION_KEYS) и метод sweep с @Interval(OPERATION_KEYS_SWEEP_INTERVAL = "operation-keys-sweep", OPERATION_KEY_RETENTION.sweepIntervalMs). Своей обработки ошибок нет: исключение из @Interval Nest пишет в лог сам. В schedule.module-schedule.ts лежит AppScheduleModule (ScheduleModule.forRoot(), провайдер задачи). Его импортирует AppModule.register в app.module.ts, а контекст миграций его не берёт. Unit-проверка на поддельных таймерах показывает: за 1 мс до интервала вызова нет, ровно через интервал вызов один, через два интервала два. Интервал есть в SchedulerRegistry под своим именем, а после app.close() таймеров 0 и вызовов больше нет. e2e и config (выход main по SIGTERM с кодом 0) на таймере не зависают.

Smoke. В test/e2e/support/command.ts добавлен postCommand(http, path, key = randomUUID()), он ставит OPERATION_KEY_HEADER. В loan.test.ts добавлены случаи: тот же ключ (201, то же тело, totalSize 1, одно ISSUED), тело с пробелами и верхним регистром, два одновременных запроса, другое тело (400 OPERATION_KEY_REUSED), ключ после отказа 404 (201: отказ откатил claim), повтор возврата (200, одно RETURNED), ключ другой операции на продлении (200), нет ключа (FIELD_REQUIRED), ключ не UUID (INVALID_UUID). В book.test.ts добавлены случаи: тот же ключ на POST /books, повтор списания (200, одно событие) и списание без ключа (FIELD_REQUIRED). Новые случаи берут свои книги и выдачи, поэтому прежние ответы не сдвинулись.

Повторная попытка. Прошлая попытка упала только на `! grep -rq "urn:bookhub" packages`: этот поиск находил urn:bookhub:error в packages/identity, где значение лежит по решению S01. По слову человека (2026-10-25) этот поиск убран из проверки T05 через gsd_replan_task. Гейт этой попытки ещё запускал старую составную команду, а её nx-часть была зелёной 30/30. Код не менялся. Новая проверка из плана `cd bookhub && pnpm nx run-many -t build lint test` прошла с кодом 0.

## Verification

cd bookhub && pnpm nx run-many -t build lint test: 30/30 целей зелёные, среди них test:memory, test:pglite и test:postgres с новыми случаями smoke, а также test:unit с проверкой OperationKeysSweepTask и test:config.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && pnpm nx run-many -t build lint test` | 0 | ✅ pass | 27180ms |

## Deviations

Из проверки убран `! grep -rq "urn:bookhub" packages --include=*.ts` по слову человека (2026-10-25, «такие проверки нужно убрать»), записано в плане через gsd_replan_task. Других отступлений нет.

## Known Issues

Нет. Код не менялся, поэтому гейт этой попытки ещё запускал прежнюю составную команду с grep. Действующая проверка из плана зелёная.

## Files Created/Modified

- `bookhub/apps/library/package.json`
- `bookhub/pnpm-lock.yaml`
- `bookhub/apps/library/src/bootstrap/schedule/operation-keys.task-schedule.ts`
- `bookhub/apps/library/src/bootstrap/schedule/schedule.module-schedule.ts`
- `bookhub/apps/library/src/app.module.ts`
- `bookhub/apps/library/test/unit/bootstrap/schedule/operation-keys.task-schedule.test.ts`
- `bookhub/apps/library/test/e2e/support/command.ts`
- `bookhub/apps/library/test/e2e/loan.test.ts`
- `bookhub/apps/library/test/e2e/book.test.ts`
<!-- gsd:state-version=615:1 -->
