---
sliceId: S06
uatType: runtime-executable
verdict: PASS
attempt: 1
runId: uat:M001:S06:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-20T07:56:52.559Z
---

# UAT Result - S06

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| npm run build && npm run smoke exits 0 with SMOKE PASSED 122/122 | runtime | PASS | gsd_uat_exec:4769ae48-8dd9-414c-867c-ddd6bd46b256 | tsc clean; SMOKE PASSED 122/122, EXIT=0. |
| npm run check:imports: no import violations between shared/kernel and shared/infrastructure | runtime | PASS | gsd_uat_exec:8b2b3ee7-94ca-447a-aca9-325682b33365 | IMPORTS PASSED 137 files. |
| npm run check:machinery passes | runtime | PASS | gsd_uat_exec:bfbde090-16a2-4f17-a34e-48398cc47af9 | MACHINERY PASSED 22/22. |
| PORT=0 node dist/test/smoke.js: 122/122 including 400/404/500 error bodies | runtime | PASS | gsd_uat_exec:e1e711ae-e980-4975-9973-e59127e1bae4 | SMOKE PASSED 122/122. |
| Storage failure: getBook throws, response 500, a single ERROR log line with marker | runtime | PASS | gsd_uat_exec:e1e711ae-e980-4975-9973-e59127e1bae4 | SMOKE 122 storage failure 500 OK; one ERROR line with 'smoke storage failure marker' (expected). |

## Overall Verdict

PASS - Build, import-boundary check, machinery check and HTTP smoke all passed (122/122, 22/22, 137 files).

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
<!-- gsd:state-version=271:1 -->
