# coderail: cross-cutting rules

The project's intent and constraints are in `.claude/CLAUDE.md` (maintained by GSD) and in `docs/`. This file holds only what always applies, to any file and any decision. The file is maintained by hand: one rule — one section of one paragraph, the verification order and examples of a rule live in its skill in `.claude/skills/`.

## Symmetry of decisions

The same question (is there a record, get one, get a list, write, refuse) is solved in all modules by one shape and the same kinds of files. Before a new decision, find how the same question is already solved in a neighboring module and in `docs/architecture.md`: repeat the shape or change it everywhere with one recorded decision. Similar but not the same counts as a violation. A divergence is allowed only with a recorded reason. Verification order: `.claude/skills/symmetry/SKILL.md`.
