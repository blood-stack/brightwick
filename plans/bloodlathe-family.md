# Bloodlathe family models

Rebuild the four walkers' faces and clothing silhouettes from the clearest shared reference. Keep the distinct heights, six joint pivots, illustrated eyes, expressions and outfit slots. Only original geometry ships.

- [x] Compare the winter and fall views. Use the winter look with Kevin's glasses and close shave, Helen's side part and golden ends, Harry's round cream muzzle and Filippe's wide bucket brim.
- [x] Check [Quaternius CC0](https://quaternius.com/packs/universalbasecharacters.html) and [Megascans](https://www.fab.com/sellers/Quixel%20Megascans). No matching family or joint layout identified. No third-party models or textures included.
- [x] Check new contours against the current meshes first. Use [Bloodlathe](https://github.com/Sstobo/bloodlathe/tree/2d83704df2c7109912a18a1b97bb22eb3fa7d469) measured sections for the heads and garments. Extract ring dimensions from its GLB offline for the existing renderer.
- [x] Compare Chrome portraits and side views, check wardrobe, pool and movement. Watch for glasses gaps, hidden mouths and garment clipping. Run Blood, WebAssembly, web and deployment checks.
- [x] Share renders and verify the feature branch locally. Revert the source, atlas and matching deployment module together to roll back.


## Review

Both new tests failed on the previous models. Bloodlathe spin built the measured sections offline with Blood 0.0.25. Two runs produced identical profiles. Brightwick uses Blood 0.0.26. The shared mesh preserves both facial expressions and the clothing atlas without a runtime GLB loader. The new rings raised the courtyard from 81,608 to 83,724 triangles in 32 groups. With 160 paths and 24 market props the result is 98,624 against the unchanged 99,796 limit.

The first comparison prompted a fit check on the collar, frame clearance, hair and lower cheeks. The fitting-room check exposed a stale greeting assertion and the mirror canvas covering a swatch. Keep the current greeting and confine the mirror to its grid cell. See the [build and fitting report](../docs/postmortem/2026-12-31-bloodlathe-toolchain.md).

## Delivery

Milestone — feat: remodel the Brightwick family with Bloodlathe

- Blood check and all 163 native release tests passed. The complete pnpm suite passed, including 30,000 native and Wasm ticks, the full market and the pool wardrobe. The Vercel fingerprint matched.
- Desktop, portrait and landscape Chrome switched and moved each leader, compared four quality settings, tried all 12 outfits, cancelled, wore and verified matching pixels after reload. The three preview addresses returned the tested HTML, Wasm, atlas and fitting-room CSS.
- Shared original and updated front and three-quarter portraits. The prototype shipped on the feature branch at cf2742d. Its automatic Vercel preview matched the tested Wasm, atlas and mirror CSS.

## Stable release · v3.3.0

Promote the approved family to the next minor release. Keep the tested geometry and wardrobe unchanged. Use the previous v3.2.2 tag for rollback if needed.

- [x] Fast-forward main from 21e7adb to the approved cf2742d. The version check initially saw 3.2.2 instead of 3.3.0.
- [x] Refresh the beginner guide, changelog, browser titles, family portrait and in-game highlight.
- [x] Verify version history, game tests, model geometry, Chrome and the local network links.

Milestone — release: Brightwick 3.3.0 family portraits

The release module matches cf2742d byte for byte. Blood check, 163 native tests, the web suite and four version tests passed. The full market stayed at 98,624 triangles. Portrait Chrome showed one new highlight from 3.2.2 and four distinct portraits, then switched and moved each walker. The [release check report](../docs/postmortem/2026-12-31-family-release-check.md) records the corrected test sequence. Local, Wi-Fi and Tailscale probes matched the build.

Publish main and v3.3.0 together. Before announcing the stable release, run `node scripts/verify-live.mjs v3.3.0` against both production routes, confirm the share image and repeat the mobile upgrade check.
