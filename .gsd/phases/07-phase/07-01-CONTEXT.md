---
id: S01
milestone: M007
status: final
---

# S01: Пакет запуска: runApp, хуки и отказы — Context

## Решения обсуждения (2026-10-26 — 2026-10-28)

1. Штатная остановка (graceful shutdown) — общий механизм в `runApp` пакета `@packages/bootstrap`. SIGTERM и SIGINT (Ctrl+C) ведут одним путём: `beforeShutdown` → `app.close()` (Nest перестаёт принимать соединения, текущие запросы дорабатывают, пакеты закрывают ресурсы в `onApplicationShutdown`) → `afterShutdown` → код 0. Истёк `shutdownTimeoutMs` — код 1. Второй сигнал во время остановки — сразу код 1. Образцы: .NET `ConsoleLifetime`/`ShutdownTimeout`, Spring Boot `server.shutdown=graceful`, Kubernetes SIGTERM → SIGKILL. `enableShutdownHooks` Nest не используется: он выходит повторной отправкой сигнала (код 143) и не держит таймаут (`nest-application-context.js:213`).
2. Приложение про остановку пишет только `shutdownTimeoutMs`; ресурсы закрывают пакеты штатным `onApplicationShutdown`.
3. Ключи `beforeShutdown` и `afterShutdown` в `AppHooks` остаются (слово человека: «это же хуки, мы делаем своё, но даём ручки для кастомных вещей»); в library они пустые и не пишутся.
4. Сигнал посреди разовой задачи (`db:migrate`, режим `work`): задача не рвётся, ей дают закончить в пределах того же `shutdownTimeoutMs`; успела — её результат и код 0; таймаут или второй сигнал — код 1. drizzle применяет все миграции одной транзакцией (`pg-core/async/session.js`), обрыв откатывает всё целиком.
5. Падение уже работающего процесса (`uncaughtException`, `unhandledRejection`, потеря блокировки PGlite через `PgliteLockLostError`): текст отказа → сразу код 1, `app.close()` не вызывается (документация Node: после `uncaughtException` безопасна только синхронная уборка; при потере блокировки `close()` PGlite писал бы в папку, которой, возможно, владеет другой процесс). Отличие от eps `process-safety-net.ts`, который зовёт `close()`, — записанная причина. Падение до старта идёт обычным путём: текст и код 1, Nest закрывает то, что успел открыть.
6. Отказ без подходящего обработчика (`defineFailure` не подошёл ни один): `console.error(error)` целиком — сообщение, стек, `cause` — и код 1; накопленные логи Nest (`bufferLogs`) не сбрасываются. Известный отказ — ошибка настройки, одна строка без стека; неизвестный — баг, нужен стек. Образцы: Nomulus `core/src/main/java/google/registry/tools/RegistryCli.java:180-208` (известный отказ — текст и `System.exit(1)`, остальное `throw e` со стеком); Spring Boot `SpringApplication.reportFailure` (опознанный отказ — без стека, иначе `logger.error("Application run failed", failure)`); Node по умолчанию печатает стек и выходит с кодом 1; Google Cloud Error Reporting опознаёт ошибку в логе только по стеку или `ReportedErrorEvent`. Сброс `flushLogs()` отвергнут: буфер Nest уже держит `[ExceptionHandler]` с тем же стеком, стек вышел бы дважды. Поведение совпадает с нынешним `formatStartupError(error) ?? error` (решение человека 2026-10-28).
7. Имена из оговорки D116 не меняются: файл отказов приложения — `src/app.failures.ts` (форма соседних `app.module.ts`, `app.hooks.ts`), метка пакета — `scope:bootstrap` (форма `scope:core`, `scope:persistence`).

## Отложено

- Система логирования целиком (форма записей, структурированный вывод, связь с мониторингом) — человек вернётся к ней отдельно (2026-10-28); S01 её не решает, решение 6 держит только текущий вывод в stderr.

## Open Questions

- Нет.
<!-- gsd:state-version=695:1 -->
