# Brightwick 2.5.1 scene and playtest polish

Help the family find both forest routes, choose the right fishing bank, rejoin a replay in one tap and cheer for Harry. Start from the [2.5.0 playtest](../docs/user/brightwick-2.5.0-testing.md). Keep all four leaders, existing saves, controls, scene durations and completion rules. Preserve the 2.5.0 tag. Ship a patch with a refreshed playtest at the requested path.

## Decisions and progress

- [x] Record the initial checkout at `e0901e7` and preserve the unrelated attachments and tree photo. Keep the subsequent card and plaza image update at `0b73ecd`. The game and deployed module were identical to `v2.5.0` at both revisions.
- [x] Split the work between three writers in isolated checkouts. Reuse Brightwick’s existing geometry, materials and character joints. Avoid new dependencies, game rewards, host operations and save fields.
- [x] Reproduce each missing behavior or visual property in a focused regression. Run `pnpm build` for Blood edits and `pnpm test` after each integration. Use the 0.0.25 toolchain specified by the project.
- [x] Judge fixed views and then test interactions in the actual game. Recheck small screens and motion preferences. Keep cheers local so a viewer can join midway or simply watch.
- [x] Update the title, testing guide, smoke tests, README and changelog. Refresh the Wasm module and fingerprint together.
- [x] Validate the reserved portrait case. Confirm early and late reactions and the four-person photo.
- [x] Recheck normal and delayed replay, sign-in and release assets. Both bedtime cases, paired swimming, simultaneous fishing and shared mining passed in Chrome. Four sign-in and takeover contexts had no browser errors. The deployment dry run verified the module.

| Owner | Changed surfaces | Check |
| --- | --- | --- |
| Woodland | Forest and lake meshes, trail, guide, village, lake actions and styles | Forest walk, quests, camp trail, Star Lake and the Chrome hike |
| Bedtime | Bedroom, family poses, invitation predicate, activity controller | Bedroom, adventure hooks, normal and delayed paired Chrome replay |
| Swimming | Backyard, swim motion, lesson and cue styling | Swim lesson, motion, wardrobe, water, photo and reduced motion |
| Integration | Chrome view capture, docs, release pair and live checks | Compare two builds with the same inputs. Confirm release bytes and private role prompts. |

## Visual comparison

Score the focal point, material detail and depth from 0 to 2 each. Higher is better. Require at least one point gained overall and no loss in any scene. Keep sight lines open and reject GL errors, motion discontinuities, blocked routes or broken saves. Stop once every scene improves, after two misses or at three trials. Use shuffled pairs without version labels. The scores are one reviewer's visual judgment.

| Fixed view | 2.5.0 | First pass | Second pass |
| --- | ---: | ---: | ---: |
| Forest crossing | 4 | 4 | 5 |
| Star Lake banks | 3 | 4 | 6 |
| Bedtime at six seconds | 4 | 6 | 6 |
| Front crawl at twelve seconds | 4 | 5 | 5 |
| Total out of 24 | 15 | 19 | 22 |

The first pass added varied snow edges, a layered far shore, bedroom textiles, pool inlays and a tighter crawl. The forest still tied. In the second pass, warm crossing lanterns distinguished the ponds, packed snow branched to each bank and the chairs picked up the diamond motif. Keep the second pass. Every view improved without a loss. Stop tuning the art there.

The reserved portrait comparison favored the updated scene in all four pairs. The fork stayed legible, the forest gained light at the crossing, four faces cleared the quilt and both swimmers remained visible. The baseline desktop captures matched the original comparison byte for byte. The final swim camera reserves a constant area for its caption. All 16 baseline and candidate frames passed the WebGL check.

Use Google Chrome with playwright-core. From the project root, run `node scripts/scene-chrome.cjs web current` after building. For the original, extract `web/` and `deploy/brightwick.wasm` from `v2.5.0` outside the checkout, put that module in the extracted web folder and pass that folder followed by `baseline` to the same script. Compare the matching images under `captures/scenes/`. Use 880 × 600 to score and reserve 390 × 760 for validation. These captures isolate the geometry. Check HUD, transitions and reactions in the running village.

## Gameplay comparison

The user expanded the work to gameplay and UX. Score one point per working interaction. Start at zero for these six new requirements. Recheck the previous routes separately.

