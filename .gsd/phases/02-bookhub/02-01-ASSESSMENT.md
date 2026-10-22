---
sliceId: S01
uatType: runtime-executable
verdict: PARTIAL
attempt: 1
runId: uat:M002:S01:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-21T16:07:16.026Z
---

# UAT Result - S01

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| pnpm install --frozen-lockfile в bookhub/ без ошибок | human-follow-up | NEEDS-HUMAN | - | Категория out-of-surface-tool: gsd_uat_exec отклонил команду («package dependency mutation is not allowed during UAT»). Косвенно: build и smoke проходят. Человеку: выполнить pnpm install --frozen-lockfile в bookhub/. |
| pnpm -r build без ошибок tsc | runtime | PASS | gsd_uat_exec:6a0707ec-ec55-4462-b74d-4ddfa61be9ed | $ tsc, EXIT=0 |
| pnpm run smoke: IMPORTS PASSED, MACHINERY 25/25, SMOKE 125/125 | runtime | PASS | gsd_uat_exec:364357db-41fe-40e2-bfa2-4945b3efa483 | Код выхода 0; в предыдущем запуске выведено IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125 (86463a5d, ненулевой код там дал хвостовой grep -c). |
| type ошибки начинается с urn:bookhub:error/, домен bookhub | artifact | PASS | gsd_uat_exec:2f8d5437-ed12-4cf9-8dcf-6f6eba553dfe | ERROR_TYPE_BASE = urn:bookhub:error в problem-details.ts и test/smoke.ts; urn:nest в .ts — 0. |
| nest-library отсутствует вне .gsd, .gsd-backups, node_modules, dist; точные версии; git log --follow | artifact | PASS | gsd_uat_exec:78f7964b-5a18-4731-9466-18cb1e8dd4a6 | grep пусто; версий с ^ или ~ нет; git log --follow ведёт историю через коммит переноса 509c492 к старым коммитам. |
| Сверка лога smoke с эталоном до переезда | human-follow-up | NEEDS-HUMAN | - | Эталон построчно не сопоставлялся; подтверждены только итоговые счётчики. Человеку: diff лога с эталоном, различия — только база адреса ошибок и домен. |

## Overall Verdict

PARTIAL - Сборка, smoke 125/125, имя bookhub и отсутствие nest-library подтверждены; шаг 1 (pnpm install --frozen-lockfile) заблокирован защитой UAT от изменения зависимостей, а сверка с эталонным логом не выполнена — остаются неподтверждёнными.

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

Aggregate UAT gate saved as flag.

## Manual Validation

One or more checks are marked `NEEDS-HUMAN` and require a person to validate:

- Validate the work here: /home/mr/Hellkitchen/selfspace/coderail-pi
- Follow the UAT checklist at: .gsd/phases/02-bookhub/02-01-UAT.md
<!-- gsd:state-version=271:1 -->
