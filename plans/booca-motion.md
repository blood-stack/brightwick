# Family joint motion

Improve motion on the dressed meshes for all four leaders while retaining the original choreography, controls and saves. Start at 0a5f47f in the isolated feat/booca-motion worktree. Keep the original checkout's fireplace work and loose assets separate.

## Approach and experiment

Use [Booca’s rig](https://github.com/marcohildebrandmh-ops/booca-all-sports/blob/e373472cfe7cc2fc778bafc977fcfb6d501e31ff/tools/rig.py) as a reference for hinged limbs and blending across a joint. Use independent Brightwick geometry and pose math. No clip, model or dependency import. Apply the second segment after all activity overrides, at web/renderer.js. Protect the Wasm layout, shared draw, grip locations, rest portraits, reduced motion and floor contacts. Test the bent vertices as well as the six original transforms.

Score the fraction of moving limbs showing useful mid-limb travel relative to their original rigid pose. For each limb with at least 0.15 radians of excursion from torso alignment, require peak displacement in the interior of 30 mm for people or 10 mm for plush. Average percentages over cases. Higher is better. Require a gain of 5 percentage points or more, no case loss, finite values, no new below-floor contact in Break, and stationary bind and reduced poses. Target 95%. Stop there, after three trials or two successive misses. Tune on walking, Shuffle, Snow hop, Wave and Break with all four leads at 30 Hz. Reserve Spin, Bounce, Star and the pool lesson for one final paired run. No random seeds. Judge the numeric measurements. Use synchronized silent WebGL footage as a visual check.

## Progress and checks

- [x] Refresh main, inspect the six joint ranges, record baseline renderer and verify all 65 original tests.
- [x] Run the rigid baseline and confirm the new test fails on it. Compare each trial with the current best.
- [x] Check held-out motions, rerun pnpm test, node scripts/prepare.mjs --vercel --dry-run and browser playback. Review matched footage, frame counts, outfit changes and support poses.
- [x] Review the scoped changes and package a 15-second comparison for delivery. Push the isolated feature and verify the Git revision and served files before announcing it. Revert the feature commit to restore the rigid renderer. No save migration is needed.

## Results and review

| Case | Rigid | Trial 1 | Trial 2 | Trial 3 |
| --- | ---: | ---: | ---: | ---: |
| Walk | 0/16 | 0/16 | 12/16 | 16/16 |
| Shuffle | 0/16 | 16/16 | 14/16 | 16/16 |
| Snow hop | 0/16 | 16/16 | 14/16 | 16/16 |
| Wave | 0/14 | 8/14 | 8/14 | 14/14 |
| Break | 0/16 | 16/16 | 16/16 | 16/16 |
| Case mean | 0% | 71.4% | 81.4% | 100% |

1. The original had one transform per limb and no internal bend. The new test failed before the skin module existed. The first two-segment skin bent large gestures but let a sleeve through the floor by 41.8 mm. Reject.
2. Retain a direction-sensitive response that fades near the ground except in the pool. Measure each vertex after attenuation and rerun the rigid control. The original still scored zero. No floor violation. The earlier rejected trial is shown before attenuation.
3. Retain the lower-limb update. The knee-ring test initially failed at Kevin's left leg. The procedural tapered legs and straight linings now have a middle ring. Match the knee pivot to the mesh and make shorter lower-limb arcs responsive. Correct the separate [Star Lake seating regression](../docs/postmortem/2027-01-01-star-lake-knees.md) without changing the motion evaluator or holdouts. Target and three-trial limit reached.

Held out until selection, Spin went from 0/15 to 15/15, Bounce and Star each from 0/16 to 16/16 and the two swimmers from 0/8 to 8/8. No case regressed from the original. This measures coverage of a displacement threshold. It cannot grade realism. The new bends are driven by relative pose, with no separate animation clock or additional simulation bones.

For replay, extract the original with `git show 0a5f47f:deploy/brightwick.wasm > /tmp/brightwick-rigid.wasm`. Run `env BRIGHTWICK_WASM=/tmp/brightwick-rigid.wasm node tests/limbs.mjs --rigid` and `node tests/limbs.mjs`. Append `--holdout` to both commands for validation. Use the current web build from `pnpm build`.

- Passed blood check, blood test --release (169), pnpm build, pnpm test (66 scripts), node --check on the changed JavaScript and node scripts/prepare.mjs --vercel --dry-run. The most demanding wardrobe courtyard used 99,505 of 99,796 triangles. Checked joint ownership and fixed soles across all 76 outfits.
- Blood Browser exposed WebGL 2 but returned 1285 on the full-scene capture probe. Chrome on a GTX 1070 rendered the paired game frames. The emotes check in scripts/village-chrome.cjs passed at 1366×768, 390×844 and 844×390. Check the side views and the sloping seat as described in docs/smoke-tests.md.
- The silent comparison in ignored captures/rig/brightwick-motion.mp4 decodes to 360 frames at 24 fps. It pairs the same poses and camera at each time for walking, Shuffle, Bounce, Snow hop and Break. The opening walk is slowed for inspection. Physical phone performance, every prop interaction and continuous cloth clearance remain unverified.
- Delivery milestone `feat: articulate Brightwick family limbs across activities` uses the isolated branch without a version bump. Verify the live JavaScript and Wasm against the pushed commit. Keep the recording out of the web bundle.

## Delivery record

- [x] Pushed aacdc7b on feat/booca-motion. The Git preview reached Ready and authenticated downloads matched all changed game modules and the Wasm release. The PC, Wi-Fi and Tailscale hosts returned 200 and served the new limb module. Verified the sent Discord attachment by reading its message, name, byte count and dimensions.
- [ ] Production remains at 969b976. The [Vercel quota report](../docs/postmortem/2027-01-01-motion-vercel-quota.md) records the HTTP 402 response. Recheck the current production branch before a later promotion. This documentation update does not change any deployed files.
