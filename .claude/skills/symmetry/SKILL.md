---
name: symmetry
description: Symmetry of decisions in the golden code and future projects. Apply before adding a file, a port method, error handling, or a new shape of a decision in any module, and when reviewing code. Step one is to find how the same question is already solved in a neighboring module and in docs/architecture.md; repeat the shape or change it everywhere with one recorded decision. Similar but not identical is a violation.
---

# Symmetry of decisions

## Rule

The same question (is there a record, give one, give a list, write, refuse) is solved in all modules with one shape and the same kinds of files. Before a new decision, find how the same question is already solved in a neighboring module and in [architecture.md](../../../docs/architecture.md): repeat the shape or change it everywhere with one recorded decision. Similar but not identical counts as a violation. A divergence is allowed only with a recorded reason.

The same text is in the root `CLAUDE.md`. If the rule changes, both places change in one decision.

## Order before a new decision

1. State the question in words: is there a record; give one; give a list; write; refuse; check the input.
2. Find the same question in neighboring modules, by the kinds of files from §6 of [architecture.md](../../../docs/architecture.md) (`*.queries.ts`, `*.repository.ts`, `*.command-handler.ts`, `*.query-handler.ts` and the rest), and in [architecture.md](../../../docs/architecture.md) itself. Modules live in [bookhub/apps/library/src/modules/](../../../bookhub/apps/library/src/modules/), and a new scope is also a module there; shared machinery lives in the `@packages/*` packages ([bookhub/packages/](../../../bookhub/packages/)), and a question already solved in one technology package is solved with the same shape in a neighboring one (§1 of [architecture.md](../../../docs/architecture.md)).
3. Repeat the shape one to one: the same kinds of files, names following the sample, the same method shape, the same way of refusing.
4. If the shape does not fit, change it everywhere with one decision and record the reason in [architecture.md](../../../docs/architecture.md).
5. If there is no sample, choose a shape per [architecture.md](../../../docs/architecture.md) and the golden examples of the corporations, and record it.

## Order when reviewing code

1. For each file, state the question it answers.
2. Find the same question in a neighboring module and in the same module: kind of file, name, method shape, way of refusing.
3. A divergence without a recorded reason is a finding. Name both places in it and the shape you propose to keep; the human decides.

## What counts as a violation

- two modules answer one question with different shapes;
- one question in one module is solved with two shapes;
- a copy of a shape "with a small difference" without a recorded reason;
- a dead shape left over after a decision changed.

## What is not a violation

- a difference that follows from a different question: symmetry for its own sake is not needed, cargo cult is forbidden.

## Examples

Three examples from [bookhub](../../../bookhub), two about shape and one about what is not considered a violation: [examples.md](examples.md).
