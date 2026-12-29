# Private multiplayer trial

Open /kevin and /helen in separate browsers to walk together. Opening either again transfers only that walker.

## Scope and decisions

- [x] Isolate the v2.1.0 tag (40b5a2c) in the multiplayer worktree. Leave main, its untracked images, production and local saves untouched.
- [x] Test takeover, independent positions, shared progress, stale writes and disk recovery.
- [x] Add a private Node host and connect the existing village and renderer. Use one fresh village. Reject conflicting edits. Keep graphics local.
- [x] Verify with node tests/multiplayer.mjs, pnpm test and four browser contexts. Check the tailnet URLs and branch.

## Review and rollback

Tailnet access grants control. The host must stay online. Network failure must stop play before divergent saves accumulate. Stop the preview service to roll back. Keep its save outside Git.

## Verification

The server test passed including stale-session rejection and restart. The full suite passed on Blood 0.0.25. Chrome passed both movement directions, two successive path edits and two desktop-to-touch transfers. Both character routes and the Wasm file returned HTTP 200 on the private host. Service crash recovery and the health probe passed. Physical phones and cellular routing remain untested. The branch stays separate from main.

## Smooth remote walking

- [x] Reproduce held frames between network updates with a controlled clock.
- [x] Interpolate only remote rendering, keeping the local walker, saves and network rate unchanged. Snap across rooms and teleports.
- [x] Verify the regression, multiplayer suite, Chrome and the private host. Reload clients for activation. Revert the client change to roll back.

The six-frame movement regression failed before the change and passed afterward, including a U-turn, a stop and room transitions. Server tests, four Chrome contexts and the full Blood 0.0.25 suite passed. Both role URLs returned HTTP 200 and the private host served the exact client file. The blend adds up to 200 ms of visual delay. No physical device frame rate was measured.
