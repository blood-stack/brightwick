#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
helper="$HOME/linux-config/dot_agents/skills/systemd-service/scripts/systemd-service.py"
target="$HOME/.local/bin/brightwick-url"
test -f "$helper" || { echo "Missing $helper" >&2; exit 1; }
mkdir -p "$HOME/.local/bin"
if [ ! -e "$target" ] && [ ! -L "$target" ]; then
  ln -s "$PWD/scripts/brightwick-url.mjs" "$target"
elif [ "$(readlink -f "$target")" != "$PWD/scripts/brightwick-url.mjs" ]; then
  echo "Already exists: $target" >&2
  exit 1
fi
node scripts/prepare.mjs
python3 "$helper" install --name brightwick --workdir "$PWD" \
  --exec '/usr/bin/node scripts/serve.mjs static --dir web --host 0.0.0.0 --port 3002 --strict-port' \
  --restart-sec 3 --health-interval 60 \
  --health-cmd '/usr/bin/curl -fsS --max-time 4 -o /dev/null http://127.0.0.1:3002/brightwick.wasm'