| Interaction | 2.5.0 | 2.5.1 |
| --- | --- | --- |
| Pick Star Lake on the forest compass | Absent | Pass |
| Pick Lantern Mine on the forest compass | Absent | Pass |
| Distinguish the pier from the reeds on arrival | Absent | Pass |
| Join a replay on the first tap after a delayed update | Stale invite | Pass |
| Use R and F at bedtime after waking | Absent | Pass |
| Encourage Harry by key or touch | Absent | Pass |

The first integrated playtest exposed three visibility problems. A packing hint followed a restored player to the lake, the gate previews hid part of each arch and Harry grinned facing away. Scope the hint to its room, frame both posts and face the viewer during an early cheer. Keep the pool still as the button disappears. Relax arms after the stretch at wake-up. The revised interaction pass retained all six behaviors and the 10 and 15 second endings.

The initial delayed test held an idle poll for the duration of the other player's input. One rerun tripped the eight-second connection limit. A forced hold reproduced a stopped connection. Serve the actual last response during the delay and check the old scene ID, then allow the fresh one. The [replay report](../docs/postmortem/2026-12-30-swim-and-trail.md) records the evidence.

## Verification and review

Use the README toolchain and Playwright setup. Run `blood check`, `blood test --release`, `pnpm build`, `pnpm test`, `pnpm refresh-wasm` and `node scripts/prepare.mjs --vercel --dry-run`. Eight focused scene checks first failed against 2.5.0 and then passed. The initial 156 native tests passed. After movement changes, 158 of 158 passed, as did all 49 game checks, the 30,000-tick parity run and four version tests. The [build report](../docs/postmortem/2026-12-30-scene-build.md) records the compiler choice and browser findings.

Run `node scripts/camping-chrome.cjs http://127.0.0.1:3002/ --trail` against the preview. All four leaders reached a fishing bank, the mine and home. Repeat the [manual checks](../docs/smoke-tests.md) on desktop, portrait and landscape. Check the alternate seating target, late cheer, reduced motion and waking pose. Run `node tests/adventures-browser.mjs` with disposable saves. Check both orders of leaving and wait for the new ID before advancing the host clock.

For release, retain an owner-only backup of the shared village. Update the fast-forwardable host checkout and run `node scripts/verify-village.mjs` before publishing the client. Verify the Git deployment, then run `node scripts/verify-live.mjs v2.5.1`. Check the PC, Wi-Fi and Tailscale copies and both sign-in prompts without replacing either walker. Report the resulting commit and live checks at delivery.

Physical phones and real carrier latency remain outside Chrome emulation. If a release check fails, pause publication. For rollback, restore the previous client, matching module and fingerprint together in a new commit. No shared save migration is required.

## Camp access and speed follow-up

The latest request adds two independent changes to the same preview. One writer owns the village entrance, its scenery, activation, obstruction rules and route checks. The other owns movement, keyboard and touch speed and movement checks. Both start from the integrated scene candidate. Keep the other activities, save schema, original layout and family members intact. Check both sides of the entrance, direct access without quest progress and measured walk and run distances. Recheck the game and updated release pair.

- [x] Increase the entrance from 2.5 to 3.3 units wide and let the prompt appear 1.8 units sooner. At x = 1.85 to 5.15 and z = −1 to −6.5 the path is open immediately, day and night. Chrome covered all four leaders, both edges and a nighttime keyboard trip. All 56 routes passed.
- [x] Walk at 5.2 units per second and run at 10.4. Check stick scaling, Shift release, the follower trail on bends and snow collection. Walking and running collected the same 35 patches, with a final radius of 0.495.
- [x] Pair the [illustrated guide](../docs/user/brightwick-2.5.1.md) with the [changelog](../CHANGELOG.md#v251). Verify the preview on all three addresses. Verify the guide and two screenshots in the requested channel.

## Release handoff

The release commit combines the scenes, movement, guide, tests and matching module. Local checks are complete. Back up the shared village, fast-forward its host, verify both sign-in routes and publish the same revision on main and multiplayer with the v2.5.1 tag. Compare both public sites with the tag, play the live route in Chrome and report the exact revision and links with the final release notice. No private codes or village data belong in the notice.
