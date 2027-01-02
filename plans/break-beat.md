# Break rhythm

Give all four leaders a slower Break loop with original blood-sound percussion. The reference recording is unavailable. Use 124 BPM as an estimate, putting the balance on beat offset 34 and returning to standing after 48 beats.

- [x] Protect the concurrent release edits and loose assets. Leave other dances alone.
- [x] Check timing and delayed decoding in tests/emotes.mjs and tests/audio.mjs before changing the mixer and poses.
- [x] Render the loop and verify audio, family spacing and reduced motion.

Keep the simulation clock when sound is unavailable. Check B then 7 for two rounds and walk away. Revert this feature together to restore the old timing and score.

## Drawing room update

- [x] First pose tests failed at 20 seconds and audio lacked break.mp3. After retiming, both dance tests passed. Blood Sound 0fd04b8 rendered an original bass and percussion MIDI. Trimmed to 1,114,839 stereo frames at 48 kHz. Audio test passed.
- [x] Keep the loop rolling throughout room 11. Start Break at its current phase. Frame OVO behind the soloist or family on each dance start and support joining mid-loop without changing saved positions.

## Verification and review

The room test initially rejected indoor grouping. The mixer initially returned no time on entry. Both passed after implementing the room clock and staging. Each dancer needs a separate indoor shadow. A regression assertion caught the original shadow at x = -3 and now checks every slot.

The npm suite and tests/audio.mjs passed. Blood Browser lacked AudioContext. Google Chrome loaded one 23.2258125 s source on room entry and kept it through B then 7, two loops, both family toggle states and Escape. Audio review checked 20 tracks at 44.1 and 48 kHz. The PC, Wi-Fi and tailnet endpoints served matching audio. Verify the Vercel files against the committed build after push.
