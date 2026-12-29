# Village quest suggestions

Suggest a short next action from the current save. Route walkers to the door outside and to a usable spot inside. The host owns pointers and controls.

- [x] Inspect the star book, pantry, pots, room collision and entrances.
- [x] Prove the missing export with a fresh save and progression tests.
- [x] Derive suggestions without saving, unlocking or changing inventory.
- [x] Walk to the targets in the deployed Wasm and run the existing suite.

The house aisle and stove approach must remain clear even with furniture. Permanent stars survive edits. Suggestions may run out when all goals are met. Removing the host import rolls back this feature without a migration.

The initial test failed on the missing module. A full room also exposed a blocked placement prompt. The guide now asks the player to make space first. Running `node tests/quests.mjs` verified save purity, progression, short prompts and 13 walkable targets using the deployed Wasm. The existing `npm test` suite passed on Blood 0.0.25. The host coordinator verifies the integrated UI and deployment.

## Player guidance

- [x] Try a suggestion with N or the compass. During the two-and-a-half second tour, › switches suggestions. Walking, tapping again or Escape returns control immediately. Reduced motion skips the pan.
- [x] Check the projected bearing, real 3D marker, useful arrival tip, room change, first plant and reload in desktop, portrait, landscape and both compact layouts.
- [x] Confirmed the tip lasts through continued movement. Only one exit remains at the door. The small menu keeps its touch targets in view at 568 × 320.

The [CC0 Carve arrow](https://www.getcarve.app/assets/effects-waypoint) costs 308 triangles. The [CC0 Quaternius sign](https://poly.pizza/m/dwmvPHHCdq) is a ground post. The existing 32-triangle paper star ties the cue to the rewards on the tree. It only draws during active guidance.

The first browser check found no suggestion. The model test rejected guide 0 before the ABI extension. Additional fixtures cover the correct bank for each species, reusing an existing vase and a sorted turnip recipe. The host tests passed on all five layouts. The standalone audit walked to the far bank via the clear path south of the pond.

After reset, the first camera sample now centers the player. Fresh runs with Helen on desktop, Harry in reduced motion at 320 × 568 and Filippe in landscape all passed the same arrival, skip, crop and restore checks as Kevin.
