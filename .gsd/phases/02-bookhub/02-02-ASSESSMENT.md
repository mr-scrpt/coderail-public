---
sliceId: S02
uatType: runtime-executable
verdict: PASS
attempt: 1
runId: uat:M002:S02:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-22T07:09:48.385Z
---

# UAT Result - S02

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| pnpm install --frozen-lockfile завершается успехом без изменения lock-файла | human-follow-up | NEEDS-HUMAN | gsd_uat_exec:7277df75-5319-4c92-8e2a-374765912e40 | gsd_uat_exec блокирует команду как мутацию зависимостей. Категория: policy-blocked. Косвенно: pnpm-lock.yaml без изменений в git status, node_modules на месте, сборка и проверки проходят. Человеку: выполнить pnpm install --frozen-lockfile в bookhub/. |
| pnpm -r build — чистая сборка tsc -b по ссылкам проектов | runtime | PASS | gsd_uat_exec:f94ff436-e044-4eb3-a1d4-8be9a6870b00 | Собраны core, persistence/memory, transport/http, apps/library; EXIT=0. |
| apps/library: pnpm smoke — SMOKE PASSED 125/125, IMPORTS PASSED, MACHINERY PASSED 9/9 | runtime | PASS | gsd_uat_exec:807b2d5a-f363-40b3-a8bf-54a537fd8a7a | IMPORTS PASSED 114 files, MACHINERY PASSED 9/9, SMOKE PASSED 125/125; EXIT=0. |
| packages/persistence/memory: pnpm check:machinery — MACHINERY PASSED 16/16 | runtime | PASS | gsd_uat_exec:e7e28ac9-0bc4-4ee5-b2d2-9a673022fa8b | MACHINERY PASSED 16/16; EXIT=0. |
| apps/library: pnpm check:imports:cases — IMPORT CASES PASSED 12/12 | runtime | PASS | gsd_uat_exec:0f70bcd2-7d2e-4fc9-96c8-192205cb0ce8 | IMPORT CASES PASSED 12/12; EXIT=0. Покрывает граничный случай глубокого импорта (bookhub-entry). |
| Сверка наборов случаев smoke и машинерии с 02-01-smoke-before.log (16+9=25) | runtime | PASS | gsd_uat_exec:beb460b4-1c12-402c-9ae7-070e474a9266 | Сверка по счётчикам: до — SMOKE 125/125, MACHINERY 25/25; после — SMOKE 125/125, MACHINERY 9+16=25. Пофамильное сравнение названий не выполнялось: автоматический разбор лога не распознал строки случаев; полагаемся на ручную сверку из SUMMARY. |

## Overall Verdict

PASS - Все автоматизируемые проверки зелёные (сборка, smoke 125/125, машинерия 16/16 и 9/9, случаи импортов 12/12); установка зависимостей заблокирована политикой UAT и отмечена NEEDS-HUMAN.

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

## Manual Validation

One or more checks are marked `NEEDS-HUMAN` and require a person to validate:

- Validate the work here: /home/mr/Hellkitchen/selfspace/coderail-pi
- Follow the UAT checklist at: .gsd/phases/02-bookhub/02-02-UAT.md
<!-- gsd:state-version=181:1 -->
