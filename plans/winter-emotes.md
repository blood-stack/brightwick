# Winter emotes

Choose a gesture on a transparent six-button wheel. The current walker performs it in their existing outfit. Movement or another activity interrupts playback in the host.

- [x] Inspect the Wasm actor layout, wardrobe meshes and six joint pivots.
- [x] Specify selection, drag cancellation, isolated rigid transforms and return to rest in tests/emotes.mjs.
- [x] Draw original pose icons and choreograph six silent gestures. Shorten raised paw arcs and keep the seal's rear flippers behind its belly.
- [x] Run node tests/emotes.mjs and pnpm test before delivery.

The host owns B, Escape, cancellation, focus restoration and integration checks in Chrome. The smile beside the stars opens the same wheel. The module receives a fresh engine frame each tick. It has no saves or independent clock. The main risk is drift from Blood pivots after a mesh change. Check the live cast after such changes. Removing the host hooks and these files rolls back the feature.

## Verification

The initial test failed on the absent module. A second failing assertion measured a shuffle heel 8 mm below ground. The kicking foot now clears the floor as the toe swings forward. The tests warm the engine once because only its first frame contains every scenery instance.

The focused test passed for all six gestures, four walkers and three outfits. It samples actual sole or belly vertices against the ground, checks rigid joint matrices, untouched neighbors and simulation state, and checks the final transition and reduced motion. The full pnpm test suite passed. The host integration initially failed because the smile was absent. After wiring it, a stationary mouse changed the default on reopening. Intentional motion now highlights a choice. All four walkers completed the Chrome flow. It covered the five common viewport sizes, pointer drag, touch, digit and arrow selection, cancellation, returning to the same position, a reduced-motion wave and a switch back to the character wheel. Pose 7 faces forward during the dance. A three-quarter view keeps the shorter dancers visible beside the humans. The footprint and last patrol-step regression checks pass.

The six original SVG silhouettes and timed shoulder, hip, neck and foot movements reuse Brightwick meshes. No new textures, models, music or saved data. Select by tapping, dragging to a sector, pressing 1–6, or using arrows and Enter. Release in the center to abandon a drag.
