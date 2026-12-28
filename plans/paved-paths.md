# Paved path texture

Keep the rounded paving, color palette, collisions and mesh budget. Use the existing stone UVs for worn rims and world coordinates for varied mineral grain.

- [x] Check that both the cottage walks and plaza use a dedicated paving material.
- [x] Shade the stone and fade small details at distance to limit shimmer.
- [x] Verify the renderer, scene budget and Chrome output. Review the isolated change.

Revert the paving assignments and shading together to restore flat stones.

## Verification

The renderer test failed on the missing material before the change. An isolated export based on d98cf17 passed pnpm build, pnpm test and all 75 release Blood tests. The scene uses 98,760 triangles across 32 groups.

In Chrome with SwiftShader, compare the courtyard and zoom in on the plaza. All 185 stones gained grain and darker edges. Switching the material off and on left draw counts and triangles unchanged in both views. Hardware frame timing remains unmeasured.
