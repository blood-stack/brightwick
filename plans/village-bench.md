# Sitting in the village

Pose any walker on the snow-covered bench for a quiet pause with a friend. The host chooses the seats and handles movement, camera and controls.

- [x] Check the slats, snow cap and dressed joint geometry in Blood.
- [x] Exercise each walker and all three outfits against real Wasm frames.
- [x] Pose only the selected six matrices, with a still option.
- [x] Verify contact, animation, isolation and rollback on a fresh frame.

The legs have one joint each. Stretch boots out over the edge, keep the seal's flippers behind it and check coat hems against the slats. Roll back by removing the host calls, module and test.

## Checks

The initial test failed with the missing module. The first pose left the bear's boots over the slats. Moving its hips forward cleared the edge. The longer dress needs 0.78 m hip height to clear the wood at the bottom of a breath.

Both node tests/bench.mjs and node tests/emotes.mjs passed. A separate 45-frame sweep per outfit and walker passed the contact checks. A temporary projection of actual Wasm triangles showed the still poses in all twelve combinations. The seat test bounds contact between the wood and snow cap, allowing some compression of snow. Check the finished camera and companion spacing in the host.

The integrated host now moves both shadows with the seats and restores the original walking spot. Its fixed camera keeps the wood solid. A three-quarter preview uncovered a foreground fir on the companion side, now excluded by projections on both seats. Tap the named friend to cycle through the other three or take a picture.
