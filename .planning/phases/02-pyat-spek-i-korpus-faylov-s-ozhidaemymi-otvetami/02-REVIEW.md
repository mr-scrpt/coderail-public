---
phase: 02-pyat-spek-i-korpus-faylov-s-ozhidaemymi-otvetami
reviewed: 2026-10-02T00:00:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - spike/run.ts
  - spike/controller.md
  - spike/service.md
  - spike/repository.md
  - spike/entity.md
  - spike/dto.md
  - spike/expected.json
  - docs/spec-template.md
  - docs/spec-format.md
  - docs/research.md
  - docs/tz.md
  - README.md
findings:
  critical: 1
  warning: 2
  info: 1
  total: 4
status: issues_found
---

# Phase 02: Code Review Report

**Reviewed:** 2026-10-02T00:00:00Z
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

Scope was `spike/run.ts`, the five kind specs it parses (`controller.md`, `service.md`, `repository.md`, `entity.md`, `dto.md`), `spike/expected.json`, and the design docs. `spike/files/*` (231-file synthetic corpus) and `spike/results/*` were explicitly out of scope per the orchestrator's note and were not evaluated for "correctness" — their seeded violations are intentional.

**Phase 1 findings verification (explicit ask from the brief):** all three are genuinely fixed in `spike/run.ts`, confirmed both by reading the code and by executing it.

- **CR-01** (grammatically broken `_dont` instructions): fixed via the new `Rule.dontIsClause` flag (`spike/run.ts:38-43`, consumed at `spike/run.ts:531-533`). Verified at runtime with `node spike/run.ts --dry-run`: `CTL-1_dont` now reads as a standalone clause ("a second class steals the file's single classification; a missing decorator leaves the class unregistered") instead of the previous broken "The file contains a second class steals..."; the synthesized noun-phrase rules (`CTL-FM`, `REP-D1`) still correctly get "The file contains ..." glued on. Fixed.
- **WR-01** (losing accumulated results on a mid-run error): fixed — the per-file error path now sets `hadError`/`break`s out of the loop and falls through to the normal `saveResults()` call at the end of `main()` (`spike/run.ts:933-1003`) instead of calling `process.exit(1)` mid-loop. Fixed.
- **WR-02** (API key redaction only covering `APIConnectionError`): fixed — `safeErrorText()` (`spike/run.ts:599-602`) is now applied uniformly to the `TypeSafeError` and generic `else` branches (`spike/run.ts:983-987`); `APIConnectionError` correctly still never prints `.message` at all. Fixed.

Also ran `node spike/run.ts --check-specs` (deterministic, no network): all five specs pass structural validation and are within the 1500-token budget (795/349/307/735/903 tokens). Good.

However, the phase introduced a **new** code path — `--example` / `runExample()` (D-18/D-19) — that does not reuse any of the WR-02 hardening and reintroduces the exact class of risk WR-02 was fixed for, via a different call site. See CR-02 below.

## Critical Issues

### CR-02: `--example` mode has no error handling at all — an API error can print the raw `TYPESAFE_API_KEY` to stderr

**File:** `spike/run.ts:780` (unguarded `client.systemOne()` call inside `runExample`), `spike/run.ts:878-881` (unguarded call site in `main()`)

**Issue:** The main per-file run loop (`spike/run.ts:943-991`) wraps every `client.systemOne()` call in a `try`/`catch` that classifies the error type and calls `safeErrorText(err, apiKey)` before printing anything (the WR-02 fix). `runExample()`, added in this phase, calls the same API (`await client.systemOne({ state, questions, model: "jev-1.13.0" })` at line 780) with **no try/catch whatsoever**, and its caller in `main()`'s `--example` branch (lines 877-883) also has no try/catch around the `await runExample(...)` calls:

```ts
let anyFailed = false;
for (const k of kinds) {
  const failed = await runExample(client, k, specCache, variants);   // unguarded
  if (failed) anyFailed = true;
}
```

If `client.systemOne()` throws — including an `APIConnectionError`, which the code's own comment at `spike/run.ts:594-597` states "whose raw message can embed [the key] (issue #14)" — the exception propagates unhandled out of `main()`, and Node prints the uncaught rejection (including the error's `.message`) to stderr by default. This is the same leak WR-02 fixed for the main run path, reopened via a code path this phase added. `--example` is not a dry-run: it calls the real API with the real key (`resolveApiKey()` / `new TypeSafeClient({ apiKey })` at `spike/run.ts:875-876`), so this is reachable any time `node spike/run.ts --example <kind>|all` hits a network error, a rate limit, or any non-2xx response.

