# Brightwick reference playtest

Turn three captured threads into playable changes and compare the same game views against 223c891. Keep the existing save format, family controls and multiplayer rules. Leave the asset library out of this pass.

| Worktree under .worktrees | Goal and owned files | Done check |
| --- | --- | --- |
| tweet-systems | Show independent camp goals in web/camp-journal.js and its CSS, journal tests | A player can distinguish sleep from supper and see progress at phone size. |
| tweet-lighting | Separate sun and shade outdoors in web/renderer.js and its focused tests | Compare the same courtyard and family under daylight, sunset and moonlight. Protect interiors. |
| tweet-foliage | Shape the gate canopy in brightwickcore/estate.blood and add a breeze in web/winter-light.js particles, foliage tests and deploy pair | Check attached blooms, moving petals, clear doorway and reduced motion. |

## Integration

- [x] Isolate three writers on branches from the same baseline.
- [x] Review each change, rerun focused checks and the combined suite. Inspect small screens, shadow detail and particle cost.
- [x] Compare matched in-game captures. Check that the pictures show the actual changes and contain no private data.
- [x] Prepare v3.14.0 for both public routes and check all three local game URLs. After pushing, use `node scripts/verify-live.mjs v3.14.0` before sending the four comparisons.

## Review

The journal uses current trip state (c52017a). The lighting change (d107672) keeps the existing pass. The canopy (52b88a1, 08ee5b4) trades up to 24 snow points for petals. The [fully furnished test](../docs/postmortem/2027-01-01-wisteria-budget.md) caught a mesh overrun and now passes with 387 triangles spare.

The combined `npm test`, `blood check`, 166 native release tests and Wasm fingerprint check passed. Chrome ran the daylight check at 320 × 568, 568 × 320 and 1366 × 768. Desktop used ten draws in both daylight and moonlight. Blood Browser returned WebGL error 1285 on the unchanged estate, so Chrome rendered both sides of the comparison.

The journal uses Starlight Ridge with a pitched tent and no wood. The courtyard shots use the game renderer and group pose with matching camera matrices, clock and weather time. The three scenery views show the entrance, sunlit square and family after dark. Both builds used nine draws per posed frame. The journal fit at 320 × 568 with all seven tabs visible.

If a change fails review, hold that branch back. After integration each feature can be reverted separately, refreshing the Wasm pair if the estate changes.
