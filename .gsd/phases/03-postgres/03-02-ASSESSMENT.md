---
sliceId: S02
uatType: runtime-executable
verdict: PASS
attempt: 1
runId: uat:M003:S02:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-23T19:06:38.717Z
---

# UAT Result - S02

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| pnpm nx run-many -t build lint test --skip-nx-cache, код 0 | runtime | PASS | gsd_uat_exec:3c06ae2d-2d57-4a6c-b6e6-2f1b1939eea2 | EXIT=0, 16 задач успешно, кэш пропущен. |
| library:test выполняет test:unit, test:memory, test:architecture, все проходят | runtime | PASS | gsd_uat_exec:391d64ab-7e77-4239-a685-38bb3988f4e2<br>gsd_uat_exec:cb9e8842-0a83-4954-84a1-c6ab727a7ea3 | Прогон с --skip-nx-cache, EXIT=0: unit 87 тестов, memory 240 (contract+e2e), architecture 30 тестов, 6 файлов — все passed. |
| В test/e2e книга 63, выдача 61, приложение 1 (125) | runtime | PASS | gsd_uat_exec:cb9e8842-0a83-4954-84a1-c6ab727a7ea3 | В вывода vitest того же прогона (stdout первой попытки 3ff31fec, код 123 только из-за пустого grep): book.test.ts 63, loan.test.ts 61, app.test.ts 1. |
| Нет check-*.ts, smoke.ts и блоков generated в README | artifact | PASS | gsd_uat_exec:cb9e8842-0a83-4954-84a1-c6ab727a7ea3<br>gsd_uat_exec:0908605a-d3b0-45ac-8d41-67ee03219c3f | В git нет отслеживаемых check-*.ts/smoke.ts и README со словом generated; единственное совпадение — игнорируемый dist/test/check-machinery.d.ts (.gitignore:77). |

## Overall Verdict

PASS - Все автоматизируемые проверки прошли; не проверялись приёмка с чистого листа из git archive, смена каталога и срабатывание архитектурных тестов на образце нарушения.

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
<!-- gsd:state-version=385:1 -->
