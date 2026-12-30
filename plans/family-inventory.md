# Family inventory

Show the shared village bag from the menu or I for any leader. Keep the current save shape. Display each carried stack once, including single items, with spare cells that never impose a capacity. Use original artwork.

- [x] Trace the bag, cooking, harvest and solo and shared fishing paths.
- [x] Counts worker verifies collection and reload beyond 9,999 while retaining safe integer validation.
- [x] Grid worker verifies empty and mixed stacks, labels, quantities and controls.
- [x] Integrate separately from ongoing cottage edits. Run the suite and inspect desktop and narrow Chrome layouts.

Review for clipped digits, menu overflow, stale counts and lost rewards. No save migration. Older builds can truncate larger stacks on reload, so preserve large saves before rollback.

Both branches passed focused tests and the full suite on Blood 0.0.25. A Chrome test save showed 12,001 fish, six other stacks and eleven spare squares. The desktop Chrome screenshot and hit test confirmed the corrected label. The 320px grid fit without horizontal overflow. The combined library and inventory build passed pnpm test, multiplayer and all 16 adventure network tests.

## Release 2.8.0

- [x] Confirm v2.7.1 is the latest tag and Bloodstack proxies the Brightwick production site.
- [x] Update the guide, tab, release history and returning-player check. Verify the packaged game, inventory and suite before tagging main.

Push the tested commit and v2.8.0 together. Compare both public routes with the tag using `node scripts/verify-live.mjs v2.8.0` and open Inventory on Bloodstack. Keep the existing save format.

Blood 0.0.25 passed the full suite, multiplayer and inventory checks. The packaged Wasm fingerprint matched. Chrome at 390 × 844 showed a single update from 2.7.1 and opened the bag with 12,001 fish, one meal and 16 spare slots.
