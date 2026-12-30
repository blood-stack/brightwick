# Campsite model trial

Show original and textured props from the same forest camera on a prototype branch. Keep all four hikers, saves, movement, fire and cooking intact. No production release.

- [x] Review Quixel Firewood and Old Stone Well. No confirmed permission to publish their source files. Use Poly Haven CC0 Stone Fire Pit and Wooden Bucket 01 instead.
- [x] Check mesh layout, scale, texture and fallback before enabling the campsite.
- [x] Compare both views on desktop and phone, run regressions, verify preview and share.

Use the existing WebGL model path. Load detail on demand and keep the original if it fails. Main and its in-progress library work stay untouched. Roll back by returning to the normal game URL.

## Review and verification

- [x] The new test first failed on the missing mesh loader, then on missing camp model 26. The loose logs reuse the existing model without the carrying straps.
- [x] With Blood 0.0.25 first on PATH, pnpm refresh-wasm and pnpm test exited 0. Both camp locations, four walkers, malformed mesh data and fallback passed.
- [x] Open camp.html and alternate Before, After, Night and Rotate. Chrome returned WebGL error 0 for all four and a 390 × 844 mobile viewport. The matched 1120 × 730 captures were delivered together.
- [x] PC, LAN and Tailscale served byte-identical HTML, Wasm, models and texture. Mobile checks used emulation. Physical device frame rates remain unmeasured.

## Assets and reproduction

Use Poly Haven's [Stone Fire Pit](https://polyhaven.com/a/stone_fire_pit) and [Wooden Bucket 01](https://polyhaven.com/a/wooden_bucket_01) under [CC0](https://polyhaven.com/license). Download each 1K glTF export into a shared folder with its binary and textures subfolder. Compare the files with the checksums in the Poly Haven files API. Both source sets passed that check. Run `python3 scripts/camp-detail.py FOLDER` with ImageMagick installed to repack the position, normals and UVs, handle offset, indices and diffuse atlas. This packer targets these two exports only.

The campsite requests about 468 KiB of new assets on entry. The preview keeps the same camera for both states. Open Play Brightwick and pitch a tent at either forest site for normal gameplay.
