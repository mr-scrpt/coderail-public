# Deferred Items

- RESULT-01 and RESULT-02 in `.planning/REQUIREMENTS.md` still show `[ ]` (Pending) even though every plan that declares them in its `requirements` frontmatter (03-01, 03-02, 03-03 for RESULT-01; 03-01, 03-02, 03-03, 03-04 for RESULT-02) already has a `*-SUMMARY.md` on disk — the shared-ID gate's condition for marking them complete has been satisfied since plan 03-04 finished, but no plan's `update_requirements` step acted on it.
  status: open
  **What:** Plan 03-05's own `requirements` frontmatter is `[RESULT-03, RESULT-04]` only, so its `update_requirements` step is scoped to those two IDs and does not touch RESULT-01/RESULT-02 — this is a pre-existing gap from earlier plans in this phase, not something plan 03-05 introduced, and out of scope to fix here per the executor's scope-boundary rule.
  **Fix (for whoever picks this up):** run `requirements.ready-ids` (or the manual equivalent — check every sibling PLAN.md's `requirements:` field has a matching `*-SUMMARY.md`) for RESULT-01 and RESULT-02, then mark them complete in `.planning/REQUIREMENTS.md` (checkbox + traceability table).
