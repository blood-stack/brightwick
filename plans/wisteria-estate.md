# Wisteria House 3.0

Integrate the returned design from [the estate brief](../docs/brightwick-regency-estate.md). The playtest should open on a three-storey home with two curved wings, seven linked rooms, a southwest greenhouse and a short southern walk to Snowdrop Tailors. Keep the market, all four leaders, existing expeditions and solo tools. Leave the future town out of scope.

- [x] Recover the handoff and check the 59-path patch against main ecd748b. The supplied SHA-256 matches and git apply --check passes despite later developer controls. Keep the untracked attachments, reference assets, returned files and private session records local.
- [x] Run the estate spec against the old doors. Apply native geometry, collision and poses together with web actions, save migration, host validation and player docs. Extend developer travel to the new rooms.
- [x] With Blood 0.0.25 on PATH, run blood check, blood test --release, pnpm build, pnpm refresh-wasm, pnpm test, node tests/inventory.mjs and node scripts/prepare.mjs --vercel --dry-run. Check both directions, the four leaders, layout 4, host validation and the 99,796 triangle budget.
- [x] Exercise lighting, travel, reload and phone layouts from docs/smoke-tests.md in Chrome. Verify the same files on PC, Wi-Fi and Tailscale.

## Review

Watch for obsolete fixed coordinates, unreachable triggers, blocked paths, clipping, lost decorations, stale Wasm and incorrect travel parents. Keep the compiled deployment pair with the source. Roll back the change as a unit and retain pre-migration saves for older builds.

## Release scope

The follow-up request promotes this build to 3.0.0. The supplied dev URL serves this checkout. Include independently committed additions from main, keep uncommitted work separate, and use the real game renderer for the house and family card.

- [x] Baseline Blink audit of the site and GitHub. The site showed the 1280 × 640 tree portrait, while GitHub served a generic 1200 × 600 card.
- [x] Refresh the beginner guide, release notes, game title, metadata, screenshots and card. Check the final card at sharing size. Run the complete release checks on the integrated tree.
- [x] Published main, v3.0.0, the GitHub release and About. Verified the public routes, Blink, the shared host and the three playtest URLs. Sent the links privately and verified the message.

## Verification and release review

- Integrated with a945c91, including the 120% square default. Confirmed a failing old door test, restored native orbit and snow checks, and added walking, projection, landing, library and compass coverage. The shared host now serves the campsite geometry. The original request for 3.0 supersedes the playtest-only scope.
- Blood 0.0.25 passed check and 160 release tests. Both build commands, deployment validation, pnpm test, inventory, multiplayer, peer motion, public village and relay passed. The courtyard draws 81,096 triangles and the full market 96,284. All 17 adventure network tests passed.
- Chrome verified the doors, family reading, seven rooms, observatory reload, daylight and dusk, desktop and 320 × 568 and 568 × 320 touch emulation. Two clients split, reloaded and reunited upstairs with both motion settings. Paired bedtime, swimming, fishing and mining passed. Physical phones remain untested. All three preview routes returned 100 matching resources including the dev entry.
- Independent review confirmed room layout, family roles, migration, texture history and the family portrait. The new 1280 × 640 PNG is below 1 MB. At 400 px the title, three floors, both wings and four walkers remain distinct. GitHub requires a signed-in admin browser for its separate image setting.
- Backed up the shared save, loaded a copy, then switched the host to the release. Both role pages and sign-in checks passed. Roll back the host and save together if required.

## Delivery

- Release 0405177 reached Ready in production. Running node scripts/verify-live.mjs v3.0.0 matched 99 files at each public address. Blink found the 547,874-byte card across five platforms, and the local, GitHub release and website image digests match. GitHub repository links still use its generated card.
- The Python version check exposed a conflict with the [2.7.0 release decision](brightwick-2.7.0-release.md). The test now requires a single public entry for that update and checks every other release tag in order. The four CLI checks, What’s New and preview tests pass. This follow-up changes only verification and documentation.
- The separate v3.0.1 basketball note subsequently went live. Both public origins matched its 99 files. The original playtest URL has its own transient service serving v3.0.0 so later preview changes cannot replace the requested build. Its three addresses each matched 100 checks, including the developer URL.
