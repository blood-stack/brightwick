# Animate the living room fire

Keep room 11's two open rings and fork legible as the flames move. Preserve the room, depth testing, four leaders, zoom, saves and network behavior.

## Scope and decisions

Start from 4.3.0 at 0a5f47f. The four paths match 8028da8. Use an isolated archive of HEAD for the comparison. Preserve all existing untracked assets, attachments and docs. Use the existing folded geometry and shader pipeline. Keep captures, logs, diagnostics and dependencies outside the repository. No deployment, push, release refresh or announcement.

## Progress and verification

- [x] Check status, archive HEAD, verify ZIP checksums, compare patch copies and run git apply --check.
- [x] Run the new renderer and Blood tests on unchanged implementations, then integrate each implementation hunk once.
- [x] Run blood check, blood test --release, pnpm build, node tests/probe.mjs, node tests/estate-walk.mjs, node tests/renderer.mjs and pnpm test without a network shim.
- [x] Run geometry.mjs and all eight check.cjs modes. Compare ordinary, close and occluded views, motion and frozen poses.
- [x] Verify all 180 game combinations, real movement, room changes, camera, quality, saves, multiplayer, other environments and recording.
- [x] Confirm NVIDIA and WebGL identity. Alternate five matched ten-second measurements after five seconds of warm-up per scene and preset. Compare GPU p95 deltas with the 0.25 ms target on Low and Medium. Check Auto separately.
- [x] Inspect results, document limits, review diff and retain local evidence.

## Risks and review

Check stationary roots, visibility, open centres, sparkling and spill across frames. Compare visible occlusion against stock. Reject software, disjoint, background and contaminated timing. Keep diagnostic readback out of benchmarks. Roll back the scoped change as a unit and rebuild the local Wasm to avoid mismatched UV tags and shaders.

## Observations

- Stock failed both defining tests. The JavaScript test reported a missing hearthClock function. The new native test found zero of the 450 expected ridge vertices. Each implementation and test hunk applied once. The separate 4.3.0 build matched the deployed Wasm byte for byte.
- All seven regression commands above exited 0. Blood ran 170 tests with no failures or skips. The web suite needed no network workaround. The geometry probe found only UV changes on 1,240 vertices, with identical indices, cameras, actors and instances. Five other interiors matched byte for byte.
- Chrome requested favicon.ico from the diagnostic blank page. With the actual SVG favicon declared in the external fixture, all eight modes returned 0. No assertion changed. Both builds hid the V junction behind the two adult heads at Z −2. All four near views stayed readable at Z −1.4 on the animated build.
- The first live matrix had three off-camera crops during a zoom change. Repeated all 15 affected leader and viewport cases with the intended overview locked. All 180 combinations passed at three samples each. Real door entry, exit, repeat visits, all four in-room leader switches, zoom, orbit, photo freeze, motion preference changes, quality switching and saved position restoration passed.
- Isolate foreground measurements from other work. Discard stalled practice runs and keep their records outside the paired sample.
- Two clients entered, separated, rejoined and reloaded a disposable village. Uninstrumented touch rotation passed. The 14 paired captures share poses and camera matrices. The other-room and outdoor comparison passed for both builds. Checked the real-time recording and the trip from the hall to the logs and back.
- Both NVIDIA telemetry and WebGL identified the GTX 1070. Compare only foreground pairs with matching cameras, clocks and settings. A requested power-mode change did not persist. Both attempts ended before timing and confirmed the original setting. Keep timing on the default adaptive mode. Profile any over-budget scene separately from the five-pair test.
- The initial 185 qualified pairs missed the Medium p95 budget at 2560 × 1440 by 0.216 ms close up and 0.00088 ms facing away. Preserve that data. Profile the renderer, evaluate the three palette weights together, and skip the room 11 seat falloff where it is identically one. Check both shaders at the same poses and repeat the complete suite on the new code.
- Optimized the palette and central floor. Across 32 matched images only 79 channels differed, each by one 8-bit step. On 2,400 matched walking frames the two builds had equal poses, draw counts, triangles and resource allocations. Static buffers, mesh revision, addresses and Wasm memory stayed fixed. Both continued to upload only dynamic instances each frame.
- Reran all seven regression commands, all supplied modes, controls and the complete visual matrix on the final code. All passed. The 180 cases gave 540 successful measurements. Captured a 12.137 s real-time close-up and 17.187 s hall round trip, separate from timing.
- The final GTX 1070 run covered 37 groups of five alternating pairs and 228,549 asynchronous GPU samples. Replaced six clock mismatches, two stalls and one pair with incomplete timer results. The largest Low and Medium median paired GPU p95 increases were +0.038 and +0.221 ms respectively. The original Medium misses fell to +0.221 ms close up and +0.009 ms facing away with 20.1-second samples.
- Both builds showed uneven delivery under Chrome. All Auto runs ended on Low. Epic close-up at 1440p added +0.349 ms median paired p95. Treat the result as ship with caveats. Keep deployed Wasm unchanged until release is authorized. For a future release, rebuild the Wasm and ship it with the matching renderer.

## Local version 4.3.1

- [x] Use a patch release for the visual refinement to the existing room. Keep the fireplace implementation at 80df610 and the subsequent library plan intact.
- [x] Check the browser title, preview title, guide, changelog and in-game history. A 4.3.0 visit shows one new item and the next visit shows none.
- [x] Verify the renderer and local Wasm still match the benchmarked build. The production dry run reports stale Wasm as expected. Keep release assets, the public hosts and remote refs unchanged. The local tag records source only.
- [x] Run node tests/whats-new.mjs, node tests/preview.mjs and pnpm test. All exited 0.
