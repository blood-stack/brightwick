# Wardrobe source comparison

Start at v3.11.0 (039d2d0). Keep the twenty source hashes and the four original knit profiles fixed. Remove Kevin’s three caps independently. Capture the source viewer at rest and the release mirror with the same four compass views. Tune with fronts and profiles. Reserve +47° for one final comparison. No changes to save keys, joint ownership or controls.

For each look assign 0–5 for fidelity (palette, primary motif, detail, edges, material contrast) and 0–5 for fit (body width, side depth, neckline, sleeve alignment, hem clearance). Higher is better. Compare randomized pairs in identical framing with the original source as reference. Retain at least +4/200 per trial, no individual total loss and no new clipping, duplicated footwear or hidden faces. Allow individual rollbacks. Three trials at most, stop at 185/200 or two misses. Require positive validation gain and no individual losses on the reserved view. Keep the 2 MiB mesh and 99,796 triangle limits. If validation fails, revert fit and texture edits together.

- [x] Capture original viewer and baseline. Record values in source order.
- [x] Evaluate texture transfer and profile matching. Save per-look fitting settings.
- [x] Verify holdout, all 14 Kevin head meshes, game budget and release. Share four-angle sheets with source and both versions.

## Front and side baseline

Pairs below are fidelity/fit in source manifest order. The pre-trial Kevin head test failed on look 6 and passed after removing the caps from 6, 12 and 13. His glasses and hair remain native.

- Kevin 3/3 2/2 3/3 4/4 3/2. The cassette and cargo straps blur. Protruding hoods and shoulders dominate several profiles.
- Helen 3/3 3/3 4/3 4/3 2/3. Flower strands disappear into the skirt and the apron projects too far in profile.
- Filippe 2/3 2/3 3/3 3/3 3/3. The shoulders and hems sit inside his normal outline. Missing sleeve colors weaken Thermocline and Faceoff.
- Harry 3/3 2/3 2/4 2/3 3/3. Fairlead loses sleeve stripes. Sunbreak and Apiary have smeared front closures. Tea Cosy keeps only the crown of the original hood.

## Trials

1. Cast to the original triangles instead of relying on nearest colors. Front and profile picks by screen position were L L = = R / R R R R L / L L L R R / L L = R R. Keep 17 and restore the three tied bakes. Fidelity scores 4 3 3 4 4 / 4 4 5 5 4 / 3 3 4 4 4 / 4 3 2 4 4. Fit unchanged. Fine edge noise still visible on small charts.
2. Predict that pulling torsos toward the individual Bloodlathe sections will improve width and depth and reduce sleeve overhang. The new hem test failed at 170 mm against Filippe’s 176 mm native hem.

The second trial retained the profile fit. Fit scores 4 4 4 5 4 / 4 4 4 4 4 / 5 5 5 5 5 / 5 5 5 5 5. The narrower Reissue and Edamame sleeves gave the clearest human improvements. For near-ties on the plush characters, compare cross sections against the original knit. The nine shell meshes match the body profile within 4 mm at every sampled ring. The comparison used the first trial sheet including its three texture ties. The second trial restores the original texture method on those three.

3. Match the source sleeve accents and Tea Cosy braids using joint-attached geometry. Human renders were pixel identical to trial two. Shuffled plush picks were = R L L R / L L L L L. Retain. Final fidelity 4 3 3 4 4 / 4 4 5 5 4 / 3 4 5 5 5 / 5 4 3 5 5.

| Run | Fidelity /100 | Fit /100 | Total /200 |
|---|---:|---:|---:|
| 3.11.0 | 56 | 60 | 116 |
| Triangle sampling | 75 | 60 | 135 |
| Body profiles | 75 | 91 | 166 |
| Sleeve and braid detail | 84 | 91 | 175 |

Stopped at three trials below the 185 target. In the one +47° comparison, 18 pairs favored the refit. Gridlock and Downpour were inconclusive at this size. Initial side preferences on those two favored the original, but no discrete rubric item was lost. Count both as ties. No scored case regression. The result is a single reviewer’s visual judgment. Randomizing placement cannot hide obvious design changes. Folded hoods, native shoes, plush cuts and smaller motifs differ from the source. The original viewer uses its own lighting. No claim of identical cloth simulation or pixel parity.

## Fitting record

Measured width × depth in mm over all imported vertices, including sleeves and trains. Native limbs and other underlayers are excluded. The first ten rows record the torso blend, half-span limit in metres and lower garment multipliers. Source panel preparation and hood folding precede these settings in [the importer](../scripts/import-wardrobe.py). It targets 101% of the interpolated knit radius, limits inward correction to 38% and outward correction to 19% before blending, and fades it at the shoulders, arms and hem.

