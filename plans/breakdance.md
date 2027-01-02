# Break in Brightwick

Add a seventh dance to the current build and verify all four leaders in each of their 19 outfits. Retain the six original moves, character meshes, saved outfits, six joints and game simulation. Keep the supplied attachments and review media out of production. This feature keeps the current title and release artwork.

## Implementation and review

- [x] Inspect e21f3f8 and the kit in a temporary directory outside the checkout. Run the original tests and capture a courtyard baseline. Verify the patch with `git apply --check assets/brightwick-breakdance.patch` before applying it once. The initial seven-slot assertion failed on the six-entry wheel.
- [x] Add the 107-key track and 20,000 ms loop. Share the angle between the seven wheel buttons and drag sectors. Preview a clear one-hand balance, follow live reduced motion and restore the original pose on exit.
- [x] Read each dressed mesh before the first posed frame. The 24 groups begin at group 8. Each indexed vertex has a 36-byte stride. The joint matrix offset can change every frame. Cache the packed positions and low upward-facing scenery by Wasm buffer, wardrobe and scene revision. Move all six joints by the same height correction.
- [x] Review weight transfer and clothing. Anchor Harry's paw through its turn and narrow Helen's leg travel under rigid skirts. Recheck all 19 of her looks. Keep the camera and shadow together near the greenhouse wall. Adjust the gathering positions and camera after finding dock and tree interference with different leaders.
- [x] Test changes in lead, room, outfit, speed and motion settings. Inspect the sheets, side views, portrait and wide shots, two consecutive loops and slowed floor sequences. Store evidence in ignored `captures/breakdance/`.

## Verification

- `blood check`, `blood test --release` (169 passed), `pnpm build`, `pnpm test` (65 scripts), `node tests/renderer.mjs`, `node tests/emotes.mjs`, `node tests/emote-friends.mjs` and `node scripts/prepare.mjs --vercel --dry-run` passed. Check each changed JavaScript file with `node --check`. There is no separate lint script.
- Run the supplied tests against a temporary copy of the integrated module. `node tests/breakdance.mjs ../real.json` passed the proxy, oversized hat and all 76 Wasm records. `node tests/regression.mjs ../original-emotes.js` matched 48,744 samples of the original six moves byte for byte.
- `NODE_PATH=$HOME/.local/share/brightwick/browser/node_modules node scripts/village-chrome.cjs http://127.0.0.1:3002 emotes` passed on desktop, portrait and landscape. Blood Browser truncated a WebGL draw at its 1.2 s safety limit and timed out capturing it. Chrome supplied the complete WebGL checks and recordings.
- Checked 360×800, 390×844, 412×915, 844×390, 568×320, 320×568, 1366×768, 1920×1080 and 2560×1080. Tested digits 1–8, arrow wrap, Enter, mouse and touch, drag, cancellation, centre dead zone, hit targets and the live gentle wave. At matched times the maximum joint difference at simulated 30, 60 and 120 fps was 1.20e-7 or less.
- Compared all indexed vertex positions with the greenhouse planks in 182,476 poses and all 384 joint floats with the WebGL upload for 1,520 captured frames. All 76 outfits matched independent mesh hashes. Worst clearance rounded to 4.00 mm. Max pivot error was 0.000000232 m. Each held balance used its intended support for 59 of 59 samples. A separate 38,416-pose check of the four starting formations against outdoor triangles found a minimum of 2.09 mm.
- The same 800×450 courtyard on a GTX 1070 held a median 16.7 ms frame before and after. Full-family Break used 0.50 ms median simulation time including about 0.20 ms for the floor solver. Timing tails varied. The desktop touch tests do not measure phone GPU performance. Coverage includes chosen room, wall, door and scenery sites. Custom furniture layouts can still occlude a dancer.

## Delivery

Milestone `feat: add a seven-slot dance wheel and family breakdance`. Review the public diff, fetch and rebase main, rerun checks, push and compare the deployed files with that commit. Revert this scoped feature commit to restore the old wheel and choreography. No data migration is required. See the [capture notes](../docs/postmortem/2027-01-01-breakdance-capture.md) for rejected runs and their replacements.
