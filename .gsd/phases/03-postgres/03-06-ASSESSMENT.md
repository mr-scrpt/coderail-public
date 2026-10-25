---
sliceId: S06
uatType: runtime-executable
verdict: PASS
attempt: 1
runId: uat:M003:S06:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-25T13:17:05.572Z
---

# UAT Result - S06

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| nx run-many -t build lint test в bookhub/ — все задачи зелёные | runtime | PASS | gsd_uat_exec:8e844352-81c1-403e-aa32-498653ae66a4 | exit 0, 30 задач. |
| Повтор команды с тем же Idempotency-Key и телом на memory/pglite/postgres отдаёт тот же ответ без второй записи | runtime | PASS | gsd_uat_exec:f51fba5e-ceb0-4cf7-8b83-12ca42c59386 | e2e loan.test.ts: same key 201, padded body, parallel, return/renew; test:memory, test:pglite, test:postgres — 14 файлов, 264 теста, все зелёные. |
| Тот же ключ с другим телом — 400 FAILED_PRECONDITION OPERATION_KEY_REUSED | runtime | PASS | gsd_uat_exec:f51fba5e-ceb0-4cf7-8b83-12ca42c59386 | e2e 'POST /loans same key other body 400' зелёный на трёх хранилищах. |
| Без заголовка и с ключом не UUID — 400 VALIDATION_FAILED с Idempotency-Key: FIELD_REQUIRED и INVALID_UUID | runtime | PASS | gsd_uat_exec:f51fba5e-ceb0-4cf7-8b83-12ca42c59386 | e2e 'without Idempotency-Key 400' и 'not UUID 400' зелёные на трёх хранилищах. |
| Граничные случаи: срок 24 ч, ключ другой операции, откат claim при отказе | runtime | PASS | gsd_uat_exec:029de5ea-17b5-47bb-91cd-4995fb406790<br>gsd_uat_exec:f51fba5e-ceb0-4cf7-8b83-12ca42c59386 | Юнит-тесты истечения срока и очистки; e2e 'key of another operation 200' и 'same key after refusal 201'. |

## Overall Verdict

PASS - build/lint/test зелёные, e2e (повтор, переиспользование ключа, валидация заголовка) проходят на memory, pglite и postgres (264/264).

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
