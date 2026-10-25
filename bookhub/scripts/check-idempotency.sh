#!/usr/bin/env bash
# Operation key check against a running application (docs/idempotency.md, docs/wire-contract.md §2, §5):
# a command with a key, a repeat, the same key with a different body, a command without a key.
# Run: pnpm check:idempotency; the application address is the first argument or BASE_URL, 127.0.0.1:3000 by default.
set -euo pipefail

BASE="${1:-${BASE_URL:-http://127.0.0.1:3000}}"
uuid() { node -e 'console.log(crypto.randomUUID())'; }

BOOK_ID="$(uuid)"
KEY="$(uuid)"
BODY="{\"id\":\"$BOOK_ID\",\"title\":\"Idempotency check\",\"author\":\"Checker\"}"
OTHER_BODY="{\"id\":\"$BOOK_ID\",\"title\":\"Another title\",\"author\":\"Checker\"}"

fail() { echo "FAIL: $1" >&2; exit 1; }

# post <key or -> <body>: prints the response code on the first line, then the body.
post() {
  local key_args=()
  [ "$1" != "-" ] && key_args=(-H "Idempotency-Key: $1")
  curl -sS -w '\n%{http_code}' -X POST "$BASE/books" -H 'Content-Type: application/json' "${key_args[@]}" -d "$2" \
    | awk 'NR==1{body=$0;next}{code=$0}END{print code; print body}'
}

first="$(post "$KEY" "$BODY")"
[ "$(sed -n 1p <<<"$first")" = 201 ] || fail "first command: expected 201, got $first"

repeat="$(post "$KEY" "$BODY")"
[ "$(sed -n 1p <<<"$repeat")" = 201 ] || fail "repeat: expected 201, got $repeat"
[ "$(sed -n 2p <<<"$repeat")" = "$(sed -n 2p <<<"$first")" ] || fail "repeat: response differs from the first one"

reused="$(post "$KEY" "$OTHER_BODY")"
[ "$(sed -n 1p <<<"$reused")" = 400 ] || fail "same key, other body: expected 400, got $reused"
grep -q OPERATION_KEY_REUSED <<<"$reused" || fail "same key, other body: no OPERATION_KEY_REUSED in $reused"

missing="$(post - "$BODY")"
[ "$(sed -n 1p <<<"$missing")" = 400 ] || fail "no key: expected 400, got $missing"
grep -q VALIDATION_FAILED <<<"$missing" || fail "no key: no VALIDATION_FAILED in $missing"
grep -q FIELD_REQUIRED <<<"$missing" || fail "no key: no FIELD_REQUIRED in $missing"

count="$(curl -sS "$BASE/books/$BOOK_ID" | grep -o "$BOOK_ID" | wc -l)"
[ "$count" -ge 1 ] || fail "book $BOOK_ID not found after create"

echo "OK: key, repeat, reused key, missing key"
