#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
case "${1-}" in
  --dry-run) echo "🔎 Would verify the release, install its Wasm locally and check footsteps and mining." ; exit 0 ;;
  '') ;;
  *) echo "Usage: sh scripts/mine-check.sh [--dry-run]" >&2; exit 2 ;;
esac
command -v node >/dev/null || { echo "❌ Install Node.js 22 first." >&2; exit 1; }
node scripts/prepare.mjs --vercel
node tests/audio.mjs
node tests/lantern-mine.mjs
