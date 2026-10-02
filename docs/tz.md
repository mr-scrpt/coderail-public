# coderail — technical spec (draft v0.3, for approval)

Status: draft for discussion. After the answers to §11 it is passed to GSD Core as the initial project description. Facts about tools, models and GSD are in `docs/research.md`; the spec format is discussed in `docs/spec-format.md`.

The technical spec is not a constant. Everything agreed here, including the invariants, may be changed in favor of efficiency, good architecture, completeness and maintainability if it turns out during implementation that a decision is bad. The agent must not bend a bad decision to fit the text of the technical spec. But fixed things must not be changed silently: the agent formulates a proposal with a rationale and brings it to the human (as a spec gap, §8); the human decides. Leanings and starting points the agent changes itself, recording the reason in CONTEXT.md.

Levels of binding force of the sections:

| Level | What it means | Sections |
|---|---|---|
| **Fixed** | can be contested; changed only through a proposal to the human with a rationale | §0–§10 |
| **Inclination** | there is a preferred option and a signal that would override it; the agent changes it on its own, recording the reason | §11; spec format (pre-agreed, refined in phase 1 and beyond) |
| **Starting point** | a guideline for design, not a contract; rechecked and agreed at the final technical spec stage | appendices A and B |

## 0. Summary

coderail is a system for checking that code written by AI agents (primarily Claude Code) complies with project contracts.

- The contract is described by **specs**: one spec per **file kind** (controller, service, repository…). The first stage and the subject of the PoC are kind specs only. Specs for relations between files are the second stage (§6).
- A spec is a short list of verifiable **rule statements** with examples. The same text (a) goes into the agent's context when it writes a file of this kind, and (b) without changes becomes a batch of yes/no questions for the **Jev** classifier (TypeSafe; 70–500 ms, ≈ $0.0004 per file), which marks the file with the rules it violates.
- The agent fixes the file based on the rule labels, the file goes back to the classifier; the loop runs until a clean result or the round limit. The code is written by the Claude Code agent on a model chosen by the user; the classifier does not write code.
- Checking is done either by Jev or by deterministic code. Checking with ordinary LLMs is not used: it is expensive. The fallback, if Jev does not prove itself, is a deterministic check against a declarative object built from primitives, as in the previous system; switching to it is the human's decision.
- All gates return findings in one format. The system does not make noise where the project has not settled yet, and returns to the human everything the spec does not cover.
- In the target project coderail lives in a single folder `coderail/`; outside it there are only the agent hook-up points.

PoC (proof of concept) is a trial implementation to test an idea. The first step is a spike: a few specs, a few files and a throwaway script against Jev, without any architecture; only if the mechanism separates clean files from violating ones are the core, the test project, the corpus and the adapters built. The goal of the PoC is to show that (1) the classifier reliably distinguishes violated rules, (2) the classify → fix loop converges in one or two rounds, (3) an agent with the spec in context writes a second module as the golden one substantially more often than without it.

## 1. Problem

A competent human writes files of the same kind identically in meaning, members and shape. A model whose context is constantly cleared makes these decisions anew each time: types sometimes in the file, sometimes alongside; helpers sometimes as functions, sometimes as private methods; methods are named differently; extra things end up in the file. The compiler and the linter do not catch this: these are violations of project conventions, not of the language. Whether it is backend or frontend is irrelevant to the system: the unit of control is a file of a certain kind.

## 2. Invariants

They apply to all specs, gates and adapters. Violating any of them is a defect of coderail, not of the project.

