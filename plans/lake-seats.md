# Star Lake seating and footsteps

- [x] Reproduce the different step sound and compare all four seated poses to the seat surface.
- [x] Match neighbourhood footsteps across areas. Preserve canoe splashes and other actions.
- [x] Correct contact without changing other benches. Check the lake, full suite and release inputs.

Keep 3.15 save data intact. Revert the scoped change if other rooms regress.

The audio test captured gravel and the geometry test found penetration before the fix. Both passed afterward, as did pnpm test, the canoe check and the Vercel dry run. Chrome showed all four sitting on the wood. PC, Wi-Fi and tailnet each served 3.15.1. Verify both production routes against v3.15.1 after push.

## 3.16.0 release

- [x] Keep the published 3.15.1 tag. Both production routes matched its 142 files.
- [x] Update the title, notes, README and changelog. The version check changed from 3.15.1 to 3.16.0. Release notes and Wasm checks passed. All three preview links served 3.16.0.
- [x] The full suite and lake checks passed before tagging. Verify both public routes against v3.16.0 and retain 3.15.1 for rollback.
