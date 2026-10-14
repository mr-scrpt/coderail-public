# coderail: cross-cutting rules

The project's intent and constraints are in `.claude/CLAUDE.md` (maintained by GSD) and in `docs/`. This file holds only what always applies, to any file and any decision. The file is maintained by hand: one rule — one section of one paragraph, the verification order and examples of a rule live in its skill in `.claude/skills/`.

## Symmetry of decisions

The same question (is there a record, get one, get a list, write, refuse) is solved in all modules by one shape and the same kinds of files. Before a new decision, find how the same question is already solved in a neighboring module and in `docs/architecture.md`: repeat the shape or change it everywhere with one recorded decision. Similar but not the same counts as a violation. A divergence is allowed only with a recorded reason. Verification order: `.claude/skills/symmetry/SKILL.md`.

## Strictly by GSD

Any change to project files goes only through a GSD command (`/gsd-quick`, `/gsd-debug`, `/gsd-execute-phase`, and the rest), even a single line; a "manual" edit is forbidden. Before every step the agent checks that exactly this step is prescribed by GSD: it opens the workflow in `.claude/gsd-core/workflows/` and asks `gsd-tools` for the route (`query verification.status`, `query init.*`) rather than acting from memory, and names the file and line the step comes from. The orchestrator's service records (STATE.md, the review sheet, the continuation file) are made only where a workflow step prescribes it. A deviation from the workflow is allowed only on the direct word of the human and is recorded in SUMMARY or in the continuation file.
