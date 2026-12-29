# Cottage wayfinding

Sculpted flowers, a lidded pot and spools identify the greenhouse, kitchen and tailor from the plaza and side paths. Keep doorways, collision, smoke and draw groups fixed. Revert the cottage change if silhouettes overlap or scene budgets fail.

- [x] Compare [Quaternius Medieval Village MegaKit](https://quaternius.com/packs/medievalvillagemegakit.html) and [Poly Haven Wooden Planks](https://polyhaven.com/a/wooden_planks), both CC0. Modular walls need conversion and weathered grain would compete with the snow. Use existing native primitives and palette instead.
- [x] Check entrance height, side depth and scene budget before and after.
- [x] Review the rendered cottages and verify release tests and web packaging.

Build note. The default compiler requested 0.0.26 math dependencies. Keep the lockfile and select the pinned 0.0.25 binary.

The initial roof-depth test failed on the baseline. Chrome at 1160 × 720 cropped the ridges from the starting view. Move the cues to the front and both sides at window height and repeat RED.

The revised landmark test failed at the missing three-way coverage assertion (127 of 128 passed, exit 1). Blood 0.0.25 check, all 128 release tests, Wasm refresh, pnpm test and Vercel dry run passed with exit 0. Wider snow drifts and removal of hidden window parts cut the starting scene from 96,508 to 96,268 triangles across 32 groups. Awards and outfits reached 98,628 of 99,796. Foreground occlusion and room transitions passed.

Chrome showed the round doors were hard to distinguish before. The first spool sat behind the awning, so lower it and mount the side reliefs on timber. The final front view showed all three motifs and the orbit exposed the side pot and spool. Both side placements are covered by geometry assertions. No player study or physical phone check.

Review estimate in order of enjoyment, visuals, clarity, responsiveness and integration was 7/8/6/9/10 before and 8/9/9/9/10 after. Keep the lower ornaments. The game loop and controls stay the same.

The integrated merge retains the four-stone lanes and the newer plaza. Rebuilt both deployment files with the full village and pinned compiler. The 138 native tests and the Node suite passed. Cost was 92,756 triangles at spawn and 95,212 with all awards, winter outfits and paths. Chrome checks use actual movement to visit each door, enter and leave, then verify the prompt is correct for re-entry.
