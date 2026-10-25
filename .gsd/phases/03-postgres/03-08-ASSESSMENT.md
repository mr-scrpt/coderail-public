---
sliceId: S08
uatType: artifact-driven
verdict: PASS
attempt: 2
runId: uat:M003:S08:attempt-2
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-25T08:43:48.949Z
---

# UAT Result - S08

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| Предусловие: Postgres запущен (docker compose --profile native up -d --wait), база на 127.0.0.1:5432 | runtime | PASS | gsd_uat_exec:74acda18-6670-4a1c-8a69-e2965374cfbf | exit 0; bookhub-postgres-1 Up (healthy), bookhub-postgres-host-1 публикует 127.0.0.1:5432. |
| Шаг 1: npx nx run-many -t build lint test -p @apps/library @packages/core завершается с кодом 0 | runtime | PASS | gsd_uat_exec:66ce02fd-e2d2-41c2-bad6-51b7442b9656 | Запуск с --skip-nx-cache; 'Successfully ran targets build, lint, test for 2 projects and 13 tasks', exit 0. Вошли test:memory, test:pglite, test:postgres, test:config, test:unit. |
| Шаг 2: npx nx run @apps/library:test:pglite завершается с кодом 0; smoke на pglite даёт те же ответы | runtime | PASS | gsd_uat_exec:07f62dfe-09df-4b8e-8cd6-c340896ff7d1 | Запуск с --skip-nx-cache; Test Files 14 passed (14), Tests 240 passed, exit 0. |
| Ожидание: smoke на memory и pglite даёт те же ответы, что до шага | runtime | PASS | gsd_uat_exec:241eaec6-d5d1-43d3-a37e-f274de24f1ed<br>gsd_uat_exec:07f62dfe-09df-4b8e-8cd6-c340896ff7d1 | В логе шага 1 цели @apps/library:test:memory и test:pglite отмечены ✔; в шаге 2 прошли все 240 тестов pglite. Ожидаемые ответы smoke зашиты в проверки тестов, так что «те же ответы» значит, что эти проверки проходят. |
| Шаг 3: pipeline.test.ts содержит три случая transact (query в одном read, command в одном write, повтор всех шагов при повторе блока) | artifact | PASS | gsd_uat_exec:ce172795-09f6-49b9-93cc-8eaf93be9f07 | Найдены на строках 69, 93 и 230 файла bookhub/packages/core/test/unit/pipeline.test.ts. |
| Граничный случай: write внутри read бросает исключение | runtime | PASS | gsd_uat_exec:e514407a-c0c1-49da-a1f5-04f37b3c99f3<br>gsd_uat_exec:d06fb3aa-3683-402d-a9e8-19049daaddbe | Тест «transaction write inside read throws and frees the queue» проходит на memory (memory-transaction.test.ts:240) и pglite (pglite-transaction.test.ts:213); «transaction write inside read throws» на postgres (:299) тоже проходит. |
| Граничный случай: read внутри write присоединяется к ней | runtime | PASS | gsd_uat_exec:d06fb3aa-3683-402d-a9e8-19049daaddbe | Тест «transaction read inside write joins it and sees its rows» проходит на memory (:225), pglite (:196) и postgres (:288). |
| Граничный случай: read на pglite отвергает запись | runtime | PASS | gsd_uat_exec:d06fb3aa-3683-402d-a9e8-19049daaddbe | Тест «transaction read opens a read only transaction and frees the queue» (pglite-transaction.test.ts:165) проходит: вставка внутри read отвергается с кодом 25006 (read_only_sql_transaction), строк нет, очередь освобождается. |
| Дополнительно: тесты пакета persistence-postgres через его штатную цель nx | runtime | PASS | gsd_uat_exec:4063faf9-44cf-4d86-a90e-0dfddf4f2168 | Прямой запуск vitest в пакете (d06fb3aa) уронил 4 файла с ошибкой 'MIGRATION_DATABASE_URL is not set': это я запустил его без .env, дефекта в коде нет. Через nx run-many -t test test:postgres -p @packages/persistence-postgres всё проходит, exit 0. |

## Overall Verdict

PASS - Обе команды UAT завершились с кодом 0 на поднятом Postgres, три случая transact есть в pipeline.test.ts, граничные случаи read/write покрыты проходящими тестами на memory, pglite и postgres.

## Tool Presentation

```json
{
  "surface": "mcp",
  "presentedTools": [
    "gsd_uat_exec",
    "gsd_uat_result_save",
    "gsd_resume",
    "gsd_milestone_status",
    "gsd_journal_query",
    "find",
    "glob",
    "grep",
    "ls",
    "read"
  ],
  "blockedTools": [
    {
      "name": "edit",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "write",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "gsd_exec",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "gsd_summary_save",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "gsd_save_gate_result",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "search-the-web",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "WebSearch",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "Bash",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "Write",
      "reason": "forbidden during run-uat"
    },
    {
      "name": "Edit",
      "reason": "forbidden during run-uat"
    }
  ],
  "toolPresentationPlanId": "run-uat/default-v1"
}
```

## Gate

Aggregate UAT gate saved as pass.
<!-- gsd:state-version=607:1 -->
