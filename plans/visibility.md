# Whole-object visibility in Brightwick

Protect the active walker and co-op companion, both speakers, and all participating family members in activities. Keep Camera, including held scenes, Group Photo and exports, fully solid. See the [reproducer](../docs/postmortem/2027-01-01-visibility.md).

## Contract

Kevin, Helen, Harry Pawter and Filippe can each lead. Fade whole blocking objects to 20% opacity over 150 ms. Restore them when clear. Reduced motion and Camera switches are immediate. Preserve story cover, contact surfaces, collisions, lighting, outfits, simulation and saves. No version bump. Use 7d5c18b's parent for the nearest-surface pass and tests/sightlines.js for historical geometry cases. Preserve the existing 40 offsets used by the library and mine.

## Serial cards

Work in order in the current checkout. Only edit the named areas. Leave concurrent changes alone. The lead integrates the implementation, tests, release Wasm, documentation and evidence as `fix(render): keep the family visible through foreground scenery`.

- [x] **visibility-regression** — tests/visibility.mjs. Reproduce the tree blocking both heads and two clear controls with actual Wasm. First demonstrate failure with node tests/visibility.mjs.
- [x] **object-boundaries** — brightwickcore mesh and room builders, brightwicknative/abi.blood and web/runtime.js. Export additional index boundaries for individual merged objects. Verify forest and town ranges with node tests/visibility.mjs.
- [x] **visibility-detection** — web/visibility.js. Cache geometry per revision. Test final projected heads and torsos against front-facing triangles within clip depth. Check independent instances, geometry behind actors and room changes with node tests/visibility.mjs.
- [x] **scene-integration** — web/main.js, web/runtime.js and web/village.js. Select the actual cast and intentional cover after staging. Check every leader, co-op, activities and Camera with node tests/visibility.mjs.
- [x] **transparent-rendering** — web/renderer.js and visibility helpers. Preserve full shadows and batching. Blend the closest obstructing surface once. Verify pixels in play and Camera with the browser runner.
- [x] **verification** — Update orbit checks, guide, contract, smoke checks and incident. Run node scripts/check-visibility.mjs, blood test --release, pnpm test and the Vercel dry run. Review desktop, portrait and landscape frames, then check the production build in the delivery step below.

## Worker prompt

- **Target** — One regression or implementation card. Measure the real rendered pose and use independent projection and framebuffer checks.
- **Success Criteria** — Pass the card's check after demonstrating the original failure.
- **External Context** — Read the sources in the card and contract.
- **Optimized Prompt** — [Worker template](../prompts/visibility-worker.md). Each card name supplies `{{card}}`.
- **Adapter Notes** — For an authorized delegated run, substitute the card name in `opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/visibility-worker.md. Set {{card}} to visibility-regression.'` Launches are untested.
- **Eval Set** — Test both speakers, reversed view, clipping, stacked blockers, adjacent trees, walking, reduced motion, held photos, bedtime and canoe.
- **Optimization Log** — Final poses and clip-aware depth avoid false hits from off-screen geometry.
- **Residual Risks** — Watch frame cost, edge flicker and merged object boundaries. Revert the scoped implementation and matching Wasm together to roll back.

## Delivery record

- [x] Plan and reproducible greeting recorded in b0a2d9c. The initial test failed with a missing two-speaker mask. A separate projection check confirmed both heads were hidden.
- [x] Implemented whole-object fading, clip-depth tests, cast selection, instant photo and reduced-motion handling, and a release Wasm with additive ranges. Included the latest fishing and canoe changes from main when building.
- [x] `blood check`, `blood test --release` (166 passed), `pnpm test`, `node scripts/check-visibility.mjs`, and `node scripts/prepare.mjs --vercel --dry-run` passed. Regression coverage includes all 18 rooms, all 12 ordered greeting pairs, changing instance slots, carried companions, a co-op lamp, grouped ore, quilts and held canoe photos.
- [x] Blood Browser exercised the greeting and Camera controls but returned WebGL 1285. Chrome verified the desktop orbit and the 1280 × 720, 390 × 844 and single-sample 568 × 320 comparisons. Both heads matched a 20% blend within 0.26 mean absolute channel levels. Reopening Camera gave zero difference. Captures are local in `captures/visibility/`.
- [x] Pushed 363edb1 to origin/main. Vercel reported Ready for that SHA on [the live game](https://brightwick-hp.vercel.app/). The page, Wasm and nine changed browser modules matched the checkout byte for byte on production, PC, Wi-Fi and Tailscale. Discord confirmed the playtest note with all four links.
- [x] Stabilized the cold-load comparison by decoding the surface sheet and sampling all four frames together. Production and local results matched at all three sizes with no Camera differences. This follow-up changes the verification script and evidence only.

Reviewed the additive ABI, legacy object users, instance compaction and render state. Only a head or torso sample can trigger fading. Small edge overlaps may remain solid. Revert the render change with its deployment files if necessary.

## Changed files

Line counts sum the planning, implementation and verification commits. The Wasm is a binary file.

| Path | + lines | − lines |
| --- | ---: | ---: |
| `README.md` | 4 | 2 |
| `brightwickcore/backyard.blood` | 2 | 0 |
| `brightwickcore/bathroom.blood` | 2 | 0 |
| `brightwickcore/beach.blood` | 2 | 0 |
| `brightwickcore/estate_rooms.blood` | 6 | 0 |
| `brightwickcore/forest.blood` | 11 | 0 |
| `brightwickcore/lake.blood` | 2 | 0 |
| `brightwickcore/library.blood` | 6 | 0 |
| `brightwickcore/mesh.blood` | 8 | 0 |
| `brightwickcore/mine.blood` | 3 | 0 |
| `brightwickcore/tent.blood` | 3 | 0 |
| `brightwickcore/town.blood` | 1 | 0 |
| `brightwickcore/world.blood` | 3 | 0 |
| `brightwicknative/abi.blood` | 12 | 1 |
| `brightwicknative/wardrobe.blood` | 2 | 2 |
| `deploy/brightwick.inputs` | 1 | 1 |
| `deploy/brightwick.wasm` | — | — |
| `docs/contract.md` | 3 | 1 |
| `docs/postmortem/2027-01-01-visibility.md` | 33 | 2 |
| `docs/smoke-tests.md` | 3 | 1 |
| `plans/visibility.md` | 92 | 7 |
| `prompts/visibility-worker.md` | 5 | 0 |
| `scripts/check-visibility.mjs` | 131 | 9 |
| `scripts/orbit-chrome.cjs` | 15 | 8 |
| `tasks/lessons.md` | 1 | 0 |
| `tests/canoe.mjs` | 5 | 0 |
| `tests/family-bedtime.mjs` | 3 | 0 |
| `tests/renderer.mjs` | 1 | 0 |
| `tests/visibility.mjs` | 161 | 0 |
| `web/camp-trail.js` | 2 | 1 |
| `web/lantern-mine.js` | 4 | 2 |
| `web/main.js` | 1 | 0 |
| `web/playground.js` | 1 | 0 |
| `web/renderer.js` | 37 | 12 |
| `web/runtime.js` | 16 | 2 |
| `web/village.js` | 12 | 1 |
| `web/visibility-pass.js` | 36 | 0 |
| `web/visibility.js` | 208 | 0 |
