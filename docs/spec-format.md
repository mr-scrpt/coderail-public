# File-kind spec format: draft for discussion (2026-09-30)

Starting point: your canon `Service (command)` (the "canon" below). Goal: keep everything that reduces guesswork for the model, and remove everything that duplicates, explains, or addresses the judge. Once agreed, this document will replace §4 in `tz.md`.

## 0. Invariants

The invariants from `tz.md` §1a apply: one spec, one kind; no coupling; the spec is exhaustive; zero guesses, a gap goes back to the human; a decision table has at most three rows; closed world by default; a rule is one statement with an id; one source of truth.

## 1. What a spec is and what a rule is

- **Spec** = one file `coderail/kinds/<kind>.md` per file kind. The synonym "canon" is acceptable, but the documentation uses one word.
- **Rule** = one entry inside a spec with a stable identifier (`SVC-2`). The unit of checking, the unit of reporting, the unit of citation in a finding.
- A spec is **self-sufficient**: it fully describes the responsibility and shape of a file of its kind. It does not reference other specs and their rules and does not describe architectural boundaries: where imports may come from and go to is coupling to other abstractions; where that is described is undecided (tz §22/1). Other kinds appear in it only as identifiers in statements (`{Name}Port`, `operation-handler`) and as calls in code examples (`this.doThing.execute(cmd)`). What a handler does or how a port is built is not mentioned at all.

## 2. Breakdown of the canon sections

| Canon section | Verdict | Why |
|---|---|---|
| frontmatter `paths`, `canon_status`, `canon_owner` | **keep**, extend | this is the only machine-readable place; placement and suffix go here too (see §3) |
| heading `# Service (command) — …` | **keep** | a one-line definition; the model reads it first |
| `## Role` ("You are the canon… You judge…") | **remove** | this is a second-person prompt to the judge; it gets in the way of the code writer, and the classifier does not read prose. The judge's role is set by the question compiler, not by the spec |
| `## Scope fence` | **remove from the spec, move to the template** | identical for all specs; "judge only by these rules, invent nothing" is an engine rule |
| `## File-class law` [SVC-FC] | **remove** | "a service is not nested in someone else's file" is caught by the allow-list of members of the host file; no need to duplicate it in every spec |
| `## File members` [SVC-FM] | **keep**, compress to a list | this is the closed world of the file, the most important rule; format: an allow-list and one phrase "everything else is a violation". Imports in the list appear only as a kind of member, without sources |
| `## Responsibilities` | **remove** | the four items repeat SVC-1/2/3/6/7 in prose; prose without an id is a source of guesswork |
| `## Properties` | **remove** | the definition again; the meaning of the file is carried by the heading line |
| `## Scope / Applies to` | **remove** | repeats `paths` and the heading |
| `## Placement / Location` | **into `paths`** | the exact path goes in `paths` if needed; there is no separate field |
| `## Principles, Not Inventory` | **into the template** | a rule for writing specs, not a rule of the file; checked during spec review (rename test) |
| `## Decision table` | **keep, but one level down** | it says nothing about the shape of the decision file (facade and composition are different kinds); the table decides the choice of language constructs inside the file: which construct in which situation. Up to three rows, each row is a rule with an id |
| `## Rule catalog` | **keep**, compress the format | the core of the spec; keep the DO/DON'T examples, since they also become the `criteria` of the classifier questions |
| in a rule: Situation, Threshold | **remove** | Situation = quantifier, Threshold "always" is noise; the condition is expressed with `when <shape>` |
| in a rule: "The defect: …" | **keep in one phrase** | explains to the writer what exactly breaks; one phrase, not a paragraph |
| in a rule: Direction [Vernon…] | **move to Sources** | a source reference is needed neither by the writer nor by the classifier; for the human, one line at the end |
| `## Enforceability` | **remove**, replace with a rule tag | `{check: exact:<handler>}` on a specific rule; the default is classify; suffix/placement are mechanical from frontmatter |
| `## Rule-id registry` | **remove** | derived from the catalog; `selftest` checks uniqueness; `retired:` in frontmatter forbids reuse |
| `## Sources` | **keep as optional** | one line per source, at the end |
| — | **add `## Example`** | a whole canonical file; the canon has only fragments. This is the strongest signal to the writer and the `selftest` fixture |

## 3. Proposed template

The canonical template file is `docs/spec-template.md`; the section members below are aligned with it (D-09).

