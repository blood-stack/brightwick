# Wisteria in a full village

The first layered canopy passed the estate test but the wardrobe stress scene
reached 102,937 triangles. The hard limit is 99,796. The corrected build
fits the same four outfits, 160 paths and 24 arches with the new flowers.

- Reproduce with `node tests/wardrobe-import.mjs` after preparing the Wasm from 52b88a1. The previous build at c52017a passed the full suite.
- The lookup for “Brightwick wardrobe triangle budget foliage” stopped on unrelated missing ledger links. The failing assertion at line 60 measures a furnished scene, unlike the 81,948-triangle estate check.
- Previous wardrobe reports concerned textures, saved slots and merges. None supplied a geometry fix. The existing lesson about checking fully stocked scenes applies to scenery too.
- The new canopy repeated 196 closed forms against a wall. In 08ee5b4, six triangles cover the visible face of each shape instead of 24 around the full volume. This saves 3,528 triangles without changing collision or the test limit.
- After rebuilding the release pair, `node tests/wardrobe-import.mjs` reported 99,409 triangles, leaving 387 spare. The base scene measured 78,420. The estate, walking, renderer and daylight checks, `blood check` and `npm test` passed. Run the wardrobe stress case before adding more scenery.
