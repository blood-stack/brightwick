#!/bin/sh
# Install or refresh the fixed-port preview. Example: scripts/install-service.sh --dry-run
set -eu
cd "$(dirname "$0")/.."
dry=false
json=false
quiet=false
for arg do
  case "$arg" in
    --dry-run) dry=true ;;
    --json) json=true ;;
    --quiet) quiet=true ;;
    --plain) ;;
    -h|--help)
      echo 'Usage: scripts/install-service.sh [--dry-run] [--plain | --json | --quiet]'
      echo 'Install the Brightwick user service, health timer and brightwick-url on port 3002.'
      exit 0 ;;
    *) echo "Unknown option: $arg" >&2; exit 2 ;;
  esac
done
helper="$HOME/linux-config/dot_agents/skills/systemd-service/scripts/systemd-service.py"
target="$HOME/.local/bin/brightwick-url"
for tool in python3 node systemctl /usr/bin/node /usr/bin/curl; do
  command -v "$tool" >/dev/null || { echo "Install $tool first" >&2; exit 3; }
done
test -f "$helper" || { echo "Missing $helper" >&2; exit 3; }
if [ -e "$target" ] || [ -L "$target" ]; then
  if [ "$(readlink -f "$target")" != "$PWD/scripts/brightwick-url.mjs" ]; then
    echo "Already exists: $target" >&2
    exit 3
  fi
fi
if ! "$dry"; then
  node scripts/prepare.mjs --quiet
  mkdir -p "$HOME/.local/bin"
  test -L "$target" || ln -s "$PWD/scripts/brightwick-url.mjs" "$target"
fi
if "$json" || "$quiet"; then
  set -- --quiet
  if "$dry"; then set -- "$@" --dry-run; fi
fi
python3 "$helper" install --name brightwick --workdir "$PWD" \
  --exec '/usr/bin/node scripts/serve.mjs static --dir web --host 0.0.0.0 --port 3002 --strict-port' \
  --restart-sec 3 --health-interval 60 \
  --health-cmd '/usr/bin/curl -fsS --max-time 4 -o /dev/null http://127.0.0.1:3002/index.html' "$@"
if "$json" && ! "$quiet"; then
  printf '{"service":"brightwick","port":3002,"dryRun":%s}\n' "$dry"
fi
