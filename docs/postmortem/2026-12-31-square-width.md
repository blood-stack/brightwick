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

## Follow-up on Tend flowers

The screenshots isolate a second path with Low quality, 50% width and Square
off. The walking view looks correct. Tend flowers compresses the pots and
leaves the tap targets spread across the window. The first test covered
walking only. Lookup for "greenhouse tend flowers width pot offset" returned
unrelated notification and document sizing guidance. Reproduce the planting
view separately and compare each pot with its target in canvas coordinates.

### Greenhouse cause and resolution in 3.2.2

Opening Tend flowers replaces the walking camera. It measured the window
even when the canvas occupied half its width. The browser then squeezed
the scene into that canvas while the interactive layer stayed full width.
At 1280 × 720 and 50%, Chrome put the first rim at x=525 and its target
center near x=410. The new Node projection assertion and Chrome hit test
both failed before the fix.

The planting camera now uses the canvas dimensions and subtracts only the
area overlapped by the controls. The six targets share the canvas inset.
The seed tray stays available across the window. Narrow views fit all six
pots so each remains playable.

The same Chrome command passed all six centers at 40%, 50%, 75% and 100%
with Square on and off at 1280 × 720, 390 × 844 and 568 × 320. In a normal
Chrome session at Low, 50%, Square off and FPS on, planting and watering
also passed. Reopen the game and confirm 3.2.2 before retesting.
