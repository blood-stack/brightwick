# Winter emotes

Choose a gesture on a transparent six-button wheel. The current walker performs it in their existing outfit. Movement or another activity interrupts playback in the host.

- [x] Inspect the Wasm actor layout, wardrobe meshes and six joint pivots.
- [x] Specify selection, drag cancellation, isolated rigid transforms and repeated beats in tests/emotes.mjs.
- [x] Draw original pose icons and choreograph six silent gestures. Shorten raised paw arcs and keep the seal's rear flippers behind its belly.
- [x] Run node tests/emotes.mjs and pnpm test before delivery.

The host owns B, Escape, cancellation, focus restoration and integration checks in Chrome. Menu → Dance opens the same wheel. The module receives a fresh engine frame each tick. It has no saves or independent clock. The main risk is drift from Blood pivots after a mesh change. Check the live cast after such changes. Removing the host hooks and these files rolls back the feature.

## Verification

The initial test failed on the absent module. A second failing assertion measured a shuffle heel 8 mm below ground. The kicking foot now clears the floor as the toe swings forward. The tests warm the engine once because only its first frame contains every scenery instance.

The focused test passed for all six gestures, four walkers and three outfits. It samples actual sole or belly vertices against the ground, checks rigid joint matrices, untouched neighbors and simulation state, and checks the final transition and reduced motion. The full pnpm test suite passed. The host integration initially failed because the smile was absent. After wiring it, a stationary mouse changed the default on reopening. Intentional motion now highlights a choice. All four walkers completed the Chrome flow. It covered the five common viewport sizes, pointer drag, touch, digit and arrow selection, cancellation, returning to the same position, a reduced-motion wave and a switch back to the character wheel. Pose 7 faces forward during the dance. A three-quarter view keeps the shorter dancers visible beside the humans. The footprint and last patrol-step regression checks pass.

The six original SVG silhouettes and timed shoulder, hip, neck and foot movements reuse Brightwick meshes. No new textures, models, music or saved data. Select by tapping, dragging to a sector, pressing 1–6, or using arrows and Enter. Release in the center to abandon a drag.

## A friend waves back

- [x] Check that one nearby idle friend can reply outdoors without changing the player, other walkers or simulation. Cover walking, range, timing, reduced motion and rooms.
- [x] Reuse the original raised-paw pose for a short reply. End before the initial plush walkers depart. Recheck the focused modules and full suite.

Call respond(frame,index,elapsedMs,reducedMotion) after dance on every fresh frame. The nearest still friend within 2.7 metres answers from 450 to 1450 ms. Motion ends the reply without handing it to another friend. Tests failed first on the missing module. Both emote test files and pnpm test passed, including a real 120-tick courtyard sequence and a zero-swing stride.

## Dance until another action

- [x] Test long playback, repeat boundaries, steady framing, a held reduced-motion pose and a single friend reply.
- [x] Use elapsed time for the entrance only. Repeat the four-beat choreography and keep the camera fixed until the host interrupts.

The previous timer failed the 1,000-cycle check. Both emote suites and pnpm test passed after removing the timeout and camera pullback. Camera matrices match across 3199, 3200 and 3201 ms and one hour. Keep total elapsed time for the host and friend. Only dance phase wraps. The camera API comes from preview/village, which also supplies plush camera yaw in scene.js.


The integrated Chrome test reproduced the timer returning -1 after four beats. With the timer removed, the dancer stays centered after repeating. Opening the menu keeps playback running so Photo can freeze the current gesture. The same attempt can be interrupted with a tap on the scene, by walking, by pressing Escape or by choosing another activity. Reduced motion holds one pose. The host hides the quest while dancing. No progress is saved or consumed.

## A longer dance floor set

- [x] Check four distinct phrases per routine, seam continuity, ground contact across all looks, fixed camera and the held pose.
- [x] Choreograph original twelve-beat loops. Timing references inform length only. Retain the existing meshes, icons and silent performance.

The first duration assertion failed on the old four-beat routines. The twelve-beat versions pass across four walkers and three looks. Each test samples 97 positions across a cycle plus four extra timestamps. Compare poses 431 ms into each quarter, then check adjacent frames at the wrap. Camera framing, the held greeting and the one-time reply stay independent of phase.

Shuffle ends on a high kick, Spin reverses after a freeze, Snow hop doubles its skips before a rocket jump, Bounce mixes flapping and waddling, Star points both ways and Wave answers with the opposite hand. Durations range from 8.64 to 11.52 seconds.

### Preview the actual dance

- [x] Start each preview at a distinct gesture. Hover, hold and drag or use the arrows without committing. Hold a still pose for reduced motion.
- [x] Reframe the human dancers to clear the tree star. Check an actual 96-pose contact sheet. Hide prompts and nearby actions, leaving the menu and touch stick available.
- [x] Verify one full Snow hop cycle on phones and over two on desktop. Open Photo during playback and interrupt through Escape, movement or switching.

The wheel initially showed a static walker. The six-preview test and a Chrome assertion for unwanted buttons both failed before the changes. All four characters and twelve fitted looks passed the joint checks. Chrome passed five viewport sizes and a separate reduced-motion check. The [timing reference](https://radarnite.com/sync/smooth-moves) informed the range of lengths. All steps, silhouettes and movement curves are original.
