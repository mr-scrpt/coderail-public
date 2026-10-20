# Phase 3 — Coverage заявление

No new external API surface: the phase's only network call remains `client.systemOne(...)` against the same pinned model `jev-1.13.0` via `@typesafe-ai/sdk`, exactly as in phases 1 and 2. The offline verdict calculator (`spike/verdicts.ts`) makes no request of any kind; the fixes to `spike/run.ts`'s Example mode (error handling, cost accounting) reuse the same client call, add no new endpoint, no new request field, and no new dependency.

Фаза 3 не добавляет новой внешней API-поверхности: единственный сетевой вызов остаётся `client.systemOne(...)` к той же модели с пиннингом версии `jev-1.13.0` через `@typesafe-ai/sdk`, как и в фазах 1-2. Новый калькулятор вердиктов (`spike/verdicts.ts`) не делает ни одного запроса. Правки режима Example в `spike/run.ts` (обработка ошибок, учёт стоимости) переиспользуют тот же вызов клиента, не добавляя ни нового эндпоинта, ни нового поля запроса, ни новой зависимости.

Отказы от остальной поверхности SDK TypeSafe зафиксированы в `SKELETON.md` фазы 1 (`.planning/phases/01-pervye-veroyatnosti-ot-jev-po-odnoy-speke/SKELETON.md`), раздел «Out of Scope».
