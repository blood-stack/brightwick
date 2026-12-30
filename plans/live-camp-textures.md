# Live campsite texture check

Let players find the new stone ring and bucket while playing Brightwick on the review branch. Use the real camping flow, including existing trips, without modifying saves or starting camp automatically.

- [x] Exercise the directions and both sites in the existing Chrome walk test.
- [x] Show a launch tip on the testing link, with an optional red highlight. Keep the normal game and close-up unchanged.
- [x] Verify the glow, removal, phone layout, game suite and preview links. Update the testing guide.

Risk and rollback. The glow can obscure material detail. Keep it switchable and restrict it to the review link. Opening the root URL disables the review.

## Evidence

- Chrome first timed out waiting for the missing directions dialog. The same test now passes with the desktop and phone layouts. Run `node scripts/camping-chrome.cjs 'http://127.0.0.1:3021/?textures'` with playwright-core available in NODE_PATH.
- Reviewed the popup and the same campsite with and without the red glow. Both sites rendered with WebGL error 0. The controls use the existing camp and release dialogs.
- The full pnpm test suite passed using Blood 0.0.25. Mobile layout checks used emulation.

## Natural lighting follow-up

The red overlay obscures the textures during supper. Remove it from the review link and keep directions and normal firelight. Existing saves and both locations stay unchanged.

- [x] Check the dialog and renderer for leftover markers.
- [x] Walk to both sites and inspect the unlit pit and supper view.

The Chrome test first found one obsolete glow control instead of zero. The renderer now matches the original unmarked prototype. The same Chrome walkthrough with --leader=0 and --leader=1 passed at both sites, including two textured props on the recipe screen and WebGL error 0. The full pnpm test suite passed with Blood 0.0.25. PC, Wi-Fi and Tailscale served the same build. Revert the follow-up commit to restore the old review overlay.
