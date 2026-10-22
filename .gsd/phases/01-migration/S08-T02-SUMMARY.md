---
id: T02
parent: S08
milestone: M001
key_files:
  - nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts
  - nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts
  - nest-library/test/check-machinery.ts
  - nest-library/README.md
  - docs/architecture.md
key_decisions:
  - Journal order is total: occurredAt, then insertion index in the same direction (memory adapter); Postgres equivalent recorded as ORDER BY occurred_at, seq
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T02: Book and loan event journals break occurredAt ties by insertion index in the requested direction, so sortDir=desc shows WITHDRAWN/RETURNED before CREATED/ISSUED; machinery cases 24–25 cover it (MACHINERY PASSED 25/25)

**Book and loan event journals break occurredAt ties by insertion index in the requested direction, so sortDir=desc shows WITHDRAWN/RETURNED before CREATED/ISSUED; machinery cases 24–25 cover it (MACHINERY PASSED 25/25)**

## What Happened

Precondition checked first in memory-store.ts (not modified): MemoryTable.values() is Array.from(Map.values()), which is insertion order. restore() clears each Map and re-inserts rows from the saved snapshot, which was itself copied in order by snapshot(), so restore keeps insertion order. Event rows are only ever inserted, never updated.

memory-book-event.queries.ts and memory-loan-event.queries.ts: the reviewer's comparator replaced `[...records].sort(direction * localeCompare)` in both files, written the same way: map to {record, index}, sort by `direction * (localeCompare || a.index - b.index)`, then map back. The index is the position within the filtered values(), so relative insertion order is kept. Replacing the subject name and diffing shows the two files are identical.

check-machinery.ts, adapterCases(): added two cases of the same shape. `book events in one millisecond reversed by sortDir desc` writes CREATED then WITHDRAWN with the same occurredAt through MemoryBookEventRepository and reads them back through MemoryBookEventQueries on the shared MemoryStore. `loan events in one millisecond reversed by sortDir desc` does the same with ISSUED then RETURNED. Each case expects [second, first] for desc and [first, second] for asc. Small helpers kindsOf/firstPage were added next to the existing ones. TOTAL_CASES went from 23 to 25. To confirm the cases catch the bug, I stashed the src changes and ran them against the old code: both failed with `got desc=CREATED,WITHDRAWN` and `desc=ISSUED,RETURNED`, giving MACHINERY FAILED 23/25. With the fix they pass.

README: 23/23→25/25 and /23→/25; «двадцать три случая» became «двадцать пять случаев»; the machinery description now covers journal order on a tie. docs/architecture.md §4 gained a paragraph saying the journal is fully ordered: by occurredAt, with a tie broken by insertion order in the requested direction (the insertion index in memory; for Postgres, ORDER BY occurred_at, seq with a monotonic seq). The status line in architecture.md also said MACHINERY PASSED 23/23, so I updated it to 25/25 to keep the count consistent.

## Verification

Build (tsc, which also compiles test/) exits 0. check:machinery prints MACHINERY PASSED 25/25, and cases 24–25 are OK. Against the pre-fix src the two new cases fail with insertion order in desc. Full `npm run smoke` prints IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 122/122. The two queries files differ only in the subject name.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `npm --prefix nest-library run build` | 0 | pass | 886ms |
| 2 | `npm --prefix nest-library run check:machinery` | 0 | pass | 340ms |

## Deviations

The plan did not list it, but I also updated the status line in docs/architecture.md (MACHINERY PASSED 23/23 → 25/25) so the documented count matches the run. This is a consistency change within the planned file.

## Known Issues

none

## Files Created/Modified

- `nest-library/src/modules/book/infrastructure/persistence/repositories/memory-book-event.queries.ts`
- `nest-library/src/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries.ts`
- `nest-library/test/check-machinery.ts`
- `nest-library/README.md`
- `docs/architecture.md`
<!-- gsd:state-version=271:1 -->
