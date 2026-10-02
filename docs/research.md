# Research: the facts coderail is built on

Date: 2026-09-29. All claims below were checked against primary sources (links at the end of the sections).
The UNVERIFIED mark means that no source was found.

## 1. "JAV" = Jev by TypeSafe (System One model)

You almost certainly meant **Jev** (TypeSafe AI). The first model of the "System One" class: it does not generate text at all, it returns typed decisions with probabilities. Early access opened on 15.09.2026; as of 29.09 the `models.md` page lists `jev-1.13.0` as an available model with no mention of a waitlist (the aliases `jev-latest` and `jev-preview` point to it), keys are issued at console.typesafe.ai/keys, and the model is also available through Cloudflare Workers AI, OpenRouter and Pydantic AI. Third-party guides still mention a waitlist, so the access status is checked by registering.

### What it is

| Parameter | Value |
|---|---|
| Architecture | not autoregressive; a "parallel sampler", all answers in one pass; trained with RLCD (RL for Calibrated Decisions) |
| Input | `state` (string, object or array; text only, English preferred) + `questions` (a set of typed questions) |
| Question types | `Choice` (1 of N, up to 255 options), `Score` (a scale of 2–10 levels), `Noul` (a yes/no statement → probability 0–1) |
| Output | `choice`/`score` + `probabilities` + `confidence`; `noul` gives only a probability, **Noul has no confidence** |
| Question structure | `instructions` and `criteria` can be JSON objects: Noul has `criteria.true/false` with `what` and `examples` fields; Choice has options with `what`, `not_for`, `examples` |
| Limits | 64k tokens per request; 32k for state + the longest question; many questions per request (cookbook: 13 questions in one batch are 12.2× cheaper and 10× faster than one by one) |
| Speed | 70–500 ms end-to-end |
| Price | $0.042 per 1M input tokens, output is free; ≈ $0.0004 per request with a file |
| Rate limits | 250k tokens/s, 1200 requests/min; "change dynamically" |
| Access | `POST https://api.typesafe.ai/v1/systemone`, SDKs `typesafe-sdk` (Python) and `@typesafe-ai/sdk` (Node 20+); pin `jev-1.13.0` if thresholds depend on the version |
| For agents | a ready skill/plugin: `claude plugin marketplace add typesafe-ai/skills` → `claude plugin install typesafe@typesafe-ai` (teaches the agent to use the API); useful for GSD executors when implementing the provider |

### Known issues of 1.13 (the official "model jaggedness" page) and what follows from them

