# World texture review

Expand the playable review branch across village, forest, campsite, lake, home, yard and mine. Keep the existing palette, characters, lighting, saves and game flow. Use redistributable CC0 sources. Keep the fire ring and bucket from the earlier review. This trial preceded the [2.8.1 release](brightwick-2.8.1.md).

- [x] Freeze the visible surface, menu and browser expectations.
- [x] Verify sources and pack repeating maps. Tag the real meshes, including moving clothing and outdoor props.
- [x] Open a location guide from the testing link and the menu. Preserve release notes and camp access.
- [x] Check rendered results, mobile controls, game tests and the local preview. Refresh the user guide.

Keep texture memory bounded with a mipmapped single-channel array. A failed download must leave the original shader usable. Roll back the branch commit to restore the campsite-only trial.

## Verification and review

The initial checks caught missing bark, slate, village pond rocks and Lantern Mine directions. The Wasm probe caught the old palette limit. Chrome caught an undersized fallback upload. See the two surface import and upload reports in docs/postmortem.

Repack with `python3 scripts/world-textures.py` using curl and ImageMagick. The public checkout uses CC0 maps because the Quixel catalog review did not establish permission to redistribute source assets here. Preserve the palette with grayscale detail and leave faces unchanged.

Blood 0.0.25 passed 149 core tests. The full pnpm suite passed. Chrome checked the menu, eight stops, separate release notes and six room draws without GL errors. Both campsite routes were exercised during development. PC, LAN and tailnet served identical game files. Mobile checks used browser viewports. Physical phone performance remains unverified.
