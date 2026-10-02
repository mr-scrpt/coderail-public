# coderail

Compliance control for code written by AI agents against project contracts: specs per file kind, three gates of checking (AST, classifier, LLM review), a single JSON contract for findings, adapters for Claude Code and GSD Core.

Status: agreement stage (technical spec v0.3). No code yet.

- `docs/tz.md` — the technical spec (draft v0.1): terminology, system model, contracts, architecture, test project, phase plan, open questions.
- `docs/research.md` — facts and sources the technical spec is built on: Jev (TypeSafe), Claude Code mechanisms, AST checking tools, research on judge models, rules formats of other agents, GSD Core.
