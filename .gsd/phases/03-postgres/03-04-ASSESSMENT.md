---
sliceId: S04
uatType: runtime-executable
verdict: PASS
attempt: 1
runId: uat:M003:S04:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-24T13:09:14.860Z
---

# UAT Result - S04

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| pnpm nx run-many -t build lint test — код 0 | runtime | PASS | gsd_uat_exec:fdfce800-3b5b-4698-b772-f0470027dbe2 | exit=0 |
| run-many -t test:pglite test:memory — те же ответы | runtime | PASS | gsd_uat_exec:f953151e-7da4-47ea-8a2f-5bca8a6ecd56<br>gsd_uat_exec:3f0542e7-cfeb-4edd-a9eb-f617233b8670 | exit=0; test:pglite: 240/240 контрактных и 41 e2e прошли |
| db:migrate на пустой папке применяет init; повтор ничего не делает | runtime | PASS | gsd_uat_exec:a858ef40-207f-48f7-9ba4-ae938616c766 | Первый запуск: Applied migrations: 20261024125145_init; второй: No pending migrations |
| Старт приложения на отставшей базе — Pending migrations …, код 1 | runtime | PASS | gsd_uat_exec:3f0542e7-cfeb-4edd-a9eb-f617233b8670 | Покрыто тестом main.test.ts, запускающим main как процесс: 'main refuses pglite with pending migrations before the app starts' |
| Второй процесс на той же папке — немедленный отказ с кодом 1 | runtime | PASS | gsd_uat_exec:3f0542e7-cfeb-4edd-a9eb-f617233b8670 | Тест 'main refuses a pglite directory in use by a running app' (exitCode 1) |
| PERSISTENCE=pglite без PGLITE_DATA_DIR отклоняется схемой | runtime | PASS | gsd_uat_exec:3f0542e7-cfeb-4edd-a9eb-f617233b8670 | Тесты app прошли 17/17, включая env.schema-config; отдельную строку теста не выводил |
| После kill папка забирается по истечении порога | runtime | PASS | gsd_uat_exec:3f0542e7-cfeb-4edd-a9eb-f617233b8670 | 'main takes over a pglite directory after its holder was killed' (11.5 с) |
| Неизвестное имя ограничения → INTERNAL | runtime | PASS | gsd_uat_exec:a858ef40-207f-48f7-9ba4-ae938616c766 | 'table violation of an undeclared constraint is internal' прошёл |

## Overall Verdict

PASS - Все шаги и граничные случаи подтверждены реальными запусками: сборка/lint/тесты, smoke на pglite и memory, db:migrate (применение и повтор), отказ при pending, при занятой папке и подхват папки после kill.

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
