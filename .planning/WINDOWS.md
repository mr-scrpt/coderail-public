---
schema_version: 1
open_count: 0
waived_count: 1
fixed_count: 0
total_count: 1
last_updated: 2026-10-04T09:07:52.154Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 02 | deviation | spike/files/book.controller.ts |  | book.controller.ts и genre.controller.ts (фаза 1) — побайтово одинаковая форма после замены имени сущности; гейт сверки корпуса 02-03 это ловит, но править phase-1 файлы запрещено must_haves плана 02-03. Нужно решение человека (ослабить гейт для CLEAN или пересмотреть book/genre). | waived | Чистые файлы стандартной формы и должны совпадать по форме; гейт дедупликации предназначен для случаев с нарушениями (D-05). Оба файла остаются, корпус не меняется. | 2026-10-02T11:20:57.387Z | 2026-10-04T09:07:52.154Z |

````json
[
  {
    "id": 1,
    "kind": "deviation",
    "phase": "02",
    "file": "spike/files/book.controller.ts",
    "line": null,
    "description": "book.controller.ts и genre.controller.ts (фаза 1) — побайтово одинаковая форма после замены имени сущности; гейт сверки корпуса 02-03 это ловит, но править phase-1 файлы запрещено must_haves плана 02-03. Нужно решение человека (ослабить гейт для CLEAN или пересмотреть book/genre).",
    "status": "waived",
    "reason": "Чистые файлы стандартной формы и должны совпадать по форме; гейт дедупликации предназначен для случаев с нарушениями (D-05). Оба файла остаются, корпус не меняется.",
    "recorded_at": "2026-10-02T11:20:57.387Z",
    "resolved_at": "2026-10-04T09:07:52.154Z",
    "milestone": null
  }
]
````
