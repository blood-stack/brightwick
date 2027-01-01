# Recognizable catches in Brightwick

Give all 18 catches distinctive models and matching journal portraits. Compare shapes without color, then review the illustrated journal and the actual catch reveal at phone and desktop sizes.

Base 15bc3ae. See the [measurements](../docs/postmortem/2027-01-01-fish-species.md). Preserve Kevin, Helen, Harry Pawter and Filippe as leaders and companions. Keep the single Fish stack, catch odds, weights, banks, shadows, save data, network messages and reduced motion. No new species, version change or asset downloads.

## Visual contract

Use a rounded, original low-poly style with paired eyes and markings on both sides. The order below is the saved species index. Use the same identifying features in the mesh and the 84 by 44 inline SVG at 50 CSS pixels wide.

| Pond | Star Lake | Beach |
|---|---|---|
| Silver minnow, slender silver stripe and forked tail | Glass sprat, thin body and large eye | Mint anchovy, projecting snout and long mouth |
| Copper perch, spiny crest and bars | Peach dace, taper and lateral stripe | Cinder snapper, angular head and pointed fins |
| Snow trout, spots and an adipose fin | Iris bream, diamond body and long lower fin | Tideglass wrasse, long dorsal and blue waves |
| Winter pike, flat snout and rear dorsal | Fern bass, large jaw and divided dorsal | Orchid rayfin, swept fins and violet fan |
| Ember koi, belly, patches and flowing fins | Sunburst tench, thick body and round fins | Honeycomb tang, disc body, cells and crescent tail |
| Dusk char, light spots and white fin edges | Rosefin carp, barbels and arched back | Nightfall grouper, heavy jaw, mottling and round tail |

Reviewed [OpenVFX](https://openvfx.ai/zh/assets/), [Quixel](https://www.fab.com/sellers/Quixel%20Megascans) and the [CC0 fish pack](https://poly.pizza/bundle/Animated-Fish-Bundle-44zhHN1UbT). The pack includes koi and tang but lacks the full roster. Keep procedural meshes and local SVGs.

## Cards

The two test writers each own one file on swarm/<card> under .worktrees/<card>. Use the matching local Wasm. Only the lead integrates, commits, pushes the working result and verifies deployment.

| Card | Owned files and work | Done-check and commit subject |
|---|---|---|
| fish-shapes | tests/fish-shapes.mjs. Use owner from web/runtime.js, real model vertices and triangle indices. Normalize XY bounds independently to 64 by 32 and fill pixel centers. Assert every pair differs by at least 5% of the union, without colors. Check anatomy and valid finite geometry. | node tests/fish-shapes.mjs must first report lookalikes, then exit 0. test(fishing): distinguish catch silhouettes |
| fish-portraits | tests/fish-portraits.mjs. Mount web/fishing.js open with the three catalogs using the fake DOM pattern in tests/fishing.mjs. Check named rows, 18 distinct outline paths independent of color and markings, accessible SVG sizing and fallback landing parity. | node tests/fish-portraits.mjs must first expose repeated shapes, then exit 0. test(fishing): distinguish journal outlines |
| fish-models | Lead after both failures. Use brightwickcore/{pond,lake,beach,fish}.blood. Preserve catch_model, lake_fish and ocean_fish, 36-byte vertices, fish/lake 0–5 and beach 5–10. Leave shells at 0–4. Vary the taper, fins, snouts and patterns. | blood test --release and the shape check pass. fix(fishing): sculpt all 18 catches |
| fish-journal | Lead after both failures. web/fishing.js and web/fish-portraits.js. Use each catalog name to select an original outline and fin details. Reuse the illustration on fallback landings. | Both portrait and existing fishing tests pass. fix(fishing): match portraits to catches |
| fish-integration | Lead after both changes. Register checks in package.json, refresh both deploy files and add scripts/check-fish.mjs supporting --dry-run. Update smoke checks, incident, plan and guide with the fix. | pnpm test and node scripts/prepare.mjs --vercel --dry-run pass. fix(fishing): give all 18 catches recognizable species designs |

## Worker prompt

- **Target** — Regression writers measure recognizable anatomy through real Wasm geometry and mounted SVGs. Use Node assertions and controlled browser renders as independent evidence.
- **Success Criteria** — Each card’s done-check exposes the stated problem before integration and passes afterward.
- **External Context** — Use the owned tests and source above, docs/contract.md, web/star-lake.js and web/beach.js.
- **Optimized Prompt** — [Worker template](../prompts/fish-species-worker.md). The only variable is the card name.
- **Adapter Notes** — Run the commands below separately in each assigned checkout.
- **Eval Set** — Compare same-index entries across waters, trout and char, perch and koi, landing and fallback. Test both banks, all leaders, multiplayer and recasting.
- **Optimization Log** — Normalize away scale and color. Compare actual geometry instead of hashes.
- **Residual Risks** — Check clipping and small details in both phone orientations. Revert the integrated source and matching deploy files together for rollback.

```sh
opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/fish-species-worker.md. Set {{card}} to fish-shapes.'
opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/fish-species-worker.md. Set {{card}} to fish-portraits.'
```

## Progress and review

- [x] Verify the baseline fishing, beach, lake, village and release checks.
- [x] Confirm both regression failures.
- [x] Integrate the models and portraits, run native and web checks.
- [x] Review all 18 in the browser, verify the live fix and record evidence.

## Implementation evidence

The unchanged game failed the shape check on 18 pairs and repeated one outline across the journals. The lead kept the worker's mesh projection, added anatomy checks and replaced a test-only SVG parser with the browser's rasterizer. The Node fallback test covers all 18 species.

The release candidate passed all 153 normalized mesh and portrait comparisons, 166 native tests, Blood check, the full pnpm suite and the Vercel input check. Chrome rendered 54 landings and journal rows. Blood Browser returned WebGL 1285 on the first catch. Review confirmed the visual differences between the pike and minnow, the trout and char, and the three honeycomb rings on the tang. These are simulated viewports, not device performance measurements.

## Live verification

Vercel marked the production build of `50792ef` ready. The [live game](https://brightwick-hp.vercel.app/) served the release copies of the HTML, Wasm, fishing module and portrait module byte for byte. The PC, Wi-Fi and Tailscale previews passed the same comparison. The family update included all four verified links.

Running `node scripts/check-fish.mjs --browser https://brightwick-hp.vercel.app/ --cdp chrome` against production passed all 18 landings and journal rows at 1280×720, 390×844 and 568×320. The script writes a side-by-side review sheet to `captures/fishing/comparison.png`. The release check used a clean checkout to exclude unrelated renderer edits in progress.
