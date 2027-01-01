# Dinner at Wisteria House

Use the existing dining chairs, plates and activity dialog. Let any leader start a local scene with no save or inventory change.

- [x] Check table reach and door clearance first.
- [x] Stage seating, four servings, two reciprocal scoops and happy bites. Keep a still-motion option.
- [x] Check actual room geometry, camera, replay and exit. Roll back by reverting the feature commit.

## Review and delivery

Milestone — feat: share a family feast at the dining table

The initial estate test returned null at the table. Tests now cover four leaders, reduced motion, stable walking transforms, plate counts and the 14-second return. Chrome showed both reciprocal servings and the final meal. Replay and Escape preserved inventory. See the [camera and model checks](../docs/postmortem/2026-12-31-feast-lookup.md).

Checked the [Kenney Food Kit](https://kenney.nl/assets/food-kit) and [Megascans](https://www.fab.com/sellers/Quixel%20Megascans). Native Brightwick shapes fit the plate sizes and spoon pivot without an external asset loader. No third-party assets added.

Use the dining-room check in docs/smoke-tests.md after changes. Release 3.4.0 from main and compare both public sites with the tag using scripts/verify-live.mjs. The cutscene plays locally like reading together. It gives no cooking rewards.

Blood check, 163 native release tests, the full pnpm suite and the Vercel fingerprint passed. PC, Wi-Fi and Tailscale served the tested HTML, scene module and Wasm.

## Dinner side dishes

- [x] Reproduce indistinct portions and check the mug in the dining room.
- [x] Share the vegetable and mash shapes between the bowls and servings. Keep the roast and cocoa.
- [x] Verify geometry, play through the meal and check the deployed build. Revert the source and matching Wasm together if necessary.

The old Wasm failed the butter check. The rebuilt estate test passed for each leader in both motion modes. Chrome showed the complete table at 8.66 seconds. Verify production by comparing the deployed Wasm byte for byte with deploy/brightwick.wasm.