````markdown
---
kind: service-command-facade  # facade and composition are different kinds; this one is the facade
code: SVF                      # prefix of rule identifiers
paths: ["*.service-command-facade.ts"]   # without "/" it matches by name at any depth; can be narrowed: "apps/*/src/application/services/*.service-command.ts"
status: stable                 # draft | stable
version: 3
max-lines: 150
comments: false                # true | false — whether comments are allowed in a file of this kind
---
# service-command-facade — command-side application service that implements one inbound contract by delegating to exactly one operation-handler


## Members
Everything the file may contain; anything else is a violation [SVC-FM]:
- imports
- one class `{Name}Service`, `@Injectable()`, `implements {Name}Port`
- context/props types used only by this class's own steps


## Decisions
| When… | Use… | Rule |
|---|---|---|
| the operation has nothing to return | `AppResult<void>` as the declared return type | SVF-D1 |
| the delegate's result must be returned | the delegate's `AppResult` as is, no `.map` | SVF-D2 |

## Rules

### SVC-1 · class: exactly one `@Injectable()` class implementing one inbound contract
DO
```ts
@Injectable()
export class DoThingService implements DoThingPort {
  constructor(private readonly doThing: DoThingUseCase) {}
  execute(cmd: DoThingCommand): AppResult<void> { return this.doThing.execute(cmd); }
}
```
DON'T — a second service class steals the file's single classification; a class without a contract has no operation to call
```ts
export class DoThingService implements DoThingPort {}
export class DoOtherThingService implements DoOtherThingPort {}
```

### SVC-2 · each method: forwards the command to one operation-handler and returns its outcome unchanged
DO
```ts
execute(cmd: DoThingCommand): AppResult<void> { return this.doThing.execute(cmd); }
```
DON'T — a check, derivation or transformation before the delegate absorbs handler logic
```ts
execute(cmd: DoThingCommand): AppResult<void> {
  if (!cmd.id) return err(/* ... */);
  return this.doThing.execute(cmd);
}
```


### SVC-5 · each method: returns `AppResult` by value on every path
DON'T — `throw` on an expected failure turns a value into control flow
```ts
if (!cmd.id) throw new AppErrorException(missingId());
```

### SVC-6 · each method: returns the delegate's output as produced
DON'T — assembling an entity into an output shape inside the service
```ts
return this.doThing.execute(cmd).map((thing) => new ThingDto({ id: thing.id, label: thing.label.value }));
```

### SVC-7 · class: injects operation-handlers only; performs no domain validation or parsing
DON'T — injecting a repository, client or cache port; calling `Thing.create(cmd.raw)` before dispatch
```ts
constructor(private readonly things: ThingRepositoryPort, private readonly cache: ThingCachePort) {}
execute(cmd: DoThingCommand): AppResult<void> {
  return Thing.create(cmd.raw).asyncAndThen((thing) => this.things.save(thing));
}
```

## Example
```ts
@Injectable()
export class DoThingService implements DoThingPort {
  constructor(private readonly doThing: DoThingUseCase) {}

  execute(cmd: DoThingCommand): AppResult<void> {
    return this.doThing.execute(cmd);
  }
}
```
````

Size: the original canon was ≈ 2,500 tokens; this version is ≈ 1,100 with the same rules and the same examples.

## 4. Template contract (rules for writing specs; they live in the technical spec and in `selftest`, not in every spec)

