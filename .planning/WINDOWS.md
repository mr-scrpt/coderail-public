---
schema_version: 1
open_count: 2
waived_count: 1
fixed_count: 0
total_count: 3
last_updated: 2026-10-12T11:22:55.827Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 02 | deviation | spike/files/book.controller.ts |  | book.controller.ts и genre.controller.ts (фаза 1) — побайтово одинаковая форма после замены имени сущности; гейт сверки корпуса 02-03 это ловит, но править phase-1 файлы запрещено must_haves плана 02-03. Нужно решение человека (ослабить гейт для CLEAN или пересмотреть book/genre). | waived | Чистые файлы стандартной формы и должны совпадать по форме; гейт дедупликации предназначен для случаев с нарушениями (D-05). Оба файла остаются, корпус не меняется. | 2026-10-02T11:20:57.387Z | 2026-10-04T09:07:52.154Z |
| 2 | 05 | deviation | nest-library/src/modules/book/application/create-book.mutation.ts |  | Rename similarity for this file dropped below the 30 percent follow threshold in plan 05-01's move commit (content rewritten together with the move); full history is intact at a 10 percent threshold instead | open |  | 2026-10-12T11:22:50.333Z |  |
| 3 | 05 | deviation | nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts |  | Rename similarity dropped to zero at any usable threshold in plan 05-01's move commit (old Map-based repository and new table/token/mapper adapter share almost no text); the file's history before that commit is lost rather than merely thinned | open |  | 2026-10-12T11:22:55.827Z |  |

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
  },
  {
    "id": 2,
    "kind": "deviation",
    "phase": "05",
    "file": "nest-library/src/modules/book/application/create-book.mutation.ts",
    "line": null,
    "description": "Rename similarity for this file dropped below the 30 percent follow threshold in plan 05-01's move commit (content rewritten together with the move); full history is intact at a 10 percent threshold instead",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-12T11:22:50.333Z",
    "resolved_at": null,
    "milestone": null
  },
  {
    "id": 3,
    "kind": "deviation",
    "phase": "05",
    "file": "nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts",
    "line": null,
    "description": "Rename similarity dropped to zero at any usable threshold in plan 05-01's move commit (old Map-based repository and new table/token/mapper adapter share almost no text); the file's history before that commit is lost rather than merely thinned",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-12T11:22:55.827Z",
    "resolved_at": null,
    "milestone": null
  }
]
````
