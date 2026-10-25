#!/usr/bin/env bash
# Checks that the env files of the mode exist: when envFile is missing, Nx 24 prints ENOENT and finishes the task with exit code 0,
# so targets with envFile depend on this check. Run: pnpm check:env:native or pnpm check:env:isolate.
set -euo pipefail

MODE="${1:-}"
case "$MODE" in
  native | isolate) ;;
  *) echo "usage: check-env.sh native|isolate" >&2; exit 2 ;;
esac

cd "$(dirname "$0")/.."

missing=0
for file in .env ".env.$MODE"; do
  if [ ! -f "$file" ]; then
    echo "ERROR: bookhub/$file is missing: create bookhub/$file from bookhub/$file.example" >&2
    missing=1
  fi
done
exit "$missing"
