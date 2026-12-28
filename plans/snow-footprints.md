# Snow footprints

Give each walker a fading trail on exposed snow. Walk away from the paved spawn, turn and reset to check it.

- [x] Inspect actor poses, ground heights and existing visual trials.
- [x] Test the browser runtime with the actual Wasm module before adding tracks.
- [x] Sample travel distance per actor and draw one bounded batch below the stone tops.
- [x] Run Node and Chrome checks and document the result.

Use the existing gait lengths, smaller steps for the two small companions and a six-second lifetime. No collision, save or Wasm changes. Reset clears trails and gallery poses must never draw a line back to the party. Preserve concurrent winter, asset and cottage edits in the checkout. Revert only the footprint commit to remove the effect.

## Checks and review

Run node tests/runtime.mjs and pnpm test. In Chrome walk south off the plaza, turn, stop, then press R. Expect alternating impressions fixed to snow, fading away without marking raised surfaces.

The new runtime test failed first with missing footprints, then the plaza check caught five marks in the stone gaps. Both exited 1 as expected. The final pnpm test exited 0 on the isolated build and the integrated checkout. Chrome compared identical frames with and without the trail at 1000 × 760. Darkened pixels measured 0 on the plaza, 189 after walking south, 2,072 after turning and 0 after reset. Both runs exited 0 with no WebGL errors.

Version 1.0.9 is a visual trial. The renderer adds one instanced draw for up to 120 visible or obscured prints, at most 240 triangles. Hardware frame pacing and physical phones remain unchecked. Keep the plaza mask in web/footprints.js aligned with brightwickcore/world.blood if the paving changes.
