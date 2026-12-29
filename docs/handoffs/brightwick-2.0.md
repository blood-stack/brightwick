# Brightwick 2.0.0 release handoff

[Play the village](https://bloodstack.dev/brightwick/) · [Beginner’s guide](../../README.md) · [Changes](../../CHANGELOG.md#v200) · [Release tag](https://github.com/blood-stack/brightwick/tree/v2.0.0)

## First visit

Start in the plaza. Tap the compass for a short camera cue. Choose any friend and help with four favors in any order. Try the free market stall below the bench, the greenhouse, the pond and the stove. Follow the lights back to the tree for the dance. Take a group photo. Use **×** or **Escape** to close Photo and return to play. Movement keys adjust the camera while Photo is open.

## What to check

| Area | Expected behavior |
| --- | --- |
| Walkers | The picker, outfit mirror and village share the same models. Switching keeps the bag, progress and each friend’s outfit. |
| Camera | Make a full turn, change the pitch and reset. The walker stays put. Start a dance, take a photo and return to the same spot. |
| Yard | Place an arch, change the paint, move it and undo. Walk through it. The stall and all three doors remain reachable with 24 pieces. |
| Small screen | In landscape, land a fish and read its weight below Done. The two next actions remain reachable. |
| Time | A complete day takes five minutes. Open the menu for the time. Photo mode holds the lighting. |
| Save | Reopen the same address in the same browser. Open Settings, start a restart and use the red Cancel button. Confirm the old village returns. |

## Release and recovery

Use Blood 0.0.25. Follow the [build instructions](../../README.md#local-setup) and the [browser checks](../smoke-tests.md). The [interface contract](../contract.md) records the 184-row scenery limit and the layout 4 migration. Keep the WebAssembly module and its source fingerprint together. Test real phone performance separately from Chrome emulation.

After deployment, compare the tag with main and run `node scripts/verify-live.mjs v2.0.0`. Both public routes must serve the tagged HTML, module set, artwork and Wasm. If a release regresses, restore the previous verified production deployment. The previous public build was v1.9.3. Leave local storage intact. Older readers protect layout 4 by declining to write it. Return to a compatible build to resume saving.
