# Swim strokes and the forest trail

Make the two solo playtests readable in motion. Harry and Filippe should look like plush swimmers, and a walker in the village should see how to reach the pines and the mine.

## Scope and decisions

Start at `3984cb7`. Preserve the untracked attachments and tree photo. The active comparisons on ports 4411 and 4412 serve independent browser saves. Keep those addresses and the other three playtests working. Release the swim and existing daytime ball feature together as v2.4.0 on main. Check both live role links and exercise a pair of Chrome sessions against a disposable host. Keep the new forest trail on the mine playtest until reviewed. Bloodstack is a read-only source for its MIT Airlock fluid and lighting. Keep the license with the distributed module.

Use natural plush meshes for the two swimmers during the lesson and its photo only. Keep dressed parents on the deck, four possible leaders, the 15-second shared clock, reduced motion, replay and a single completion. Make the arm entries and kicks drive the water. Provide a broad, visibly wooded walk from the village, preserve the camp shortcut and pack choices, and allow a return on foot. Keep the existing outing and inventory rules.

## Progress

- [x] Inspect the active release, the two preview roots, the walking poses and the source of the fluid.
- [x] Pin missing stroke mechanics, wardrobe switching, surface response and the forest route with failing checks.
- [x] Integrate the swim wardrobe and animation. Mesh comparisons verified the dressed adults and restored outfits. All four leaders passed a continuity probe at 10 ms intervals.
- [x] Add the water pass and check visibility on both phone and desktop.
- [ ] Verify the forest walk separately on 4412, including the approach to the mine.
- [ ] Run the focused tests, native and game suites, real Chrome checks and play through the two requested links.
- [ ] Update the player guides, deploy with the matching Wasm pair and verify the live files.

## Verification and rollback

Run `node tests/swim-motion.mjs`, `node tests/swim-wardrobe.mjs`, `node tests/pool-water.mjs`, `node tests/forest-walk.mjs` and `node tests/swim-lesson.mjs`. Run `blood check`, `blood test --release`, `pnpm build`, `pnpm test`, both multiplayer browser suites and the release check. Watch the swim, cancel, replay, check the photo and walk the trail in Chrome. Verify the PC, Wi-Fi and Tailscale addresses.

Check for detached shoulders, backward motion, frozen or excessive spray, blocked paths, save changes and low-end rendering cost. Use the previous tagged web and Wasm pair and retain the existing saves if rollback is needed.

## Release checkpoints

The v2.4.0 swim and ball build includes the existing village activities. The request for v2.5.0 follows this release. Verify each tag separately, then exercise bedtime as two players for v2.5.0. Leave the new trail in the isolated review build.

- [x] Fit swim poses and restore clothes. Chrome showed each stroke, contact rings and spray, then held all four faces clear in the family photo. The 4411 build loaded the simulation and saved completion.
- [x] Run Blood checks, 156 native tests, the production build, the game suite and both Chrome suites. Two players joined during the paddle, finished the crawl and took turns passing to both companions. The host and relay checks passed.
- [ ] Push and verify v2.4.0 on Vercel and Bloodstack, including both sign-in prompts.
- [ ] Verify bedtime replay from the stairs and the pool for a guest remaining after the first player leaves. Publish v2.5.0 and check the final multiplayer experience.
