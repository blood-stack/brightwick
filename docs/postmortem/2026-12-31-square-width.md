# Square compresses the room

Changing Graphics → View width or selecting Square squeezes the scene. The previous
crop change explicitly preserved a separate Square lens. Chrome reproduced it on the current
build in a fresh session.

Lookup for "Brightwick crop width square" found local-browser-stale-module-graph-after-deploy
(verified workaround). That incident calls for a fresh client, but its report also
records unresolved saved Square distortion. No stored crop width repair matched.

## Cause and repair

At 1280 × 720 in the hall, Square gave Chrome a 720 × 720 canvas. Room layout
overrode its projection with the window aspect. Horizontal scale measured
77.12 against 137.10 vertically, compressing the family to 56.25% of its
correct width. Portrait windows reversed the distortion. A canvas size test
alone could pass in both cases.

Room layout now applies only the dock adjustment to the projection and fit
values from the graphics controls. Rectangular views retain full-window fit
as the sides crop away. Square fits the room to its own aspect. No save
migration or change to the zoom controls is needed.

## Verification

With Chrome and playwright-core available, run
`node scripts/view-width-chrome.cjs http://127.0.0.1:3002` against the preview.
The test failed on the original hall view and passed after the change at
40%, 50%, 75% and 100% with Square on and off in the hall and yard at
1280 × 720 and 390 × 844. It checks axis scales after layout. A fresh non-benchmark
session also restored a saved 50% Square to 640 × 640. The full
`pnpm test` suite passed. Reopen an older tab and check for version 3.2.1.
