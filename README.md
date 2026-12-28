# Brightwick

Explore a snowy 24 × 24 courtyard as Kevin. Walk alongside Helen, Filippe and Harry Pawter, orbit the Christmas tree, or zoom in to see the hand-built winter outfits. Filippe waddles with a two-lobed plush tail. All four walkers leave footprints in the snow that fade over six seconds.

Visual versions appear in the browser tab and Git tags. The original is v1.0.0. Increment the patch for each visual trial, the minor for a successful trial that passes visual and performance checks, and the major for a substantial visual upgrade. Reset smaller numbers on promotion.

## Version history

Run `scripts/executable_brightwick-version --changelog` for all versions, newest first. Use `--md` to preview [CHANGELOG.md](CHANGELOG.md) in the terminal. With Python Rich installed, the terminal renders headings and bullets. Piping the output or running without Rich gives Markdown source. Both flags work offline.

For each version bump, prepend a `## vX.Y.Z` heading and a bullet per change in the same commit. Keep previous versions. The watcher falls back to courtyard trial notes or a Git summary while a new entry is pending.

## Persistent server

Run `scripts/executable_brightwick-version` with Python 3.10+ to watch the verified preview every two seconds. It prints the live version, nearest Git tag, the matching changelog entry and build-specific links when they change. After a failed probe it warns once, retries every two seconds and reprints verified links on recovery. A failed single check exits with code 3. Open the new link to reload. Use `--once` for a single check, `--json` for automation, `--plain` for ASCII or `--quiet` for status only. Test with `python3 tests/test_brightwick_version.py` while the service runs.

Run `brightwick-url` from any directory on the configured host. It verifies the page and Wasm against this checkout on every detected address. Only matching localhost, Wi-Fi and Tailscale links print. Use `--json` for a URL map, `--plain` for ASCII or `--quiet` for exit status. A detected address that fails verification returns exit 3. The service stays on **port 3002**. No terminal needs to stay open.

Install or update from this directory with `scripts/install-service.sh`. It requires the local systemd-service helper in ~/linux-config, the build tools below, /usr/bin/node and curl. Preview installation with `scripts/install-service.sh --dry-run`. Installation prepares the Wasm file, links the URL command into ~/.local/bin and enables a user service and health timer. Reserve port 3002 for Brightwick. If the port is occupied the service retries without switching ports.

The server exposes web/ on all interfaces allowed by your firewall. With user lingering enabled, it starts at boot and survives logout. It restarts after a crash and a timer checks the page every minute after a two-minute startup grace period. Keep the checkout in place.

Reload to test the latest changes. Each Wasm request checks the Blood sources, package files and module contents. Concurrent requests share one build. A failed build leaves the previous file intact and returns HTTP 503 so the page cannot silently run stale code. Check `journalctl --user -u brightwick.service` for compiler errors. Use `pnpm build` to force a rebuild after a toolchain change. Rerun the installer after changing the server scripts.

Use `systemctl --user status brightwick.service` for diagnostics. To stop persistent serving, run `systemctl --user disable --now brightwick-healthcheck.timer brightwick.service`. Disable both so the timer cannot start the server again.

## Separate development preview

Use Blood 0.0.25, wasm-ld-19, Node 22, pnpm and hardware-accelerated Chrome. Set BLOOD_WASM_LD to another compatible linker path if necessary. The committed lock pins official pkg/math. Start from the repository root. The launcher builds missing or stale WebAssembly before serving.

```sh
pnpm pns
```

On the configured host, run `pns` from this directory in Fish or Bash. The executable forwards arguments to `serve-web`, which starts the project’s dev script. Typed Fish input can also expand the abbreviation directly. The portable equivalents are `pnpm pns` and `pnpm start`. Open the printed URL. The server exposes only web/ and scans for an available port. On the same Wi-Fi network, open the printed Wi-Fi URL without Tailscale. The launcher detects Wi-Fi adapters named wl* or Wi-Fi* at startup. Restart after changing networks. On mobile data, use the Phone URL with Tailscale connected. The wildcard listener is also accessible to networks allowed by the host firewall. Use `pnpm pns --host 127.0.0.1` for loopback only. Reload after changing Blood sources. The generated module stays local.

| Action | Keyboard or mouse | Touch |
|---|---|---|
| Move | WASD or arrows | Drag the stick |
| Jog | Hold Shift | Push to the outer edge |
| Talk | Tap E within 2.5 m of Helen, Harry or Filippe | Tap on or just outside the round chat button |
| Orbit | Hold Q or E, or drag | Drag the scene |
| Zoom | Wheel or + / − | Tap + / − |
| Toggle names | L | Speech bubble |
| Reset | R | Circular arrow |

Approach within 2.5 meters. Helen pauses for 2.5 seconds when you approach. The prompt keeps the current companion in a close tie while you stand still. Tap again to close and offer the next nearby greeting. Walking, orbiting or pressing Escape also closes the bubble.

Walk diagonally down and right from spawn with S + D or the stick to push the snowball. It coasts to a stop. Reset returns it to the plaza. The two snowmen, their piles of snowballs and the six pines inside the fence are solid.

## Verify

Run `blood check`, `blood test --release`, `pnpm build` and `pnpm test` in order. The final command compares native and Wasm actor poses after 30,000 ticks. For the native timing alone use `blood run brightwick.main --release`. It prints JSON. CPU timings cannot establish display performance.

For optional browser checks, make playwright-core available to Node and install Google Chrome. Run `node scripts/chrome.cjs http://127.0.0.1:3002` with your printed port. Append `--measure` to run three two-minute 1440p samples. Keep Chrome visible and in the foreground. Screenshots and raw metrics go to the ignored captures/ directory. See the [manual checks](docs/smoke-tests.md), [ABI](docs/contract.md) and [implementation record](plans/snowy-courtyard-mvp.md).

## Architecture

Blood generates indexed meshes once. The browser owns a single Wasm allocation and submits instanced batches to WebGL2. Simulation runs at 60 Hz, independently from rendering. Switching tabs clears pending input. A trap or graphics reset starts a fresh village. Nothing is saved.

The reference image is a modeling guide. Scene geometry, materials, lighting and motion are procedural. The release hardware matrix remains open.

The [performance record](docs/performance.md) covers the GTX 1070 trial, frame pacing and the limits of the measurements.

## Mobile

Portrait and landscape use a narrower camera view. A translucent thumbstick sits inside the lower-left safe area. The inner tenth is a dead zone. Drag past the rim for full speed and swipe elsewhere with a second finger to turn. Release to stop. The landscape camera lifts the party above the controls. The 3D buffer is capped at 2× CSS resolution and about 1.4 million pixels. HUD elements and the illustrated cottage sign remain native. Under sustained pressure, optional effects scale back before a further 20% reduction per axis.

Append `--mobile` to the Chrome check for the two touch layouts. This exercises a desktop GPU under emulation. Repeat on physical phones for release.
