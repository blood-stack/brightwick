# Crop the view width instead of squeezing the scene

Keep the reported Scale field of the game unchanged when Settings → Graphics → View width goes below 100%. The room, props and family keep their on-screen size; only the visible sides crop away. Square keeps its existing whole-room framing.

- [x] Add `camera_view`/`conversation_view` that frame at a fit aspect and draw into a narrower view aspect.
- [x] Pass the untrimmed dock-aware aspect from `village.layout` plus the visible viewport size.
- [x] Write the fit aspect into the ABI word below the material table and feed it from `web/main.js`.
- [x] Native regression test: a 0.89 view crops at the 1.78 fit scale.
- [x] Chrome check at 1600 × 900: entrance-hall crop at 50% wide, Square 75% unchanged, outdoor 50% crop.
- [x] `blood test brightwickcore` 152/152 and `pnpm test` pass; `pnpm refresh-wasm` and the Vercel dry run verify the module.

Risks: the narrow canvas still renders only its own pixels, while the camera framing keeps the full aspect. Dock-aware rooms use the visible width in layout and the untrimmed width for fit so both stay uniform.
