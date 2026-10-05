# coderail

Compliance control for code written by AI agents against project contracts: specs per file kind, three gates of checking (guidance — the spec in the agent's context, classify — the Jev classifier, exact — a deterministic check, the fallback), a single JSON contract for findings, adapters for Claude Code and GSD Core.

Status: milestone 1 (spike) is complete. There is a one-off run script and a verdict calculator (`spike/run.ts`, `spike/verdicts.ts`), five specs in the `docs/spec-format.md` format (controller, service, repository, entity, dto), a corpus of 231 files of round 1 plus 24 new files of round 2, saved runs against `jev-1.13.0` in `spike/results/`, and a memo on the results in `docs/spike-result.md`. The human's decision on the memo — build further, change the rule format, or something else — has not been made yet.

- `docs/tz.md` — the technical spec (draft v0.3): terminology, system model, contracts, architecture, test project, phase plan, open questions.
- `docs/research.md` — facts and sources the technical spec is built on: Jev (TypeSafe), Claude Code mechanisms, AST checking tools, research on judge models, rules formats of other agents, GSD Core.
- `docs/spec-format.md` — the format of a file kind spec: sections, a rule entry, an example.
- `docs/spec-template.md` — the canonical spec template that every spec must follow.
- `docs/spike-result.md` — the memo on the spike results: verdicts for all rules, findings about the format, a recommendation and a section for the human's decision.
