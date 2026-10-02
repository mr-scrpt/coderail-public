# Spec template

The template every kind spec (`spike/<kind>.md`) is made from (D-09). All sections
below are mandatory; a spec has no extra sections. This file is declarative, not
explanatory — it states what each section contains and in what form, not why.

```markdown
---
kind: <kind>                 # one word, matches the suffix before `.ts`
code: <CODE>                 # short uppercase prefix for this spec's rule ids
paths: ["*.<kind>.ts"]       # suffix glob the kind is matched by
status: draft                # draft | stable
version: 1                   # starts at 1, incremented on every content change
max-lines: 150                # file-length ceiling for this kind
comments: false              # true | false — whether the file may contain comments
---
# <kind> — <one-sentence definition of the kind>

## Members
## Decisions
## Rules
## Example
```

## Frontmatter

Exactly seven keys, in this order: `kind`, `code`, `paths`, `status`, `version`,
`max-lines`, `comments`. No other key is allowed. `code` is the prefix every rule
id in this spec starts with. `comments` is read by the script to decide whether
to synthesize the `<CODE>-CM` rule.

## Heading line

One line: `# <kind> — <definition>`. The definition is one sentence, present
tense, naming what the file does and, where useful, what it does not decide.
No separate purpose or role section — this line is the whole definition.

## `## Members`

A closed list of everything the file may contain, ending with the fixed phrase
`anything else is a violation [<CODE>-FM]`. Every bullet is one declaration or
category of declaration (`imports`, `one class ...`). Nothing outside this list
may appear in the file.

## `## Decisions`

A table that may be empty (header and separator row only, no data rows). When
filled, at most three data rows. Each row is a choice between language
constructs used inside the file for one situation — never a choice about the
file's overall shape, and never a row that overrides a `## Rules` entry or
`## Members`. Each row carries an id `<CODE>-D<n>`.

## `## Rules`

A list of rules, each headed `### <CODE>-<n> · <quantifier>: <statement>`.
Quantifier is one of `file`, `class`, `each method`, `each property`. Every
rule has a `DON'T — <clause>` block with a short TypeScript example; a rule
gets a `DO` block too when the correct shape is not obvious from `## Example`
alone. The phrase after `DON'T —` is a complete clause with its own subject
and predicate — never a noun phrase — because it is sent to the classifier as
a standalone sentence.

## `## Example`

One complete file of this kind, without imports, using the entity `Book` (and,
for a kind whose name includes an action, `Create` as the action). The example
passes every rule of its own spec — this is the spec's own self-test.
