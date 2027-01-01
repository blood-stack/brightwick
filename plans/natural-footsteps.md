# Natural footsteps and quieter actions

Keep the original gentle score. Replace the repeated outdoor tap with recorded snow and sand and slow rapid footsteps. Keep all four leaders and save data intact.

- [x] Inspect movement, sound sources and licenses. Preserve untracked art and attachments. Use the public domain field recordings identified in the upstream credits. Leave every song untouched.
- [x] Reproduce repeated snow, fast playback and wrong beach surface with node tests/audio.mjs.
- [x] Rebuild only the bank, change movement and transition cues and check gameplay.
- [x] Run the full suite and check the served bank and audio module.

Watch for stacked steps, late steps after stopping and wrong deck sounds. Revert the scoped commit to restore the previous mix.

## Evidence

The asset count check failed with 29 instead of 36 before the bank rebuild. The effects function built against Blood Sound bd2e177. Each field recording matched its hash and measured 0.072 RMS. node tests/audio.mjs, node tests/multiplayer.mjs and pnpm test exited 0. Muted Chrome verified five separate snow starts and all room transitions. Blood Browser lacks AudioContext. Subjective listening remains open. Check live bytes after pushing fix(audio): vary snow crunches and soften action cues.
