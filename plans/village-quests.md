# Village quest suggestions

Suggest a short next action from the current save. Route walkers to the door outside and to a usable spot inside. The host owns pointers and controls.

- [x] Inspect the star book, pantry, pots, room collision and entrances.
- [x] Prove the missing export with a fresh save and progression tests.
- [x] Derive suggestions without saving, unlocking or changing inventory.
- [x] Walk to the targets in the deployed Wasm and run the existing suite.

The house aisle and stove approach must remain clear even with furniture. Permanent stars survive edits. Suggestions may run out when all goals are met. Removing the host import rolls back this feature without a migration.

The initial test failed on the missing module. A full room also exposed a blocked placement prompt. The guide now asks the player to make space first. Running `node tests/quests.mjs` verified save purity, progression, short prompts and 13 walkable targets using the deployed Wasm. The existing `npm test` suite passed on Blood 0.0.25. The host coordinator verifies the integrated UI and deployment.
