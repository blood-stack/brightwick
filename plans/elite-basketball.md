# Harry and Filippe’s basketball

Keep the red swoosh and ELITE upright on a black ball during shots and returns. Preserve the throw paths, watering flowers and unrelated estate work.

- [x] Reproduce the missing artwork in the daytime game test.
- [x] Align the visible hemisphere to the orthographic camera and cache its print separately from camp textures.
- [x] Check both shooters, rebounds and camera turns. Chrome showed the original silhouette was angular. The rounded version kept the print visible in both views.
- [x] Run the release suite with Blood v0.0.25. All checks passed.

The print gets small at wide zoom. Review by turning the camera during play. Reverting this change restores the original shared prop without changing saves.

## 3.0.1 release

- [x] Confirm 3.0.0 was published first. Both production routes matched all 99 files at 0405177. That tag includes the basketball.
- [x] Add a Pass back tip, update the version and preserve Wisteria House and earlier entries. No gameplay or save changes.
- [x] Check the new badge and reload in Chrome at 390 × 780. The full web suite, four version checks and Vercel fingerprint passed with the pinned toolchain.

After pushing, verify both production routes against v3.0.1 with scripts/verify-live.mjs. The previous deployment remains the rollback target.
