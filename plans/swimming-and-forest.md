# Swim strokes and the forest trail

Make the two solo playtests readable in motion. Harry and Filippe should look like plush swimmers, and a walker in the village should see how to reach the pines and the mine.

## Scope and decisions

Start at `3984cb7`. Preserve the untracked attachments and tree photo. The active comparisons on ports 4411 and 4412 serve independent browser saves. Keep those addresses and the other three playtests working. Release the swim and existing daytime ball feature together as v2.4.0 on main. Check both live role links and exercise a pair of Chrome sessions against a disposable host. After review, release the right-hand entrance with bedtime in v2.5.0. Bloodstack is a read-only source for its MIT Airlock fluid and lighting. Keep the license with the distributed module.

Use natural plush meshes for the two swimmers during the lesson and its photo only. Keep dressed parents on the deck, four possible leaders, the 15-second shared clock, reduced motion, replay and a single completion. Make the arm entries and kicks drive the water. Provide a broad, visibly wooded walk from the village, preserve the camp shortcut and pack choices, and allow a return on foot. Keep the existing outing and inventory rules.

## Progress

- [x] Inspect the active release, the two preview roots, the walking poses and the source of the fluid.
- [x] Pin missing stroke mechanics, wardrobe switching, surface response and the forest route with failing checks.
- [x] Integrate the swim wardrobe and animation. Mesh comparisons verified the dressed adults and restored outfits. All four leaders passed a continuity probe at 10 ms intervals.
- [x] Add the water pass and check visibility on both phone and desktop.
- [x] Verify the forest walk separately on 4412, including the approach to the mine.
- [x] Run the focused tests, native and game suites, real Chrome checks and play through the two requested links.
- [x] Update the player guides and verify the release Wasm pair. See the release checks below.

## Verification and rollback

Run `node tests/swim-motion.mjs`, `node tests/swim-wardrobe.mjs`, `node tests/pool-water.mjs`, `node tests/forest-walk.mjs` and `node tests/swim-lesson.mjs`. Run `blood check`, `blood test --release`, `pnpm build`, `pnpm test`, both multiplayer browser suites and the release check. Watch the swim, cancel, replay, check the photo and walk the trail in Chrome. Verify the PC, Wi-Fi and Tailscale addresses.

Check for detached shoulders, backward motion, frozen or excessive spray, blocked paths, save changes and low-end rendering cost. Use the previous tagged web and Wasm pair and retain the existing saves if rollback is needed.

## Release checkpoints

The v2.4.0 swim and ball build includes the existing village activities. The request for v2.5.0 follows this release. Verify each tag separately, then exercise bedtime as two players for v2.5.0. The mine preview now includes the lake so the entire fork can be tested on one save.

- [x] Fit swim poses and restore clothes. Chrome showed each stroke, contact rings and spray, then held all four faces clear in the family photo. The 4411 build loaded the simulation and saved completion.
- [x] Run Blood checks, 156 native tests, the production build, the game suite and both Chrome suites. Two players joined during the paddle, finished the crawl and took turns passing to both companions. The host and relay checks passed.
- [x] Pushed v2.4.0 at `72cdc91`. Both production addresses matched all 87 files and both sign-in prompts returned the expected challenge. The public client returned each pass on both screens with a disposable server.
- [x] Verify bedtime replay in both exit orders and swim replay for a guest who joined away from the pool. Two Chrome sessions and all 16 adventure host tests passed.

### Right-hand route

After the first forest preview, move the entrance to the right of the cottage and add a clear right turn inside camp leading to Star Lake. Include the walk, lake and mine in the v2.5.0 release and the 4412 playtest. Preserve the Menu shortcut, original fishing banks, sign-in credentials, shared save and the other test ports. Test the actual turn from spawn with keyboard and touch.

Chrome walked the route as Kevin on 4412 and as Helen with touch on the integrated build. Each reached fishing, entered Lantern Mine and came home. The four-leader simulation passed, as did all 156 native tests, the game suite, sign-in, takeover, relay and paired Chrome checks. The full yard uses 99,772 of 99,796 triangles. Keep that narrow margin in mind when adding scenery.

For the v2.5.0 rollout, back up the shared save, update the host before publishing the client, and verify the tagged files with `node scripts/verify-live.mjs v2.5.0`. Check each role in a fresh Chrome context. Keep gameplay tests on a disposable village to avoid taking over a real walker. The previous host and client can both read the existing save.

## Live verification

- [x] Pushed the v2.5.0 tag and game to main and multiplayer at `8c27e19`. Vercel reached Ready and both public addresses matched all 87 release files. The dedicated service restarted after an owner-only save backup.
- [x] Both sign-in pages matched the tagged HTML. Both relays challenged an anonymous POST. The new `node scripts/verify-village.mjs` checks the Tailscale game listener and loopback relay without replacing an active walker.
- [x] Rechecked the local, Wi-Fi and Tailscale builds, the browser guide and both Discord receipts. The 4411 save stays separate. Port 4412 has both mine and lake active.

Chrome at 568 × 320 walked Harry from the public plaza to the lake, reached a fishing bank and returned via the mine. Separate live sign-in checks displayed the correct role and Join village button. The deployed client passed both shared replays with a temporary host. Wait for the multiplayer reply before testing the saved completion, since the caption can change first. No credentials or active walkers were needed.

- [x] Publish the [2.5.0 testing guide](../docs/user/brightwick-2.5.0-testing.md). The release check matched 87 files per site. Chrome verified the guide, the trail, shared swim and both bedtime replay orders with disposable saves.
- [x] Retire the [stale bedtime invitation](../docs/postmortem/2026-12-30-swim-and-trail.md) in [2.5.1](scene-polish.md). In Chrome, the completed round stayed hidden during a delayed update. One tap joined the new scene ID in both synchronized and delayed tests. The 2.5.0 tag is unchanged.
