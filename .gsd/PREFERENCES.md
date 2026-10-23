---
version: 1
token_profile: quality
models:
  research: claude-code/claude-opus-5-5
  planning: claude-code/claude-opus-5-5
  discuss: claude-code/claude-opus-5-5
  execution: claude-code/claude-opus-5-5
  completion: claude-code/claude-sonnet-5-5
  validation: claude-code/claude-sonnet-5-5
  subagent: claude-code/claude-sonnet-5-5
  uat: claude-code/claude-sonnet-5-5
  executor_class: balanced
thinking:
  research: high
  discuss: high
  planning: high
  execution: high
  completion: medium
  validation: medium
  subagent: medium
  uat: medium
phases:
  require_slice_discussion: true
git:
  isolation: none
  main_branch: gsd-pi
  auto_push: false
  auto_pr: false
verification_commands:
  - pnpm -C bookhub -r build
  - pnpm -C bookhub/apps/library run smoke
planning_depth: deep
uat_dispatch: true
discussion:
  question_mode: chat
---

# coderail — gsd-pi test copy

Models mirror the GSD Core `quality` profile used in ../coderail (planner/executor/code review on Opus 5.5,
verifier on Sonnet 5.5), all through the local Claude Code CLI (subscription). Thinking (effort): high for
Opus phases (xhigh clamps to high on gsd-pi 1.22.0, bug #2830), medium for Sonnet phases. Every slice
stops for `/gsd discuss` before planning (`phases.require_slice_discussion`), as in GSD Core. Commits land
on branch `gsd-pi`; push is manual (`auto_push: false`). Discussion interviews run in plain chat
(`discussion.question_mode: chat`, needs a gsd-pi build with PR #2980).
