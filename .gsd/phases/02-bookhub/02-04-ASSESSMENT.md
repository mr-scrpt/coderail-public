---
sliceId: S04
uatType: runtime-executable
verdict: PASS
attempt: 1
runId: uat:M002:S04:attempt-1
worktreeRoot: /home/mr/Hellkitchen/selfspace/coderail-pi
date: 2026-10-22T13:34:09.311Z
---

# UAT Result - S04

## Checks

| Check | Mode | Result | Evidence | Notes |
|-------|------|--------|----------|-------|
| nx run-many -t build lint test --skip-nx-cache: код 0, DOC PATHS / README BLOCKS / IMPORTS / SMOKE 125/125 PASSED | runtime | PASS | gsd_uat_exec:44fc8058-5be8-436e-a5f0-f51b46791ccc | EXIT=0; DOC PATHS PASSED 512 paths in 7 docs; IMPORTS PASSED 114 files; README BLOCKS PASSED 65 blocks in 2 files; SMOKE PASSED 125/125. |
| Испорченный список между метками generated в bookhub/README.md даёт падение README BLOCKS с указанием блока | runtime | PASS | gsd_uat_exec:3f2c4e5c-d92d-4361-af85-99ccf549884f | В копии в /tmp после порчи: 'README BLOCK STALE bookhub/README.md parts', 'README BLOCKS FAILED', код 1. Оговорка: в копии генератор падает и на базовом прогоне из-за подпроцессов (README SOURCE FAILED), но строки STALE с именем блока в базовом прогоне нет, она появилась только после порчи. |
| Путь shared/kernel/missing.ts в docs/architecture.md даёт DOC PATH MISSING | runtime | PASS | gsd_uat_exec:3f2c4e5c-d92d-4361-af85-99ccf549884f | 'DOC PATH MISSING docs/architecture.md:450 -> shared/kernel/missing.ts', 'DOC PATHS FAILED 1 missing', код 1; без порчи в той же копии DOC PATHS PASSED. |
| rg -i nest-library вне .gsd/ и бэкапов — пусто | artifact | PASS | gsd_uat_exec:0d5e7e94-3717-41aa-bafd-0500e89b8fc0 | RG_EXIT=1, совпадений нет. |
| nx graph: library→core, transport-http, persistence-memory; transport-http и persistence-memory → core | runtime | PASS | gsd_uat_exec:ad64187b-e775-49ee-96d4-13c8fdb73995 | Ровно 5 связей: library→core, library→persistence-memory, library→transport-http, persistence-memory→core, transport-http→core. |
| Имена @bookhub/* и маршруты вроде /books/:id не дают ложных DOC PATH MISSING | runtime | PASS | gsd_uat_exec:44fc8058-5be8-436e-a5f0-f51b46791ccc | DOC PATHS PASSED на реальном дереве без ложных срабатываний. |
| Чистый клон HEAD (без неотслеживаемых файлов) проходит те же проверки | human-follow-up | NEEDS-HUMAN | - | Не проверялось: в рабочем дереве есть незакоммиченные файлы (в т.ч. эталоны expected.txt из T01/T03), а установка зависимостей и git-операции в этом юните недоступны. После коммита выполнить git archive HEAD в чистый каталог, pnpm install --frozen-lockfile и шаг 1. |

## Overall Verdict

PASS - Все автоматизируемые шаги дали ожидаемый результат; негативные шаги 2 и 3 выполнены в копии дерева в /tmp (исходники не менялись); чистый клон HEAD требует участия человека.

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
- Follow the UAT checklist at: .gsd/phases/02-bookhub/02-04-UAT.md
<!-- gsd:state-version=271:1 -->
