# Whole-object visibility in Brightwick

Protect the active walker and co-op companion, both speakers, and all participating family members in activities. Keep Camera, including held scenes, Group Photo and exports, fully solid. See the [reproducer](../docs/postmortem/2027-01-01-visibility.md).

## Contract

Kevin, Helen, Harry Pawter and Filippe can each lead. Fade whole blocking objects to 20% opacity over 150 ms. Restore them when clear. Reduced motion and Camera switches are immediate. Preserve story cover, contact surfaces, collisions, lighting, outfits, simulation and saves. No version bump. Use 7d5c18b's parent for the nearest-surface pass and tests/sightlines.js for historical geometry cases. Preserve the existing 40 offsets used by the library and mine.

## Serial cards

Work in order in the current checkout. Only edit the named areas. Leave concurrent changes alone. The lead integrates the implementation, tests, release Wasm, documentation and evidence as `fix(render): keep the family visible through foreground scenery`.

- [ ] **visibility-regression** — tests/visibility.mjs. Reproduce the tree blocking both heads and two clear controls with actual Wasm. First demonstrate failure with node tests/visibility.mjs.
- [ ] **object-boundaries** — brightwickcore mesh and room builders, brightwicknative/abi.blood and web/runtime.js. Export additional index boundaries for individual merged objects. Verify forest and town ranges with node tests/visibility.mjs.
- [ ] **visibility-detection** — web/visibility.js. Cache geometry per revision. Test final projected heads and torsos against front-facing triangles within clip depth. Check independent instances, geometry behind actors and room changes with node tests/visibility.mjs.
- [ ] **scene-integration** — web/main.js, web/runtime.js and web/village.js. Select the actual cast and intentional cover after staging. Check every leader, co-op, activities and Camera with node tests/visibility.mjs.
- [ ] **transparent-rendering** — web/renderer.js and visibility helpers. Preserve full shadows and batching. Blend the closest obstructing surface once. Verify pixels in play and Camera with the browser runner.
- [ ] **verification** — Update orbit checks, guide, contract, smoke checks and incident. Run node scripts/check-visibility.mjs, blood test --release, pnpm test and the Vercel dry run. Review desktop, portrait and landscape frames, then verify production.

## Worker prompt

- **Target** — One regression or implementation card. Measure the real rendered pose and use independent projection and framebuffer checks.
- **Success Criteria** — Pass the card's check after demonstrating the original failure.
- **External Context** — Read the sources in the card and contract.
- **Optimized Prompt** — [Worker template](../prompts/visibility-worker.md). Each card name supplies `{{card}}`.
- **Adapter Notes** — For an authorized delegated run, substitute the card name in `opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/visibility-worker.md. Set {{card}} to visibility-regression.'` Launches are untested.
- **Eval Set** — Test both speakers, reversed view, clipping, stacked blockers, adjacent trees, walking, reduced motion, held photos, bedtime and canoe.
- **Optimization Log** — Final poses and clip-aware depth avoid false hits from off-screen geometry.
- **Residual Risks** — Watch frame cost, edge flicker and merged object boundaries. Revert the scoped implementation and matching Wasm together to roll back.
