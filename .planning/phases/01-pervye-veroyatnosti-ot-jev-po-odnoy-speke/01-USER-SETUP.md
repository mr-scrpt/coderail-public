# Phase 01: User Setup Required

**Generated:** 2026-10-01
**Phase:** 01-pervye-veroyatnosti-ot-jev-po-odnoy-speke
**Status:** Complete

Complete these items for the TypeSafe (Jev) integration to function. Claude automated everything possible; this is the one item that required human access to an external account.

## Environment Variables

| Status | Variable | Source | Add to |
|--------|----------|--------|--------|
| [x] | `TYPESAFE_API_KEY` | console.typesafe.ai → keys | fish universal variables (`set -Ux TYPESAFE_API_KEY ...`) |

## Account Setup

- [x] **Create TypeSafe account and generate an API key**
  - URL: https://console.typesafe.ai
  - Skip if: Already have an account and key

## Notes

This project's convention (`.claude/CLAUDE.md`) is to store `TYPESAFE_API_KEY` in fish's universal variables rather than a `.env` file, because the spike has no process-local `.env` loading. `spike/run.ts` reads `process.env.TYPESAFE_API_KEY` first, then falls back to `fish -c 'echo $TYPESAFE_API_KEY'` for sessions started before the variable was added (D-13). A Claude Code session started before the key was set will not see it in `process.env`; the fish fallback covers that case without requiring a restart.

## Verification

```bash
fish -c 'echo $TYPESAFE_API_KEY'
```

Expected: a non-empty string. If empty, `node spike/run.ts` (without `--dry-run`) exits with code 1 and a message naming `TYPESAFE_API_KEY` — this is RUN-03's negative path, proved in Task 3 of plan 01-01.

---

**Status:** Complete — the key was present and working during Task 2's real `jev-1.13.0` run (model: `jev-1.13.0`, total cost $0.000104 for 2 requests).
