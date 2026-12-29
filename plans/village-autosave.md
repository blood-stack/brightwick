# Local saves and a deliberate restart

Keep this village in the browser on the current address. Save progress as it happens and return to a safe walking position on the next visit. Keep movement reset, camera reset and the permanent restart separate.

- [x] Test a fresh save, migration, stale tabs, blocked storage, future data and a failed restart. The previous village must survive a blocked write. Keep graphics preferences and other browser data.
- [x] Store the real walker position during travel and when stopping, departing or hiding the page. Leave photos, temporary outfits, staged scenes and unfinished cooking or fishing rounds out of the checkpoint. Restore a valid pose using the native collision checks after rebuilding the room. Fall back to a safe entry when blocked.
- [x] Show local save status in Settings. Make Start over open a separate confirmation with the large red Cancel action focused. Cancel, Escape and tapping outside return to the current village. Confirming starts fresh on this address only. Never erase another tab’s newer progress.
- [x] Try the full flow in Chrome using a disposable profile. Check pointer and keyboard cancellation, normal resume, confirmed restart, a blocked write and the smallest landscape. Run state tests, native tests, the full Node suite and deployment verification.

The coordinator owns the browser save, settings, input and ABI changes. The checkpoint worker owns the collision-aware resume function and its native tests. The story worker’s independent state can use the same storage module. Keep the old save version. Reverting this build leaves ordinary progress readable and ignores the extra location. A deliberate restart cannot be undone.

## Review

First failures covered the missing saved spot, missing Wasm resume call, absent restart dialog, overwriting a future layout and failure to alert the older tab. After integration, all 130 native tests and the full Node suite passed. The four walkers resumed across the three rooms. Five Chrome layouts passed walking and reload, four cancellation paths, a rejected write, confirmed restart, retained Medium graphics and a delayed pagehide from an older tab. The smallest two viewports were 320 × 568 and 568 × 320. Direct gestures and reset remained green on desktop, portrait and landscape. The legacy desktop run reported 596 orbit callbacks over ten seconds and p99 of 16.8 ms. Phone tests use Chrome emulation on the desktop GPU.

A later save wins over this tab’s old snapshot. This protects delayed writes. It does not synchronize live play between two open windows.
