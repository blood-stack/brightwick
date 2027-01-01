#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo '❌ Install Node.js 22 first.' >&2; exit 1; }
case "$*" in
  --dry-run) node scripts/prepare.mjs --vercel --dry-run ;;
  '') node scripts/prepare.mjs --vercel && node tests/estate.mjs ;;
  *) echo 'Usage: sh scripts/dinner-check.sh [--dry-run]' >&2; exit 2 ;;
esac
