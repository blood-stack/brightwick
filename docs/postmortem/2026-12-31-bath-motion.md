# Harry's jumps and Filippe's short face in the bath

Watch the bath through the laugh and dryer, then compare Filippe with his town pose. The problem affects rendering throughout a 22-second scene. Walking positions and saves are intact.

## Investigation

On b832e23, Harry's body rose 0.08114 units between 9,999 and 10,000 ms and fell 0.12436 units between 12,999 and 13,000 ms. The scene switched an absolute sine on and off, added it to the root and head, and left both legs fixed. The camera cut between two scales at 8 and 13 seconds.

Filippe's 916 bare head vertices matched the start of the town head exactly. The default town camera projects the bare face with a height/width ratio of 0.879. The bath pitched his head back and projected 0.716. Stretching the local X axis by 13% left it at 0.644 after drying. Restoring the town hat would hide the symptom and change the bath outfit.

The lookup for “bath motion pose discontinuity head profile” was blocked by unrelated ledger validation errors. The existing swim wardrobe test verifies mesh identity. The missing checks are projected proportions and motion across beat boundaries.

## Status

Reproduced by sampling the staged matrices. Add regression tests before changing the scene, then check real playback and the deployed module.
