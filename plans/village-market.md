# The free winter market

Finish the festival and trinket branches. The free stall sits southwest of the plaza at (-10,12) with the same catalog in the walking menu. Keep one named object at a time, use its real material and rotate it in the scene. Give every placement a nearby interaction. Preserve keyboard, touch, camera, reduced motion, desk and pocket screens, the planted paths and the main walking lanes.

- [x] Test the stall, entrances, all meshes, object budget, shadow and collision. Retain 160 paths and 24 decorations. Keep separate fade ranges and walk through the openings.
- [x] Test old paths, future fields and menu access. Shift only paths under the stall. Use layout 4 so old readers leave the new placements alone.
- [x] Try each of the 13 decorations, repaint, move, remove and undo. Check sitting and interacting after turning and after reload.
- [x] Run full costs, visual checks, build and release verification. Keep the previous executable tag for rollback and leave layout 4 saves untouched if rolling back.

Risks include covering a doorway, seating someone inside an armrest, and losing the player behind scenery. Protect the busy central lanes. Validate saved layouts, use the existing fading pass and check the real walker poses.

## Integrated review

Blood 0.0.25 passed 142 release tests. WebAssembly rendered 98,388 triangles with all 21 stars, the costliest outfits, 24 arches and 160 tiles on the stress route. Layout tests preserved all displaced tiles, including extra metadata. The shop map now renders all 48 fence sections. Browser tests exercised all 13 interactions in five viewport sizes, including the swing photo and edit path. The stall was also reached on foot. A camera regression checks subject separation from eight approach angles. Preserve the v1.9.3 tag for rollback. Complete hosted verification at the release gate.
