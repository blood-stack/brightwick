# Mining and footsteps

- [x] Reproduce snow on rock, the blunt tool and missing water source.
- [x] Match footsteps to the main surface of each room. Keep snow on snowy maps, including Star Lake. Give all four leaders a pointed pick and a water bucket. Use an original strike.
- [x] Check sound routing, phone framing, all leaders, the suite and release inputs.

Keep saves and multiplayer rules intact. Check that the extra mesh does not shift obstacle selection. Revert the scoped commit to roll back.

The old build failed the greenhouse and pick tip assertions. The new build passed the audio, mining, visibility, multiplayer, full suite and Vercel input checks. Chrome showed the complete crew and both props at the copper seam. Blood Browser left part of the scene blank. The fix keeps version 3.17.0. Verify the deployed files after push.
