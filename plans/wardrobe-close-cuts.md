# Close-cut collection

Append five looks per walker to v3.11.1. Preserve all old indices, the 2 MiB Wardrobe allocation, the 99,796 triangle scene limit and Kevin’s plain head. Select from the live Wardrobe catalog by silhouette, style and visible chest detail. Fit to the recorded family cross sections. Keep existing plush arm joints. Check actual front, reverse and profile views before sharing comparison sheets. Roll back the pack, renderer and runtime together.

- [x] Review candidates and pin source hashes.
- [x] Test 19 slots per actor, invalid saves, fit and mesh budgets.
- [x] Bake new imports, update the fitting room and verify the 76 portraits.
- [x] Record fitting choices and publish the verified version.

## Settings and evidence

Screened 34 source meshes from the Wardrobe catalog in front projection. Selected close-cut racing suits and sports tops for Kevin and Filippe. Chose fitted dresses and waist seams for Helen and colorful, legible prints for Harry. The fabric is fitted at the upper body. Skirts and trouser hems retain their intended flare. Native footwear and some sleeves replace the original cuts.

The source hashes are the second group of 20 in [the manifest](../scripts/wardrobe.sha256). These use the [recorded profile settings](wardrobe-fidelity.md#fitting-record) directly. The table gives the imported mesh width × depth in millimetres, excluding native sleeves and footwear. Shell lengths are metres of source fabric sampled for the plush knit.

| Slot | Wardrobe model | Fit reference | Width × depth |
|---|---|---|---|
| Kevin 15 | [Apex](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/apex) | Outrun | 629 × 365 |
| Kevin 16 | [Pace Note](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/pace_note) | Downpour | 651 × 362 |
| Kevin 17 | [Feint](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/feint) | Reissue | 671 × 328 |
| Kevin 18 | [Moray](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/moray) | Night Market | 630 × 344 |
| Kevin 19 | [Drafting](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/drafting) | Gridlock | 628 × 342 |
| Helen 15 | [Last Light](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/last_light) | Limonaia | 477 × 385 |
| Helen 16 | [Torch Ginger](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/torch_ginger) | Sweetpea | 640 × 663 |
| Helen 17 | [Taffy](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/taffy) | Fresco | 532 × 553 |
| Helen 18 | [Soubrette](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/soubrette) | Sweetpea | 558 × 643 |
| Helen 19 | [Mignonette](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/mignonette) | Edamame | 414 × 375 |
| Filippe 15 | [Hydrofoil](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/hydrofoil) | Knit 0.54 m | 558 × 453 |
| Filippe 16 | [Lapwing](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/lapwing) | Knit 0.55 m | 561 × 449 |
| Filippe 17 | [Thermals](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/thermals_vest) | Knit 0.85 m | 560 × 452 |
| Filippe 18 | [Chicane](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/chicane_jacket) | Knit 0.79 m | 562 × 449 |
| Filippe 19 | [Mainspring](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/mainspring) | Knit 0.66 m | 554 × 455 |
| Harry 15 | [Gondola](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/gondola) | Knit 0.68 m | 427 × 365 |
| Harry 16 | [Dovetail](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/dovetail) | Knit 0.58 m | 428 × 368 |
| Harry 17 | [Canelé](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/canele) | Knit 0.55 m | 428 × 363 |
| Harry 18 | [Gouache](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/gouache) | Knit 0.7 m | 428 × 364 |
| Harry 19 | [Amaro](https://wardrobe-physika.floralbox256.chatgpt.site/#piece/amaro) | Knit 0.62 m | 429 × 363 |

Apex, Pace Note and Last Light lift hems up to 145 mm. Mignonette removes source sleeves past 216 mm and reuses the arm pivots. Moray gets native shoulder caps. Cropped tops stop at a 656 mm waist. The plush torsos use 21 rings and the same 4 mm profile tolerance. Compact 16-bit indices let 40 imports share 1,882,868 bytes. The 2560 × 4096 texture sheet uses four rows for each collection. Existing save slots are unchanged.

For replay, run the README import command and `scripts/check-wardrobe`. Use the same source viewer setup as the first comparison. With playwright-core on NODE_PATH and the local preview running, use the following to inspect each look.

```bash
node scripts/wardrobe-source.cjs
for actor in 0 1 2 3; do
  node scripts/wardrobe-portraits.cjs http://127.0.0.1:3002/ fitted$actor "$actor" collection
done
node scripts/wardrobe-comparison.cjs collection fitted
```

The initial tests saw 14 choices instead of 19. First renders showed shoulder gaps on Moray and detached sleeves on Mignonette. Replacing the upper sleeve geometry fixed both without adding duplicate arm meshes. Verified the four views in Chrome for WebGL after Blood Browser timed out on this mirror. Checked touch controls at 320×568, 390×844, 568×320 and 844×390. Slot 19 persisted on reload. Moving cloth can still intersect during poses outside the mirror checks.

The full pnpm suite passed with 20 host checks. The 40-import test measured 99,273 triangles in the worst courtyard. The release dry run verified the module. Blood lint still flags eight existing issues in sim, forest, forest_tests and mesh. Discord confirmed twenty 1280 × 2714 PNGs showing the original and fitted versions.
