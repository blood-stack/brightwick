# Star Lake canoe and lights

- [x] Preserve family poses, paddle timing, unrelated effects and existing scenery.
- [x] Reproduce shared slosh and clumped bulbs. Check separate bulb spacing and canoe-only water sounds.
- [x] Run focused checks, suite and scene review.

Watch for end-on overlap and repeated audio. Roll back by reverting this change.

The old build failed the sound sequence, clip count and bulb drop checks. The rebuilt bank preserved every old sample. The full suite, multiplayer, release input verification and node scripts/check-canoe.mjs passed. Blood Browser showed eight separate bulbs. Chrome verified seated poses and Web Audio playback and mute. Compare the deployed Wasm, canoe module, effects index and WAV to this commit after push.
