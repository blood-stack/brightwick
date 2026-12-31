# Preserve scene proportions across View width and Square

- [x] Trace graphics settings through main.js and village layout.
- [x] Reproduce unequal projection scale with a landscape window and square canvas.
- [x] Match the lens to the canvas while keeping the full-window crop scale.
- [x] Check saved settings, portrait, rooms and outdoor views and run pnpm test.

Keep existing controls, saves and unrelated untracked assets intact. Check dock
scaling and roll back the web changes together if camera framing regresses.

Review confirmed the changelog promises whole-room fit in Square. Retain
that behavior and correct only the distortion. Chrome measured an axis
ratio of 0.5625 before the change and equal scales within 0.01 afterward.
Use the Chrome check in the [incident](../docs/postmortem/2026-12-31-square-width.md).
The full suite and Vercel preparation dry run passed. Ship as v3.2.1 and
compare both hosts with the tag using `node scripts/verify-live.mjs v3.2.1`.

## Follow-up for the planting camera

- [x] Reproduce the screenshot in Tend flowers at Low, 50% and Square off.
- [x] Frame all six pots inside the canvas and align the interactive shelf.
- [x] Verify all six hits after width and Square changes and rerun the suite.

Keep the seed tray on the full window. Reserve only space where controls
overlap the centered canvas. Check portrait and compact landscape too.

The original test missed the separate planting camera. The focused Node
test failed on aspect and Chrome missed the first pot by 115 CSS pixels.
All 144 greenhouse center checks passed after the fix. Normal Low at 50%
also planted and watered. Verify v3.2.2 against both hosts after release.