1. **Every normative sentence lives inside a rule with an id.** There is no Purpose section: the meaning of the file is the one-line heading, everything else is Members and rules. A spec is exhaustive: what is not in it is not in the file.
2. **Rule = `<ID> · <quantifier>: <statement>` + DO + DON'T.** Quantifiers: `file`, `class`, `each method`, `each property`, `each declaration`. There are no "when" conditions: a kind has one shape.
3. **DON'T is required, DO only when the shape is not obvious from the Example.** The line after `DON'T —` contains one phrase about what breaks. No paragraphs, no quotes. The phrase is written as a complete clause (`clause`) — with its own subject and predicate, not a noun phrase: it goes to the classifier as a standalone sentence, and exactly this grammar broke under literal concatenation (CR-01, `01-REVIEW.md`).
4. **Members is a closed list.** The wording "anything else is a violation" is the only negation in a spec. Imports are mentioned in a single word (a file may contain them); where from and where to is not the subject of a kind spec.
5. **One spec, one shape.** Shape variants are not described: they are different kinds with different suffixes (`service-command-facade` / `service-command-composition`, `mapper-controller` / `mapper-repository`). No registry of variants is kept by hand: the index of kinds is generated from the specs. **Decisions** is a required section and may be empty; if filled, it is a table for choosing language constructs inside a file (which construct in which situation), up to three rows; each row is a rule with id `<CODE>-D<n>`, checked as the statement "every place where <situation> uses <construct>".
6. **Other kinds appear only as identifiers and calls.** Ownership test: every sentence of a spec is about this file. A phrase describing the behavior of another kind is removed.
7. **Example is a whole file without imports** and passes its own spec (`selftest`). Imports are not described in a spec (allowed or not, and nothing more), so the example has none. Fragments in rules are only what illustrates the rule.
8. **No "Role", "Scope fence", "Enforceability", "Registry", and no justifications inside rules.** The role of the judge and the ban on guessing live in the engine prompt template; the way of checking is the rule tag `{check: exact:<handler>}` (classify by default); suffix and placement are frontmatter (mechanical).
9. **Identifiers are stable and are not reused**: `<CODE>-<n>` for rules, `<CODE>-FM` for members; deleted ones go in `retired:`.
10. **Language**: English, present tense, third person, no "should/must" — "is / has / returns". The principle "principles, not inventory": no real paths, no production names, no numbers except placeholders and stable roots.
11. **Budget**: see §6a — a typical spec is 750–1,100 tokens; the hard limit is 1,500, and if it is exceeded `selftest` requires shortening the examples or splitting the kind.

Per the technical spec this format is a leaning, not canon (§11/3 `tz.md`). The section members in §3 were aligned with `docs/spec-template.md` by decision D-09 (phase 2 of the spike): all template sections are required, including `## Decisions` (may be empty), and there is no Sources section — it goes to neither the agent nor the classifier.

## 5. Self-sufficiency

A kind spec references nothing: no other specs, no their rules, no shared tables. It contains no architectural boundaries: the list of allowed imports and the direction of dependencies are not its responsibility. Where they are described is undecided (tz §22/1; leaning: outside coderail, in the project linter). Flow specs (call chains between kinds) are a separate file type with their own rules; they name kinds by name, but also do not reference the rules of kind specs.

## 6. How the gates consume this format

| Section | guidance (the agent writes a file) | classify (Jev / Haiku) |
|---|---|---|
| heading | into context as is | into state as the definition of the kind |
| Members | into context | one Noul per top-level declaration: "Declaration `X` (line N) is one of: …"; low probability = a violation of `SVC-FM` |
| Decisions | into context | one Noul per row: "every place where <situation> holds uses <construct>" |
| Rules | into context: heading + DO + DON'T | one Noul per rule (or per unit for `each`): `instructions` = the statement; `criteria.true = {what: statement, examples: [DO]}`, `criteria.false = {what: phrase after DON'T, examples: [DON'T]}`. DO/DON'T from the spec become the criteria of the question unchanged |
| Example | into context in full | `selftest` fixture; does not go into state |
| Sources | does not go | does not go |

There is no separate "projection" for guidance: the whole spec fits within the limit and goes into context as is.

## 6a. Size measurement

The template from §3 (7 rules, each with a DO and/or DON'T with code), estimated at ≈ 4 characters per token:

| Section | ≈ tokens |
|---|---|
| frontmatter | 110 |
| heading | 35 |
| Members | 60 |
| Rules (7 rules) | 575 (≈ 80 per rule) |
| Example (whole file, no imports) | 90 |
| Sources | 15 |
| Decisions (2 rows) | 40 |
| **Total** | **≈ 940** |

Formula: ≈ 260 tokens for the harness (frontmatter, heading, Members, Decisions, Example) plus ≈ 80 per rule. A kind with 6–10 rules is 750–1,100 tokens. That is what "not bloated, but with all sections" means. The 1,500 limit leaves room for a long Example; going past it is a signal that there are too many rules for one kind.

## 7. Open questions on the format

1. The word: "spec" or "canon"?
3. Identifiers: `SVC-1` (your style) instead of `service.s1` (v0.2)?
4. A limit of 1,500 tokens per spec with a typical 850–1,150 — do we accept it?
5. Are `retired:` and `owner:` needed already in the PoC?