This directly contradicts the explicit project instruction to never print, log, or leak `TYPESAFE_API_KEY`.

**Fix:** Wrap the example-mode request the same way the main loop does, reusing `safeErrorText`:

```ts
for (const k of kinds) {
  try {
    const failed = await runExample(client, k, specCache, variants);
    if (failed) anyFailed = true;
  } catch (err) {
    if (err instanceof APIError) {
      console.error(`${err.constructor.name}: status ${err.status}`);
    } else if (err instanceof APIConnectionError) {
      console.error(err.constructor.name);
    } else {
      console.error(safeErrorText(err, apiKey));
    }
    anyFailed = true;
  }
}
```
(or push the try/catch inside `runExample()` itself, per-variant, so one bad kind in `--example all` doesn't abort the remaining kinds either — currently a single failing kind also aborts the whole `--example all` batch with no partial reporting, mirroring the exact robustness gap WR-01 fixed for the main run.)

## Warnings

### WR-03: `--example` mode makes real, billed API calls but never tracks or reports cost

**File:** `spike/run.ts:762-803` (`runExample`), `spike/run.ts:871-884` (call site)

**Issue:** Every other path that calls `client.systemOne()` accumulates `response.usage.input_tokens` into `totalCost` and prints it (`spike/run.ts:962`, `1008`). `runExample()` discards `response.usage` entirely — it only reads `response.answers` (lines 782-783) — and the `--example` branch in `main()` never computes or prints any cost total. Given the project's explicit budget constraint ("Budget: ≈ $0.0004 за файл; весь spike — центы", `.claude/CLAUDE.md`) and that `--example all` fires one real request per kind per variant (5 kinds × 3 variants = 15 billed requests by default), this is the one invocation of the script that spends money with zero visibility into how much.

**Fix:** Accumulate and print `totalCost`/elapsed time in the `--example` branch the same way the main run does, e.g. thread a running total through `runExample` or have it return `{ failed: boolean; costUsd: number }`.

### WR-04: `README.md` is stale and misdescribes the project's own contour model

**File:** `README.md:1-8`

**Issue:** `README.md` states "Состояние: этап согласования (ТЗ v0.3). Кода пока нет." ("no code yet") even though this repository now contains a working `spike/run.ts`, five committed specs, a 231-file corpus, and committed run results (phases 1 and 2 are done per `.planning/STATE.md` / `MEMORY.md`). Separately, the one-line project description claims "три контура проверки (AST, классификатор, LLM-ревью)" — but `docs/tz.md` §7 defines exactly three contours as **guidance** (spec in agent context), **classify** (Jev), and **exact** (deterministic AST, fallback), and explicitly states "Проверка обычными LLM не используется: дорого" (`docs/tz.md:22`, `§11/8`). README's "LLM-ревью" contour doesn't exist anywhere in the canonical spec and directly contradicts an invariant tz.md states twice. A reader who starts from README rather than `docs/tz.md` gets an outdated project state and an incorrect model of the system.

**Fix:** Update README's state line to reflect the current milestone (spike phases 1-2 complete), and correct the contour list to `guidance / classify / exact` per `docs/tz.md` §7, dropping "LLM-ревью".

## Info

### IN-05: `Rule.quantifier` is still parsed and threaded through but never consumed (carryover of phase 1's IN-01, still unaddressed)

**File:** `spike/run.ts:33` (field), `127,136,166,171,208` (producers), `494` (copied through `substituteRule`)

**Issue:** Phase 1's review (`01-REVIEW.md` IN-01) flagged that `quantifier` ("file" / "class" / "each method" / "decision" / etc.) is extracted and carried on every `Rule` but never read anywhere — `buildQuestions()` builds one question per rule regardless of quantifier, which is a deliberate phase-1/phase-2 simplification (per `docs/tz.md` §11/20: "файл целиком, без разбора" is the chosen starting point). The field is still unused in this phase's code and the suggested fix from phase 1 (a clarifying comment, or removing the field until it's needed) was not applied — it remains silent dead data that looks like forgotten wiring to the next reader.

**Fix:** Either add a one-line comment on the `quantifier` field noting it is intentionally unused pending the per-unit decision of §11/20, or drop it from `Rule` until a quantifier-aware question-builder exists.

---

_Reviewed: 2026-10-02T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
