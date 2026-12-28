# Courtyard fidelity

Refine the existing illustrated village through matched Chrome captures. Keep the four likenesses, controls, camera and adaptive limits intact.

- [x] Inspect the reference and existing portrait and courtyard captures. Flat paving, faceted faces, segmented glasses and open oval mouths dominate close-ups.
- [x] Test smooth silhouettes, curved smiles and rounded paving before implementation.
- [x] Compare portrait, courtyard and mobile captures after geometry and shading passes. Reject distracting detail or artificial shine.
- [x] Check Blood, Wasm, browser recovery and frame budgets. Review the diff and push the verified change.

Risks include mesh limits, floating details in profile and texture shimmer. Revert the affected update and rebuild to roll back. Compare against the preceding visual tag.

Performance gate added after the initial inspection. Compare identical 2560 × 1440 Chrome sequences against the original build on the GTX 1070. Keep draw counts, pixel dimensions and quality fixed. Offset smoother contours with continuous glasses and open-bottom stones. The two new release tests failed on the original mesh and mouth as expected.

## Visual versions

- v1.0.0 — Original courtyard at 2b8a084. Saved its renderer and Wasm for matched measurements.
- v1.0.1 — Geometry trial. All 59 release tests, Blood check, Wasm build and Node suite passed. Full scene decreased from 99,796 to 96,600 triangles. Chrome front and side views show smoother rims and faces. Corners of the smiles still look sharp. Next pass should soften the expressions and restore contrast in the paving.
- v1.0.2 — Softer smile, smoother companion heads and hair, clearer garment lettering, calmer water, foreground-first drawing. Ground ordering and companion tests failed on v1.0.1 and passed after the changes. Blood check, 61 release tests, Wasm build and Node suite passed. Full scene 98,640 triangles. Two matched 600-frame Chrome runs yielded 58.6–59.0 callbacks/s vs 56.9–58.6 originally, but p95 GPU queries increased from 29–33 to 37–38 ms. Hold promotion until isolated rendering and further optimization checks.

- v1.0.3 — Two filtered shadow samples, 2× garment filtering and distant trees last. Two isolated 16-frame batch trials averaged 0.81–0.89 ms per frame vs 1.00–1.04 ms original. Asynchronous GPU timing still spiked, so keep testing.

- v1.0.4 — Restored original batch order and used a mip bias without anisotropy. Median GPU query returned to 1.04–1.19 ms. Compare knit detail before promotion.

## Persistent testing

- [x] Keep the existing service on 3002. Verify all advertised endpoints, including the game module.
- [x] Build changed Blood sources before serving Wasm. Check concurrent reloads and failed builds without replacing the last good binary. Retain the health timer and avoid per-frame polling.

The service passed crash recovery, manual restart, enablement, linger and timer checks. Removing the build stamp and requesting all three addresses produced a new Wasm inode. A second check kept that inode and identical bytes. The health timer now probes HTML so a compiler error cannot cause a restart loop. Existing tabs update on reload.

## Photo reference pass

Use the two supplied photos privately to guide the couple, teddy and seal. Keep faces illustrated. Model the glasses and hair in 3D, paint the eyes onto the curved heads, and check silhouettes from both sides. Use unused fabric atlas cells, with no new per-frame draw or texture allocation. Preserve gameplay, heights, controls and framing.

- v1.0.5 — Photo-guided portrait trial. Kevin has a close crop and rectangular frames. Helen has a side part and chestnut ends. Harry wears red tartan. Filippe has an embroidered expression, bucket hat and striped scarf. The centered-face test went from red to green. All 62 Blood tests, build, Node tests and front/side Chrome captures passed. Full scene decreased to 93,672 triangles and the atlas uses half the texels.

## Nearby greetings

- [x] Test nearest in-range speaker, cycling, walking away, tap E versus hold E, touch controls and overflow.
- [x] Add the chat button and a short greeting under the speaker. Preserve label toggles, zoom, orbit, reset and touch movement.
- [x] Run the Chrome suite and matched performance checks, and verify the live URLs.

- v1.0.6 — Tap E or the touch button to greet Helen, Harry and Filippe. Hold E to orbit. Kevin wears a black pixel-heart sweater without glasses. Harry wears the cream outfit and trainers. Four ornament finishes and fir needles share the fabric atlas. 66 release tests and the Wasm and Node checks passed. Full scene 94,776 triangles. Resetting the gallery flag each frame fixed a stale pose found in the new Chrome greeting check. Desktop and both phone orientations passed. Two matched trials reached 58.3–58.6 callbacks/s versus 56.6–59.1 original, with the same 33 peak draws. The three preview addresses passed byte checks.

## Winter play

- [x] Add snowmen and snow-covered pines around the plaza. Keep the walking route and entrances clear. Check the new footprints.
- [x] Test rolling against the perimeter, moving shadow, interpolation and reset. Use the old light group for one rollable snowball, and move colored bulbs into the static tree mesh.
- [x] Compare the same camera path on the original and winter builds. Keep 32 groups, unchanged pixel budgets and no more full-scene triangles than v1.0.0. Verify all three preview addresses and publish trial notes with the test links.

## Independent companions

- v1.0.7 — Harry and Filippe wander different routes. Walk toward either within three meters and they come closer, pause for a greeting and resume exploring.

## Winter trial

- v1.0.8 — Push the snowball down and right from spawn. It rolls briefly after release. Two snowmen guard the plaza, six snowy pines stand inside the fence and multicolored lights brighten the tree.