| Issue | Vendor workaround | Consequence for coderail |
|---|---|---|
| Reads literally: negations, implied conditions, "scoping words" | state conditions explicitly, set boundaries via `criteria` | each spec rule = one literal statement with explicit edge cases |
| Does not count: characters, occurrences, items of a long list | "query the model on individual items, then sum in code" | the starting variant is the whole file without parsing; if rules like "every method …" fail on the corpus, the code enumerates the methods and the model judges each one separately (the human's decision) |
| Double negatives and indirection | write directly | rules are written positively; "there must be no X" is the question "is there X?" with a high probability = a finding |
| A large state with irrelevant content | filter in code | only one file in the state; a file size limit in the spec; for semantic questions the whole file, for structural ones a compact digest can be given |
| Does not treat the state as hostile | test it | comments in code can "persuade"; the corpus must contain such a case |
| Invariants are not guaranteed: the negation of a question ≠ 1 − p | do not carry thresholds between wordings | thresholds are calibrated on the corpus separately for each rule |
| Does not generate text | — | explanations and fix suggestions are not its role; for the agent the rule label and the rule text are enough |

### Jev on source code: what is already known

There are no official examples with code. Within two weeks after launch, community projects appeared where the state is code: `jev-pr-risk-evaluator`, `system-one-reviewer` (a deterministic harness + Jev judgments, with a built-in precision/recall meter), `jev-pr-review`, `jev-review`, `DiffJury`. There are no official accuracy figures on code. One practical observation from these projects: delivering changes as a structured state (`code_before_change`/`code_after_change` lists) instead of a raw diff raised the probability on a seeded bug from 0.36 to 0.69 (secondary source, UNVERIFIED). This directly supports the scheme "the code enumerates the units of the file, the model judges each one".

### Localization without generation

The `semantic_find` cookbook: the document is cut into lines with identifiers `L000…`, and one `Choice` over the identifiers ("in which line …?") gives a probability distribution over lines; up to 255 lines per request, together with a `Noul` "is there one at all". The same technique gives the **line number of the finding** for a file of ≤ 255 lines as a second question in the same request.

### Conclusion for coderail

Your scheme "Jev classifies the file by finding classes → the model fixes it by the label → the file goes to Jev again" fits documentation exactly, with one caveat: the model does not count, so if statements like "all methods …" turn out to be unreliable on the corpus, the code takes over enumerating the methods and the model judges each one separately. The starting variant is the whole file and all rules in one batch in a single request. A report with exact lines is not required: the rule label plus the rule text is a sufficient hint for the fixing model; the line can be obtained with a `Choice` over lines when a human needs it.

The deterministic AST check stops being a mandatory part of the system and becomes a **fallback**: a precision/recall table per rule on the corpus is a reason for discussion, and switching to it (selectively or entirely) is the human's decision. Both have the same result contract. Checking with ordinary LLMs is not used: it is expensive.

Sources: [models.md](https://docs.typesafe.ai/models.md), [known issues 1.13](https://docs.typesafe.ai/model-jaggedness/jev-1.13.md), [Noul](https://docs.typesafe.ai/primitives/noul.md), [advanced structure](https://docs.typesafe.ai/primitives/advanced.md), [state](https://docs.typesafe.ai/concepts/state.md), [confidence](https://docs.typesafe.ai/confidence.md), [API](https://docs.typesafe.ai/api.md), [semantic_find cookbook](https://docs.typesafe.ai/cookbooks/semantic_find.md), [agent skill](https://docs.typesafe.ai/agent-skill.md), [TypeSafe blog](https://typesafe.ai/blog/introducing-system-one-models-and-jev), [practical guide on DEV](https://dev.to/valyuai/how-to-use-jev-a-practical-guide-to-typesafes-system-one-model-g5e).

## 2. Claude Code mechanisms (version 2.1.273 installed locally)

### 2.1 Path-scoped rules (`.claude/rules/**/*.md`)

- Frontmatter: `paths:` with a list of globs (supports `{ts,tsx}`). **`paths` is the only field Claude Code reads; other frontmatter fields are ignored without an error.** So our `spec.md` can carry its own fields (`kind`, `status`, `version`) and be plugged into rules without transformation.
- Loading: a rule without `paths` is loaded at startup; a rule with `paths` is loaded **when Claude reads a file matching the glob** (not on every tool use). For a new file the agent creates from scratch, there is no guarantee.
- The directory is scanned recursively; symlinks are supported (both to a directory and to a file). A symlink pointing outside the working directory counts as an external import: it requires approval, and after approval only rules **without** `paths` are loaded. A symlink pointing inside the repository (`.claude/rules/coderail -> ../../coderail/kinds`) has no restrictions.
- Subagents: the starting context of a non-fork subagent includes "every level of the CLAUDE.md hierarchy ... including project rules". The docs have no explicit statement about path-scoped rules inside subagents; this is checked by an experiment in phase 2.
- Survive `/compact`: path-scoped rules are reloaded the next time a matching file is read.
- Work in `claude -p` (except `--bare` mode).

### 2.2 Hooks

- **Hooks from settings/plugins fire inside subagents** (verbatim: "When a subagent calls a tool, tool events such as PreToolUse and PostToolUse fire the same configured hooks as in the main conversation"); the input contains `agent_id` and `agent_type`. This is the key fact for GSD: its executors are subagents, and our hooks work in them without changes to GSD.
- The matcher for PreToolUse/PostToolUse is by tool name (`Write|Edit|MultiEdit`); filtering by file path is done with the `if` field: `"if": "Write(**/*.controller.ts)"`.
- PostToolUse input for Write/Edit: `tool_input.file_path`, `tool_input.content` (Write) or `old_string`/`new_string` (Edit), `tool_response`.
- Output (exit 0 + JSON):
  - PreToolUse: `hookSpecificOutput.permissionDecision` (allow/deny/ask/defer), `permissionDecisionReason`, `additionalContext`, `updatedInput`.
  - PostToolUse: top-level `decision: "block"` + `reason` (the model sees the reason and reacts), `hookSpecificOutput.additionalContext`, `updatedToolOutput`.
  - Stop / SubagentStop: `decision: "block"` + `reason` (the model cannot end its turn and keeps working), `additionalContext`.
  - SessionStart / SubagentStart: `hookSpecificOutput.additionalContext` is inserted **at the start of the conversation, before the first prompt**. SubagentStart matches on `agent_type`.
  - UserPromptSubmit: plain-text stdout is added to the context next to the prompt.
- **Important about timing:** the `additionalContext` of PreToolUse is shown "next to the tool result", that is, after the tool has run. The only way to make the model see the spec *before* it writes a new file via PreToolUse is a denial (`deny` with a reason that contains the spec text or an instruction to read it).
- Exit code 2: on PreToolUse it blocks and stderr goes to the model; on PostToolUse it does not block (the tool has already run), but stderr is shown to the model.
- The default timeout is 600 s for command hooks; configurable with the `timeout` field.
- `FileChanged`: an asynchronous hook on file changes on disk (for observability, not for blocking).

### 2.3 Subagents (`.claude/agents/*.md`)

- Frontmatter: `name`, `description`, `tools`, `disallowedTools`, `model` (`haiku|sonnet|opus|fable|inherit` or a full ID), `permissionMode`, `maxTurns`, `skills`, `memory`, `hooks` (hooks only for the lifetime of the subagent), `effort`, `isolation: worktree`, `omitClaudeMd`, `background`.
- The result is returned to the parent as text; a subagent has no structured JSON output (UNVERIFIED the other way around, not mentioned in the docs). A subagent is not suitable for programmatic parsing of a reviewer report.
- `claude --agent <name>` starts a session (including headless) with the prompt, tools, and model of that agent.

### 2.4 Headless (`claude -p`) and Agent SDK

- `claude -p "<prompt>" --output-format json --json-schema '<schema>'` returns an object with a `structured_output` field, plus `total_cost_usd`, `session_id`.
- Flags: `--model`, `--allowedTools`, `--append-system-prompt`, `--system-prompt`, `--max-turns`, `--permission-mode`, `--agent`, `--bare`.
- `--bare` disables hooks/skills/MCP/CLAUDE.md, **but requires `ANTHROPIC_API_KEY`** (an OAuth subscription does not work). So nested reviewer launches from a hook are done without `--bare`, and hook recursion is suppressed with an environment variable (`CODERAIL_NESTED=1`; the hook exits immediately).
- A hard budget limit flag (`--max-budget-usd`) was not found in the docs, UNVERIFIED; we compute the cost ourselves from `total_cost_usd`.
- Agent SDK (TS/Python): `output_format: { type: "json_schema", schema }`, `allowed_tools: ["Read"]`, `max_turns`, `model`. A full programmatic alternative to the CLI.

### 2.5 Skills, plugins

- Skills are triggered by phrases/invocation, not by file path. For a "spec by file kind" you need rules, not skills.
- A plugin can carry `rules/` (with `paths`), `hooks/hooks.json`, `agents/`, `skills/`. Plugging in: `claude --plugin-dir <path>` or `enabledPlugins` in settings. This is a ready way to package the Claude Code adapter of coderail as a single artifact.

### 2.6 Anthropic API: structured outputs and pricing (September 2026)

- Structured outputs are out of beta: `output_config: { format: "json_schema", schema }`, no beta header. Supported by Haiku 4.5, Sonnet 5.x, Opus 5.x, Fable 5.1.
- Prices (input / output per 1M tokens): Haiku 4.5 $1 / $5; Sonnet $2 / $10; Opus $4 / $20; Fable 5.1 $10 / $50. Batch API −50%, cache read −90%.
- For comparison: Jev $0.042 / $0 is 24 times cheaper than Haiku on input and 20–100 times faster.

Sources: [memory](https://code.claude.com/docs/en/memory.md), [hooks](https://code.claude.com/docs/en/hooks.md), [sub-agents](https://code.claude.com/docs/en/sub-agents.md),
[headless](https://code.claude.com/docs/en/headless.md), [plugins](https://code.claude.com/docs/en/plugins/components.md), [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [models](https://platform.claude.com/docs/en/models/overview).

## 3. Deterministic checking tools (the exact gate)

The job of the gate (if it gets that far): a closed world for the file (nothing extra), names matching a pattern, counting ("exactly one class"), decorators, visibility, and method bodies (`return prepareResult(...)`). Imports and edges between files are outside the kind specs (technical spec §11/1); the columns about them below are kept as a reference on the tools.

| Tool | Version / status | Closed world, counting | Decorators, methods, body | Imports | Cross-file | Verdict |
|---|---|---|---|---|---|---|
| **ts-morph** | 28.0.0 (2026-04), MIT, active; TS 6.0 inside, no peer dependency on `typescript` | full control: `getStatements()`, `getClasses()`, manual counting | `getDecorators()`, `getMethods()`, `getScope()`, `isAsync()`, `getDescendantsOfKind(ReturnStatement)` | `getModuleSpecifierValue()`, resolution to a file | via `getSymbol()/getDeclarations()` (needs the type checker) | **chosen**: the only option where everything needed is expressed directly; shape and boundary checks are syntactic (fast, no checker) |
| ast-grep | 0.45.3, MIT, active; YAML rules, has `--json`, napi | closed world only by enumerating all statement kinds or `program` + `has`; counting via an `nthChild` trick; verified on the binary | per-node rules work (verified); the decorator of an exported class sits under `export_statement`, not under the class | regex on the specifier string | no (no types, no cross-file) | not for the core; a candidate for "user patterns" later |
| dependency-cruiser | 18.4.0 (2026-09), MIT, active | not about file contents | no | `forbidden` / `allowed` / `required` with `$1` capture (module → its own module), `reachable: true` for chains, JSON, baseline (`--ignore-known`) | module (file) level only: "a controller reaches the repository through a service" yes; "method X calls method Y" no | a candidate for a file-level flow spec (after the PoC) |
| ESLint 10 + custom rules, eslint-plugin-boundaries 7.2, eslint-plugin-project-structure 3.14 | active; ESLint 9 EOL from 2026-08 | `project-structure/file-composition`: selectors, names, limits; **no** decorators, visibility, method bodies; a custom closed-world rule ≈ 150–300 lines | only with a custom rule | `boundaries` and `no-restricted-imports` work well | via the type checker | not chosen: drags coderail into the linter config of the target project (violates "do not intrude into the project"); suitable as an alternative adapter for teams living in ESLint |
| Semgrep | TS GA, YAML, JSON | no closed world or counting | partial | regex | limited | not chosen |

The closest prototypes (all check either only imports, or rules-as-code, not data):
- **nestjs-doctor** 0.9.9 (ts-morph, 52 rules for NestJS, including "business logic in a controller", `--json`). Worth borrowing its heuristics for controller body checks.
- **@nielspeter/ts-archunit → eess-ts** (ts-morph, fluent API over classes/decorators/members, JSON, baseline; very young). **arch-unit-ts** 1.0.12, **ArchUnitTS** 2.5.4: dependency and file-name rules, without class shape.
- **architecture-linter** 1.0.0: layers by imports in YAML, a nestjs preset, SARIF output.
- **llmlint**: YAML invariants over globs, a binary verdict via an LLM; early stage.
- **LintCFG** (FSE 2026): an LLM compiles natural-language rules into deterministic configs (>90% accuracy for a DSL). A precedent for a future `coderail infer` command.

Conclusion: there is no ready-made "closed world of a file as data". Our own small YAML shape schema on top of ts-morph is the right solution; the size of the checker core is estimated at 600–1000 lines.

## 4. Research on judge models (background for classifier calibration; checking with ordinary LLMs is not used in coderail)

What the 2025–2026 research says (full references are in the subagent report, the key ones are below):
- **Binary criteria one at a time** work best: 87% agreement / κ 0.64 versus 38–58% for ordinal scales ([arXiv 2603.00077](https://arxiv.org/abs/2603.00077)). This is exactly our design "one Forbidden item = one Noul question".
- **Judges are overly lenient**: 96% true positive with < 25% true negative across 14 LLM judges ([arXiv 2510.11822](https://arxiv.org/abs/2510.11822)). Thresholds must be calibrated on a corpus, not taken as 0.5.
- **An LLM beats a linter only on semantic rules**: Checkstyle+ — Gemini 2.5 Pro F1 0.99 versus recall 0.73 for Checkstyle on "semantically subtle" rules, but $0.04 and 47 s per file versus 0.89 s ([arXiv 2510.23068](https://arxiv.org/abs/2510.23068)). Confirms the division of labor: deterministic checking where possible; the model for meaning.
- **Small models are unsuitable zero-shot as judges of code correctness**; after fine-tuning κ ≈ 0.45–0.57 ([arXiv 2602.11911](https://arxiv.org/abs/2602.11911)). Our task is narrower (conformance to a spec, not correctness), but expectations of the classifier must be checked on a corpus, not taken on faith.
- There is no research specifically on "conformance of a file to a declarative shape spec"; we will have to measure it ourselves (this is what phase 4 of the technical spec does).
- Anthropic's cheapest tier is Haiku 4.5 ($1 / $5; batch $0.5 / $2.5; cache read $0.1). Haiku 5.5 is announced, not released.

## 5. Rules formats of other agents (for the G0 adapter "not only Claude Code")

Native binding of rules to globs exists in: Cursor (`.cursor/rules/*.mdc`, `globs`, `alwaysApply`), Copilot (`.github/instructions/*.instructions.md`, `applyTo`), Windsurf/Devin (`.devin/rules/*.md`, `trigger: glob`, `globs`), Cline (`.clinerules/*.md`, `paths`), Continue (`.continue/rules/*.md`, `globs`). Codex, Gemini CLI, Aider, OpenCode have only always-on rules or `AGENTS.md` files nested by directory. There is a ready translator, **rulesync** (60+ targets, translates globs for each tool).

Hooks on file writes exist in Cursor (`.cursor/hooks.json`: `preToolUse`/`postToolUse`/`afterFileEdit`, `additional_context`) and Windsurf/Devin (`pre_write_code`/`post_write_code`, blocking via exit 2, no context injection). So write-time checking is portable to at least two other agents.

Conclusion: there stays a single spec; the `coderail sync --target <tool>` adapter generates rule files in the tool's format (or delegates to rulesync). The checking gates do not depend on the agent at all.

## 6. GSD Core (open-gsd/gsd-core, current version 1.15.0 from 2026-09-26)

The original repository glittercowboy/get-shit-done was archived on 2026-06-26; development continues as **GSD Core** under open-gsd: npm `@opengsd/gsd-core`, latest = 1.15.0 (releases every 1–2 weeks: 1.8 in July, 1.15 on September 26). All facts below are taken from the `main` branch as of 2026-09-29, i.e. they match 1.15. Install with `npx @opengsd/gsd-core@latest`; it supports Claude Code, OpenCode, Codex, Cursor, Windsurf, and others.

What matters for coderail:
- **Cycle**: Discuss → Plan → Execute → Verify → Ship. Executors (`gsd-executor`) are subagents with a fresh context; our hooks from settings work inside them (§2.2).
- The **executor** loads `./CLAUDE.md` as hard constraints; every plan task has a `<verify><automated>cmd</automated></verify>` that runs after `<action>`; on failure the executor fixes it itself (up to 3 attempts per task). The plan-checker treats a missing `<automated>` verify as a blocker (Nyquist, dimension 8). This is a ready-made feedback loop: it is enough for the planner to put `coderail check` into the verify of tasks.
- The **verifier** (`gsd-verifier`) checks `must_haves` (truths / artifacts / key_links / prohibitions) goal-backward, runs bash commands and probes, and writes `VERIFICATION.md` with `gaps` → `/gsd-plan-phase --gaps` builds a fix plan.
- **Capabilities** are the official extension mechanism: `capabilities/<id>/capability.json` with `gates` (12 closed points: `plan:pre/post`, `execute:pre`, `execute:wave:pre/post`, `execute:post`, `verify:pre` (advisory only), `verify:post`, `ship:pre/post`…), `contributions` (prompt fragments into agent roles, for example `into: planner` on `plan:pre`), `steps`, and `reviewer` (a lane for `/gsd-review`: `transport: spawn`, `promptChannel: none` = the tool reads the working tree itself, `outputChannel: stdout`, its own section in `REVIEWS.md`). The `command-exit-zero` predicate runs a shell command with a timeout and blocks on a non-zero code; the last 2000 characters of output go into the message. Install: `gsd capability install <path|url>`.
- **Exit codes** (registry `docs/reference/exit-codes.md`): 0 pass, 1 fail, 64 usage, 66 no input (the scope contains no files), 69 unavailable (a prerequisite is missing, for example an API key), 70 internal, 80 degraded (v2 contract). Only 0, 1, 2, 64–78, 80–125 are allowed. An external CLI in a `command-exit-zero` gate and in an `<automated>` verify must follow this registry.
- **Config**: `context` is a string inserted into the prompt of every agent; `code_quality.fallow` is a built-in structural complexity analysis (not about conventions); `review.reviewer_instances`.
- The existing capabilities `drift` (drift of the codebase map and DB schema), `schema-gate`, `broken-windows` (a debt registry): nobody checks file conventions. coderail closes a real gap and fits the capability model one to one.

Sources: [README](https://github.com/open-gsd/gsd-core), [docs index](https://github.com/open-gsd/gsd-core/blob/main/docs/README.md), [CONFIGURATION.md](https://github.com/open-gsd/gsd-core/blob/main/docs/CONFIGURATION.md), [capability-manifest](https://github.com/open-gsd/gsd-core/blob/main/docs/reference/capability-manifest.md), [gate-predicates](https://github.com/open-gsd/gsd-core/blob/main/docs/reference/gate-predicates.md), [plan-md](https://github.com/open-gsd/gsd-core/blob/main/docs/reference/plan-md.md), [develop-a-capability](https://github.com/open-gsd/gsd-core/blob/main/docs/how-to/develop-a-capability.md), [ship-a-reviewer-lane](https://github.com/open-gsd/gsd-core/blob/main/docs/how-to/ship-a-reviewer-lane.md), agents `gsd-executor.md`, `gsd-verifier.md`.

## 7. Prior art: spec-driven and conformance tools

None of the tools below does what coderail does (checking code against a file-kind spec with a cheap model and a fix loop), but some of the ideas already exist.

| Tool | What it has | What it lacks |
|---|---|---|
| **llmlint** (MIT, Rust CLI, v0.4.3) | rules as natural-language true/false statements in `llmlint.yml`, each with its own `files.include/exclude`, `judges: N` (voting), `--format json`, exit 0/1/2, `--diff`; runs Claude Code / Codex / Cursor as judges | expensive and slow (a full LLM harness per rule), no fix loop, no enumeration of units |
| **Kiro** (Amazon) | steering files `.kiro/steering/*.md` with `inclusion: fileMatch` + `fileMatchPattern` (glob); hooks `.kiro/hooks/*.json` on `PostFileSave` with a regex on the path, the action is a shell command (example in the docs: ESLint on save) | no conformance checking; hooks are an integration point for our CLI |
| **GitHub Spec Kit** (MIT, v1.0.12 of 2026-09-25) | constitution + spec/plan/tasks; `/speckit-converge` and `/speckit.analyze` are agent checks in markdown | no deterministic check of code against a spec, no rules by glob |
| **OpenSpec** (MIT) | `openspec/specs` as the source of truth, `openspec validate` checks the structure of changes | does not check code against the spec |
| **Tessl**, **BMAD**, **Superpowers** | processes, roles, skills; Tessl has spec→code with generated tests as a verification loop (closed beta) | no conventions per file kind |
| **Greptile**, **CodeRabbit**, **Ellipsis**, **Qodo** | natural-language review rules bound to paths (`rules[].scope`, `path_instructions[].path`) | SaaS, output is PR comments rather than a structured contract; no loop on write |
| **Cursor Bugbot** | `.cursor/BUGBOT.md` per directory | no glob, paid add-on |
| **SonarQube** "architecture as code" | YAML constraints on dependencies between groups | marked for removal, TS coverage not confirmed |
| **Semgrep** 1.178 (CE LGPL-2.1) | `paths.include` per rule, `metavariable-regex`, `--json/--sarif`; custom rules are license-free (only the official rule library is restricted) | the closed world of a file cannot be expressed natively; cross-file analysis is paid Pro |
| **tree-sitter** (`web-tree-sitter` 0.27) | S-expressions `(class_declaration name: (type_identifier) @name)`, predicates `#match?` | no negation of node types in queries: the allowlist is checked on the host side; ts-morph is more convenient for an outline |

Conclusion: the closest relative is llmlint (the same "rules as statements by glob"), but with expensive judges. coderail differs by enumerating units in the code, a cheap classifier, and a fix loop built into the agent hooks.

Sources: [llmlint](https://github.com/nickderobertis/llmlint), [Kiro steering](https://kiro.dev/docs/steering/), [Kiro hooks](https://kiro.dev/docs/hooks/), [Spec Kit](https://github.com/github/spec-kit), [OpenSpec](https://github.com/Fission-AI/OpenSpec), [Greptile rules](https://www.greptile.com/docs/code-review/custom-standards), [CodeRabbit path instructions](https://docs.coderabbit.ai/configuration/path-instructions), [Semgrep licensing](https://docs.semgrep.dev/licensing), [tree-sitter predicates](https://tree-sitter.github.io/tree-sitter/using-parsers/queries/3-predicates-and-directives.html), Jev community projects: [system-one-reviewer](https://github.com/equationalapplications/system-one-reviewer), [jev-pr-risk-evaluator](https://github.com/ty-machine/jev-pr-risk-evaluator), [jev-review](https://github.com/manojlds/jev-review), [DiffJury](https://github.com/raihankhan-rk/diffjury).