| Design | Before mm | After mm | Blend | Reach m | Width × | Depth × | Source length m |
|---|---:|---:|---:|---:|---:|---:|---:|
| Outrun | 764 × 442 | 671 × 390 | 0.56 | 0.345 | 0.94 | 0.85 | — |
| Reissue | 876 × 410 | 698 × 359 | 0.62 | 0.354 | 0.86 | 0.8 | — |
| Gridlock | 493 × 422 | 476 × 372 | 0.66 | 0.36 | 0.93 | 0.88 | — |
| Downpour | 707 × 348 | 653 × 339 | 0.38 | 0.339 | 0.89 | 0.86 | — |
| Night Market | 772 × 442 | 675 × 418 | 0.62 | 0.345 | 0.91 | 0.79 | — |
| Sweetpea | 650 × 673 | 601 × 569 | 0.58 | — | 0.91 | 0.8 | — |
| Edamame | 765 × 364 | 618 × 337 | 0.52 | 0.309 | 0.89 | 0.82 | — |
| Limonaia | 718 × 485 | 639 × 446 | 0.47 | — | 0.89 | 0.92 | — |
| Fresco | 685 × 723 | 617 × 564 | 0.51 | — | 0.9 | 0.78 | — |
| Wisteria | 1010 × 652 | 889 × 495 | 0.51 | — | 0.88 | 0.76 | — |
| Counterlight | 498 × 427 | 560 × 452 | Knit | — | — | — | 0.53 |
| Thermocline | 501 × 426 | 560 × 451 | Knit | — | — | — | 0.62 |
| Faceoff | 500 × 424 | 560 × 450 | Knit | — | — | — | 0.8 |
| Cold Front | 506 × 428 | 560 × 452 | Knit | — | — | — | 0.51 |
| Swerve | 486 × 432 | 552 × 454 | Knit | — | — | — | 0.46 |
| Tall Story | 405 × 357 | 424 × 369 | Knit | — | — | — | 0.69 |
| Apiary | 404 × 351 | 426 × 365 | Knit | — | — | — | 0.83 |
| Tea Cosy | 263 × 416 | 248 × 336 | Crown | — | 1.28 | 1.42 | — |
| Sunbreak | 389 × 367 | 419 × 373 | Knit | — | — | — | 0.68 |
| Fairlead | 409 × 345 | 428 × 362 | Knit | — | — | — | 0.66 |

Knit rows use the actual [family cross sections](../brightwickcore/family_profiles.blood) for 21 rings of 48 segments and up to 3 mm of surface relief. Filippe spans 437–176 mm vertically, Harry 486–250 mm. Their 3.11 shirts were undersized, so fitting the same body required increasing the girth. Tea Cosy uses the native knit plus a crown with axis multipliers 1.28, 0.84 and 1.42, a 676 mm vertical offset and a 164 mm source crop. The [Blood underlayers](../brightwickcore/outfits.blood) keep moving sleeves and cuffs on the original joint pivots.

## Replay

Follow the [import instructions](../README.md#tech-stack-and-why-it-was-chosen), then run `scripts/check-wardrobe` against a local preview. Use Chrome with playwright-core on NODE_PATH for the WebGL captures. Blood Browser timed out rendering this mirror. From the repo root run the following with the source cache populated. The source runner needs the original viewer and checks each model digest. It skips completed views in captures/tailor. The release override is for compatible versions of the renderer and Wasm interface.

```bash
node scripts/wardrobe-source.cjs
for actor in 0 1 2 3; do
  node scripts/wardrobe-portraits.cjs http://127.0.0.1:3002/ before$actor "$actor" views v3.11.0
  node scripts/wardrobe-portraits.cjs http://127.0.0.1:3002/ after$actor "$actor" views
done
node scripts/wardrobe-comparison.cjs before after
```

To reproduce the validation renders use angle 47 and mode `imports` instead of `views`, once for each release. The camera signs in the two viewers are opposite. Each export aligns the corresponding views. Keep private references and local comparison captures outside the published web bundle.

The full pnpm suite, the cap and cross-section guards, the 99,030-triangle courtyard and the Vercel Wasm dry run passed. Blood lint reported the same eight existing diagnostics in sim, forest, forest_tests and mesh. Discord accepted 20 source comparisons at 1920 × 2714 plus three cap comparisons at 2560 × 1464. Restore the entire release together when rolling back, including both atlases, joint data and Wasm.
