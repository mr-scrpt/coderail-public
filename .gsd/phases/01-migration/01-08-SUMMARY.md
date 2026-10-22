---
id: S08
parent: M001
milestone: M001
provides:
  - (none)
requires:
  []
affects:
  []
key_files: []
key_decisions: []
patterns_established:
  - (none)
observability_surfaces:
  - Строки прогонов MACHINERY PASSED n/25 и SMOKE PASSED n/125 с именами упавших случаев
  - Тело RFC 9457 urn:nest-library:error/MALFORMED_REQUEST для тела-массива
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-20T12:32:52.031Z
blocker_discovered: false
---

# S08: Ispravlenie Chetyryoh Nakhodok Obzora Fazy 7

**Исправлены четыре находки обзора фазы 7 (WR-01, WR-05, IN-05, WR-04), у каждой есть machinery- или smoke-случай.**

## What Happened

T01 (WR-01): область MemoryTransaction стала изменяемым кадром {open}, закрывается в finally; отложенный из закрытого блока run встаёт в очередь (machinery-случай добавлен). T02 (WR-05): журналы book и loan разрешают ничью occurredAt индексом вставки в запрошенном направлении; два machinery-случая. T03 (IN-05): порядок импортов book.module.ts как в loan.module.ts; новый случай не добавлялся (поведение не меняется). T04 (WR-04, решение человека D080): тело-массив на любом @Body отбивается в app.ts перед ValidationPipe как 400 MALFORMED_REQUEST без errors[]; три smoke-случая; wire-contract §5/§9, README и architecture.md §3/§4 обновлены. Файлы WR-02, WR-03, IN-01..IN-04 не менялись.

## Verification

gsd_exec: npm --prefix nest-library run build (tsc) — OK; npm run smoke — IMPORTS PASSED 137 files, MACHINERY PASSED 25/25, SMOKE PASSED 125/125.

## Requirements Advanced

None.

## Requirements Validated

None.

## New Requirements Surfaced

None.

## Requirements Invalidated or Re-scoped

None.

## Operational Readiness

None.

## Deviations

None.

## Known Limitations

WR-02, WR-03, IN-01..IN-04 остаются за человеком.

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=149:1 -->
