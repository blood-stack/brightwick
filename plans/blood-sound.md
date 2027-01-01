# Brightwick music and effects

Give every playable room an original loop, and make actions audible for whoever leads. Render offline with Blood Sound and load only the current music plus a shared effects bank.

## Scope and decisions

- Room IDs 0–17 follow web/village.js. Keep audio local to the listener, outside the village save, network protocol and Wasm. Any of Kevin, Helen, Harry Pawter or Filippe can lead.
- Use the existing Settings panel, start on interaction, suspend when hidden and allow independent mute. Music changes with room or dancing. Sound must never block a game action.
- Use Blood Sound bd2e177 with Blood 0.0.29 separately from the game's 0.0.26. Commit the small web renders and reproducible source. No version bump or changes to game mechanics.
- Initial tracked state clean on main. Preserve all existing untracked attachments and art, including assets/idea.ogg.

## Work and evidence

- [x] Check room routing, interactions, browser settings and toolchain compatibility. Verified compiler archive SHA-256 and Blood Sound catalog.
- [x] node tests/audio.mjs exited 1 with ERR_MODULE_NOT_FOUND for web/audio.js before implementation.
- [x] With Blood 0.0.29 on PATH, python3 scripts/render-audio.py exited 0 from a fresh pinned clone. The 19 decoded MP3s total 897.451 s, measure −23.61 to −22.44 LUFS and peak at or below −3.31 dBTP. All passed seam and click checks. The 29-effect WAV is 18.24 s including padding.
- [x] Wired source starts, walking distance and activity events. The local host initially returned 404 for the effect index. node tests/multiplayer.mjs now verifies all three file types. That check, node tests/audio.mjs, pnpm test and node scripts/prepare.mjs --vercel exited 0. Repeated integration checks after the independent bath work landed on main.
- [x] Updated README and docs/smoke-tests.md. In muted Chrome at 390 × 650, observed no audio before input, snow footsteps, 18 room loops and dance returning to the village. Reset view and reloaded with Music 0 and Effects 65. No music started and no page errors fired. The mixer test verified suspend and resume. Blood Browser lacked AudioContext. The test harness supplied the last three travel options. No subjective listening or physical phone check.
- [x] Checked the game, Wasm, mixer, effect bank and outdoor music on the PC, Wi-Fi and Tailscale preview addresses. All served matching bytes.
- [x] Reviewed the scoped change for feat(audio): score Brightwick rooms and family activities with Blood Sound. Confirmed Vercel tracks main. Verify the resolved commit and production media after push in the delivery report.

## Risks and review

Avoid cues on every frame, blocked autoplay, late loads replacing newer tracks, and a cache of decoded full songs. Check nested hosting and quiet fallback on fetch failure. Revert the scoped commit to remove the audio layer. The score has no save migration.
