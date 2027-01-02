# Brightwick 4.3.0

Publish Whisper My Name in the living room. Room 11 is the existing OVO room and already has the living room search alias. Keep the same IDs, song, choreography, save format and previous releases. Keep loose source files out of the release.

- [x] Verify main at 969b976, free tag v4.3.0 and both prior Blink audits.
- [x] Check the name at the door, in Teleport, on the card and in the release note. Keep the old name searchable.
- [x] Capture the actual family dance, run game and audio checks and verify Chrome playback.
- [ ] Publish main and its tag. Verify both public hosts, back up the shared save before switching builds, and announce the release.

Revert the service directory override to return to 4.2 if needed. Preserve published tags and use a follow-up patch for corrections.

## Checks before publishing

The old door label and card title failed the new checks. Both names now lead to room 11, displayed as Living room. The 1280 × 640 Chrome capture is 841,884 bytes. The small preview shows all four dancers and the OVO fireplace. Blood Browser lacked AudioContext, so Chrome checked the 390 × 844 room selection, music, family toggle and Escape. One 205.161-second track kept playing.

Blood check and all 169 release tests passed. The pnpm build, web suite, audio checks and Vercel build verification passed. Seven files matched the local build on PC, Wi-Fi and Tailscale. Check the published tag with node scripts/verify-live.mjs v4.3.0 before announcing.
