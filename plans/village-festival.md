# Winter market scenery

Build six original meshes for the free outdoor shop and its inventory. Use +Z as the front, Y as height and the supplied paint on trim. The host owns placement, collision and shop state. Remove the dispatch and its callers together to roll back.

- [x] Review [Painted Wooden Bench](https://polyhaven.com/a/painted_wooden_bench) and [Wood Table 001](https://polyhaven.com/a/wood_table_001), both [CC0](https://polyhaven.com/en/license). The bench has fixed legs and a lower shelf, and the varnished table grain needs separate texture maps. Use original suspended seating and existing timber swatches to keep the draw and atlas budgets.
- [x] Test ground contact, passage clearance, paint and triangle limits before implementation.
- [x] Build the snow market, arch, pavilion, well, swing and mill.
- [x] Verify Blood checks and release tests.
- [x] Review visual fit in the integrated game.

## Verification

The initial release test refused the missing festival function. During implementation, the clearance assertion caught low pavilion braces. Raising both axes by 13 cm restored 2 m of headroom. With Blood 0.0.25, `blood check` passed and `blood test --release` passed 131 of 131. Each placed mesh fits 560 triangles and the stall fits 950. The integrated scene passed all four rotations and 208 pose combinations across both collections. Chrome showed a seated rider with a solid swing and an open arch.

## Outdoor interactions

- [x] Animate a wave of arch lights, floating pancake plate, wish rising through a splash, rider sparkles and a four-point wind trail. Reuse only the guide star, kitchen plate 8 and garden droplets. No new assets or persistent rewards.
- [x] Test local rotation, model reuse, reduced motion and the end of each action. `node tests/festival-play.mjs` first failed on the missing module, then passed. Reduced motion holds a fixed pose. The host closes the swing on movement. Other effects end after 3.2 seconds with replay available.
- [x] Confirm visibility and rider alignment after the host connects prompts and the camera.
