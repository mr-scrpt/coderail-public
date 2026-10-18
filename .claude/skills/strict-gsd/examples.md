# Strictly by GSD: examples from the project history

Workflow paths are relative to `.claude/gsd-core/workflows/` (GSD 1.16.0), the rest are relative to the repository root. Line numbers are as of 2026-10-18.

## 1. Done right: every quick step is named by file and line

Quick `261018-j8t` (2026-10-18, the human's decisions on WR-02, WR-03 and IN-02). The orchestrator followed `quick.md` and named where each step came from. It launched the planner per `quick.md:300-343`, a call to the `gsd-planner` agent with the `planning_context`, `constraints` and `output` blocks. Before the plan checker it ran the path probe on the verification commands per `quick/steps/plan-checker-loop.md:12-21` (`check verify-command-paths`). It committed the plan before launching the executor per `quick/steps/worktree-pre-dispatch-commit.md:16-55`, commit `d354860` "docs(261018-j8t): pre-dispatch artifacts …". It took the verification status from the router per `quick/steps/quick-verification.md:36` (`query verification.status … --pick status`) rather than reading it by eye. Only the executor changed project files, in its own worktree according to the plan; the merge is `e22f9d5`, and the bookkeeping entries went in a single orchestrator commit `4cc0b0b`.

## 2. Violation: an edit bypassing the command

It would be a violation to hand-edit `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/06-REVIEW.md`, writing the human's decisions into the findings so that the fixer picks them up. The review is the reviewer's record; the human's decisions on findings are carried out by `/gsd-quick`: this is how WR-06 (quick `261013-fx1`), CR-01 (quick `261014-cdk`), WR-02, WR-03 and IN-02 (quick `261018-j8t`) were closed, and the marks in the disposition sheet `06-REVIEW-DISPOSITION.md` are also made by a quick (`261018-kas`).

It would equally be a violation to fix `docs/architecture.md` "by one line" without a command: that line is not in the plan, the SUMMARY, or the quick's verification, and the next check of the docs against the code does not know where it came from. One line is also `/gsd-quick`.

## 3. A recorded finding and a recorded decision

A finding by the human's word is recorded in the continuation file `.planning/phases/06-privesti-etalon-k-kontraktu-provoda/.continue-here.md:57`: at the phase 6 gate (2026-10-14) the orchestrator did not run the `verify:post` hooks (`secure-phase`, `ui-review`), because the human runs GSD commands, and read `code_review_depth_overrides` with `--raw`. The record shows what was not done by the step, by whose word, and where it is recorded.

Not a finding, but a record of the same shape: quick `261016-lba`. The plan check (round 1) raised the scope with a warning: 16 paths against a threshold of 15. A warning does not stop the workflow; the plan was not split, and the reason is recorded twice: in the plan (`.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-PLAN.md:296`, fact 11) and in the SUMMARY under the section "Scope rationale" (`.planning/quick/261016-lba-konteksty-shagov-v-svoem-vide-context-ts/261016-lba-SUMMARY.md:83-85`).
