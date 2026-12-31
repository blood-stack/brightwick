# Grow fruit in the greenhouse

Plant strawberries, pineapples, tomatoes and golden melons in the six existing pots. Keep the eight-second growing cycle, the four playable family members and existing saves. Count harvests as shared produce. Recipes still use the original vegetable slot.

- [x] Art worker owns web/crop-art.js and tests/crop-art.mjs. Check with node tests/crop-art.mjs.
- [x] Play worker owns web/greenhouse.js, web/greenhouse.css, web/village.js and tests/greenhouse.mjs. Check with node tests/greenhouse.mjs.
- [x] Review both branches, check the full suite after each integration and verify Chrome layouts and harvests.
- [x] Check deploy inputs. Verify the served files against the pushed commit after publication.

Keep writes separate. Check for duplicate plants when opening the shelf, clipped seeds on phones, corrupt saves and accidental flower bonuses. Keep unrelated assets out of the release. Revert the integrated change to roll back.

Both isolated checks and pnpm test passed after integration. The Vercel dry run verified the existing Wasm. Chrome planted, watered and harvested six pots. All fourteen controls passed hit testing at five viewport sizes. The activity uses projected illustrations, while walking retains the generic 3D produce. See the [browser check](../docs/postmortem/2026-12-31-greenhouse-check.md).

Vercel marked 3dec474 ready. The four live greenhouse files matched the checked-out bytes. Local, Wi-Fi and Tailscale each served the same crop module.

## Release 3.2.0

- [x] Update the game and link titles, What’s New, changelog and README together. Keep the existing save and Wasm formats.
- [x] Verify release metadata, the full suite, the Vercel build inputs and a six-pot harvest in Chrome.

The release list check caught the missing 3.2.0 entry before the game update. It passed afterward, along with the greenhouse test, pnpm test and the Vercel dry run. Chrome reached all 14 controls at five sizes and harvested six crops. PC, Wi-Fi and Tailscale served the same title and What’s New files.

Publish main and the annotated v3.2.0 tag together. Once Vercel is ready, run `node scripts/verify-live.mjs v3.2.0` against both public routes before sharing the links. If the files differ, keep the tag intact and investigate the deployment.
