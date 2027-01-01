# Fit six OpenVFX models to Brightwick

Upgrade the lake seats, lake and camp lighting, mine lamps and greenhouse tools. Preserve the four family poses, watering target, soil height, unlocks and offline geometry. Leave unrelated audio and assets untouched.

- [x] Inspect CC0 source meshes and room geometry.
- [x] Test the packed models against the current fallback and fit the geometry.
- [x] Rebuild Wasm, run room and browser checks and verify release inputs.

## Review

Keep the original builders as fallback for a missing pack. Revert the scoped change and redeploy to roll back.

The first test failed on the missing pack. The converter pins all six source hashes. The fitted models retain the original interaction anchors. Reuse the two curved cables and place the OpenVFX bulb along each. Use the bottom pot from the nested stack. No save or version changes.

Verified with pnpm refresh-wasm, blood check, blood test --release (166 passed), pnpm test, node tests/openvfx.mjs and node scripts/prepare.mjs --vercel --dry-run. Run scripts/openvfx-check.cjs with Node, the preview URL and a CDP endpoint. Blood Browser stopped at its WebGL time limit. Chrome passed boot, travel and the four room comparisons. No human visual review. After push compare the hosted Wasm and pack to the committed files.
