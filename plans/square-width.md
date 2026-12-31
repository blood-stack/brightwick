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
