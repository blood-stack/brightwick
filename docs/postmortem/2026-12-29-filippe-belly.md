# Filippe’s belly during dances

The wider lower belly crossed the floor by 1.29 mm in move 0 at 360 ms. The emote suite stopped at tests/emotes.mjs line 141. The earlier version with the rounded shirt and original contact surface passed. The lookup for “walker emote floor Brightwick” had no applicable match.

Keep the established contact surface and verify the new silhouette through the complete dance suite before deployment.

Resolved. Lowering and widening the belly moved contact away from the surface used to balance the dance. Restoring the original lower ellipsoid while rounding the shirt above it passed node tests/emotes.mjs, all 145 native tests and pnpm test. Keep the same floor tolerance for future mesh changes.
