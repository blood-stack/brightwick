# Village trinkets

Build eight paintable outdoor details with local +Z facing the player. Placement, menus, interactions and preview belong to the integrated village change.

- [x] Check available assets. [Kenney Holiday Kit](https://kenney.nl/assets/holiday-kit) offers CC0 winter trees and holiday scenery. The theme fits. Original Blood primitives reuse existing paint, wood and glowing glass materials without imports and allow a strict triangle budget.
- [x] Test ground contact, paint, footprint, seat height and cost before adding models.
- [x] Build models and run Blood checks.

Risk is repeated scenery cost. Limit each mesh to 240 triangles. Keep every footprint within 1 m except the planter and sleigh, which may span 1.45 m. Remove the models and their placements together for rollback.

## Evidence and review

The release test first refused the missing trinket function. Blood v0.0.25 then passed blood check and all 131 release tests. A temporary assertion verified triangle counts in ID order of 184, 216, 240, 240, 180, 224, 240 and 228. The permanent test allows geometry refinements within budget. The integrated preview still needs a camera turn to check clipping, paint and the mushroom seat.

| ID | Detail | Local interaction point (x, y, z) in metres |
|---|---|---|
| 0 | Lantern glass | 0, 1.32, 0 |
| 1 | Parcel bow | -0.24, 0.68, -0.09 |
| 2 | Centre bloom | 0, 0.77, 0.08 |
| 3 | Mushroom seat | 0, 0.65, 0 |
| 4 | Letter seal | 0, 1.26, 0.42 |
| 5 | Bird | 0.1, 1.24, 0.3 |
| 6 | Sleigh seat | 0, 0.4, 0 |
| 7 | Fir topper | 0, 1.68, 0 |

## Outdoor interactions

- [x] Exercise all four turns, reused meshes, stationary reduced-motion poses and expiry. The Node test first failed to import the missing module and passed after implementation.
- [x] Reuse the existing stars, watering tools, flower basket, fish, mushroom and gifts. No new assets. Each performance runs for 2.5 seconds except the mushroom companions, which stay until the player stands.

The host passes a stable model function, draws the seated player and stops playback on movement. During integration check that each action starts on tap or F and extra models disappear on leaving.

Chrome exercised all eight interactions on desktop, portrait and landscape including small screens. The toadstool keeps its rider visible. Rotating the close-up relative to the walker leaves the lantern, mailbox and their effects clear. Playback returns to the selected piece for editing. The real walking position survives the seated pose.
