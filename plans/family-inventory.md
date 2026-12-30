# Family inventory

Show the shared village bag from the menu or I for any leader. Keep the current save shape. Display each carried stack once, including single items, with spare cells that never impose a capacity. Use original artwork.

- [x] Trace the bag, cooking, harvest and solo and shared fishing paths.
- [x] Counts worker verifies collection and reload beyond 9,999 while retaining safe integer validation.
- [x] Grid worker verifies empty and mixed stacks, labels, quantities and controls.
- [x] Integrate separately from ongoing cottage edits. Run the suite and inspect desktop and narrow Chrome layouts.

Review for clipped digits, menu overflow, stale counts and lost rewards. No save migration. Older builds can truncate larger stacks on reload, so preserve large saves before rollback.

Both branches passed focused tests and the full suite on Blood 0.0.25. A Chrome test save showed 12,001 fish, six other stacks and eleven spare squares. The desktop Chrome screenshot and hit test confirmed the corrected label. The 320px grid fit without horizontal overflow. The combined library and inventory build passed pnpm test, multiplayer and all 16 adventure network tests.