Three QA checks reproduced blocked sidesteps, missing snow pile collisions and a stalled companion. Checking the proposed ball position before accepting a step fixed all three. The scoped build passed Blood check, 75 release tests and the Node suite including 30,000 ticks. The scene uses 98,760 triangles across 32 groups. Two 600-frame 1440p runs measured 55.0–56.1 callbacks/s against 54.2–55.9 original. All three preview addresses matched the local build.

- v1.0.9 — Walk south off the plaza and turn left. All four walkers leave alternating footprints that fade over six seconds.

## Combined performance

- v1.0.10 — Keep the full winter scene and compare it with v1.0.0 at fixed quality. Preserve reflective highlights, readable knit and paving, and 33 peak draws. Check upfront scene allocation, the material table and portrait visibility.
- [x] The new tests detected an uncovered paving material, a ball overlapping Harry in the lineup and 34 orbit draws when footprints were active.
- [x] Check the unified particle batch, sampled grain and matte lighting on desktop and phone-size drawing buffers. Recheck browser recovery, movement and the live addresses before promoting.

QA caught a stale measurement snapshot after the seal update. Rebuilt the integrated trial with Filippe’s two tail tips and waddle. Blood check, 77 release tests, build, Node suite, Chrome recovery, keyboard, touch, both orientations and three preview links passed. The comparison now excludes the initial shadow bake from timing and draw counts. Three repeats kept 33 peak draws and improved median time at each size. Landscape p95 was 0.094 ms higher. See [the measurements](../docs/performance.md). Repeat with the final pines before deciding on a minor release.

- [x] Publish only the built game to the existing production project. The live alias reported 3efd919 and served all nine matching files. Jarvis confirmed the version post and all links.

## Staggered pines and frame submission

- [x] Record the new branch silhouettes and test the same scene with a single joint draw for all four characters. Compare pixels at identical ticks before accepting the optimization.
- [x] Skip GPU timer queries outside the benchmark. Check the full-quality scene, recovery, closeups, both touch layouts and paired performance.
- [x] Only promote the trial after the median and slower frame checks, live game and test links have been checked.

All 24 actor meshes and transforms are contiguous, with one rigid transform per joint. Keep the Blood ABI and the world instance path unchanged. Budget 10 normal draws when footprints are active. Roll back the renderer change if indexed transforms distort a pose or hurt performance.

- v1.0.11 — The new checks first detected 33 draws and one timing request during ordinary play. After batching, peak steady draws are 10 and ordinary play requests no timer. The staged scene uses 99,576 triangles. At 1280 × 720 with the same atlas the four turnaround images matched exactly. Motion differed by up to one channel level, also observed in an unchanged-renderer control. Chrome passed context restore, three greetings, orbit, keyboard and touch. Both emulated orientations held quality zero and recorded 240 callbacks in four seconds.

## Woodland cutouts

- v1.0.12 — Rounded snowy boughs with painted evergreen sprays. Checked all nine production files and tagged the independently built commit. The fragment program for every solid object now contains a pixel discard for the needle tips.
- [x] Keep cutouts on groups 1 and 4 only. Confirm the plaza tree uses the opaque swatch. Retain the same draw count, textures, shadow and antialiasing settings.
- [x] Compare the same build at all three buffer sizes and check for gaps and seams. Roll back the shader split if timing or image quality gets worse.

- v1.0.13 — The shader inspection detected pixel discard on all scenery draws. The mesh check found needles on the lower branch caps sampling transparent texels. Both now pass. The same two woodland groups use the cutout variant. The remaining geometry uses the opaque variant.

Three paired runs improved median draw time in each view size. Desktop p95 moved up by 0.094 ms. See [the measurements](../docs/performance.md). The integrated Chrome run passed keyboard and touch greetings for all three speakers, walking away, orbit and context recovery. Checked the lower boughs in the chat views. The desktop greeting looks small at 1440p. Check its size before promotion.

## Greeting size

- [x] Publish v1.0.13 at f8ee64d. Production served all nine matching files and Jarvis confirmed the test links.
- [x] Test the 1440p greeting and short-screen name placement. Both checks failed on the original fixed size and left-hand label.
- [x] v1.0.14 — Scale the desktop bubble and move the name between the speakers on short touchscreens. Chrome passed for all three speakers at 2560 × 1440, 320 × 568, 390 × 844 and 844 × 390. Both four-second phone samples recorded 235 callbacks at full quality. Preview links matched. Recheck production after deployment.

## Winter courtyard promotion

- [x] Production served the larger greetings from 600872a together with the slower plush approach at 139865b. All nine files and the root matched across production, localhost, Wi-Fi and Tailscale. Jarvis confirmed the test post.
- [x] The combined build passed Blood check, all 80 release tests, 30,000-tick parity and the Chrome interaction suite. Both phone orientations remained at full quality. Matched input checks found no repeatable increase in keyboard latency.
- [x] Promote the tested visuals to v1.1.0. Keep the same gameplay, rendering and pixel budgets. All 15 paired median timings improved. Record the small mixed p95 changes, the 600-frame pacing comparisons and desktop-only test scope in [performance evidence](../docs/performance.md).

Release checks include matching the deployed revision and assets, confirming preview URLs and announcing the controls. The desktop results cannot establish physical phone performance. Compare against v1.0.0 for the original and v1.0.14 for the last visual trial.

- [x] v1.1.0 at 4a1c1f1 reached production with all nine public files verified. Jarvis confirmed the release post. GPU-enabled Chrome opened and closed the greeting at six sizes on production and on Tailscale. See the [headless browser limitation](../docs/postmortem/2026-12-27-preview-webgl.md).
