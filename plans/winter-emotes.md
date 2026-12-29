# Winter emotes

Choose a gesture on a transparent six-button wheel. The current walker performs it in their existing outfit. Movement or another activity interrupts playback in the host.

- [x] Inspect the Wasm actor layout, wardrobe meshes and six joint pivots.
- [x] Specify selection, drag cancellation, isolated rigid transforms and return to rest in tests/emotes.mjs.
- [x] Draw original pose icons and choreograph six silent gestures. Shorten raised paw arcs and keep the seal's rear flippers behind its belly.
- [x] Run node tests/emotes.mjs and pnpm test before delivery.

The host owns B, Escape, cancellation, focus restoration and integration checks in Chrome. The module receives a fresh engine frame each tick. It has no saves or independent clock. The main risk is drift from Blood pivots after a mesh change. Check the live cast after such changes. Removing the host hooks and these files rolls back the feature.

## Verification

The initial test failed on the absent module. A second failing assertion measured a shuffle heel 8 mm below ground. The kicking foot now clears the floor as the toe swings forward. The tests warm the engine once because only its first frame contains every scenery instance.

The focused test passed for all six gestures, four walkers and three outfits. It samples actual sole or belly vertices against the ground, checks rigid joint matrices, untouched neighbors and simulation state, and checks the final transition and reduced motion. The full pnpm test suite passed. Browser control, layout and deployment checks remain with the host integration.

The six original SVG silhouettes and timed shoulder, hip, neck and foot movements reuse Brightwick meshes. No new textures, models, music or saved data. Select by tapping, dragging to a sector, pressing 1–6, or using arrows and Enter. Release in the center to abandon a drag.

## A friend waves back

- [x] Check that one nearby idle friend can reply outdoors without changing the player, other walkers or simulation. Cover walking, range, timing, reduced motion and rooms.
- [x] Reuse the original raised-paw pose for a short reply. End before the initial plush walkers depart. Recheck the focused modules and full suite.

Call respond(frame,index,elapsedMs,reducedMotion) after dance on every fresh frame. The nearest still friend within 2.7 metres answers from 450 to 1450 ms. Motion ends the reply without handing it to another friend. Tests failed first on the missing module. Both emote test files and pnpm test passed, including a real 120-tick courtyard sequence and a zero-swing stride.

## Dance until another action

- [x] Test long playback, repeat boundaries, steady framing, a held reduced-motion pose and a single friend reply.
- [x] Use elapsed time for the entrance only. Repeat the four-beat choreography and keep the camera fixed until the host interrupts.

The previous timer failed the 1,000-cycle check. Both emote suites and pnpm test passed after removing the timeout and camera pullback. Camera matrices match across 3199, 3200 and 3201 ms and one hour. Keep total elapsed time for the host and friend. Only dance phase wraps. The camera API comes from preview/village, which also supplies plush camera yaw in scene.js.
