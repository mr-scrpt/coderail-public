---
id: T01
parent: S08
milestone: M001
key_files:
  - nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts
  - nest-library/test/check-machinery.ts
  - nest-library/README.md
  - docs/architecture.md
key_decisions:
  - Nesting is decided by a mutable AsyncLocalStorage frame { open }, closed in finally before the queue is released, not by the mere presence of a store
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: MemoryTransaction closes its AsyncLocalStorage frame in finally, so a run deferred out of a committed block queues with its own snapshot instead of joining it; machinery case 13 covers it (MACHINERY PASSED 23/23)

**MemoryTransaction closes its AsyncLocalStorage frame in finally, so a run deferred out of a committed block queues with its own snapshot instead of joining it; machinery case 13 covers it (MACHINERY PASSED 23/23)**

## What Happened

WR-01. I wrote the test first. In check-machinery.ts transactionCases(), right after "transaction nested block joins the open one", I added "transaction deferred run after commit queues instead of joining". Block A inserts row a, schedules setTimeout(() => deferred = tx.run(insert late; ok)) and returns ok. Block B inserts other, waits pause(QUEUE_PAUSE_MS) and returns err(BLOCK_REFUSED). Both blocks and the deferred run are awaited through orStuck. The case expects A ok, B BLOCK_REFUSED, the deferred run ok, and rows = a,late. TOTAL_CASES went from 22 to 23. Before the code fix the case failed exactly as the reviewer reported: "FAILED blocks=ok,BLOCK_REFUSED late=ok rows=["a"]". The deferred run joined the closed block, and B's restore erased late.

Fix in memory-transaction.ts: the store is now AsyncLocalStorage<{ open: boolean }>, and the nesting check is getStore()?.open === true. After the queue wait, run creates frame = { open: true } and passes it to scope.run and attempt. attempt sets frame.open = false in finally, after any restore and before release(). Snapshot timing, restore on err and on throw, and try/finally without catch are unchanged.

After the fix the case passes and the machinery run prints MACHINERY PASSED 23/23. README: counts changed to 23/23 and /23, "двадцать три случая", and the machinery description now mentions the deferred run. architecture.md §3: one sentence on closing the frame in finally.

## Verification

npm --prefix nest-library run build (exit 0); npm --prefix nest-library run check:machinery (exit 0, last line MACHINERY PASSED 23/23). The new case was run before the code fix and failed with rows=["a"], which confirms it catches the defect.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `npm --prefix nest-library run build` | 0 | ✅ pass | 871ms |
| 2 | `npm --prefix nest-library run check:machinery` | 0 | ✅ pass | 334ms |

## Deviations

One edit beyond the plan: line 12 of docs/architecture.md (the status paragraph) also gave the count "MACHINERY PASSED 22/22". I changed it to 23/23 to meet the "consistent with the code" criterion. It is the same count, not a new decision. The smoke counts (122) were not touched; they belong to T04.

## Known Issues

None. WR-02/WR-03/IN-* were not touched (pipeline.ts and memory-store.ts unchanged).

## Files Created/Modified

- `nest-library/src/shared/infrastructure/persistence/memory/memory-transaction.ts`
- `nest-library/test/check-machinery.ts`
- `nest-library/README.md`
- `docs/architecture.md`
<!-- gsd:state-version=149:1 -->
