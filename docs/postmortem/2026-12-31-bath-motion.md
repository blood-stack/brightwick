# Harry's jumps and Filippe's short face in the bath

Watch the bath through the laugh and dryer, then compare Filippe with his town pose. The problem affects rendering throughout a 22-second scene. Walking positions and saves are intact.

## Investigation

On b832e23, Harry's body rose 0.08114 units between 9,999 and 10,000 ms and fell 0.12436 units between 12,999 and 13,000 ms. The scene switched an absolute sine on and off, added it to the root and head, and left both legs fixed. The camera cut between two scales at 8 and 13 seconds.

Filippe's 916 bare head vertices matched the start of the town head exactly. The default town camera projects the bare face with a height/width ratio of 0.879. The bath pitched his head back and projected 0.716. Stretching the local X axis by 13% left it at 0.644 after drying. Restoring the town hat would hide the symptom and change the bath outfit.

The lookup for “bath motion pose discontinuity head profile” was blocked by unrelated ledger validation errors. The existing swim wardrobe test verifies mesh identity. The missing checks are projected proportions and motion across beat boundaries.

## Resolution and verification

Harry now alternates his paws and feet using distance along the climb. His laugh and the dryer movement ease in and out. The crown follows his head. The camera and Filippe's neck set his apparent height without resizing his head. Folding his flukes behind him also cleared a rim intersection found during the sweep.

On the old scene, the motion test failed at the 8-second camera cut. The profile test measured 0.716 at 5 seconds against 0.879 in town. After the fix, the neutral bath ratio is 0.856, including the final pose. The 13-second body step measured less than 0.00005 units in 1 ms. The lowest flipper crossing was 0.787 above the floor against a rim height of 0.745.

Run `node scripts/check-bath.mjs` from the repository to verify the Wasm and six focused checks. Use `--dry-run` to preview them. Both these checks and the full suite passed. Full playback and replay passed in three Chrome viewport sizes. Blood Browser ran the timeline and buttons but cut off WebGL draws at its renderer time limit.
