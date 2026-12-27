#!/bin/sh
set -eu
systemctl --user is-enabled brightwick.service brightwick-healthcheck.timer
systemctl --user is-active brightwick.service brightwick-healthcheck.timer
test "$(loginctl show-user "$USER" -p Linger --value)" = yes
brightwick-url
curl -fsS --max-time 5 http://127.0.0.1:3002/brightwick.wasm | cmp web/brightwick.wasm -
