---
sliceId: S01
uatType: runtime-executable
verdict: FAIL
attempt: 1
runId: uat:M003:S01:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-23T15:48:36.810Z
---

# UAT Result - S01

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| Шаг 1: npx nx run-many -t build lint test в bookhub/ — успех для всех проектов | runtime | PASS | gsd_uat_exec:5b6393d6-de3a-4a0d-b6c3-6951928d038a | EXIT=0, 13 задач успешны, 5 проектов (--skip-nx-cache). Счётчик smoke 125/125 в выводе не отображён (nx скрывает вывод успешных задач), поэтому подтверждён только успех library:test в целом. |
| Шаг 2: grep "@bookhub/" по bookhub (без node_modules/dist/.nx) — пусто | artifact | PASS | gsd_uat_exec:6112e70c-8fe7-478a-85f3-1ad2d78e215d | GREP_EXIT=1, совпадений нет. |
| Шаг 3: grep APP_ERROR_DOMAIN\|urn:bookhub:error\|"bookhub" в core, transport/http, persistence/memory src — пусто | artifact | PASS | gsd_uat_exec:2ac3c5d3-80f7-486d-8bd7-da5642540376 | GREP_EXIT=1, совпадений нет. |
| Шаг 4: docs/architecture.md §7 описывает раскладку настроек | artifact | PASS | gsd_uat_exec:5e525e51-7181-4a1f-af6a-4a0fb88fcc78 | Найден заголовок «## 7. Конфигурация» (строка 407). Содержимое раздела по существу не вычитывалось, проверено только наличие. |
| Edge: ответы клиенту сохраняют domain bookhub и type urn:bookhub:error/... | artifact | PASS | gsd_uat_exec:97910773-4b87-4910-9f8d-e6634fbbee8c | Значения живут только в паспорте packages/identity/src/project-identity.ts (name bookhub, errorTypeBase urn:bookhub:error) и в ожидании smoke-теста. Сами ответы подтверждены косвенно, через успешный smoke в шаге 1. |
| Edge: свежая копия HEAD (git archive) собирается и проходит те же проверки | runtime | FAIL | gsd_uat_exec:09e15266-2d13-4934-9be5-8d97cb7170ed<br>gsd_uat_exec:8fbb9931-cd06-4e11-8ef9-3730cd6362b3<br>gsd_uat_exec:5a3801d7-edc3-4e31-b5ab-8d44dec531c3<br>gsd_uat_exec:9bbb3c7e-f37c-4426-aacc-f107e8ec7eaf | Сборка и lint проходят, но @project/library:test падает: check-boundary-cases даёт «BOUNDARY CASES FAILED 0/6», got= пусто (ESLint не вернул ни одного нарушения). Повторено с копией node_modules (вместо симлинка) и NX_DAEMON=false: результат тот же. Набор файлов архива и рабочего дерева идентичен, diff с HEAD в bookhub пуст, а в рабочем дереве те же кейсы дают 6/6. Причина не установлена: подозрение на отсутствие .git в архиве, но проверить нельзя — git init и pnpm install в UAT запрещены. Требуется разбор человеком или в обычной сессии: воспроизвести в клонированном (git clone) каталоге и сравнить. |

## Overall Verdict

FAIL - Шаги 1–4 и проверка ответов клиенту пройдены в рабочем дереве, но edge case «свежая копия HEAD» упал: в git archive проверка границ даёт 0/6 (ESLint не выдаёт нарушений), тогда как в рабочем дереве те же файлы дают 6/6.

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
<!-- gsd:state-version=411:1 -->
