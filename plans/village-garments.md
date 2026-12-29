# Village garment textures

Keep the four original garment motifs readable in the courtyard and add visible stitches in the fitting room. Use the same atlas in every view. Revert this commit to restore the previous ribbing.

- [x] Check assets and the actual UVs. [Poly Haven Wool Boucle](https://polyhaven.com/a/wool_boucle) is [CC0](https://polyhaven.com/license). Its 12K checker weave competes with the heart and snowflakes, and a separate textile map would add downloads. Keep original artwork.
- [x] Replace vertical stripes with paired curved stitches. The 512-pixel cells cover different heights. Both sweaters use a 20-pixel repeat, the short scarf 80 and the hoodie 40. Preserve the scarf stripes and add piping, then stitch a pocket below Harry’s lettering. Alternate outfits use solid mesh colors and stay unchanged.
- [x] Keep the 2048 × 1024 upload and existing shader. Reuse one temporary canvas up to 8 × 80 during atlas creation. No additional work per frame.
- [x] Run `node tests/garments.mjs` before and after. The old atlas had zero knit patterns. Four bounded repeats now pass. The Node suite and Vercel fingerprint check passed with Blood 0.0.25.
- [x] Compare the same Wasm mesh and UVs at 46, 95 and 300 pixels in an offline Canvas raster. The new loops are visible up close and the heart, blue bands and stripes remain distinct at distance. Two renders of the new atlas were byte-identical. All face and hair pixels matched the original. Offline rendering approximates lighting and rotated paths. It does not establish browser performance.
- [x] Coordinator reviews Chrome screenshots, including snowflake arms, pocket placement, photo framing and wheel parity. The local software rasterizer measured 111 ms median atlas creation plus readback versus 85 ms before across seven runs. Check startup cost in Chrome before release.

Desktop and 320×568 Chrome rendered a single portrait across ten reloads, four graphics levels and twelve atlas rebuilds. All twelve outfit comparisons passed and the fitted wheel pixels matched. Nine warmed atlas plus full readback samples increased from a median 50.1 ms to 57 ms once at startup. The tiny patterns are built only during atlas creation.