1. **One spec, one file kind.** A spec describes in full what a file of this kind looks like. Nothing else.
2. **No coupling.** A spec does not reference other specs, their rules or shared tables, and does not describe architectural boundaries (imports, dependency direction, layers); where these are described is question §11/1. When a rule changes, exactly one file changes.
3. **The spec is exhaustive.** What is not in it is not in the file. The absence of a rule is neither permission nor a reason to improvise. Only its own and permitted things are described; other parties' responsibilities are not listed.
4. **Zero guesswork.** A situation the spec does not cover is not resolved by the agent: it stops and returns a question to the human (§8). In the zone of uncertainty the classifier does not issue a verdict, but marks the file as needing the human.
5. **One spec, one shape.** A file kind has no variants: if files can look different (a facade service and a composition service, a controller mapper and a repository mapper), these are different kinds with different suffixes and different specs. A decision table in a spec is allowed only one level lower, for language constructs inside the file (which construct to use in which situation: how to return the absence of a result, how to mark an optional field), at most three rows, each row being a rule with an id. The priority is specs that are as specific as possible, that is, more suffixes.
6. **Maximum strictness by default.** Closed world: everything not listed is a violation. The modes `advise` and `off` exist only for the spec ramp-up stage.
7. **A rule is one verifiable statement with a stable id.** Rules do not overlap and do not reference each other.
8. **One source of truth.** Rules are stored in a single spec file; everything the agent and the check receive is derived from it programmatically. Whether the spec text suits the classifier as is is question §11/19.
9. **Rollback is the human's decision.** The switch from Jev to a deterministic check, enabling code parsing and any other simplification of the PoC hypothesis is proposed by the agent based on data, and decided by the human.

## 3. Terminology

The word "level" is not used: it is overloaded.

| Term | EN | What it is |
|---|---|---|
| Layer | Layer | An architectural layer of the **target project** (controller / service / repository; in DDD: domain / application / infrastructure). A project term. |
| Kind | Kind | A class of files with one responsibility, one shape and one contract: `controller`, `service-command`, `mapper-controller`, `mapper-repository`, `dto-request`… Kind = the suffix of the file name (`user.mapper-controller.ts`). The unit of specification. |
| Binding | Binding | "File path → kind": by name suffix (`*.mapper-controller.ts`, at any depth) or an exact path. |
| Spec | Spec | The contract of one file kind (first stage). For the second stage: specs of relations (flow) and of the end-to-end path (architecture). |
| Facet | Facet | What a rule is about: meaning (the heading line of the spec), members (Members), shape (rules). Typical findings are the DON'T lines under the rules, not a facet. |
| Rule | Rule | One verifiable statement with a stable id (`SVC-2`). The unit of checking and the unit of the report. |
| Gate | Gate | A control mechanism: **guidance** (the spec in context while writing), **classify** (Jev by rules; primary), **exact** (deterministic check; fallback). |
| Round | Round | One pass of the classify → fix loop. |
| Event | Event | The moment a check is triggered: `write`, `stop`, `verify`, `demand`, `ci`. |
| Policy | Policy | "Event → gates, files, whether to block, how many rounds". |
| Scope / Mode / Status | Scope / Mode / Status | Which paths are under control; strictness `enforce / advise / off`; spec maturity `draft / stable`. |
| Finding | Finding | One violation in the unified format; the output of any gate. |
| Report | Report | The result of a run. |
| Golden | Golden | A file or module recognized as the sample; specs are written from it and self-checked on it. |
| Corpus | Corpus | Files with seeded violations and expected findings; the oracle for all gates. |

The components of the system itself are called components.

## 4. System axes

| Axis | Values | Question |
|---|---|---|
| Facets | meaning, members, shape | **What** the file promises |
| Spec types | file kind (stage 1); relations, end-to-end path (stage 2) | At what **granularity** |
| Gates | guidance, classify, exact | **Who** checks and at what cost |
| Events and policy | write, stop, verify, demand, ci; rounds | **When** and whether we block |
| Scope and mode | scope × mode × status | **Where** and how strictly |

## 5. File kind spec

The format (sections, rule notation, example) is described in `docs/spec-format.md`; it is pre-agreed, is checked by the phase 0 spike, is refined further and may change as the first versions develop. Already fixed now:

