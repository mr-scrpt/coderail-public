#!/usr/bin/env bash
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
