# Retire liked and disliked outfits

Let the fitting room archive an outfit so it leaves the main rail, then let a
later cleanup remove its meshes without touching the thumbnails. Save state
stays per walker and per look index.

## Scope

- [x] Persist `boutique.archived` per walker in the village save.
- [x] Hide archived looks from the active rail, keep their thumbnail and slot.
- [x] Add Archive and Unarchive actions in the fitting room.
- [x] Keep retired looks visible with a Deleted badge from `web/looks-retired.js`.
- [x] Remap a worn retired look to the first live look at arrange time.
- [x] Document the next model-cleanup contract in
  `plans/outfit-retirement.md` and `prompts/outfit-cleanup.md`.
- [x] Cover archive, unarchive, tombstone and keyboard navigation in
  `tests/boutique.mjs`.

## Decisions

- Look indices and names stay put. Thumbnails are a separate sheet
  (`web/wardrobe-looks.webp`), so removing meshes never moves a portrait.
- `archived` is player-local and reversible. `retired` is repo-level and
  permanent; the cleanup pass writes names into `web/looks-retired.js`.
- Archiving keeps the outfit wearable until the cleanup removes its model.

## Risks

- A cleanup that renumbers `looks` or regenerates the 19-column thumbnail sheet
  breaks saved slots and tombstones. The contract forbids both.
- A retired name must match `looks` exactly, including curly apostrophes.

## Verification

- `node tests/boutique.mjs` and the related save, wardrobe, renderer and
  mobile suites pass.
- Browser check at 1366×768, 390×844 and 320×568: archive hides a tile, the
  archived shelf keeps its number and thumbnail, Unarchive restores it, the
  save survives a reload, a retired look shows a Deleted tombstone with Wear
  and Archive disabled, and the dock has no overflow. All 22 visible controls
  stay at least 44 px and inside the viewport.
- `scripts/village-chrome.cjs` boutique route could not reach the shop on this
  build because the town walk is blocked at z≈17.6 on `main`; the same failure
  reproduces without this change.
