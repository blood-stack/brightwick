# Cottage textures

Preserve the silhouettes, palette and triangle budget of all three cottages. Use world coordinates across the stepped gable and local coordinates for angled wood.

- [x] Inspect shared mesh and material routing.
- [x] Check material coverage before and after adding siding, grain, brick, snow and glass.
- [x] Verify the build, renderer and Chrome preview. Check for shimmer and atlas leakage.

Revert the material assignments and shader together to roll back.

The original Wasm exposed 16 materials. The new mesh exposes 22. In an isolated export of f64d258 with only this patch, pnpm build, pnpm test and all 59 release core tests passed at 94,776 triangles. The shared checkout had concurrent footprint, snow and paving test failures. Chrome with SwiftShader showed continuous siding and angled grain in a close-up and at courtyard scale. Hardware timing and motion shimmer remain unchecked.
