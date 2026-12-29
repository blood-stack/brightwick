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

## Public links with private access

Kevin authorized publishing both role links under /brightwick/ with one shared code. Preserve the current host, save, private links and solo root. The private host will serve an additional loopback endpoint only with a strong code file present. Funnel exposes only this endpoint on 8443. Vercel relays same-origin POSTs to the configured HTTPS host. Keep the code out of URLs, persistent browser storage, logs and Git.

- [x] Test missing and invalid codes, valid entry, token reuse, takeover and restricted routes before enabling ingress.
- [x] Add code entry and role routing, then run server, Chrome, motion and release checks.
- [x] Check production through Bloodstack, including rejected access and both roles. Disable the dedicated Funnel port to withdraw public access. Leave private Serve 443 intact.

Release v2.2.0 supersedes the trial-only restriction. The unprotected server originally returned 200 to an empty claim. The authenticated host now returns 401 without the code. Both public ingress addresses rejected unauthenticated requests. The motion, role, relay, server, four-context Chrome and full Blood 0.0.25 suites passed. The Wasm release fingerprint matched. Production checks follow the main push.

Production build aefb77b served both role links and the solo root on both domains. Bloodstack rejected a wrong code for each role, then returned 200 for valid sign-in and session sync. Chrome confirmed both desktop sessions, wrong-code rejection without takeover and both phone-sized handoffs, with no page errors. The private host stayed online. Physical phones and mobile carriers remain untested.

One saved position fell back to the plaza during the live smoke test. The game checks whether a saved spot is clear before resuming. After closing the test clients, the shared save and both original positions matched the pre-release backup byte for byte.

## Four-digit access

- [x] Keep the deployed PIN in the owner-only host file. Preserve leading zeros and existing long codes.
- [x] The short-code test failed before the change. PIN, shared cooldown, active sessions, takeover, relay and motion checks passed afterward. Five wrong attempts can delay both players for five minutes. Rotate back to a random long code and restart to roll back.

## Remember each browser

- [x] Verify role-specific browser credentials, expiry, takeover and PIN fallback. Keep the PIN out of storage. Rotate the host key to revoke all remembered devices.
- [ ] Ship the host, relay and client together and verify live PC and phone handoffs.
