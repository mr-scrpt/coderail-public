---
sliceId: S07
uatType: runtime-executable
verdict: FAIL
attempt: 1
runId: uat:M003:S07:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-25T14:31:52.693Z
---

# UAT Result - S07

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| npx nx run-many -t build lint test в bookhub/ при поднятом Docker | runtime | PASS | gsd_uat_exec:5bbbcfa7-b7e2-4c65-b889-2ac9e70412e5 | EXIT=0, 30 задач, успешно (кэш 14/30). |
| npx nx run @apps/library:lint:docs | runtime | PASS | gsd_uat_exec:92d9e1d6-b172-4386-9299-377c2fdbc07a | EXIT=0, Successfully ran target lint:docs. |
| Поиск в пяти документах номеров решений (D-NN), «фаза N», M00N, S0N, .gsd/ ничего не находит | artifact | FAIL | gsd_uat_exec:02652c03-031c-4bd2-b0f8-8c815bdb9c63 | Найдено 2 строки в docs/wire-contract.md (9, 454): «фазы 33.1 и 33.4», «решения D-01…D-13», путь .planning/adrs/... — это ссылки на ADR внешнего проекта email-platform-services, не на GSD этого репозитория, но буквальный критерий «ничего не находит» не выполнен. Решение: человеку — считать допустимым или переписать. |
| README приложения: «Как собрать и запустить» содержит memory, pglite, postgres native и isolate | artifact | PASS | gsd_uat_exec:e954e541-c840-4ca2-8596-b5d186549e88 | Раздел есть; вхождения: memory 8, pglite 12, postgres 17, isolate 3. |

## Overall Verdict

FAIL - Сборка, lint, test и lint:docs зелёные, README содержит все четыре способа, но поиск по документам (шаг 3) не пуст: в docs/wire-contract.md строки 9 и 454 содержат «фазы 33.1 и 33.4» и «D-01…D-13» (ссылки на ADR внешнего боевого проекта, не на GSD этого репозитория).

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
<!-- gsd:state-version=646:1 -->
