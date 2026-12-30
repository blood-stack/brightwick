# Glass house and family library

Integrate the supplied Blood and JavaScript prototypes into the middle house.
Keep its entrance, side signs, collision bounds, other activities and save format.

- [x] Test the rug prompt, four cameras, staged cast and return to decorated play.
- [x] Use room 2 variant 3 for a temporary reading scene. Reuse ensemble mode
  and render glass after the cast. Keep snow outdoors and support reduced motion.
- [x] Verify the pinned Blood build, village regressions, Chrome controls and
  release artifact. Check publishing and preview availability.

## Decisions

The star rug sits on the reserved central aisle. Any leader can start reading.
The scene uses local camera controls without adding a save field, multiplayer
event or progression reward. The renderer shares the roofless shadow map across
views. The shorter village chimney has its own smoke height.

## Verification

The initial village test found no action at the center of the rug. The daylight
test caught the old chimney height. Both passed after integration. Blood 0.0.25
passed the core and native checks and all 158 release tests. The full pnpm
suite passed, including 56 village routes and a furnished return for each leader.

Run the library check in the README and follow the [manual check](../docs/smoke-tests.md).
Chrome passed on desktop, portrait and landscape, including reduced motion at
320 × 568 and 568 × 320. The Snow view shows four characters through the glass.
The release dry run verified the deploy files. The PC, Wi-Fi and Tailscale
probes matched the local build. Physical phones remain untested.

## Delivery

Milestone `feat: add the glass house and family library`. Publish on main,
check the matching Vercel deployment and share the verified play links.
Revert the change with its matching deploy files to restore the prior house.
