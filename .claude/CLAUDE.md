<!-- GSD:project-start source:PROJECT.md -->

## Project

**coderail**

coderail is a system that checks whether code written by AI agents (primarily Claude Code) complies with project contracts: one spec per file kind, checking by the Jev classifier (TypeSafe) or by deterministic code, a single finding contract, a classify → fix loop, and adapters for Claude Code and GSD Core. It is for developers who write code through Claude Code and GSD and want files of the same kind to look the same in meaning, members, and shape.

Milestone 1 — spike: verify the mechanism itself before building anything else. A few specs, a few files, a one-off script against Jev, a probability table per rule. The human makes the decision based on the table.

The sources of truth for the design are `docs/tz.md` (technical spec v0.3), `docs/spec-format.md` (spec format), and `docs/research.md` (facts about Jev, Claude Code, GSD). This file does not duplicate them.

**Core Value:** From the text of a spec's rules, Jev reliably tells a file that violates a rule apart from a file that complies with it. If that does not hold, the rest of the system is not needed.

### Constraints

- **Tech stack**: TypeScript, Node ≥ 22, `@typesafe-ai/sdk`, model `jev-1.13.0` with version pinning — technical spec A5/A6; thresholds depend on the version
- **Dependencies**: `TYPESAFE_API_KEY` lives in fish universal variables; a Claude Code session started before it was added does not pick it up. Before running the spike, restart Claude Code from fish, or the script reads the key via `fish -c 'echo $TYPESAFE_API_KEY'` as a fallback. No key — an explicit error, not a false pass
- **Simplicity**: spike — one script of ~100 lines and a folder of files; no packages, no core, no CLI, no DSL
- **Language**: spec files and test files are in English (Jev does better in English); discussion is in Russian
- **Budget**: ≈ $0.0004 per file; the whole spike costs cents
- **Spec size**: a typical spec is 750–1,100 tokens, hard limit 1,500

<!-- GSD:project-end -->

<!-- GSD:stack-start source:STACK.md -->

## Technology Stack

Technology stack not yet documented. Will populate after codebase mapping or first phase.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

| Skill | Description | Path |
|-------|-------------|------|
| symmetry | Symmetry of decisions in the golden code and future projects. Apply before adding a file, a port method, error handling, or a new shape of solution in any module, and during code review. Step one — find how the same question is already solved in a neighboring module and in docs/architecture.md; repeat the shape or change it everywhere with one recorded decision. Similar but not identical is a violation. | `.claude/skills/symmetry/SKILL.md` |
| strict-gsd | Strictly by GSD — any change to project files happens only inside a GSD command. Apply before every step that changes project files or service records (STATE.md, the review sheet, the continuation file, SUMMARY), and before running any GSD command. The step is taken from the workflow in .claude/gsd-core/workflows/ and from the gsd-tools route, not from memory; the file and line it comes from are named. An edit outside a GSD command is forbidden, even a single line. | `.claude/skills/strict-gsd/SKILL.md` |
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
