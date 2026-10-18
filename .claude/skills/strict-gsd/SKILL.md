---
name: strict-gsd
description: Strictly by GSD — any change to project files happens only inside a GSD command. Apply before every step that changes project files or service records (STATE.md, the review sheet, the continuation file, SUMMARY), and before running any GSD command. The step is taken from the workflow in .claude/gsd-core/workflows/ and from the gsd-tools route, not from memory; the file and line it comes from are named. An edit outside a GSD command is forbidden, even a single line.
---

# Strictly by GSD

## Rule

Any change to project files goes only through a GSD command (`/gsd-quick`, `/gsd-debug`, `/gsd-execute-phase`, and the rest), even a single line; a "manual" edit is forbidden. Before every step the agent checks that exactly this step is prescribed by GSD: it opens the workflow in `.claude/gsd-core/workflows/` and asks `gsd-tools` for the route (`query verification.status`, `query init.*`) rather than acting from memory, and names the file and line the step comes from. The orchestrator's service records (STATE.md, the review sheet, the continuation file) are made only where a workflow step prescribes it. A deviation from the workflow is allowed only on the direct word of the human and is recorded in SUMMARY or in the continuation file.

The same text is in the root `CLAUDE.md`. If the rule changes, both places change in one decision.

## Order before every step

1. Name the GSD command the step runs inside: `/gsd-quick`, `/gsd-debug`, `/gsd-execute-phase`, and the rest. No command — project files are not changed.
2. Open the workflow of that command in `.claude/gsd-core/workflows/` (and the steps in subfolders, for example `quick/steps/`), find the step, and name the file and line it comes from.
3. Ask `gsd-tools` for the route — `query init.*`, `query verification.status`, `query dispatch-isolation`, `query worktree.*` — rather than going from memory.
4. Make service records — `STATE.md`, the review sheet, the continuation file, SUMMARY — only where the step prescribes them.
5. A deviation from the workflow — only on the direct word of the human and with a record in SUMMARY or in the continuation file: what was done outside the step, on whose word, and why.

## What counts as a violation

- an edit to a project file outside a GSD command, even a single line;
- a step without a named workflow file and line;
- a service record not made per a step;
- a deviation without the word of the human or without a record;
- an executor in a worktree that edits `STATE.md` or `ROADMAP.md` itself: the orchestrator maintains them there (`.claude/gsd-core/workflows/quick.md:508-509`, `.claude/gsd-core/workflows/execute-plan.md:432-446` and `:489-494`).

## What is not a violation

- reading, searching, running checks and builds that do not change files;
- agent notes outside the repository;
- executor edits inside its own worktree according to the quick plan.

## Examples

Three examples from the project history: how to do it right, what would be a violation, and a recorded finding: [examples.md](examples.md).
