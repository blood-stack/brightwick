# Filippe’s face and tracksuit

Match the supplied illustration on the existing seal rig. Keep the drawing private. Use the existing fabric atlas, portrait shader and joint pivots. Keep alternate costume colors and share the fitted sleeves. Leave the other three walkers intact.

- [x] Compare the drawing with the current face, domed hat and short sleeves.
- [x] Check for round solid eyes, tapered cheeks, a flat crown and two stripes per sleeve before changing the model.
- [x] Inspect Chrome portraits and check the wardrobe, poses and mesh budget.

Watch for the brim obscuring the eyes and stripes detaching from moving sleeves. Revert the mesh, atlas and matching Wasm together if needed.

The old build failed the eye, cheek, crown and stripe checks. The first fitting exposed the flippers through the sleeves. Moving the cuffs and flippers together corrected that. A separate torso regression caught the belly showing through the shirt. Narrowed the covered section and checked front and side renders at rest, both stride extremes and sitting.

Blood 0.0.25 check, 144 release tests, pnpm test and the deployment fingerprint check passed. Compare the production Wasm, atlas and Chrome portraits with the local build after push.