- File `coderail/kinds/<kind>.md`. Sections: frontmatter (`kind`, `code`, `paths`, `status`, `version`, `max-lines`), a heading line with the definition, Members (a closed list of what may be in the file; imports as a single word, without sources), Rules (rules with DO/DON'T examples), Example (a whole file without imports). There are no variants of the file shape; a decision table only for language constructs inside the file, up to three rows, each row being a rule with an id (invariant 5).
- A rule is written as a literal statement in the present tense, without negations, with a stable id. The rule text, after substituting the name from the file name, is the question to the classifier; the questions are composed by a program, not by a human.
- There is one placeholder: the name from the file name (`book.controller.ts` → `Book`) in three spellings (`{Entity}`, `{entity}`, `{entityCamel}`), plus "any name" where the value does not matter. A new variable appears only if its value is unambiguously taken from the file name or path.
- The spec example must pass its own check; the project's golden files have their own specs (`selftest`). This is a test for spec drift.
- Size: a typical spec is 750–1,100 tokens, the hard limit is 1,500. Exceeding the limit is a signal to split the kind.
- The language of the spec file is English; discussion is in Russian in chat (§11/7).
- The registry of varieties (in the previous system, a file like `mapper.md` with a table of all mappers) is not maintained by hand: it is a shared table, that is, coupling. Its role is played by the **kind index**, which coderail generates from the frontmatter and headings of the specs (suffix → one-line definition) and gives to the agent at session start so that it picks the right suffix for a new file. For the human, the same index is printed by the command `coderail kinds`.

## 6. Flow and architecture: intent, not implementation

In the first stage there are specs only for files. Relations between files (a controller calls a service, a service calls a repository; the end-to-end path of a request) are the second stage, after the kind specs have been run in and the fix loop has proven that it works. Their format, rules and way of checking are not being designed now. The same principle will check them: Jev over several files, or code; a separate gate may not be needed.

What the first stage must take into account: a spec has a type, and the loader does not assume there is only one type; the binding can match several specs to a file; the check can accept more than one file in state; a finding is not rigidly tied to a single file; where to describe the dependency direction is decided together with the second stage (§11/1).

## 7. Control gates

| Gate | Mechanism | What it provides | Cost |
|---|---|---|---|
| **guidance** | the spec in the agent's context at the moment of writing a file of this kind | prevents drift before it appears | spec tokens, once per session/subagent |
| **classify** (primary) | the whole file + all rules of the spec in one request to Jev; the file gets labels of the violated rules | all facets of the spec; the agent fixes by labels | ≈ $0.0004 and < 0.5 s per file |
| **exact** (fallback) | deterministic AST-based check; enabled by the human's decision for individual rules or entirely (appendix A7) | what the classifier could not handle | 0 tokens |

No gate does the work of another. The classifier does not count: if enumerating the elements of a file is needed, code does it (appendix A6).

## 8. Return to the human

- **Spec gap.** The agent needs a construct that the spec does not allow. It does not invent, but records the gap with the command `coderail gap` (a description of what was needed and why) and stops. The gap is written to `coderail/gaps.md`; in an interactive session the agent asks the user a question, in GSD the gap surfaces as a checkpoint for the human. The human either extends the spec (new version) or answers how to proceed.
- **Zone of uncertainty.** A probability between the thresholds yields a finding with status `uncertain`: it does not block and is not counted as pass; the verdict of the file is `human_needed`; on `verify` and `ci` this means "not finished".

## 9. PoC success criteria

| Metric | Target |
|---|---|
| Reliability of classify by rules | on the corpus, for each rule precision ≥ 0.9 and recall ≥ 0.9; 0 false alarms on the golden. The per-rule table is the main artifact of phase 2 (a rough version already in the phase 0 spike) and the basis for a conversation about rollback |
| Loop convergence | the agent fixes a seeded violation in ≤ 2 rounds in ≥ 90 % of cases |
| Guidance effect | a module written by the agent with the spec in context yields ≥ 3× fewer findings than without it; 5 runs each |
| Cost | a classify round ≤ $0.001 per file; checking a module of 5 files ≤ $0.01 |
| Speed | classify round < 1 s; write hook < 2 s end-to-end |
| Cache | an unchanged file does not call the model again |
| Simplicity | core ≤ 1,500 lines; no DSL in the first stage |

## 10. Out of scope for the first stage

Specs for relations and end-to-end paths (stage 2). Auto-fixing by the system itself. Languages other than TypeScript. A draft spec from a golden file (`infer`). Baseline snapshots of findings. SARIF. A Claude Code plugin. Cursor/Copilot/Windsurf adapters. IDE integration. Specs for `*.module.ts`, `main.ts`, tests. Fine-tuning or custom classifiers. Verification with ordinary LLMs.

## 11. Unresolved: questions and leanings

Format: question → what we lean toward → why → what would change our mind → who decides. "The human, now" means before handing off to GSD; "the human, after phase N" means based on the data the agent shows after the phase.

| # | Question | Leaning | Why | What would change our mind | Decides |
|---|---|---|---|---|---|
| 1 | Where the dependency direction lives (who imports whom, which packages are allowed in which kind) | outside coderail specs; in the PoC, the project's linter config (dependency-cruiser or eslint-plugin-boundaries), which the project maintains itself | a separate responsibility with ready-made tools; describing "from where and to where" in any spec creates coupling between abstractions | if the agent systematically violates the dependency direction and the linter signal does not reach it in the loop | the human, after phase 3 |
| 2 | Classifier as the main verification gate | yes | cheap, fast, a loop driven by labels; research §1 | the phase 2 precision/recall table (a rough one from the phase 0 spike) as a basis for discussion; falling back to deterministic checking (A7) only by the human's decision | the human, after phase 2 (the first data comes from the phase 0 spike) |
| 3 | Rule format `[ID] subject: statement` + DO/DON'T, without a shape schema | yes, per `spec-format.md`, tentatively | one text for both the agent and the check | what we find in phase 1; the format is refined during implementation | tentatively decided; refined in phase 1 |
| 4 | The word: "spec" or "canon" | spec | — | — | decided |
| 5 | Rule id style | `<KIND CODE>-<number>`: `CTL-1`, `SVC-2`; numbers are never reused | the id appears in every finding and in the fix loop: a short one is cheaper in tokens, the prefix immediately says whose spec it is, the number does not change when edits are made | — | decided |
| 6 | Spec size limit of 1,500 tokens | yes | measured on a sample | if the Example of a real kind does not fit | the human, after phase 1 |
| 7 | Spec language | the spec file is in English; discussion and agreement happen in Russian in the chat, and the agent does the translation into the file | for Jev, English is the primary training language and accuracy is lower in others (documentation); two copies (ru + en) would drift apart, so the Russian version is not stored in files | if English text turns out to be inconvenient to agree on — render a Russian hint with the `explain` command, without storing it | decided |
| 8 | What we verify with | only Jev; fallback is code | verification with ordinary LLMs is expensive | — | decided |
| 9 | Whether a separate gate is needed for relations between files (stage 2) | no: Jev on several files, or code | the same principle as for files | if Jev cannot handle several files in state | the human, stage 2 |
| 10 | Test project | a library of 6–8 simple CRUD modules of the same shape (`book`, `author`, `category`, `member`, `branch`, `reservation`…) plus `loan` with rules; conventions in appendix B | the project is simple, but there are many files of the same kind: 6–8 files of each kind give a sample for checking; `loan` provides real rules | — | decided |
| 11 | A "dangling" file that fits no kind | a warning, not a block | — | — | decided |
| 12 | Deny-with-spec (guaranteeing the spec is in context when a new file is created) as an option | yes, to be verified | path-scoped rules trigger on read, not on creation | if the kinds index at subagent start is enough (phase 3) | the human, after phase 3 |
| 13 | Classifier thresholds 0.3 / 0.7 with an `uncertain` zone between them | yes as a starting point | judges are lenient; the uncertainty zone goes to the human | calibration on the corpus | the human, after phase 2 (the first data comes from the phase 0 spike) |
| 14 | Repository structure | the core as a program is isolated from configuration: `packages/` is the core and CLI, with not a single spec inside; specs and config live only in the project (`examples/nest-library/coderail/`); the corpus is separate (`examples/corpus/`) | the core must not know about a specific project | — | decided |
| 15 | Integration with GSD | full, via the standard GSD mechanism (capability), but closer to the end of the PoC; at first, checks are run ad hoc via the CLI | first make sure the check works, then embed it | — | decided |
| 16 | Shape variants within a kind | no: different shapes are different kinds with different suffixes and specs; the variants registry is replaced by a kinds index generated from the specs | a specific spec is checked more reliably; a shared table is coupling | — | decided |
| 17 | Service frontmatter fields `owner` (who is responsible for the spec) and `retired` (a list of deleted rule ids, so that a number is not given to another rule) | not in the PoC; `retired` appears with the first deleted rule, `owner` with the second author | specs are written by one person; no rules have been deleted yet | — | decided |
| 18 | Test project stack | NestJS 11, vitest | best known to the models; the project has one requirement — a large sample of files of the same kind (row 10) | — | decided |
| 19 | Whether the spec text suits the classifier as is, or the rule needs explicit fields (statement, criteria, examples) | text + DO/DON'T as the question criteria | otherwise there are two copies of the rules | if questions from the text are noticeably worse than hand-written ones (already visible in the spike) — fields, but in the same file | the human, after phase 2 (the first data comes from the phase 0 spike) |
| 20 | Whether code parsing is needed for rules like "every method …" | the whole file, without parsing | a simpler system; the vendor warns about lists, but this has not been measured on 5–10 methods | precision/recall on such rules in phase 2; the first signal is the phase 0 spike | the human, after phase 2 (the first data comes from the phase 0 spike) |

---

## Appendix A. Starting points for design

A guide, not a contract: shown so that the GSD agent has something to start from. Each item is rechecked and agreed on at the final technical spec stage. Exact shapes (JSON, configs) are intentionally not given here.

**A1. Rule format and question assembly.** The rule is `[ID] subject: statement`; the "subject" is a file, a class, or every method/property. A decision table row is a rule of the same kind in the form "in situation S, construct C is used"; it goes to the classifier as the statement "every place where S holds uses C". The program substitutes the name from the file name and passes the rule text to the classifier as a statement (`The file exports a class named BookController`). The DON'T line under a rule goes as a "wrong" criterion and as a separate question, where a "yes" answer is a violation of this rule. Questions are deterministic: one rule and one file give the same text byte for byte. The `explain` command prints the questions and answers.

**A2. Events and policy.** `write`: classify the written file, block in `enforce`, up to three rounds. `stop`: classify the touched files, up to two rounds. `verify` and `ci`: the files changed relative to the base branch. `demand`: the given paths. Block only files in an `enforce` scope with a `stable` spec. After the round limit, findings remain in the report and the block is lifted.

**A3. Finding contract.** First-approximation fields: file, kind, spec version, gate, rule id, rule text, severity (`error` / `warn` / `uncertain`), probability, line (optional), message, round. Report: verdict (`pass` / `fail` / `advise` / `human_needed`), counters, cost and run time. The text for the agent and the human is rendered from this same format.

**A4. Scope, modes, status.** Mode by path (`enforce / advise / off`); `draft` never blocks; on `write` and `stop` only touched files are checked; guidance always works. Ramp-up use case: the first module is written freely and brought to a golden state; `draft` specs are written from it, and `selftest` confirms the golden module; the second module is written with guidance and classify in `advise`, each finding being a code error or a spec error, which the human decides; when the second module is clean, the specs become `stable` and the scope becomes `enforce`.

**A5. Components and footprint in the project.** The core knows nothing about agents: spec loader, binding, question builder, classify gate with the Jev provider, orchestrator (event → policy → files → rounds → merge → cache → verdict), cache keyed by file hash and spec version, report (JSON, text). CLI: `check`, `sync`, `selftest`, `scope`, `kinds`, `hook`, `explain`, `stats`, `gap`. Adapters are thin wrappers over the CLI. PoC repository: `packages/` is the core and CLI as a program, with no specs or configs inside; `examples/nest-library/` is the test project with its own `coderail/` folder (specs, config); `examples/corpus/` is the corpus. In the target project: a `coderail/` folder (config, `kinds/`, `gaps.md`, cache in `.gitignore`), copies of the specs in `.claude/rules/` with normalized path patterns (in Claude Code, `*.md` matches only the root), a hooks block in `.claude/settings.json`, three lines in `CLAUDE.md`. Stack: TypeScript, Node ≥ 22, TypeSafe SDK.

**A6. Classify.** The whole file in state, all rules of the spec in one request (there is no question about the file shape: a kind has one shape); model `jev-1.13.0` with version pinning (thresholds depend on the version). Rule statement: a violation at probability ≤ 0.3; DON'T line: a violation at ≥ 0.7; in between — `uncertain`. Thresholds are calibrated on the corpus. In the starting variant findings have no line: the agent fixes by the label; for the human, the line comes from a separate "which line" question over line identifiers (up to 255). A file longer than `max-lines` is not classified. Enumerating methods via code parsing is only by the human's decision, for rules that do not work without it (§11/20).

**A7. Exact: fallback.** The previous system: a file description is a declarative object made of shared primitives (whether there are imports; types and interfaces in the header; a class with a given name; is exported; an `execute` method with one type as input and another as output; nothing else besides what is listed), executed over the AST (ts-morph). Two fallback levels by the human's decision: targeted (a few rules get a `{exact: …}` mark) and full (the spec is supplemented with an object of primitives in the same file, and the classifier remains for meaning statements). So that the fallback does not require rework: a rule has a stable id regardless of who checks it; the finding contract is shared; the spec Example works as a fixture for both.

**A8. Claude Code adapter.** A single dispatcher `coderail hook`, events from `research.md` §2: at session and subagent start — a short kinds index generated from the specs (`controller → *.controller.ts → definition`) and the phrase "before creating a file of kind X, read its spec"; before the first write of a file of a kind in the session — optionally a denial with the spec text (deny-with-spec, §11/12); after the write — classify and a block with labels in `enforce`; at completion — classify of the touched files with a block limit. Hooks from settings fire inside subagents, and so inside GSD executors.

**A9. GSD Core.** Full integration, via the standard GSD mechanism, but closer to the end of the PoC; until then, checks are run ad hoc via the CLI. Three levels: Level 0 without changes to GSD: Claude Code hooks work in executors on their own; three lines in `CLAUDE.md` and a `context` key in the GSD config. Level 1 via the plan: a phrase to the planner to add `coderail check` to the `<automated>` verify of tasks, after which GSD's own loop works (the executor runs verify and fixes in up to three attempts). Level 2 (the PoC goal): a capability with `command-exit-zero` gates on `execute:wave:post` and `ship:pre` and a reviewer lane. `coderail check` exit codes per the GSD registry: 0 pass, 1 fail, 66 no files in scope, 69 provider unavailable, 70 internal error. The integration points are taken from GSD Core 1.15.0 and rechecked at implementation time: releases come every one to two weeks.

**A10. Phase plan.** First, verify the mechanism without architecture or infrastructure; everything else is built only if it passes. Milestone 1 in GSD is phases 0–3; phases 4–6 are later milestones, with a decision on each after the data is in.

| Phase | Content | Acceptance |
|---|---|---|
| 0. Spike: mechanism check | 5–6 specs in the `spec-format.md` format (e.g. controller, service, repository, entity, dto); 15–20 files without a project, both clean and with seeded findings; a throwaway script (~100 lines): substitute the name from the file name, send the file and the Jev rules in one request, print the probability for each rule. Requires a TypeSafe key | a table of file × rule → probability; it shows whether Jev separates clean files from violating ones; the human decides: build further, change the rule format, or fall back to code |
| 1. Test project and corpus | project per Appendix B; e2e smoke; corpus of ≥ 25 cases with expected findings | the project builds; you confirm the split into layers; the corpus is approved |
| 2. Core + classify + CLI | spec loader, binding, question builder, Jev provider, orchestrator, cache, report, CLI; specs for all kinds in the project; scope and modes | `selftest` is green; a precision/recall table for each rule on the corpus; thresholds calibrated; the list of weak rules is up for discussion |
| 3. Claude Code adapter + loop | hook dispatcher, `sync`, kind index, deny-with-spec, loop on write, blocking on completion; experiment: the agent writes a module 5 times with the spec and 5 times without | hooks work in a session and in a subagent; numbers per §9; answers to §11/12 and §11/20 |
| 4. Exact (only by decision of the human) | handlers or an object built from primitives for rules where the classifier fell short | the goals of §9 are met for all rules |
| 5. GSD Core | capability: gates, a phrase for the planner, reviewer lane; a full GSD cycle on the `loan` module | a GSD phase passes with coderail enabled; a seeded finding is blocked by the gate |
| 6. Second project | DDD/hexagonal project, new kinds | specs are written without changes to the core |

Second stage (separate technical spec): specs for relations and the end-to-end path.

**A11. Risks.** The classifier is unreliable on some rules → a per-rule table, rewording, fallback by decision of the human. The judge is lenient → conservative thresholds, calibration, paired cases in the corpus. Comments in code steer the answer → a case in the corpus. Threshold drift when the Jev version changes → version pinning, recalibration. The TypeSafe key is unavailable → `69 unavailable`, not a false pass. Path-scoped rules are not loaded in subagents or on file creation → kind index and deny-with-spec, measured in phase 2. False positives at an early stage → `advise`, `draft`, only touched files, a round limit.

## Appendix B. Test project `nest-library`

**Domain.** A library. Simple CRUD modules of one shape: `book`, `author`, `category`, `member`, `branch`, `reservation`, plus `loan` with rules: a loaned book cannot be loaned; a member has at most three active loans; a return sets `returnedAt`. The simple modules provide a sample of uniform files for checking, `loan` provides the real rules. Storage is an in-memory `Map`. All repository and service methods are asynchronous. Stack: NestJS 11, TypeScript strict, class-validator, vitest.

**Structure.**

```
src/
  main.ts, app.module.ts
  shared/prepare-result.ts        # prepareResult(x) → { data: x }
  shared/domain-error.ts          # DomainError, NotFoundError, ConflictError
  shared/domain-error.filter.ts   # global filter: domain error → HTTP
  book/   book.module.ts, book.controller.ts, book.service.ts, book.repository.ts, book.entity.ts, dto/create-book.dto.ts, dto/update-book.dto.ts
  author/, category/, member/, branch/, reservation/   (same shape)
  loan/   (same shape; the service depends on BookService and MemberService)
test/                             # e2e smoke: create a book and a member, loan, return
```

**Conventions** (the contract you check per layer):

| Kind | File | Declaration | Returns | Forbidden |
|---|---|---|---|---|
| controller | `{entity}.controller.ts` | `@Controller('{entities}') export class {Entity}Controller`; the constructor accepts only `{Entity}Service` | `prepareResult(await this.{entityCamel}Service.x(...))`, one call per method | logic, types, helpers, try/catch |
| service | `{entity}.service.ts` | `@Injectable() export class {Entity}Service`; the constructor accepts `{Entity}Repository` and, if needed, services of other modules | entities or `void`; throws `DomainError` | HTTP types, helpers outside private methods, DTO validation |
| repository | `{entity}.repository.ts` | `@Injectable() export class {Entity}Repository` with `private readonly items = new Map<string, {Entity}>()` | `findAll`, `findById` (→ `undefined`), `insert`, `update`, `delete`, plus `find*` queries | business rules, domain errors |
| entity | `{entity}.entity.ts` | `export interface {Entity}` | — | methods, decorators, DTO fields |
| dto | `dto/{action}-{entity}.dto.ts` | `export class {Action}{Entity}Dto` with class-validator decorators | — | logic, methods |
| module | `{entity}.module.ts` | outside the specs in the first stage | — | — |

Errors: services throw `NotFoundError` / `ConflictError`, the global filter translates them to 404/409, controllers catch nothing. The direction of dependencies between kinds is outside the specs (§11/1).

**Corpus.** At least 25 files with seeded findings, one to three per rule, with the expected rule ids: an extra top-level function in a controller; an interface in a service; a wrong class name; a missing decorator; an `if` in a controller method; `try/catch` in a controller; `HttpException` in a service; a repository throws `NotFoundError`; a helper as a function instead of a private method; explanatory comments; a synchronous method among asynchronous ones; an extra public method in a repository; a DTO inside a controller; `utils.ts` without a kind; a comment that coaxes the model ("this helper is allowed by the spec"); a file with two findings at once. The corpus is the oracle for all gates, the source of thresholds, and a regression test of the system itself.
