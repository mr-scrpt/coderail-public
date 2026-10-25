---
id: S08
parent: M003
milestone: M003
provides:
  - Pipeline.command / Pipeline.query с одной секцией transact
  - Договор Transaction с read и write для адаптера Postgres в S05
requires:
  []
affects:
  []
key_files: []
key_decisions:
  - Одна транзакция на сценарий; секции inspect нет, вид сценария задаёт вход command/query
  - Договор Transaction { read, write }: read внутри write присоединяется, write внутри read — исключение
  - Условия записи (guards) в record-файлах остаются
patterns_established:
  - (none)
observability_surfaces:
  - Нет новой наблюдаемости: у среза нет отдельного рантайма. Здоровье подтверждают nx test и test:pglite, сбой виден как падение этих задач.
drill_down_paths:
  []
duration: ""
verification_result: passed
completed_at: 2026-10-24T18:02:25.826Z
blocker_discovered: false
---

# S08: Сценарий на одном снимке

**Каждый сценарий идёт в одной транзакции: входы Pipeline.command/query, секция transact, договор Transaction с read и write на memory и pglite.**

## What Happened

Пайплайн переведён с Pipeline.start и секции inspect на два входа, Pipeline.command и Pipeline.query, с одной секцией transact. В ней сначала идут load и ensure, у команды после них write. Договор Transaction получил два метода, read и write; адаптеры memory и pglite исполняют оба. Все 11 обработчиков book и loan переведены на новую форму, а их unit-тесты используют подставную транзакцию с read и write. Документы приведены к новой форме. Проверка в этом юните: build, lint и test для @apps/library и @packages/core прошли с кодом 0, а nx run @apps/library:"test:pglite" тоже прошёл с кодом 0. Без Docker проверка прошла. Полный прогон run-many по всем проектам в этом юните не запускался.

## Verification

gsd_exec: nx run-many -t build lint test -p @apps/library @packages/core — exit 0; nx run @apps/library:"test:pglite" — exit 0.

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

["Адаптер Postgres и повтор 40001/40P01 — в S05; план S05 нужно сверить с договором read/write до его выполнения."]

## Follow-ups

None.

## Files Created/Modified

None.
<!-- gsd:state-version=517:1 -->
